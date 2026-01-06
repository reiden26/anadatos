import * as ss from 'simple-statistics';

export interface OutlierInfo {
    indices: number[];
    count: number;
    method: 'iqr' | 'zscore';
    lowerBound?: number;
    upperBound?: number;
}

export const detectOutliersZScore = (data: number[], threshold: number = 3): OutlierInfo => {
    if (data.length < 5) return { indices: [], count: 0, method: 'zscore' };

    const mean = ss.mean(data);
    const stdDev = ss.standardDeviation(data);

    if (stdDev === 0) return { indices: [], count: 0, method: 'zscore' };

    const indices: number[] = [];
    data.forEach((value, index) => {
        const zScore = Math.abs((value - mean) / stdDev);
        if (zScore > threshold) {
            indices.push(index);
        }
    });

    return {
        indices,
        count: indices.length,
        method: 'zscore'
    };
};

export const detectOutliersIQR = (data: number[]): OutlierInfo => {
    if (data.length < 5) return { indices: [], count: 0, method: 'iqr' };

    const q1 = ss.quantile(data, 0.25);
    const q3 = ss.quantile(data, 0.75);
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const indices: number[] = [];
    data.forEach((value, index) => {
        if (value < lowerBound || value > upperBound) {
            indices.push(index);
        }
    });

    return {
        indices,
        count: indices.length,
        method: 'iqr',
        lowerBound,
        upperBound
    };
};
