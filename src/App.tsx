import { useState, useEffect, useRef } from 'react';
import { Layout } from './components/ui/Layout';
import { FileDropzone } from './features/upload/FileDropzone';
import { DataGrid } from './features/dashboard/DataGrid';
import { StatsSummary } from './features/dashboard/StatsSummary';
import { VisualizationSection } from './features/visualization/VisualizationSection';
import { ExportButton } from './features/dashboard/ExportButton';
// import { parseCSV } from './utils/csvProcessor'; // Removed in favor of worker
import DataWorker from './workers/data.worker?worker'; // Vite syntax
import type { Dataset } from './types';
import { AlertCircle, LayoutDashboard, Share2, Sparkles, Plus } from 'lucide-react';
import { InsightsPanel } from './features/ai/InsightsPanel';
import { CleaningPanel } from './features/cleaning/CleaningPanel';
import { DashboardWidget } from './components/ui/DashboardWidget';
import { CustomChartModal } from './features/visualization/CustomChartModal';
import { CustomChartRenderer } from './features/visualization/CustomChartRenderer';
import { serializeState } from './utils/urlState';
import { saveToHistory, getHistory, type HistoryItem } from './services/historyService';
import { Clock } from 'lucide-react';

type WidgetType = 'stats' | 'insights' | 'charts' | 'grid' | 'cleaning';

