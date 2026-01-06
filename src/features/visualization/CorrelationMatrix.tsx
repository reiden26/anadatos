import React, { useMemo } from 'react';
import { ResponsiveContainer, ScatterChart, XAxis, YAxis, ZAxis, Tooltip, Scatter, Cell } from 'recharts';
import { calculateCorrelations } from '../../utils/csvProcessor';
import type { ColumnMetadata } from '../../types';


interface CorrelationMatrixProps {
    data: any[];
    columns: ColumnMetadata[];
}

export const CorrelationMatrix: React.FC<CorrelationMatrixProps> = ({ data, columns }) => {
    const correlations = useMemo(() => {
        return calculateCorrelations(data, columns);
    }, [data, columns]);

    const numericColumns = useMemo(() => columns.filter(c => c.type === 'numeric'), [columns]);

    if (numericColumns.length < 2) return null;

    // Transform correlations for scatter plot (simulating heatmap)
    // X = col1 index, Y = col2 index, Z = correlation
    const chartData = correlations.map(c => {
        const xIndex = numericColumns.findIndex(col => col.name === c.variable1);
        const yIndex = numericColumns.findIndex(col => col.name === c.variable2);
        return {
            x: xIndex,
            y: yIndex,
            z: c.correlation,
            ...c
        };
    });

    // Add self-correlations (diagonal)
    numericColumns.forEach((col, i) => {
        chartData.push({
            x: i,
            y: i,
            z: 1,
            variable1: col.name,
            variable2: col.name,
            correlation: 1
        });
    });

    // Mirror the data for full matrix
    const fullData = [...chartData, ...chartData.filter(d => d.x !== d.y).map(d => ({
        ...d,
        x: d.y,
        y: d.x
    }))];

    const getColor = (value: number) => {
        // -1 (red) -> 0 (white) -> 1 (blue)

        // Simple logic: strong positive = blue, strong negative = red
        if (value > 0) return `rgba(59, 130, 246, ${Math.abs(value)})`; // blue
        return `rgba(239, 68, 68, ${Math.abs(value)})`; // red
    };

    return (
        <div className="h-[400px] w-full p-4 border rounded-xl bg-card">
            <h3 className="mb-4 text-lg font-medium">Correlation Matrix</h3>
            <ResponsiveContainer width="100%" height="100%">
                <ScatterChart
                    margin={{ top: 20, right: 20, bottom: 20, left: 100 }}
                >
                    <XAxis
                        type="number"
                        dataKey="x"
                        name="x"
                        domain={[0, numericColumns.length - 1]}
                        tickCount={numericColumns.length}
                        tickFormatter={(i) => numericColumns[i]?.name.substring(0, 10) || ''}
                        interval={0}
                    />
                    <YAxis
                        type="number"
                        dataKey="y"
                        name="y"
                        domain={[0, numericColumns.length - 1]}
                        tickCount={numericColumns.length}
                        tickFormatter={(i) => numericColumns[i]?.name.substring(0, 10) || ''}
                        interval={0}
                        orientation="left"
                    />
                    <ZAxis type="number" dataKey="z" range={[500, 500]} />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ payload }) => {
                            if (payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                    <div className="p-2 border rounded bg-popover text-popover-foreground shadow-sm text-sm">
                                        <p>{data.variable1} vs {data.variable2}</p>
                                        <p className="font-bold">Correlation: {data.correlation.toFixed(3)}</p>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                    <Scatter data={fullData} shape="square">
                        {fullData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getColor(entry.z)} />
                        ))}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
};
