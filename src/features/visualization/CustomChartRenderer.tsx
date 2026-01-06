import React from 'react';
import {
    BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface CustomChartConfig {
    id: string;
    type: 'bar' | 'line' | 'scatter';
    xAxis: string;
    yAxis: string;
    title: string;
}

interface CustomChartRendererProps {
    config: CustomChartConfig;
    data: any[];
}

export const CustomChartRenderer: React.FC<CustomChartRendererProps> = ({ config, data }) => {
    // Limit data points for performance if scatter/line
    const chartData = data.slice(0, 500);

    return (
        <div className="h-[300px] w-full p-4 border rounded-xl bg-card">
            <h3 className="mb-4 text-sm font-medium">{config.title}</h3>
            <ResponsiveContainer width="100%" height="100%">
                {config.type === 'bar' ? (
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey={config.xAxis} />
                        <YAxis dataKey={config.yAxis} />
                        <Tooltip />
                        <Bar dataKey={config.yAxis} fill="hsl(var(--primary))" />
                    </BarChart>
                ) : config.type === 'line' ? (
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis dataKey={config.xAxis} />
                        <YAxis dataKey={config.yAxis} />
                        <Tooltip />
                        <Line type="monotone" dataKey={config.yAxis} stroke="hsl(var(--primary))" dot={false} />
                    </LineChart>
                ) : (
                    <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                        <XAxis type="number" dataKey={config.xAxis} name={config.xAxis} />
                        <YAxis type="number" dataKey={config.yAxis} name={config.yAxis} />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Scatter data={chartData} fill="hsl(var(--primary))" />
                    </ScatterChart>
                )}
            </ResponsiveContainer>
        </div>
    );
};
