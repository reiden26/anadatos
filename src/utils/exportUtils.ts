import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Dataset } from '../types';

import { analyzeDatasetAdvanced } from '../services/ai';
import type { AIInsight } from '../services/aiService'; // Keep legacy type for now

export const generateInsights = async (dataset: Dataset): Promise<AIInsight[]> => {
    // Adapter: Run advanced analysis and convert to legacy AIInsight format for PDF
    const report = await analyzeDatasetAdvanced(dataset);

    return report.insights.map(i => ({
        type: i.type === 'anomaly' ? 'anomaly' : i.type === 'trend' ? 'trend' : 'recommendation',
        title: i.title,
        description: i.description
    }));
};

export const exportToExcel = (dataset: Dataset) => {
    const ws = XLSX.utils.json_to_sheet(dataset.data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Datos");
    XLSX.writeFile(wb, `${dataset.filename.replace('.csv', '')}_export.xlsx`);
};

export const exportToPDF = async (dataset: Dataset, rowLimit: number = 50) => {
    // Landscape mode for better table fit
    const doc = new jsPDF({ orientation: 'landscape' });
    const fileName = dataset.filename.replace('.csv', '');

    // --- Title & Metadata ---
    doc.setFontSize(22);
    doc.setTextColor(40);
    doc.text(`Reporte Completo de Análisis`, 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Archivo: ${dataset.filename}`, 14, 30);
    doc.text(`Fecha de Generación: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 36);
    doc.text(`Filas exportadas: ${rowLimit >= dataset.rowCount ? 'Todas' : rowLimit}`, 14, 42);

    doc.setLineWidth(0.5);
    doc.line(14, 45, 280, 45); // Extended line for landscape (A4 width is ~297mm)

    let finalY = 50;

    // --- AI Insights ---
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text("1. Insights Automáticos (IA)", 14, finalY);
    finalY += 10;

    doc.setFontSize(10);
    const insights = await generateInsights(dataset);

    if (insights.length > 0) {
        insights.forEach(insight => {
            doc.setFont("helvetica", "bold");
            doc.text(`• ${insight.title} (${insight.type})`, 14, finalY);
            finalY += 5;
            doc.setFont("helvetica", "normal");

            const splitDesc = doc.splitTextToSize(insight.description, 260); // Wider text area
            doc.text(splitDesc, 20, finalY);
            finalY += splitDesc.length * 5 + 5;
        });
    } else {
        doc.text("No se generaron insights para este dataset.", 14, finalY);
        finalY += 10;
    }

    finalY += 10;

    // --- Detailed Statistics ---
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("2. Estadísticas Detalladas", 14, finalY);
    finalY += 5;

    const numericColumns = dataset.columns.filter(c => c.type === 'numeric');
    const statsData = numericColumns.map(c => [
        c.name,
        c.min?.toFixed(2) ?? '-',
        c.max?.toFixed(2) ?? '-',
        c.mean?.toFixed(2) ?? '-',
        c.median?.toFixed(2) ?? '-',
        c.stdDev?.toFixed(2) ?? '-',
        c.outliers?.count.toString() ?? '0'
    ]);

    autoTable(doc, {
        startY: finalY,
        head: [['Columna', 'Min', 'Max', 'Media', 'Mediana', 'Desv. Est.', 'Outliers']],
        body: statsData,
        theme: 'grid',
        headStyles: { fillColor: [10, 10, 10] }, // Pure Black
        styles: { fontSize: 10 }
    });

    // @ts-ignore
    finalY = doc.lastAutoTable.finalY + 15;

    // --- Outliers Analysis ---
    const columnsWithOutliers = dataset.columns.filter(c => c.outliers && c.outliers.count > 0);
    if (columnsWithOutliers.length > 0) {
        doc.setFontSize(16);
        doc.text("3. Análisis de Outliers", 14, finalY);
        finalY += 8;

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        columnsWithOutliers.forEach(c => {
            doc.text(`• ${c.name}: ${c.outliers?.count} valores atípicos detectados.`, 14, finalY);
            finalY += 5;
            doc.setTextColor(80);
            doc.text(`  Rango normal estimado (IQR): [${c.outliers?.lowerBound.toFixed(2)} - ${c.outliers?.upperBound.toFixed(2)}]`, 14, finalY);
            doc.setTextColor(0);
            finalY += 7;
        });
    }

    finalY += 10;

    // --- Data Summary Table (Columns) ---
    doc.addPage();
    doc.setFontSize(16);
    doc.text("4. Resumen de Columnas (Metadatos)", 14, 20);

    const columnsSummary = dataset.columns.map(c => [
        c.name,
        c.type.toUpperCase(),
        `${((c.missingCount / dataset.rowCount) * 100).toFixed(1)}%`,
        c.uniqueCount.toString()
    ]);

    autoTable(doc, {
        startY: 25,
        head: [['Columna', 'Tipo', '% Nulos', 'Valores Únicos']],
        body: columnsSummary,
        headStyles: { fillColor: [10, 10, 10] },
        styles: { fontSize: 10 }
    });

    // --- Preview Data ---
    doc.addPage();
    doc.setFontSize(16);
    doc.text(`5. Vista de Datos (${rowLimit >= dataset.rowCount ? 'Todas las filas' : `Primeras ${rowLimit} filas`})`, 14, 20);

    const previewData = dataset.data.slice(0, rowLimit).map(row => Object.values(row));
    const headers = dataset.columns.map(c => c.name);

    autoTable(doc, {
        startY: 25,
        head: [headers],
        body: previewData as any[][],
        styles: {
            fontSize: 6, // Smaller font for big tables
            cellPadding: 1,
            overflow: 'linebreak'
        },
        theme: 'striped',
        headStyles: { fillColor: [10, 10, 10] },
        columnStyles: {
            0: { cellWidth: 'auto' } // Let first column be auto, others distribute
        }
    });

    doc.save(`${fileName}_reporte_${rowLimit >= dataset.rowCount ? 'completo' : 'parcial'}.pdf`);
};

export const exportToSQL = (dataset: Dataset) => {
    const tableName = dataset.filename.replace('.csv', '').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    const columns = dataset.columns.map(c => c.name).join(', ');

    let sql = `CREATE TABLE ${tableName} (\n`;
    sql += dataset.columns.map(c => {
        const type = c.type === 'numeric' ? 'FLOAT' : c.type === 'date' ? 'TIMESTAMP' : 'VARCHAR(255)';
        return `    ${c.name} ${type}`;
    }).join(',\n');
    sql += `\n);\n\n`;

    sql += `INSERT INTO ${tableName} (${columns}) VALUES\n`;

    const values = dataset.data.map(row => {
        const rowValues = Object.values(row).map(v => {
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'string') return `'${v.replace(/'/g, "''")}'`; // Escape single quotes
            return v;
        });
        return `(${rowValues.join(', ')})`;
    }).join(',\n');

    sql += ';';

    const blob = new Blob([sql], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tableName}.sql`;
    a.click();
    URL.revokeObjectURL(url);
};
