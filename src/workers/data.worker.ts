import Papa from 'papaparse';
import * as ss from 'simple-statistics';
import type { ColumnMetadata, ColumnType, Dataset } from '../types';

// Copied helper type since we can't share complex types easily across worker boundary sometimes without shared files
// But since this is TS, we import types fine.

self.onmessage = (e: MessageEvent) => {
    const { type, file } = e.data;

    if (type === 'PARSE') {
        parseCSV(file)
            .then(dataset => {
                self.postMessage({ type: 'RESULT', data: dataset });
            })
            .catch(error => {
                self.postMessage({ type: 'ERROR', error: error.message });
            });
    } else if (type === 'CLEAN_DATA') {
        const { dataset, operation } = e.data;
        try {
            const cleanedDataset = cleanDataset(dataset, operation);
            self.postMessage({ type: 'RESULT', data: cleanedDataset });
        } catch (error: any) {
            self.postMessage({ type: 'ERROR', error: error.message });
        }
    }
};

const cleanDataset = (dataset: Dataset, operation: string): Dataset => {
    let newData = [...dataset.data]; // Shallow copy array

    if (operation === 'REMOVE_DUPLICATES') {
        const seen = new Set();
        newData = newData.filter(row => {
            const fingerprint = JSON.stringify(row);
            if (seen.has(fingerprint)) return false;
            seen.add(fingerprint);
            return true;
        });
    } else if (operation === 'DROP_MISSING_ROWS') {
        newData = newData.filter(row => {
            return Object.values(row).every(val => val !== null && val !== undefined && val !== '');
        });
    } else if (operation === 'FILL_MISSING_MEAN') {
        // Iterate only numeric columns
        const numericCols = dataset.columns.filter(c => c.type === 'numeric');
        numericCols.forEach(col => {
            if (col.mean !== undefined) {
                newData.forEach(row => {
                    if (row[col.name] === null || row[col.name] === undefined || row[col.name] === '') {
                        row[col.name] = col.mean;
                    }
                });
            }
        });
        // Note: mutation of objects in newData array above is fine since we deep-copied? No we shallow copied array.
        // But for this operation we are modifying row objects. 
        // Better to deep copy for safety in worker, but for speed... 
        // Let's assume input dataset to worker is fresh.
    }

    // Re-analyze columns as stats might have changed
    const newColumns = analyzeColumns(newData);

    return {
        ...dataset,
        rowCount: newData.length,
        columns: newColumns,
        data: newData
    };
};

const parseCSV = (file: File): Promise<Dataset> => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            dynamicTyping: true,
            transform: (value, field) => {
                // Handle Spanish/European decimal format (e.g., "123,45" -> "123.45")
                // Only replace if it matches a strict number pattern to avoid breaking text
                if (/^-?\d+(,\d+)?$/.test(value)) {
                    return value.replace(',', '.');
                }
                return value;
            },
            complete: (results) => {
                if (results.errors.length > 0 && results.data.length === 0) {
                    reject(new Error('Failed to parse CSV: ' + results.errors[0]?.message));
                    return;
                }

                const data = results.data as any[];

                // Heavy computation happening here
                const columns = analyzeColumns(data);

                resolve({
                    filename: file.name,
                    rowCount: data.length,
                    columns,
                    data
                });
            },
            error: (error) => reject(error)
        });
    });
};

const analyzeColumns = (data: any[]): ColumnMetadata[] => {
    if (data.length === 0) return [];
    const headers = Object.keys(data[0]);

    return headers.map(header => {
        const values = data.map(row => row[header]);
        const type = detectType(values);
        const missingCount = values.filter(v => v === null || v === undefined || v === '').length;
        const uniqueCount = new Set(values.filter(v => v !== null && v !== undefined)).size;

        let stats: Partial<ColumnMetadata> = {};

        if (type === 'numeric') {
            const numericValues = values.filter(v => typeof v === 'number' && !isNaN(v)) as number[];
            if (numericValues.length > 0) {
                stats = {
                    min: ss.min(numericValues),
                    max: ss.max(numericValues),
                    mean: ss.mean(numericValues),
                    median: ss.median(numericValues),
                    stdDev: ss.standardDeviation(numericValues),
                    q1: ss.quantile(numericValues, 0.25),
                    q3: ss.quantile(numericValues, 0.75)
                };

                // Calculate IQR and find outliers
                const iqr = stats.q3! - stats.q1!;
                const lowerBound = stats.q1! - 1.5 * iqr;
                const upperBound = stats.q3! + 1.5 * iqr;

                const outlierIndices: number[] = [];
                values.forEach((v, idx) => {
                    if (typeof v === 'number' && !isNaN(v)) {
                        if (v < lowerBound || v > upperBound) {
                            outlierIndices.push(idx);
                        }
                    }
                });

                // Attach outliers to stats if any found
                if (outlierIndices.length > 0) {
                    (stats as any).outliers = {
                        count: outlierIndices.length,
                        indices: outlierIndices,
                        lowerBound,
                        upperBound
                    };
                }
            }
        }

        return {
            name: header,
            type,
            missingCount,
            uniqueCount,
            ...stats
        };
    });
};

const detectType = (values: any[]): ColumnType => {
    const cleanValues = values.filter(v => v !== null && v !== undefined && v !== '');
    if (cleanValues.length === 0) return 'text';

    const isNumber = cleanValues.every(v => typeof v === 'number' && !isNaN(v));
    if (isNumber) return 'numeric';

    const isDate = cleanValues.every(v => {
        if (typeof v !== 'string') return false;
        const date = new Date(v);
        return !isNaN(date.getTime());
    });
    if (isDate && cleanValues.length > 0) return 'date';

    const uniqueCount = new Set(cleanValues).size;
    if (uniqueCount <= 50 || uniqueCount < cleanValues.length * 0.2) return 'categorical';

    return 'text';
};
