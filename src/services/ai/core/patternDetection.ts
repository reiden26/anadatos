import * as ss from 'simple-statistics';

export interface Pattern {
    type: 'trend' | 'seasonality' | 'cyclical' | 'irregular' | 'spike' | 'drop';
    confidence: number;
    description: string;
    magnitude?: number;
}

export const detectTrend = (data: number[]): Pattern | null => {
    if (data.length < 10) return null;

    // Linear regression
    const coords = data.map((y, x) => [x, y]);
    const regression = ss.linearRegression(coords);
    const line = ss.linearRegressionLine(regression);
    const rSquared = ss.rSquared(coords, line);

    if (rSquared < 0.3) return null; // Weak correlation

    const slope = regression.m;
    if (Math.abs(slope) < 0.001) return null; // Flat

    const direction = slope > 0 ? "ascendente" : "descendente";
    const strength = rSquared > 0.7 ? "fuerte" : "moderada";

    return {
        type: 'trend',
        confidence: rSquared,
        description: `Tendencia ${strength} ${direction} detectada (R²=${rSquared.toFixed(2)})`,
        magnitude: slope
    };
};

export const detectSeasonality = (_data: number[]): Pattern | null => {
    // Basic heuristic: check for recurring peaks?
    // Without dates/period known, this is hard using just numbers.
    // Placeholder for now or advanced autocorrelation later.
    return null;
};
