# AnaDatos - Explorador de Datasets Públicos

Una aplicación web moderna para visualizar y analizar archivos CSV automáticamente.

## Tecnologías y Lenguajes

Este proyecto está construido con un stack tecnológico moderno y robusto:

### Core
*   **Lenguaje**: TypeScript (v5.x) - Tipado estático para mayor seguridad y mantenibilidad.
*   **Framework**: React (v19) - Última versión de la biblioteca de UI.
*   **Build Tool**: Vite (v5.x) - Entorno de desarrollo ultrarrápido (ajustado para compatibilidad con Node 18).

### UI & Estilos
*   **Tailwind CSS** (v3.4): Framework de CSS utilitario para diseño rápido y responsivo.
*   **Lucide React**: Conjunto de iconos SVG hermosos y consistentes.
*   **Design System**: Componentes personalizados con estética "Dark/Light mode" y transiciones suaves.

### Procesamiento y Visualización de Datos
*   **PapaParse**: Parser de CSV potente y rápido para el navegador.
*   **Simple Statistics**: Librería para cálculos estadísticos (media, mediana, desviación estándar, etc.).
*   **Recharts**: Biblioteca de gráficos composables para React (Histogramas, Barras, etc.).

## Funcionalidades Actuales

### 1. Carga de Datos (Upload)
*   **Drag & Drop**: Zona de carga intuitiva que acepta archivos `.csv`.
*   **Validación**: Verifica automáticamente el tipo de archivo.
*   **Feedback Visual**: Indicadores de carga y procesamiento.

### 2. Dashboard de Análisis
Una vez cargado el archivo, la aplicación genera automáticamente:
*   **Resumen Estadístico**: 
    *   Total de filas y columnas.
    *   Conteo de columnas por tipo (Numéricas, Categóricas, Fecha).
*   **Vista de Datos (Data Grid)**:
    *   Tabla interactiva con paginación.
    *   Búsqueda en tiempo real cruzada por todas las columnas.
    *   Ordenamiento (Sort) ascendente/descendente por columna.
    *   Diseño "zebra" para fácil lectura.

### 3. Visualización Automática
*   **Distribuciones**: Histogramas automáticos para las primeras columnas numéricas detectadas.
*   **Categorías**: Gráficos de barras horizontales para columnas categóricas (Top valores frecuentes).
*   **Correlaciones**: Matriz de correlación para variables numéricas (si existen 2+ columnas numéricas).

### 4. Exportación
*   **Reporte JSON**: Botón dedicado "Exportar Análisis" que genera y descarga un archivo JSON con los metadatos y estadísticas calculadas del dataset.

### 5. Personalización
*   **Modo Oscuro/Claro**: Tema persistente con toggle en el encabezado.
*   **Diseño Responsivo**: Adaptado para móviles y escritorio (diseño centrado).
