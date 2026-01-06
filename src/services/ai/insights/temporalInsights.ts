import { detectTrend } from '../core/patternDetection';

export interface TemporalInsight {
    timeRange: { start: string; end: string; durationDays: number };
    trend: string | null;
    seasonality: string | null;
}

export const analyzeTemporal = (
    dates: Date[],
    values: number[]
): TemporalInsight => {
    if (dates.length < 2) {
        return {
            timeRange: { start: '', end: '', durationDays: 0 },
            trend: null,
            seasonality: null
        };
    }

    // Sort by date
    const combined = dates.map((d, i) => ({ date: d, val: values[i] }))
        .sort((a, b) => a.date.getTime() - b.date.getTime());

    const sortedDates = combined.map(c => c.date);
    const sortedValues = combined.map(c => c.val);

    const start = sortedDates[0];
    const end = sortedDates[sortedDates.length - 1];
    const durationDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);

    // Detect trend using numeric values (assuming uniform interval approximation or just general direction)
    const pattern = detectTrend(sortedValues);

    return {
        timeRange: {
            start: start.toLocaleDateString(),
            end: end.toLocaleDateString(),
            durationDays: Math.round(durationDays)
        },
        trend: pattern ? pattern.description : "Sin tendencia clara detectada.",
        seasonality: null // Too complex for now
    };
};
