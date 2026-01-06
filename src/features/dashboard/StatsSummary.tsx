import React from 'react';
import type { ColumnMetadata } from '../../types';
import { Activity, FileText, Hash, AlertTriangle } from 'lucide-react';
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

    const stats = [
        {
            label: 'Total de Filas',
            value: rowCount.toLocaleString(),
            icon: Activity,
            color: 'text-blue-500',
        },
        {
            label: 'Filas con Outliers',
            value: totalOutliers.toLocaleString(),
            icon: AlertTriangle,
            color: 'text-red-500',
        },
        {
            label: 'Columnas Numéricas',
            value: typeCounts['numeric'] || 0,
            icon: Hash,
            color: 'text-green-500',
        },
        {
            label: 'Columnas Categóricas',
            value: typeCounts['categorical'] || 0,
            icon: FileText,
            color: 'text-orange-500',
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
                <div key={i} className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
                    <div className="flex items-center space-x-4">
                        <div className={cn("p-2 rounded-full bg-accent/50", stat.color)}>
                            <stat.icon className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                            <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
                        </div>
                    </div>
                </div>
            ))}

            {/* Export button removed from here to be placed in header */}
        </div>
    );
};
