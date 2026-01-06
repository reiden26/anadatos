import React, { useState } from 'react';
import { Download, ChevronDown, FileJson, FileSpreadsheet, FileText, Database, FileType } from 'lucide-react';
import { exportToExcel, exportToPDF, exportToSQL } from '../../utils/exportUtils';
import type { Dataset } from '../../types';

interface ExportButtonProps {
    data: any[]; // Kept for legacy compatibility if needed
    filename: string;
    dataset?: Dataset; // Added full dataset prop for advanced exports
}

export const ExportButton: React.FC<ExportButtonProps> = ({ data, filename, dataset }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleExportJSON = () => {
        const analysis = {
            data: data.slice(0, 100), // Sample
            exportedAt: new Date().toISOString(),
            source: filename
        };
        const jsonString = JSON.stringify(analysis, null, 2);
        const url = URL.createObjectURL(new Blob([jsonString], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `analysis_${filename.replace('.csv', '')}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setIsOpen(false);
    };

    const handleExportCSV = () => {
        // Simple CSV regeneration
        if (data.length === 0) return;
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName])).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        setIsOpen(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 gap-2"
            >
                <Download className="h-4 w-4" />
                Exportar
                <ChevronDown className="h-4 w-4" />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none animate-in fade-in zoom-in-95 z-50">
                    <button
                        onClick={handleExportCSV}
                        className="flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                    >
                        <FileType className="mr-2 h-4 w-4" />
                        <span>CSV (Original)</span>
                    </button>
                    <button
                        onClick={handleExportJSON}
                        className="flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                    >
                        <FileJson className="mr-2 h-4 w-4" />
                        <span>JSON (Resumen)</span>
                    </button>

                    {dataset && (
                        <>
                            <div className="h-px bg-muted my-1" />
                            <button
                                onClick={() => { exportToExcel(dataset); setIsOpen(false); }}
                                className="flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                            >
                                <FileSpreadsheet className="mr-2 h-4 w-4" />
                                <span>Excel (.xlsx)</span>
                            </button>

                            {/* PDF Export with Submenu Logic */}
                            <div className="px-2 py-1.5">
                                <div className="flex items-center text-sm font-medium mb-2">
                                    <FileText className="mr-2 h-4 w-4" />
                                    <span>Reporte PDF</span>
                                </div>
                                <div className="pl-6 space-y-2">
                                    <div className="text-xs text-muted-foreground mb-1">Filas a incluir:</div>
                                    <div className="flex flex-col gap-1">
                                        <button
                                            onClick={() => { exportToPDF(dataset, 50); setIsOpen(false); }}
                                            className="text-left text-xs hover:bg-accent p-1 rounded"
                                        >
                                            • Primeras 50 filas
                                        </button>
                                        <button
                                            onClick={() => { exportToPDF(dataset, 1000); setIsOpen(false); }}
                                            className="text-left text-xs hover:bg-accent p-1 rounded"
                                        >
                                            • Primeras 1000 filas
                                        </button>
                                        <button
                                            onClick={() => { exportToPDF(dataset, dataset.rowCount); setIsOpen(false); }}
                                            className="text-left text-xs hover:bg-accent p-1 rounded font-medium text-primary"
                                        >
                                            • Todo ({dataset.rowCount.toLocaleString()})
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => { exportToSQL(dataset); setIsOpen(false); }}
                                className="flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                            >
                                <Database className="mr-2 h-4 w-4" />
                                <span>SQL Insert</span>
                            </button>
                        </>
                    )}
                </div>
            )}

            {/* Backdrop to close */}
            {isOpen && (
                <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setIsOpen(false)} />
            )}
        </div>
    );
};
