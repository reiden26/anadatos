import { calculateAdvancedStats, type AdvancedStats } from '../core/statisticalAnalysis';

export interface DistributionInsight {
    column: string;
    type: 'normal' | 'skewed' | 'uniform' | 'unknown';
    description: string;
    stats: AdvancedStats;
}

export const analyzeDistribution = (
    columnName: string,
    data: number[]
): DistributionInsight => {
    const stats = calculateAdvancedStats(data);
    let type: DistributionInsight['type'] = 'unknown';
    let description = '';

    if (stats.isNormalDistribution) {
        type = 'normal';
        description = `La columna "${columnName}" sigue una distribución aproximadamente normal (Campana de Gauss).`;
    } else if (Math.abs(stats.skewness) > 1) {
        type = 'skewed';
        const direction = stats.skewness > 0 ? "la derecha" : "la izquierda";
        description = `Distribución sesgada hacia ${direction} (Skewness: ${stats.skewness.toFixed(2)}).`;
    } else if (stats.kurtosis < -1.2) {
        type = 'uniform';
        description = `Distribución plana (platicúrtica), sugiriendo uniformidad en los datos.`;
    } else {
        description = `Distribución irregular con curtosis de ${stats.kurtosis.toFixed(2)}.`;
    }

    return {
        column: columnName,
        type,
        description,
        stats
    };
};
