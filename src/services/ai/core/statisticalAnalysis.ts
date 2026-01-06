import * as ss from 'simple-statistics';

export interface AdvancedStats {
    mean: number;
    median: number;
    mode: number[];
    stdDev: number;
    variance: number;
    coefficientOfVariation: number;
    range: number;
    iqr: number;
    skewness: number;
    kurtosis: number;
    percentiles: {
        p05: number;
        p25: number;
        p50: number;
        p75: number;
        p95: number;
    };
    isNormalDistribution: boolean;
}

export const calculateAdvancedStats = (data: number[]): AdvancedStats => {
    if (data.length < 2) {
        throw new Error("Insufficient data for statistical analysis");
    }

    const mean = ss.mean(data);
    const median = ss.median(data);
    const mode = Array.isArray(ss.mode(data)) ? ss.mode(data) : [ss.mode(data)];
    const stdDev = ss.standardDeviation(data);
    const variance = ss.variance(data);
    const min = ss.min(data);
    const max = ss.max(data);
    const range = max - min;
    const iqr = ss.interquartileRange(data);
    const coefficientOfVariation = mean !== 0 ? stdDev / Math.abs(mean) : 0;

    const skewness = ss.sampleSkewness(data);
    const kurtosis = ss.sampleKurtosis(data);

    // Simple normality test heuristic (could be improved with Shapiro-Wilk approximation)
    // For now, using skewness/kurtosis thresholds
    const isNormalDistribution = Math.abs(skewness) < 0.5 && Math.abs(kurtosis - 3) < 2;

    return {
        mean,
        median,
        mode: Array.isArray(mode) ? mode : [mode], // Ensure array
        stdDev,
        variance,
        coefficientOfVariation,
        range,
        iqr,
        skewness,
        kurtosis,
        percentiles: {
            p05: ss.quantile(data, 0.05),
            p25: ss.quantile(data, 0.25),
            p50: median,
            p75: ss.quantile(data, 0.75),
            p95: ss.quantile(data, 0.95),
        },
        isNormalDistribution
    };
};
