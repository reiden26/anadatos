import React, { useMemo } from 'react';
import type { ColumnMetadata } from '../../types';
import { NumericHistogram, CategoricalBar } from './Charts';
import { BoxPlot } from './BoxPlot';
import { CorrelationMatrix } from './CorrelationMatrix';
import { BarChart, Grid, AlertTriangle } from 'lucide-react';

interface VisualizationSectionProps {
    data: any[];
    columns: ColumnMetadata[];
}

export const VisualizationSection: React.FC<VisualizationSectionProps> = ({ data, columns }) => {
    const numericColumns = useMemo(() => columns.filter(c => c.type === 'numeric'), [columns]);
    const categoricalColumns = useMemo(() => columns.filter(c => c.type === 'categorical'), [columns]);

    // Select top 3 interesting columns to show initially
    const featuredNumeric = numericColumns.slice(0, 3);
    const featuredCategorical = categoricalColumns.slice(0, 3);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-4">
                    <BarChart className="h-6 w-6" />
                    Distribuciones
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {featuredNumeric.map(col => (
                        <NumericHistogram key={col.name} data={data} column={col} />
                    ))}
                    {featuredCategorical.map(col => (
                        <CategoricalBar key={col.name} data={data} column={col} />
                    ))}
                </div>
                {(featuredNumeric.length === 0 && featuredCategorical.length === 0) && (
                    <p className="text-muted-foreground">No se encontraron columnas numéricas o categóricas adecuadas para visualizar.</p>
                )}
            </div>

            {numericColumns.some(c => (c.outliers?.count || 0) > 0) && (
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-4">
                        <AlertTriangle className="h-6 w-6 text-orange-500" />
                        Análisis de Outliers
                    </h2>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {numericColumns.filter(c => (c.outliers?.count || 0) > 0).slice(0, 3).map(col => (
                            <BoxPlot key={col.name} data={data} column={col} />
                        ))}
                    </div>
                </div>
            )}

            {numericColumns.length >= 2 && (
                <div>
                    <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2 mb-4">
                        <Grid className="h-6 w-6" />
                        Correlaciones
                    </h2>
                    <CorrelationMatrix data={data} columns={columns} />
                </div>
            )}
        </div>
    );
};
