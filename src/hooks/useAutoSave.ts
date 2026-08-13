import { useEffect, useRef, useCallback } from 'react';

interface UseAutoSaveOptions {
    data: any;
    key: string;
    debounceMs?: number;
    enabled?: boolean;
    onSave?: (data: any) => void;
}

/**
 * Custom hook for auto-saving data to localStorage with debouncing
 * @param data - The data to save
 * @param key - localStorage key to save under
 * @param debounceMs - Debounce delay in milliseconds (default: 1000)
 * @param enabled - Whether auto-save is enabled (default: true)
 * @param onSave - Optional callback when data is saved
 */
export const useAutoSave = ({
    data,
    key,
    debounceMs = 1000,
    enabled = true,
    onSave
}: UseAutoSaveOptions) => {
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastSavedRef = useRef<string>('');
    const enabledRef = useRef(enabled);
    const dataRef = useRef(data);

    // Keep refs in sync
    useEffect(() => {
        enabledRef.current = enabled;
        dataRef.current = data;
    }, [enabled, data]);

    const saveToLocalStorage = useCallback((dataToSave: any) => {
        try {
            const serialized = JSON.stringify(dataToSave);
            if (serialized !== lastSavedRef.current) {
                localStorage.setItem(key, serialized);
                lastSavedRef.current = serialized;
                onSave?.(dataToSave);
            }
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }, [key, onSave]);

    useEffect(() => {
        if (!enabled || !data) return;

        // Clear existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Set new timeout
        timeoutRef.current = setTimeout(() => {
            saveToLocalStorage(data);
        }, debounceMs);

        // Cleanup
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [data, debounceMs, enabled, saveToLocalStorage]);

    // Save immediately on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            if (enabledRef.current && dataRef.current) {
                saveToLocalStorage(dataRef.current);
            }
        };
    }, [saveToLocalStorage]);

    return {
        saveNow: () => saveToLocalStorage(data),
        clear: () => {
            try {
                localStorage.removeItem(key);
                lastSavedRef.current = '';
            } catch (error) {
                console.error('Failed to clear localStorage:', error);
            }
        }
    };
};

/**
 * Load data from localStorage
 */
export const loadFromLocalStorage = <T>(key: string): T | null => {
    try {
        const item = localStorage.getItem(key);
        if (item) {
            return JSON.parse(item) as T;
        }
    } catch (error) {
        console.error('Failed to load from localStorage:', error);
    }
    return null;
};
