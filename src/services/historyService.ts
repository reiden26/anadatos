export interface HistoryItem {
    id: string;
    filename: string;
    rowCount: number;
    date: string;
    // We don't store the full data in localStorage due to size limits
}

const HISTORY_KEY = 'anadatos_history';

export const saveToHistory = (filename: string, rowCount: number) => {
    try {
        const item: HistoryItem = {
            id: Date.now().toString(),
            filename,
            rowCount,
            date: new Date().toISOString()
        };

        const existing = getHistory();
        // Remove duplicates by filename
        const filtered = existing.filter(h => h.filename !== filename);
        // Keep max 10 items
        const newHistory = [item, ...filtered].slice(0, 10);

        localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
        return newHistory;
    } catch (e) {
        console.error("Failed to save history", e);
        return [];
    }
};

export const getHistory = (): HistoryItem[] => {
    try {
        const json = localStorage.getItem(HISTORY_KEY);
        if (!json) return [];
        const parsed = JSON.parse(json);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        console.error("Failed to get history", e);
        return [];
    }
};

export const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
};
