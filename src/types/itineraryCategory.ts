/** DB row (snake_case) for public.itinerary_categories */
export interface ItineraryCategoryRow {
    id: number;
    name: string;
    icon_url: string;
    icon_hover_url: string;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

/** Frontend shape */
export interface ItineraryCategory {
    id: number;
    name: string;
    iconUrl: string;
    iconHoverUrl: string;
    sortOrder: number;
}
