import { useCallback, useEffect, useState } from 'react';
import { itineraryCategoryService } from '../services/itineraryCategoryService';
import { supabase } from '../lib/supabase';
import type { ItineraryCategory } from '../types/itineraryCategory';

export function useItineraryCategories() {
    const [categories, setCategories] = useState<ItineraryCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const reload = useCallback(async () => {
        setLoading(true);
        setError(null);
        const { data, error: err } = await itineraryCategoryService.list(supabase);
        if (err) {
            setError(err);
            setCategories([]);
        } else {
            setCategories(data || []);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        void reload();
    }, [reload]);

    return { categories, loading, error, reload };
}
