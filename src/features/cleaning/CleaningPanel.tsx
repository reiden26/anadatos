import React, { useState } from 'react';
import { Eraser, CopyX, Sparkles } from 'lucide-react';
import type { Dataset } from '../../types';
import { cn } from '../../utils/cn';

interface CleaningPanelProps {
    dataset: Dataset;
    onClean: (operation: string, params?: any) => void;
    isProcessing: boolean;
}

export const CleaningPanel: React.FC<CleaningPanelProps> = ({ dataset, onClean, isProcessing }) => {

    // Determine status
    const missingCount = dataset.columns.reduce((acc, col) => acc + col.missingCount, 0);
    // Simple duplicate check (this is an approximation, real check happens in worker)
    // We won't pre-calculate duplicates here to avoid UI freeze, we just offer the action.

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                        <CopyX className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Eliminar Duplicados</h3>
                        <p className="text-sm text-muted-foreground">Borrar filas idénticas</p>
                    </div>
                </div>
                <button
                    onClick={() => onClean('REMOVE_DUPLICATES')}
                    disabled={isProcessing}
                    className="w-full inline-flex items-center justify-center rounded-md bg-secondary text-secondary-foreground hover:bg-secondary/80 h-9 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                >
                    Ejecutar Limpieza
                </button>
            </div>

            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400">
                        <Eraser className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Valores Nulos</h3>
                        <p className="text-sm text-muted-foreground">{missingCount.toLocaleString()} celdas vacías</p>
                    </div>
                </div>
                <div className="space-y-2">
                    <button
                        onClick={() => onClean('FILL_MISSING_MEAN')}
                        disabled={isProcessing || missingCount === 0}
                        className="w-full inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        Rellenar con Media (Numéricos)
                    </button>
                    <button
                        onClick={() => onClean('DROP_MISSING_ROWS')}
                        disabled={isProcessing || missingCount === 0}
                        className="w-full inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        Eliminar Filas Incompletas
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6 border-dashed opacity-50">
                <div className="flex items-center gap-4 mb-4">
                    <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500">
                        <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Normalización</h3>
                        <p className="text-sm text-muted-foreground">Próximamente</p>
                    </div>
                </div>
                <button disabled className="w-full inline-flex items-center justify-center rounded-md bg-muted text-muted-foreground h-9 px-4 py-2 text-sm font-medium">
                    No Disponible
                </button>
            </div>
        </div>
    );
};
