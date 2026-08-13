/**
 * Route Service Layer
 * 
 * Handles all CRUD operations for routes with database schema:
 * - Transforms between DB format (snake_case) and Frontend format (camelCase)
 * - Handles JSONB fields (itinerary, chronicles)
 * - Handles array fields (highlights)
 */

import { supabase } from '../lib/supabase';
import type { RouteRow, Route, RouteInput, RouteUpdate, RouteListItem } from '../types/route';

/**
 * Transform database row to frontend Route format
 * Converts: snake_case → camelCase, handles JSONB and arrays
 */
function dbRowToRoute(row: RouteRow): Route {
    return {
        id: row.id,
        name: row.name,
        startPoint: row.start_point,
        endPoint: row.end_point,
        duration: row.duration,
        distance: row.distance,
        price: row.price,
        image: row.image || '',
        mapImage: row.map_image || '',
        highlights: row.highlights || [],
        fullDescription: row.full_description || '',
        itinerary: row.itinerary || [],
        chronicles: row.chronicles || [],
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

/**
 * Transform frontend Route to database row format
 * Converts: camelCase → snake_case
 */
function routeToDbRow(route: RouteInput | RouteUpdate): Partial<RouteRow> {
    const row: Partial<RouteRow> = {};
    
    if ('name' in route && route.name !== undefined) row.name = route.name;
    if ('startPoint' in route) row.start_point = route.startPoint;
    if ('endPoint' in route) row.end_point = route.endPoint;
    if ('duration' in route) row.duration = route.duration;
    if ('distance' in route) row.distance = route.distance;
    if ('price' in route) row.price = route.price;
    if ('image' in route) row.image = route.image || null;
    if ('mapImage' in route) row.map_image = route.mapImage || null;
    if ('highlights' in route) row.highlights = route.highlights || null;
    if ('fullDescription' in route) row.full_description = route.fullDescription || null;
    if ('itinerary' in route) row.itinerary = route.itinerary || null;
    if ('chronicles' in route) row.chronicles = route.chronicles || null;
    
    return row;
}

/**
 * Fetch all routes from database
 */
export async function getAllRoutes(): Promise<{ data: Route[] | null; error: string | null }> {
    try {
        const { data, error } = await supabase
            .from('routes')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching routes:', error);
            return { data: null, error: error.message };
        }

        const routes = (data || []).map(dbRowToRoute);
        return { data: routes, error: null };
    } catch (error) {
        console.error('Unexpected error fetching routes:', error);
        return { data: null, error: 'Failed to fetch routes' };
    }
}

/**
 * Fetch routes for listing page (simplified format)
 */
export async function getRoutesForListing(): Promise<{ data: RouteListItem[] | null; error: string | null }> {
    try {
        const { data, error } = await supabase
            .from('routes')
            .select('id, name, start_point, end_point, duration, distance, price, image, highlights')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching routes for listing:', error);
            return { data: null, error: error.message };
        }

        const items: RouteListItem[] = (data || []).map(row => ({
            id: row.id,
            name: row.name,
            startPoint: row.start_point,
            endPoint: row.end_point,
            duration: row.duration,
            distance: row.distance,
            price: row.price,
            image: row.image || '',
            highlights: row.highlights || [],
            link: `/route/${row.id}`
        }));

        return { data: items, error: null };
    } catch (error) {
        console.error('Unexpected error fetching routes for listing:', error);
        return { data: null, error: 'Failed to fetch routes' };
    }
}

/**
 * Fetch a single route by ID
 */
export async function getRouteById(id: number): Promise<{ data: Route | null; error: string | null }> {
    try {
        const { data, error } = await supabase
            .from('routes')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching route:', error);
            return { data: null, error: error.message };
        }

        if (!data) {
            return { data: null, error: 'Route not found' };
        }

        return { data: dbRowToRoute(data as RouteRow), error: null };
    } catch (error) {
        console.error('Unexpected error fetching route:', error);
        return { data: null, error: 'Failed to fetch route' };
    }
}

/**
 * Create a new route
 */
export async function createRoute(route: RouteInput): Promise<{ data: Route | null; error: string | null }> {
    try {
        // Get current user for ownership tracking
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
            return { data: null, error: 'User must be authenticated to create routes' };
        }

        const dbRow = routeToDbRow(route);
        
        // Add user_id to ensure ownership (required by RLS policy)
        const rowWithUserId = {
            ...dbRow,
            user_id: user.id
        };

        const { data, error } = await supabase
            .from('routes')
            .insert([rowWithUserId])
            .select()
            .single();

        if (error) {
            console.error('Error creating route:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToRoute(data as RouteRow), error: null };
    } catch (error) {
        console.error('Unexpected error creating route:', error);
        return { data: null, error: 'Failed to create route' };
    }
}

/**
 * Update an existing route
 */
export async function updateRoute(
    id: number,
    updates: RouteUpdate
): Promise<{ data: Route | null; error: string | null }> {
    try {
        const dbRow = routeToDbRow(updates);

        const { data, error } = await supabase
            .from('routes')
            .update(dbRow)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Error updating route:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToRoute(data as RouteRow), error: null };
    } catch (error) {
        console.error('Unexpected error updating route:', error);
        return { data: null, error: 'Failed to update route' };
    }
}

/**
 * Delete a route
 */
export async function deleteRoute(id: number): Promise<{ error: string | null }> {
    try {
        const { error } = await supabase
            .from('routes')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting route:', error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error) {
        console.error('Unexpected error deleting route:', error);
        return { error: 'Failed to delete route' };
    }
}

/**
 * Route service object with all methods
 */
export const routeService = {
    getAll: getAllRoutes,
    getForListing: getRoutesForListing,
    getById: getRouteById,
    create: createRoute,
    update: updateRoute,
    delete: deleteRoute,
};
