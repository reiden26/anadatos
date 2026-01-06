import React, { useCallback } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '../../utils/cn';

interface FileDropzoneProps {
    onFileSelect: (file: File) => void;
    isProcessing: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({ onFileSelect, isProcessing }) => {
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (isProcessing) return;

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
                onFileSelect(file);
            } else {
                alert('Por favor sube un archivo CSV.');
            }
        }
    }, [onFileSelect, isProcessing]);

    const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            onFileSelect(e.target.files[0]);
        }
    }, [onFileSelect]);

    return (
        <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={cn(
                "border-2 border-dashed border-muted-foreground/25 rounded-xl p-10 text-center transition-colors hover:bg-muted/50 cursor-pointer flex flex-col items-center justify-center gap-4 h-64",
                isProcessing && "opacity-50 cursor-not-allowed"
            )}
            onClick={() => !isProcessing && document.getElementById('file-upload')?.click()}
        >
            <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".csv"
                onChange={handleFileInput}
                disabled={isProcessing}
            />
            <div className="p-4 bg-background rounded-full shadow-sm ring-1 ring-border">
                <UploadCloud className="h-8 w-8 text-primary" />
            </div>
            <div>
                <h3 className="font-semibold text-lg">Sube tu dataset</h3>
                <p className="text-sm text-muted-foreground mt-1">
                    Arrastra y suelta tu archivo CSV aquí, o haz clic para buscar
                </p>
            </div>
            {isProcessing && (
                <p className="text-sm text-primary animate-pulse">Procesando archivo...</p>
            )}
        </div>
    );
};
