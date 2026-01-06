import React from 'react';
import type { ColumnMetadata } from '../../types';
import { cn } from '../../utils/cn';

interface StatsSummaryProps {
    columns: ColumnMetadata[];
    rowCount: number;
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ columns, rowCount }) => {

    const typeCounts = columns.reduce((acc, col) => {
        acc[col.type] = (acc[col.type] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const totalOutliers = columns.reduce((acc, col) => acc + (col.outliers?.count || 0), 0);

    // Using standard names for the icons. The user should place these in public/icons/
    const stats = [
        {
            label: 'Total de Filas',
            value: rowCount.toLocaleString(),
            iconPath: '/icons/total_filas.png',
            color: 'bg-blue-500/10',
        },
        {
            label: 'Filas con Outliers',
            value: totalOutliers.toLocaleString(),
            iconPath: '/icons/outliers.png',
            color: 'bg-red-500/10',
        },
        {
            label: 'Columnas Numéricas',
            value: typeCounts['numeric'] || 0,
            iconPath: '/icons/numericas.png',
            color: 'bg-green-500/10',
        },
        {
            label: 'Columnas Categóricas',
            value: typeCounts['categorical'] || 0,
            iconPath: '/icons/categoricas.png',
            color: 'bg-orange-500/10',
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
                <div key={i} className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-center space-x-4">
                        <div className={cn("p-3 rounded-full flex items-center justify-center w-12 h-12", stat.color)}>
                            <img
                                src={stat.iconPath}
                                alt={stat.label}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                    // Fallback if image not found
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.parentElement!.innerText = 'Img?';
                                }}
                            />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
