import type { DataQualityReport } from '../insights/dataQualityInsights';
import type { GeneratedInsight } from './insightGenerator';

export interface Recommendation {
    action: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
}

export const generateRecommendations = (
    quality: DataQualityReport,
    insights: GeneratedInsight[]
): Recommendation[] => {
    const recs: Recommendation[] = [];

    // Quality Recommendations
    if (quality.completeness.missingPercentage > 5) {
        recs.push({
            action: 'Imputar valores faltantes',
            reason: `El ${quality.completeness.missingPercentage.toFixed(1)}% de los datos son nulos.`,
            priority: 'high'
        });
    }

    // Insight-based Recommendations
    const anomalyInsights = insights.filter(i => i.type === 'anomaly');
    if (anomalyInsights.length > 0) {
        recs.push({
            action: 'Investigar outliers',
            reason: 'Se detectaron columnas con >5% de valores atípicos.',
            priority: 'medium'
        });
    }

    const skewInsights = insights.filter(i => i.type === 'distribution' && i.description.includes('sesgada'));
    if (skewInsights.length > 0) {
        recs.push({
            action: 'Aplicar transformación logarítmica',
            reason: 'Varias columnas tienen distribución sesgada, lo cual puede afectar análisis estadísticos.',
            priority: 'medium'
        });
    }

    if (recs.length === 0) {
        recs.push({
            action: 'Explorar correlaciones',
            reason: 'La calidad de datos es buena. Intenta crear gráficos de dispersión.',
            priority: 'low'
        });
    }

    return recs;
};
