import React, { useState } from 'react';
import { X, BarChart2, TrendingUp, ScatterChart } from 'lucide-react';
import type { ColumnMetadata } from '../../types';

interface CustomChartConfig {
    id: string;
    type: 'bar' | 'line' | 'scatter';
    xAxis: string;
    yAxis: string;
    title: string;
}

interface CustomChartModalProps {
    columns: ColumnMetadata[];
    onClose: () => void;
    onCreate: (config: CustomChartConfig) => void;
}

export const CustomChartModal: React.FC<CustomChartModalProps> = ({ columns, onClose, onCreate }) => {
    const [title, setTitle] = useState('');
    const [type, setType] = useState<'bar' | 'line' | 'scatter'>('bar');
    const [xAxis, setXAxis] = useState(columns[0]?.name || '');
    const [yAxis, setYAxis] = useState(columns.find(c => c.type === 'numeric')?.name || columns[0]?.name || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onCreate({
            id: Date.now().toString(),
            type,
            xAxis,
            yAxis,
            title: title || `${yAxis} vs ${xAxis}`
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Crear Gráfico Personalizado</h2>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Título del Gráfico</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ej. Ventas por Mes"
                            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        <button
                            type="button"
                            onClick={() => setType('bar')}
                            className={`flex flex-col items-center gap-2 p-3 rounded-md border ${type === 'bar' ? 'border-primary bg-primary/10 text-primary' : 'border-input hover:bg-accent'}`}
                        >
                            <BarChart2 className="h-5 w-5" />
                            <span className="text-xs">Barras</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('line')}
                            className={`flex flex-col items-center gap-2 p-3 rounded-md border ${type === 'line' ? 'border-primary bg-primary/10 text-primary' : 'border-input hover:bg-accent'}`}
                        >
                            <TrendingUp className="h-5 w-5" />
                            <span className="text-xs">Líneas</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('scatter')}
                            className={`flex flex-col items-center gap-2 p-3 rounded-md border ${type === 'scatter' ? 'border-primary bg-primary/10 text-primary' : 'border-input hover:bg-accent'}`}
                        >
                            <ScatterChart className="h-5 w-5" />
                            <span className="text-xs">Dispersión</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Eje X</label>
                            <select
                                value={xAxis}
                                onChange={(e) => setXAxis(e.target.value)}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                {columns.map(col => (
                                    <option key={col.name} value={col.name}>{col.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Eje Y</label>
                            <select
                                value={yAxis}
                                onChange={(e) => setYAxis(e.target.value)}
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                                {columns.map(col => (
                                    <option key={col.name} value={col.name}>{col.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
                    >
                        Crear Gráfico
                    </button>
                </form>
            </div>
        </div>
    );
};
