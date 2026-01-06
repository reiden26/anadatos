export interface CategoricalInsight {
    uniqueValues: number;
    topCategory: string;
    topCategoryPercentage: number;
    diversityScore: number; // 0 to 1 (normalized entropy)
    imbalanceWarning: boolean;
}

export const analyzeCategorical = (values: string[]): CategoricalInsight => {
    const counts: Record<string, number> = {};
    let total = 0;

    values.forEach(v => {
        if (!v) return;
        const val = String(v);
        counts[val] = (counts[val] || 0) + 1;
        total++;
    });

    if (total === 0) return {
        uniqueValues: 0,
        topCategory: '',
        topCategoryPercentage: 0,
        diversityScore: 0,
        imbalanceWarning: false
    };

    const uniqueValues = Object.keys(counts).length;
    let maxCount = 0;
    let topCategory = '';

    Object.entries(counts).forEach(([key, count]) => {
        if (count > maxCount) {
            maxCount = count;
            topCategory = key;
        }
    });

    const topCategoryPercentage = (maxCount / total) * 100;

    // Calculate Shannon Entropy roughly
    let entropy = 0;
    Object.values(counts).forEach(count => {
        const p = count / total;
        entropy -= p * Math.log2(p);
    });

    const maxEntropy = uniqueValues > 1 ? Math.log2(uniqueValues) : 1;
    const diversityScore = uniqueValues > 1 ? entropy / maxEntropy : 0;

    return {
        uniqueValues,
        topCategory,
        topCategoryPercentage,
        diversityScore,
        imbalanceWarning: topCategoryPercentage > 80 // Warning if one category dominates > 80%
    };
};
