import type { Dataset } from '../../../types';

export interface DataQualityReport {
    score: number;
    completeness: {
        score: number;
        missingPercentage: number;
        columnsWithIssues: string[];
    };
    consistency: {
        score: number;
        issues: string[];
    };
    recommendations: string[];
}

export const evaluateDataQuality = (dataset: Dataset): DataQualityReport => {
    let missingCount = 0;
    const totalCells = dataset.rowCount * dataset.columns.length;
    const columnsWithIssues: string[] = [];

    dataset.columns.forEach(col => {
        missingCount += col.missingCount;
        if (col.missingCount > 0) {
            columnsWithIssues.push(col.name);
        }
    });

    const missingPercentage = (missingCount / totalCells) * 100;
    const completenessScore = Math.max(0, 100 - missingPercentage * 2); // Penalize 2x for missing

    // Consistency heuristic: Check for mixed types or weird formatting
    // For now, simple check based on unique count vs row count for "ID" like columns?
    // Or just assume 100 if parsing succeeded without errors.
    const consistencyScore = 95;

    const overallScore = (completenessScore * 0.7) + (consistencyScore * 0.3);

    const recommendations: string[] = [];
    if (missingPercentage > 5) {
        recommendations.push(`Considera imputar valores faltantes (usando la media/mediana) para las columnas: ${columnsWithIssues.slice(0, 3).join(', ')}.`);
    }
    if (missingPercentage > 20) {
        recommendations.push("La calidad de los datos es baja debido a la gran cantidad de valores nulos. Los análisis podrían estar sesgados.");
    }
    if (overallScore > 90) {
        recommendations.push("¡Excelente calidad de datos! No se requieren acciones de limpieza mayores.");
    }

    return {
        score: Math.round(overallScore),
        completeness: {
            score: Math.round(completenessScore),
            missingPercentage,
            columnsWithIssues
        },
        consistency: {
            score: consistencyScore,
            issues: []
        },
        recommendations
    };
};
