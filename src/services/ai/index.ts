import type { Dataset } from '../../../types';
import { calculateAdvancedStats } from './core/statisticalAnalysis';
import { detectTrend } from './core/patternDetection';
import { detectOutliersZScore, detectOutliersIQR } from './core/outlierDetection';
import { analyzeCorrelations } from './core/correlationAnalysis';
import { evaluateDataQuality } from './insights/dataQualityInsights';
import { analyzeDistribution } from './insights/distributionInsights';
import { generateInsightsFromStats } from './narrative/insightGenerator';
import { generateRecommendations } from './narrative/recommendationEngine';
import { buildReport } from './narrative/reportBuilder';
import type { AIReport } from './narrative/reportBuilder';

export const analyzeDatasetAdvanced = async (dataset: Dataset): Promise<AIReport> => {
    console.log("Starting Advanced Local AI Analysis...");

    // 1. Prepare Data
    const numericColumns = dataset.columns.filter(c => c.type === 'numeric').map(c => c.name);
    const numericData: Record<string, number[]> = {};

    numericColumns.forEach(col => {
        numericData[col] = dataset.data
            .map(row => row[col])
            .filter(v => typeof v === 'number' && !isNaN(v)) as number[];
    });

    // 2. Core Analysis
    const stats: Record<string, ReturnType<typeof calculateAdvancedStats>> = {};
    const outliers: Record<string, ReturnType<typeof detectOutliersZScore>> = {};
    const patterns: Record<string, ReturnType<typeof detectTrend>> = {};
    const distributions: ReturnType<typeof analyzeDistribution>[] = [];

    // Parallel-ish processing (sync for now, but broken down)
    for (const col of numericColumns) {
        const data = numericData[col];
        if (data.length > 0) {
            stats[col] = calculateAdvancedStats(data);
            outliers[col] = detectOutliersIQR(data); // Using IQR by default

            const trend = detectTrend(data);
            if (trend) patterns[col] = trend;

            distributions.push(analyzeDistribution(col, data));
        }
    }

    const correlations = analyzeCorrelations(numericData);

    // 3. Insights Analysis
    const quality = evaluateDataQuality(dataset);

    // 4. Narrative Generation
    const generatedInsights = generateInsightsFromStats(
        quality,
        distributions,
        correlations,
        outliers
    );

    const recommendations = generateRecommendations(quality, generatedInsights);

    // 5. Build Final Report
    return buildReport(
        quality,
        stats,
        correlations,
        patterns,
        generatedInsights,
        recommendations
    );
};
