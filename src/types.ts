export type ColumnType = 'numeric' | 'categorical' | 'date' | 'text';

export interface ColumnMetadata {
    name: string;
    type: ColumnType;
    missingCount: number;
    uniqueCount: number;
    // Stats for numeric
    min?: number;
    max?: number;
    mean?: number;
    median?: number;
    stdDev?: number;
    q1?: number;
    q3?: number;
    outliers?: {
        count: number;
        indices: number[];
        lowerBound: number;
        upperBound: number;
    };
}

export interface Dataset {
    filename: string;
    rowCount: number;
    columns: ColumnMetadata[];
    data: any[]; // Raw data
}

export interface AnalysisResult {
    dataset: Dataset;
    correlationMatrix?: { variable1: string; variable2: string; correlation: number }[];
    distributions?: Record<string, { bin: string | number; count: number }[]>;
}
