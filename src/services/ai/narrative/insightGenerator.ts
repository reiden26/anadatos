import type { DataQualityReport } from '../insights/dataQualityInsights';
import type { DistributionInsight } from '../insights/distributionInsights';
import type { CorrelationResult } from '../core/correlationAnalysis';
import type { OutlierInfo } from '../core/outlierDetection';

export interface GeneratedInsight {
    title: string;
    description: string;
    type: 'quality' | 'distribution' | 'correlation' | 'anomaly' | 'trend';
    severity: 'info' | 'warning' | 'critical';
    score: number; // 0-100 relevance
}

export const generateInsightsFromStats = (
    quality: DataQualityReport,
    distributions: DistributionInsight[],
    correlations: CorrelationResult[],
    outliers: Record<string, OutlierInfo>
): GeneratedInsight[] => {
    const insights: GeneratedInsight[] = [];

    // 1. Quality Insights
    if (quality.score < 70) {
        insights.push({
            title: 'Problemas de Calidad de Datos',
            description: `Se detectó una calidad de datos baja (${quality.score}/100). ${quality.recommendations[0] || 'Revise valores nulos.'}`,
            type: 'quality',
            severity: 'critical',
            score: 95
        });
    }

    // 2. Distribution Insights
    distributions.forEach(dist => {
        if (dist.type === 'skewed') {
            insights.push({
                title: `Distribución Sesgada en ${dist.column}`,
                description: dist.description,
                type: 'distribution',
                severity: 'info',
                score: 50
            });
        }
    });

    // 3. Correlation Insights
    correlations.forEach(corr => {
        if (corr.strength === 'strong') {
            const relationship = corr.correlation > 0 ? "positiva" : "negativa";
            insights.push({
                title: `Correlación Fuerte detectada`,
                description: `Existe una relación ${relationship} fuerte (${corr.correlation.toFixed(2)}) entre "${corr.column1}" y "${corr.column2}".`,
                type: 'correlation',
                severity: 'info',
                score: 80
            });
        }
    });

    // 4. Outlier Insights
    Object.entries(outliers).forEach(([col, info]) => {
        if (info.count > 0 && info.count / 100 > 0.05) { // More than 5% outliers
            insights.push({
                title: `Altos Valores Atípicos en ${col}`,
                description: `Se detectaron ${info.count} valores atípicos en "${col}". Esto podría afectar promedios y modelos predictivos.`,
                type: 'anomaly',
                severity: 'warning',
                score: 85
            });
        }
    });

    return insights.sort((a, b) => b.score - a.score);
};
