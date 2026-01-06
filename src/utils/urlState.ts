export interface AnalysisState {
    widgets: string[];
    // Future: filters, sort config, etc.
}

export const serializeState = (state: AnalysisState): string => {
    try {
        const json = JSON.stringify(state);
        return btoa(json);
    } catch (e) {
        console.error("Failed to serialize state", e);
        return "";
    }
};

export const deserializeState = (hash: string): AnalysisState | null => {
    try {
        if (!hash) return null;
        // Remove # if present
        const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
        const json = atob(cleanHash);
        return JSON.parse(json);
    } catch (e) {
        console.error("Failed to deserialize state", e);
        return null;
    }
};
