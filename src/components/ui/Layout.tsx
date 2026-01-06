import React from 'react';
import { ThemeToggle } from './ThemeToggle';
import { cn } from '../../utils/cn';

interface LayoutProps {
    children: React.ReactNode;
    className?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, className }) => {
    return (
        <div className="min-h-screen bg-background font-sans antialiased flex flex-col">
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-xl px-4">
                        <span>Analisis de Datos CSV</span>
                    </div>
                    <div className="flex items-center px-4">
                        <ThemeToggle />
                    </div>
                </div>
            </header>
            <main className={cn("flex-1 container py-6", className)}>
                {children}
            </main>
        </div>
    );
};
