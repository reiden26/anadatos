import React, { useState } from 'react';
import { Lightbulb, Sparkles, AlertTriangle, TrendingUp } from 'lucide-react';
import { generateInsights, type AIInsight } from '../../services/aiService';
import type { Dataset } from '../../types';
import { cn } from '../../utils/cn';

interface InsightsPanelProps {
    dataset: Dataset;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ dataset }) => {
    const [insights, setInsights] = useState<AIInsight[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true);
        try {
            const results = await generateInsights(dataset);
            setInsights(results);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const getIcon = (type: AIInsight['type']) => {
        switch (type) {
            case 'trend': return <TrendingUp className="h-5 w-5 text-blue-500" />;
            case 'anomaly': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
            case 'recommendation': return <Lightbulb className="h-5 w-5 text-green-500" />;
            default: return <Sparkles className="h-5 w-5 text-purple-500" />;
        }
    };

    return (
        <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
            <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold tracking-tight flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        AI Insights
                    </h2>
                    {!insights && (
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
                                    Analizando...
                                </span>
                            ) : (
                                "Generar Insights con IA"
                            )}
                        </button>
                    )}
                </div>

                {insights && (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {insights.map((insight, i) => (
                            <div key={i} className="p-4 rounded-lg bg-muted/50 border border-border/50">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 rounded-full bg-background border border-border shadow-sm">
                                        {getIcon(insight.type)}
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="font-medium leading-none">{insight.title}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {insight.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!insights && !isLoading && (
                    <div className="text-center py-8 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                        <p>Haz clic en generar para obtener un análisis automático de tus datos usando IA.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
