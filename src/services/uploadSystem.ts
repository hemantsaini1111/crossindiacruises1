/**
 * Upload System
 *
 * Schema-aligned upload helpers. Uploads go to Supabase Storage bucket `images`;
 * returned URLs are intended to be stored in your DB columns. Not connected to
 * frontend yet — use from admin or API when ready.
 *
 * Schema reference:
 * - itineraries: hero_image_url, narrative_image_url, gallery_images (array)
 * - blogs: image_url
 * - events: image_url, gallery_images (array)
 * - destinations: image, gallery_images (array)
 * - routes: image, map_image
 * - profiles: profile_image_url (handled by profileService)
 */

import type { SupabaseClient } from '@supabase/supabase-js';
import {
    uploadImage,
    uploadMany,
    deleteImage,
    deleteMany,
    UPLOAD_FOLDERS,
    type UploadFolder,
} from './imageUploadService';

export type { UploadFolder };
export { UPLOAD_FOLDERS } from './imageUploadService';

const defaultClient = undefined;

/**
 * Upload a single image for a given content type. Returns URL to store in DB.
 */
export async function uploadForContent(
    file: File,
    content: UploadFolder,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    const folder = UPLOAD_FOLDERS[content];
    return uploadImage(file, folder, client ?? defaultClient);
}

/**
 * Upload multiple images (e.g. gallery). Returns array of URLs for gallery_images column.
 */
export async function uploadGalleryForContent(
    files: File[],
    content: UploadFolder,
    client?: SupabaseClient
): Promise<{ urls: string[]; error: string | null }> {
    const folder = UPLOAD_FOLDERS[content];
    return uploadMany(files, folder, client ?? defaultClient);
}

/**
 * Upload hero image for itinerary. Store result in itineraries.hero_image_url.
 */
export async function uploadItineraryHero(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'itineraries', client);
}

/**
 * Upload narrative image for itinerary. Store result in itineraries.narrative_image_url.
 */
export async function uploadItineraryNarrative(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'itineraries', client);
}

/**
 * Upload gallery images for itinerary. Store result in itineraries.gallery_images (array).
 */
export async function uploadItineraryGallery(
    files: File[],
    client?: SupabaseClient
): Promise<{ urls: string[]; error: string | null }> {
    return uploadGalleryForContent(files, 'itineraries', client);
}

/**
 * Upload blog cover image. Store result in blogs.image_url.
 */
export async function uploadBlogImage(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'blogs', client);
}

/**
 * Upload event cover image. Store result in events.image_url.
 */
export async function uploadEventImage(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'events', client);
}

/**
 * Upload event gallery. Store result in events.gallery_images (array).
 */
export async function uploadEventGallery(
    files: File[],
    client?: SupabaseClient
): Promise<{ urls: string[]; error: string | null }> {
    return uploadGalleryForContent(files, 'events', client);
}

/**
 * Upload destination cover. Store result in destinations.image.
 */
export async function uploadDestinationImage(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'destinations', client);
}

/**
 * Upload destination gallery. Store result in destinations.gallery_images (array).
 */
export async function uploadDestinationGallery(
    files: File[],
    client?: SupabaseClient
): Promise<{ urls: string[]; error: string | null }> {
    return uploadGalleryForContent(files, 'destinations', client);
}

/**
 * Upload route image. Store result in routes.image.
 */
export async function uploadRouteImage(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'routes', client);
}

/**
 * Upload route map image. Store result in routes.map_image.
 */
export async function uploadRouteMapImage(
    file: File,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    return uploadForContent(file, 'routes', client);
}

/**
 * Delete a single image by its stored URL (e.g. when replacing or removing).
 */
export async function deleteStoredImage(
    imageUrl: string,
    client?: SupabaseClient
): Promise<{ success: boolean; error: string | null }> {
    return deleteImage(imageUrl, client ?? defaultClient);
}

/**
 * Delete multiple images by their stored URLs (e.g. cleaning gallery).
 */
export async function deleteStoredImages(
    imageUrls: string[],
    client?: SupabaseClient
): Promise<{ success: boolean; error: string | null }> {
    return deleteMany(imageUrls, client ?? defaultClient);
}

export const uploadSystem = {
    uploadForContent,
    uploadGalleryForContent,
    uploadItineraryHero,
    uploadItineraryNarrative,
    uploadItineraryGallery,
    uploadBlogImage,
    uploadEventImage,
    uploadEventGallery,
    uploadDestinationImage,
    uploadDestinationGallery,
    uploadRouteImage,
    uploadRouteMapImage,
    deleteStoredImage: deleteStoredImage,
    deleteStoredImages: deleteStoredImages,
};
