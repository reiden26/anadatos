import * as ss from 'simple-statistics';

export interface CorrelationResult {
    column1: string;
    column2: string;
    correlation: number;
    strength: 'strong' | 'moderate' | 'weak' | 'none';
    direction: 'positive' | 'negative' | 'neutral';
}

export const analyzeCorrelations = (
    data: Record<string, number[]> // columnar data
): CorrelationResult[] => {
    const columns = Object.keys(data);
    const results: CorrelationResult[] = [];

    for (let i = 0; i < columns.length; i++) {
        for (let j = i + 1; j < columns.length; j++) {
            const col1 = columns[i];
            const col2 = columns[j];
            const val1 = data[col1];
            const val2 = data[col2];

            // Ensure matching lengths (they should match if from same dataset)
            // Clean nulls/NaNs by index matching? 
            // Ideally data passed here is already cleaned numeric arrays of same length.
            // If not, we might crash. Assuming aligned arrays.

            if (val1.length !== val2.length || val1.length < 5) continue;

            const correlation = ss.sampleCorrelation(val1, val2);

            if (isNaN(correlation)) continue;

            let strength: CorrelationResult['strength'] = 'none';
            const absCorr = Math.abs(correlation);
            if (absCorr > 0.7) strength = 'strong';
            else if (absCorr > 0.4) strength = 'moderate';
            else if (absCorr > 0.2) strength = 'weak';

            if (strength === 'none') continue; // Skip noise

            results.push({
                column1: col1,
                column2: col2,
                correlation,
                strength,
                direction: correlation > 0 ? 'positive' : 'negative'
            });
        }
    }

    return results.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));
};
