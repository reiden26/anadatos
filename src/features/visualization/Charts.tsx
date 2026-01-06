import React, { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';
import type { ColumnMetadata } from '../../types';
import { getHistogramData, getCategoryCounts } from '../../utils/csvProcessor';

interface ChartProps {
    data: any[];
    column: ColumnMetadata;
}

export const NumericHistogram: React.FC<ChartProps> = ({ data, column }) => {
    const histogramData = useMemo(() => {
        return getHistogramData(data, column.name);
    }, [data, column]);

    return (
        <div className="h-[300px] w-full p-4 border rounded-xl bg-card">
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Distribución: {column.name}</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10 }}
                        interval={0}
                        angle={-20}
                        textAnchor="end"
                        height={50}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                        cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export const CategoricalBar: React.FC<ChartProps> = ({ data, column }) => {
    const chartData = useMemo(() => {
        return getCategoryCounts(data, column.name);
    }, [data, column]);

    return (
        <div className="h-[300px] w-full p-4 border rounded-xl bg-card">
            <h3 className="mb-4 text-sm font-medium text-muted-foreground">Categorías Principales: {column.name}</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={true} vertical={false} />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis
                        dataKey="name"
                        type="category"
                        width={80}
                        tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                        cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--secondary))" radius={[0, 4, 4, 0]}>
                        {chartData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "hsl(var(--primary))" : "hsl(var(--secondary))"} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
