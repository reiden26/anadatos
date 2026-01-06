import type { AdvancedStats } from '../core/statisticalAnalysis';
import type { DataQualityReport } from '../insights/dataQualityInsights';
import type { Pattern } from '../core/patternDetection';
import type { GeneratedInsight } from './insightGenerator';
import type { Recommendation } from './recommendationEngine';
import type { CorrelationResult } from '../core/correlationAnalysis';

export interface AIReport {
    summary: string;
    quality: DataQualityReport;
    stats: Record<string, AdvancedStats>;
    correlations: CorrelationResult[];
    patterns: Record<string, Pattern>;
    insights: GeneratedInsight[];
    recommendations: Recommendation[];
    timestamp: Date;
}

export const buildReport = (
    quality: DataQualityReport,
    stats: Record<string, AdvancedStats>,
    correlations: CorrelationResult[],
    patterns: Record<string, Pattern>,
    insights: GeneratedInsight[],
    recommendations: Recommendation[]
): AIReport => {

    // Generate executive summary
    const criticalIssues = insights.filter(i => i.severity === 'critical').length;
    const qualityDesc = quality.score > 80 ? 'alta' : quality.score > 50 ? 'media' : 'baja';

    let summary = `Análisis generado el ${new Date().toLocaleDateString()}. `;
    summary += `El dataset presenta una calidad ${qualityDesc} (${quality.score}/100). `;

    if (criticalIssues > 0) {
        summary += `Se detectaron ${criticalIssues} problemas críticos que requieren atención inmediata. `;
    } else {
        summary += `No se encontraron problemas críticos. `;
    }

    if (correlations.length > 0) {
        summary += `Se identificaron ${correlations.length} correlaciones significativas entre variables. `;
    }

    return {
        summary,
        quality,
        stats,
        correlations,
        patterns,
        insights,
        recommendations,
        timestamp: new Date()
    };
};
