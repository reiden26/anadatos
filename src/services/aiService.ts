import type { Dataset } from '../types';

export interface AIInsight {
    type: 'trend' | 'anomaly' | 'recommendation';
    title: string;
    description: string;
}

export const generateInsights = async (dataset: Dataset): Promise<AIInsight[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const insights: AIInsight[] = [];

    // Simple heuristic-based "AI" (Mock)

    // 1. Analyze trends in numeric columns
    const numericCols = dataset.columns.filter(c => c.type === 'numeric');
    if (numericCols.length > 0) {
        const col = numericCols[0];
        insights.push({
            type: 'trend',
            title: `Distribución de ${col.name}`,
            description: `La columna ${col.name} tiene un promedio de ${col.mean?.toFixed(2)} y una desviación estándar de ${col.stdDev?.toFixed(2)}. Esto sugiere una variabilidad moderada en los datos.`
        });
    }

    // 2. Detect missing data
    const colsWithMissing = dataset.columns.filter(c => c.missingCount > 0);
    if (colsWithMissing.length > 0) {
        insights.push({
            type: 'anomaly',
            title: 'Datos Faltantes Detectados',
            description: `Se detectaron valores nulos en ${colsWithMissing.length} columnas. Considere limpiar estos datos para mejorar la precisión del análisis.`
        });
    } else {
        insights.push({
            type: 'recommendation',
            title: 'Calidad de Datos Alta',
            description: `No se detectaron valores nulos. El dataset está limpio y listo para análisis avanzados.`
        });
    }

    // 3. Categorical insights
    const catCols = dataset.columns.filter(c => c.type === 'categorical');
    if (catCols.length > 0) {
        insights.push({
            type: 'recommendation',
            title: `Análisis de Segmentación`,
            description: `La columna ${catCols[0].name} es una buena candidata para agrupar los datos y descubrir patrones por categoría.`
        });
    }

    return insights;
};
