import Papa from 'papaparse';
import * as ss from 'simple-statistics';
import type { ColumnMetadata, ColumnType, Dataset } from '../types';

export const parseCSV = (file: File): Promise<Dataset> => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.errors.length > 0 && results.data.length === 0) {
                    reject(new Error('Failed to parse CSV: ' + results.errors[0]?.message));
                    return;
                }

                const data = results.data as any[];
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
            const numericValues = values
                .filter(v => typeof v === 'number' && !isNaN(v)) as number[];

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

    // Simple check for date strings
    const isDate = cleanValues.every(v => {
        if (typeof v !== 'string') return false;
        const date = new Date(v);
        return !isNaN(date.getTime());
    });
    if (isDate && cleanValues.length > 0) return 'date';

    // Heuristic for categorical: low cardinality relative to count, or explicit strings
    const uniqueCount = new Set(cleanValues).size;
    if (uniqueCount <= 50 || uniqueCount < cleanValues.length * 0.2) return 'categorical';

    return 'text';
};

export const calculateCorrelations = (data: any[], columns: ColumnMetadata[]) => {
    const numericColumns = columns.filter(c => c.type === 'numeric').map(c => c.name);
    const correlations: { variable1: string; variable2: string; correlation: number }[] = [];

    for (let i = 0; i < numericColumns.length; i++) {
        for (let j = i + 1; j < numericColumns.length; j++) {
            const col1 = numericColumns[i];
            const col2 = numericColumns[j];

            const values1 = data.map(row => row[col1]);
            const values2 = data.map(row => row[col2]);

            // Zip and filter valid pairs
            const validPairs = values1
                .map((v, idx) => [v, values2[idx]])
                .filter(pair =>
                    typeof pair[0] === 'number' && !isNaN(pair[0]) &&
                    typeof pair[1] === 'number' && !isNaN(pair[1])
                ) as number[][];

            if (validPairs.length > 2) {
                const corr = ss.sampleCorrelation(
                    validPairs.map(p => p[0]),
                    validPairs.map(p => p[1])
                );
                correlations.push({
                    variable1: col1,
                    variable2: col2,
                    correlation: corr
                });
            }
        }
    }


    return correlations;
};

export const getHistogramData = (data: any[], column: string, bins: number = 10) => {
    const values = data
        .map(row => row[column])
        .filter(v => typeof v === 'number' && !isNaN(v)) as number[];

    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);

    if (min === max) return [{ bin: min, count: values.length }];

    const step = (max - min) / bins;
    const histogram = Array.from({ length: bins }, (_, i) => ({
        name: `${(min + i * step).toFixed(1)} - ${(min + (i + 1) * step).toFixed(1)}`,
        rangeStart: min + i * step,
        count: 0
    }));

    values.forEach(v => {
        const binIndex = Math.min(
            Math.floor((v - min) / step),
            bins - 1
        );
        histogram[binIndex].count++;
    });

    return histogram;
};

export const getCategoryCounts = (data: any[], column: string, limit: number = 10) => {
    const counts: Record<string, number> = {};
    data.forEach(row => {
        const val = row[column];
        if (val !== null && val !== undefined) {
            counts[String(val)] = (counts[String(val)] || 0) + 1;
        }
    });

    return Object.entries(counts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, limit);
};
