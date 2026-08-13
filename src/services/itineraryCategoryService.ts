import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { ItineraryCategory, ItineraryCategoryRow } from '../types/itineraryCategory';

function rowToCategory(row: ItineraryCategoryRow): ItineraryCategory {
    return {
        id: row.id,
        name: row.name,
        iconUrl: row.icon_url,
        iconHoverUrl: row.icon_hover_url,
        sortOrder: row.sort_order,
    };
}

async function nextSortOrder(client: SupabaseClient): Promise<number> {
    const { data, error } = await client
        .from('itinerary_categories')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error || !data) return 0;
    return Number(data.sort_order) + 1;
}

export const itineraryCategoryService = {
    async list(client?: SupabaseClient): Promise<{ data: ItineraryCategory[] | null; error: string | null }> {
        const sb = client || supabase;
        const { data, error } = await sb
            .from('itinerary_categories')
            .select('*')
            .order('sort_order', { ascending: true })
            .order('name', { ascending: true });

        if (error) {
            return { data: null, error: error.message };
        }
        const rows = (data || []) as ItineraryCategoryRow[];
        return { data: rows.map(rowToCategory), error: null };
    },

    async create(
        input: { name: string; iconUrl: string; iconHoverUrl: string },
        client?: SupabaseClient
    ): Promise<{ data: ItineraryCategory | null; error: string | null }> {
        const sb = client || supabase;
        const name = input.name.trim();
        if (!name) {
            return { data: null, error: 'Category name is required.' };
        }

        const sort_order = await nextSortOrder(sb);

        const { data, error } = await sb
            .from('itinerary_categories')
            .insert({
                name,
                icon_url: input.iconUrl,
                icon_hover_url: input.iconHoverUrl,
                sort_order,
            })
            .select('*')
            .single();

        if (error) {
            if (error.code === '23505') {
                return { data: null, error: 'A category with this name already exists.' };
            }
            return { data: null, error: error.message };
        }

        return { data: rowToCategory(data as ItineraryCategoryRow), error: null };
    },

    async update(
        id: number,
        input: { name: string; iconUrl: string; iconHoverUrl: string },
        client?: SupabaseClient
    ): Promise<{ data: ItineraryCategory | null; error: string | null }> {
        const sb = client || supabase;
        const name = input.name.trim();
        if (!name) {
            return { data: null, error: 'Category name is required.' };
        }

        const { data, error } = await sb
            .from('itinerary_categories')
            .update({
                name,
                icon_url: input.iconUrl,
                icon_hover_url: input.iconHoverUrl,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select('*')
            .single();

        if (error) {
            if (error.code === '23505') {
                return { data: null, error: 'A category with this name already exists.' };
            }
            return { data: null, error: error.message };
        }

        return { data: rowToCategory(data as ItineraryCategoryRow), error: null };
    },

    async remove(id: number, client?: SupabaseClient): Promise<{ error: string | null }> {
        const sb = client || supabase;
        const { error } = await sb.from('itinerary_categories').delete().eq('id', id);
        return { error: error ? error.message : null };
    },
};
