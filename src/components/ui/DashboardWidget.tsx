import React from 'react';
import { X, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
import { cn } from '../../utils/cn';

interface DashboardWidgetProps {
    title: string;
    children: React.ReactNode;
    onClose?: () => void;
    className?: string;
}

export const DashboardWidget: React.FC<DashboardWidgetProps> = ({
    title,
    children,
    onClose,
    className
}) => {
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    return (
        <div className={cn("rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all", className)}>
            <div className="flex items-center justify-between p-4 border-b border-border/40">
                <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing" />
                    <h3 className="font-semibold leading-none tracking-tight">{title}</h3>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                        title={isCollapsed ? "Expandir" : "Contraer"}
                    >
                        {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="p-1 rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors"
                            title="Ocultar sección"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <div className="p-6 animate-in fade-in slide-in-from-top-1 duration-200">
                    {children}
                </div>
            )}
        </div>
    );
};
