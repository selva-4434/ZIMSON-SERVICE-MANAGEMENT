import { useState, useEffect, useCallback } from 'react';

export function useLocalDraft(key) {
    const storageKey = `zimson_draft_${key}`;

    const [draft, setDraft] = useState(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    });

    const saveDraft = useCallback((data) => {
        try {
            localStorage.setItem(storageKey, JSON.stringify({ ...data, _savedAt: Date.now() }));
            setDraft(data);
        } catch (e) {
            console.warn('Could not save draft:', e);
        }
    }, [storageKey]);

    const clearDraft = useCallback(() => {
        localStorage.removeItem(storageKey);
        setDraft(null);
    }, [storageKey]);

    return { draft, saveDraft, clearDraft };
}
