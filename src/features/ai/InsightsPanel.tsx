import React, { useState } from 'react';
import { Lightbulb, Sparkles, AlertTriangle, TrendingUp, CheckCircle, BarChart3, Fingerprint } from 'lucide-react';
import { analyzeDatasetAdvanced } from '../../services/ai';
import type { AIReport } from '../../services/ai/narrative/reportBuilder';
import type { Dataset } from '../../types';
import { cn } from '../../utils/cn';

interface InsightsPanelProps {
    dataset: Dataset;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ dataset }) => {
    const [report, setReport] = useState<AIReport | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        try {
            // Use the new Advanced AI Engine
            const results = await analyzeDatasetAdvanced(dataset);
            setReport(results);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return "text-destructive border-destructive/50 bg-destructive/10";
            case 'warning': return "text-orange-500 border-orange-500/50 bg-orange-500/10";
            default: return "text-blue-500 border-blue-500/50 bg-blue-500/10";
        }
    };

    return (
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        Análisis Inteligente (v2.0)
                    </h2>
                    {!report && (
                        <button
                            onClick={handleGenerate}
                            disabled={isLoading}
                            className={cn(
                                "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                                "bg-purple-600 text-white shadow hover:bg-purple-700",
                                "h-9 px-4 py-2"
                            )}
                        >
                            {isLoading ? (
                                <span className="flex items-center gap-2">
                                    <span className="h-4 w-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                                    Analizando Datos...
                                </span>
                            ) : (
                                "Ejecutar Análisis Completo"
                            )}
                        </button>
                    )}
                </div>

                {report && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {/* Executive Summary */}
                        <div className="bg-muted p-4 rounded-lg border border-border">
                            <h3 className="font-medium mb-2 flex items-center gap-2">
                                <Fingerprint className="h-4 w-4" />
                                Resumen Ejecutivo
                            </h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {report.summary}
                            </p>
                        </div>

                        {/* Data Quality & Stats Grid */}
                        <div className="grid gap-4 md:grid-cols-2">
                            {/* Quality Score */}
                            <div className="p-4 rounded-lg border border-border bg-card relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <CheckCircle className="h-24 w-24" />
                                </div>
                                <h3 className="text-sm font-medium text-muted-foreground mb-1">Calidad del Dataset</h3>
                                <div className="flex items-end gap-2">
                                    <span className={cn(
                                        "text-4xl font-bold",
                                        report.quality.score > 80 ? "text-green-500" : report.quality.score > 50 ? "text-orange-500" : "text-red-500"
                                    )}>
                                        {report.quality.score}/100
                                    </span>
                                    <span className="text-sm text-muted-foreground mb-1">Puntos</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">
                                    {report.quality.recommendations[0] || "Datos consistentes."}
                                </p>
                            </div>

                            {/* Correlations Count */}
                            <div className="p-4 rounded-lg border border-border bg-card">
                                <h3 className="text-sm font-medium text-muted-foreground mb-1">Correlaciones Detectadas</h3>
                                <div className="text-3xl font-bold">{report.correlations.length}</div>
                                <p className="text-xs text-muted-foreground mt-1">Relaciones significativas entre variables.</p>
                            </div>
                        </div>

                        {/* Recommendations */}
                        {report.recommendations.length > 0 && (
                            <div>
                                <h3 className="font-medium mb-3 flex items-center gap-2">
                                    <Lightbulb className="h-4 w-4 text-yellow-500" />
                                    Recomendaciones Accionables
                                </h3>
                                <div className="grid gap-3">
                                    {report.recommendations.map((rec, i) => (
                                        <div key={i} className="flex items-start gap-3 p-3 rounded-md bg-yellow-500/5 border border-yellow-500/20">
                                            <div className="mt-0.5"><Lightbulb className="h-4 w-4 text-yellow-600" /></div>
                                            <div>
                                                <p className="font-medium text-sm text-yellow-900 dark:text-yellow-200">{rec.action}</p>
                                                <p className="text-xs text-muted-foreground">{rec.reason} (Prioridad: {rec.priority})</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Detailed Insights List */}
                        <div>
                            <h3 className="font-medium mb-3 flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-blue-500" />
                                Hallazgos Detallados
                            </h3>
                            <div className="grid gap-3">
                                {report.insights.map((insight, i) => (
                                    <div key={i} className={cn("p-3 rounded-md border text-sm flex gap-3", getSeverityColor(insight.severity))}>
                                        <div className="mt-0.5">
                                            {insight.type === 'anomaly' ? <AlertTriangle className="h-4 w-4" /> :
                                                insight.type === 'correlation' ? <TrendingUp className="h-4 w-4" /> :
                                                    <Sparkles className="h-4 w-4" />}
                                        </div>
                                        <div>
                                            <p className="font-medium">{insight.title}</p>
                                            <p className="opacity-90">{insight.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {!report && !isLoading && (
                    <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                        <Sparkles className="h-8 w-8 mx-auto mb-3 opacity-20" />
                        <p className="font-medium">Motor de Inteligencia Local Listo</p>
                        <p className="text-sm">Haz clic en generar para ejecutar algoritmos de clustering, detección de outliers y análisis estadístico.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
