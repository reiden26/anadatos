import React from 'react';
import {
    ComposedChart,
    YAxis,
    XAxis,
    Tooltip,
    ResponsiveContainer,
    ReferenceArea,
    ReferenceLine
} from 'recharts';
import type { ColumnMetadata } from '../../types';

interface BoxPlotProps {
    data: any[];
    column: ColumnMetadata;
}

export const BoxPlot: React.FC<BoxPlotProps> = ({ data, column }) => {
    if (!column.min || !column.max || !column.q1 || !column.q3 || column.median === undefined) return null;

    // Prepare outliers data
    const outliersData = column.outliers?.indices.map((idx) => ({
        y: column.name,
        x: data[idx][column.name] // Value on X axis
    })) || [];

    // Domain with some padding
    const minDomain = Math.min(column.min, ...outliersData.map(d => d.x as number));
    const maxDomain = Math.max(column.max, ...outliersData.map(d => d.x as number));
    const padding = (maxDomain - minDomain) * 0.1;

    return (
        <div className="h-[200px] w-full p-4 border rounded-xl bg-card">
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Box Plot & Outliers: {column.name}</h3>
            <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                    layout="vertical"
                    margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                    <XAxis
                        type="number"
                        domain={[minDomain - padding, maxDomain + padding]}
                        padding={{ left: 0, right: 0 }}
                    />
                    <YAxis dataKey="name" type="category" hide />
                    <Tooltip />

                    {/* Box (Q1 to Q3) */}
                    <ReferenceArea
                        x1={column.q1}
                        x2={column.q3}
                        y1={column.name} // Spans the full height effectively if category matches?
                        // Actually ReferenceArea with one axis category...
                        // Needs implicit Y.
                        // Since we have a single category, we can't easily limit Y height of ReferenceArea without numeric Y axis.
                        // Fallback: Use 'if' we can't control height.
                        // Actually, let's keep it simple: Use a Scatter point for outliers and ReferenceLines for box parts.
                        // BUT ReferenceArea spans full chart height if Y not specified.
                        stroke="hsl(var(--primary))"
                        strokeOpacity={0.3}
                        fill="hsl(var(--primary))"
                        fillOpacity={0.1}
                    />

                    {/* Median */}
                    <ReferenceLine x={column.median} stroke="hsl(var(--primary))" strokeWidth={3} />

                    {/* Whiskers (Min, Max) */}
                    <ReferenceLine x={column.min} stroke="hsl(var(--foreground))" strokeWidth={2} />
                    <ReferenceLine x={column.max} stroke="hsl(var(--foreground))" strokeWidth={2} />

                    {/* Connecting lines for whiskers - hard with ReferenceLine which spans full height */}
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
};
