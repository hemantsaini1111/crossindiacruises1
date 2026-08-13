/**
 * Image Upload Service
 *
 * Uploads images to Supabase Storage bucket `images` with folder structure
 * aligned to your schema:
 *   images/blogs/
 *   images/itineraries/
 *   images/events/
 *   images/destinations/
 *   images/routes/
 *   images/profiles/
 *
 * Returns public URLs to store in DB columns (hero_image_url, gallery_images, etc.).
 */

import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';

export const BUCKET_NAME = 'images';

/** Folder names under bucket - map to schema tables */
export const UPLOAD_FOLDERS = {
    blogs: 'blogs',
    itineraries: 'itineraries',
    itineraryCategories: 'itinerary-categories',
    events: 'events',
    destinations: 'destinations',
    routes: 'routes',
    profiles: 'profiles',
} as const;

export type UploadFolder = keyof typeof UPLOAD_FOLDERS;

const DEFAULT_FOLDER = 'blogs';

const VALID_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Upload a single image to Supabase Storage
 * @param file - Image file
 * @param folder - Subfolder (default 'blogs'). Use UPLOAD_FOLDERS for schema-aligned paths.
 * @param client - Optional Supabase client (e.g. admin client for admin uploads)
 * @returns Public URL to store in DB, or error message
 */
export async function uploadImage(
    file: File,
    folder: string = DEFAULT_FOLDER,
    client?: SupabaseClient
): Promise<{ url: string | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;

        if (!VALID_MIME_TYPES.includes(file.type)) {
            return {
                url: null,
                error: 'Invalid file type. Please upload JPEG, PNG, WebP, or GIF images.',
            };
        }

        if (file.size > MAX_FILE_SIZE) {
            return {
                url: null,
                error: 'File size too large. Maximum size is 5MB.',
            };
        }

        const fileExtension = (file.name.split('.').pop() || 'jpg').toLowerCase();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`;
        const filePath = `${folder}/${fileName}`;

        const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
        if (userError || !user) {
            return { url: null, error: 'User must be authenticated to upload images' };
        }

        const { error } = await supabaseClient.storage
            .from(BUCKET_NAME)
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
                metadata: { owner: user.id },
            });

        if (error) {
            console.error('Error uploading image:', error);
            return { url: null, error: error.message };
        }

        const { data: urlData } = supabaseClient.storage
            .from(BUCKET_NAME)
            .getPublicUrl(filePath);

        return { url: urlData.publicUrl, error: null };
    } catch (error) {
        console.error('Unexpected error uploading image:', error);
        return { url: null, error: 'Failed to upload image' };
    }
}

/**
 * Upload multiple images (e.g. gallery). Stops on first error.
 * @param files - Array of image files
 * @param folder - Subfolder under bucket
 * @param client - Optional Supabase client
 * @returns Array of public URLs in same order as files, or single error
 */
export async function uploadMany(
    files: File[],
    folder: string = DEFAULT_FOLDER,
    client?: SupabaseClient
): Promise<{ urls: string[]; error: string | null }> {
    const urls: string[] = [];
    for (const file of files) {
        const result = await uploadImage(file, folder, client);
        if (result.error) {
            return { urls, error: result.error };
        }
        if (result.url) urls.push(result.url);
    }
    return { urls, error: null };
}

/**
 * Delete an image from Supabase Storage by its public URL
 */
export async function deleteImage(
    imageUrl: string,
    client?: SupabaseClient
): Promise<{ success: boolean; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const path = extractStoragePath(imageUrl);
        if (!path) {
            return { success: false, error: 'Invalid image URL' };
        }

        const { error } = await supabaseClient.storage
            .from(BUCKET_NAME)
            .remove([path]);

        if (error) {
            console.error('Error deleting image:', error);
            return { success: false, error: error.message };
        }
        return { success: true, error: null };
    } catch (error) {
        console.error('Unexpected error deleting image:', error);
        return { success: false, error: 'Failed to delete image' };
    }
}

/**
 * Delete multiple images by their public URLs
 */
export async function deleteMany(
    imageUrls: string[],
    client?: SupabaseClient
): Promise<{ success: boolean; error: string | null }> {
    const paths = imageUrls.map(extractStoragePath).filter((p): p is string => p != null);
    if (paths.length === 0) {
        return { success: true, error: null };
    }
    try {
        const supabaseClient = client || supabase;
        const { error } = await supabaseClient.storage.from(BUCKET_NAME).remove(paths);
        if (error) {
            console.error('Error deleting images:', error);
            return { success: false, error: error.message };
        }
        return { success: true, error: null };
    } catch (error) {
        console.error('Unexpected error deleting images:', error);
        return { success: false, error: 'Failed to delete images' };
    }
}

/**
 * Extract storage path from a Supabase Storage public URL (path relative to bucket for remove()).
 * URL format: .../storage/v1/object/public/[project]/[bucket]/[path]
 * Returns: [path] e.g. itineraries/123-foo.jpg
 */
export function extractStoragePath(url: string): string | null {
    try {
        const match = url.match(/\/storage\/v1\/object\/public\/[^/]+\/[^/]+\/(.+)$/);
        return match ? match[1] : null;
    } catch {
        return null;
    }
}

export function isSupabaseStorageUrl(url: string): boolean {
    // Support both the custom domain and the default Supabase domain
    const customDomain = import.meta.env.VITE_SUPABASE_URL || '';
    const customHost = customDomain ? new URL(customDomain).host : '';
    return (
        url.includes('supabase.co/storage/v1/object/public') ||
        (customHost !== '' && url.includes(customHost) && url.includes('/storage/v1/object/public'))
    );
}

export const imageUploadService = {
    upload: uploadImage,
    uploadMany,
    delete: deleteImage,
    deleteMany,
    extractPath: extractStoragePath,
    isStorageUrl: isSupabaseStorageUrl,
    BUCKET_NAME,
    UPLOAD_FOLDERS,
};