function App() {
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeWidgets, setActiveWidgets] = useState<WidgetType[]>(['stats', 'insights', 'charts', 'grid']);
  const [showChartModal, setShowChartModal] = useState(false);
  const [customCharts, setCustomCharts] = useState<any[]>([]);
  const [recentFiles, setRecentFiles] = useState<HistoryItem[]>([]);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    setRecentFiles(getHistory());
    workerRef.current = new DataWorker();

    workerRef.current.onmessage = (e) => {
      const { type, data, error } = e.data;
      if (type === 'RESULT') {
        setDataset(data);
        setIsProcessing(false);
        if (data.filename) {
          const updated = saveToHistory(data.filename, data.rowCount);
          setRecentFiles(updated);
        }
      } else if (type === 'ERROR') {
        setError(error);
        setIsProcessing(false);
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const handleFileSelect = (file: File) => {
    setIsProcessing(true);
    setError(null);
    workerRef.current?.postMessage({ type: 'PARSE', file });
  };

  const toggleWidget = (widget: WidgetType) => {
    setActiveWidgets(prev =>
      prev.includes(widget)
        ? prev.filter(w => w !== widget)
        : [...prev, widget]
    );
  };

  const handleClean = (operation: string) => {
    if (!dataset || !workerRef.current) return;
    setIsProcessing(true);
    workerRef.current.postMessage({ type: 'CLEAN_DATA', dataset, operation });
  };

  const handleShare = () => {
    const state = { widgets: activeWidgets };
    const hash = serializeState(state);
    window.location.hash = hash;
    navigator.clipboard.writeText(window.location.href);
    alert('Enlace copiado al portapapeles!');
  };

  /* handleExport moved to ExportButton component */

  return (
    <Layout>
      <div className="space-y-8">
        {!dataset ? (
          <div className="max-w-xl mx-auto mt-20 space-y-8">
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                Explorador de Datasets Públicos
              </h1>
              <p className="text-xl text-muted-foreground">
                Sube un archivo CSV para generar insights, visualizaciones y estadísticas automáticamente.
              </p>
            </div>

            <FileDropzone
              onFileSelect={handleFileSelect}
              isProcessing={isProcessing}
            />

            {error && (
              <div className="p-4 rounded-md bg-destructive/10 text-destructive flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                <p>Error: {error}</p>
              </div>
            )}

            {recentFiles.length > 0 && (
              <div className="pt-8 border-t border-border">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Archivos Recientes
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {recentFiles.map(item => (
                    <div key={item.id} className="p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors flex justify-between items-center group">
                      <div>
                        <p className="font-medium text-sm truncate">{item.filename}</p>
                        <p className="text-xs text-muted-foreground">{item.rowCount.toLocaleString()} filas • {new Date(item.date).toLocaleDateString()}</p>
                      </div>
                      {/* Since we can't easily re-load from local storage without the file object, we just show metadata for now or could allow removing */}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{dataset.filename}</h2>
                <p className="text-muted-foreground">
                  Procesadas {dataset.rowCount.toLocaleString()} filas y {dataset.columns.length} columnas.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-lg border border-border mr-2">
                  {(['stats', 'insights', 'charts', 'grid'] as WidgetType[]).map(w => (
                    <button
                      key={w}
                      onClick={() => toggleWidget(w)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${activeWidgets.includes(w)
                        ? 'bg-background shadow-sm text-foreground'
                        : 'text-muted-foreground hover:bg-background/50'
                        }`}
                    >
                      {w === 'stats' && <LayoutDashboard className="inline-block w-3 h-3 mr-1" />}
                      {w === 'cleaning' && <Sparkles className="inline-block w-3 h-3 mr-1" />}
                      {w === 'insights' && <LayoutDashboard className="inline-block w-3 h-3 mr-1" />}
                      {w === 'charts' && <LayoutDashboard className="inline-block w-3 h-3 mr-1" />}
                      {w === 'grid' && <LayoutDashboard className="inline-block w-3 h-3 mr-1" />}
                      {w === 'stats' && 'Resumen'}
                      {w === 'insights' && 'IA'}
                      {w === 'charts' && 'Gráficos'}
                      {w === 'grid' && 'Datos'}
                      {w === 'cleaning' && 'Limpieza'}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleShare}
                  className="p-2 mr-2 rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground"
                  title="Compartir Vista"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <ExportButton data={dataset.data} filename={dataset.filename} dataset={dataset} />
                <button
                  onClick={() => setDataset(null)}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Subir otro archivo
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {activeWidgets.includes('stats') && (
                <DashboardWidget
                  title="Resumen Estadístico"
                  onClose={() => toggleWidget('stats')}
                >
                  <StatsSummary columns={dataset.columns} rowCount={dataset.rowCount} />
                </DashboardWidget>
              )}

              {activeWidgets.includes('cleaning') && (
                <DashboardWidget
                  title="Limpieza de Datos"
                  onClose={() => toggleWidget('cleaning')}
                >
                  <CleaningPanel dataset={dataset} onClean={handleClean} isProcessing={isProcessing} />
                </DashboardWidget>
              )}

              {activeWidgets.includes('insights') && (
                <DashboardWidget
                  title="Insights de IA"
                  onClose={() => toggleWidget('insights')}
                  className="bg-gradient-to-br from-card to-purple-500/5 border-purple-500/20"
                >
                  <InsightsPanel dataset={dataset} />
                </DashboardWidget>
              )}

              {activeWidgets.includes('charts') && (
                <DashboardWidget
                  title="Visualización"
                  onClose={() => toggleWidget('charts')}
                >
                  <div className="mb-4">
                    <button
                      onClick={() => setShowChartModal(true)}
                      className="inline-flex items-center justify-center rounded-md border border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 px-3 text-xs font-medium"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Crear Gráfico
                    </button>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2 mb-8">
                    {customCharts.map(chart => (
                      <CustomChartRenderer key={chart.id} config={chart} data={dataset.data} />
                    ))}
                  </div>
                  <VisualizationSection data={dataset.data} columns={dataset.columns} />
                </DashboardWidget>
              )}

              {activeWidgets.includes('grid') && (
                <DashboardWidget
                  title="Explorador de Datos"
                  onClose={() => toggleWidget('grid')}
                >
                  <DataGrid data={dataset.data} columns={dataset.columns} />
                </DashboardWidget>
              )}
            </div>
          </div>
        )}

        {showChartModal && dataset && (
          <CustomChartModal
            columns={dataset.columns}
            onClose={() => setShowChartModal(false)}
            onCreate={(config) => setCustomCharts([...customCharts, config])}
          />
        )}
      </div>
    </Layout>
  );
}

export default App;
