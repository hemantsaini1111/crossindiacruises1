
import { supabase } from '../lib/supabase';
import type {
    ProfileRow,
    UserProfile,
    ProfileUpdateInput
} from '../types/profile';
import type { SupabaseClient } from '@supabase/supabase-js';

function dbRowToProfile(row: any): UserProfile {
    // Determine the best display name based on priority:
    // 1. Full Name
    // 2. Display Name
    // 3. Email-derived fallback
    let fullName = row.full_name || row.display_name || '';

    // If name is missing or placeholder, fallback to email prefix
    if (!fullName || fullName.trim() === '' || fullName === 'No Name') {
        const email = row.email || '';
        if (email) {
            // Get part before @ and capitalize
            const emailPart = email.split('@')[0];
            fullName = emailPart
                .replace(/[._]/g, ' ')
                .split(' ')
                .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }
    }

    return {
        id: row.id,
        email: row.email || '',
        fullName: fullName || 'Explorer',
        role: row.role,
        status: row.status || 'active',

        // Personal Information
        phoneNumber: row.phone_number || '',
        dateOfBirth: row.date_of_birth || '',
        gender: row.gender || '',
        profileImage: row.profile_image_url || '',
        bio: row.bio || '',

        // Address
        addressLine1: row.address_line1 || '',
        addressLine2: row.address_line2 || '',
        city: row.city || '',
        state: row.state || '',
        country: row.country || 'India',
        postalCode: row.postal_code || '',

        // Emergency Contact
        emergencyContactName: row.emergency_contact_name || '',
        emergencyContactPhone: row.emergency_contact_phone || '',
        emergencyContactRelation: row.emergency_contact_relation || '',

        // Preferences
        newsletterSubscribed: row.newsletter_subscribed,
        emailNotifications: row.email_notifications,
        preferredLanguage: row.preferred_language,
        firstBookingDiscountUsed: row.first_booking_discount_used || false,
        familyMembers: row.family_members || [],

        // Timestamps
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

/**
 * Transform update input to database format
 */
function profileUpdateToDbRow(update: ProfileUpdateInput): Partial<ProfileRow> {
    const row: Partial<ProfileRow> = {};

    if (update.fullName !== undefined) row.full_name = update.fullName || null;
    if (update.role !== undefined) row.role = update.role;
    if (update.status !== undefined) row.status = update.status;
    if (update.phoneNumber !== undefined) row.phone_number = update.phoneNumber || null;
    if (update.dateOfBirth !== undefined) row.date_of_birth = update.dateOfBirth || null;
    if (update.gender !== undefined) row.gender = update.gender || null;
    if (update.profileImage !== undefined) row.profile_image_url = update.profileImage || null;
    if (update.bio !== undefined) row.bio = update.bio || null;

    // Address
    if (update.addressLine1 !== undefined) row.address_line1 = update.addressLine1 || null;
    if (update.addressLine2 !== undefined) row.address_line2 = update.addressLine2 || null;
    if (update.city !== undefined) row.city = update.city || null;
    if (update.state !== undefined) row.state = update.state || null;
    if (update.country !== undefined) row.country = update.country || null;
    if (update.postalCode !== undefined) row.postal_code = update.postalCode || null;

    // Emergency Contact
    if (update.emergencyContactName !== undefined) row.emergency_contact_name = update.emergencyContactName || null;
    if (update.emergencyContactPhone !== undefined) row.emergency_contact_phone = update.emergencyContactPhone || null;
    if (update.emergencyContactRelation !== undefined) row.emergency_contact_relation = update.emergencyContactRelation || null;

    // Preferences
    if (update.newsletterSubscribed !== undefined) row.newsletter_subscribed = update.newsletterSubscribed;
    if (update.emailNotifications !== undefined) row.email_notifications = update.emailNotifications;
    if (update.preferredLanguage !== undefined) row.preferred_language = update.preferredLanguage;
    if (update.familyMembers !== undefined) row.family_members = update.familyMembers;

    return row;
}

/**
 * Get current user's profile
 */
export async function getCurrentUserProfile(): Promise<{ data: UserProfile | null; error: string | null }> {
    try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return { data: null, error: 'Not authenticated' };
        }

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

        if (error) {
            // Profile might not exist yet if trigger failed or hasn't run
            console.error('Error fetching profile:', error);
            return { data: null, error: error.message };
        }

        if (!data) {
            return { data: null, error: 'Profile not found' };
        }

        return { data: dbRowToProfile(data as ProfileRow), error: null };
    } catch (error: unknown) {
        console.error('Unexpected error fetching profile:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch profile';
        return { data: null, error: errorMessage };
    }
}

/**
 * Update current user's profile
 */
export async function updateProfile(
    updates: ProfileUpdateInput
): Promise<{ data: UserProfile | null; error: string | null }> {
    try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return { data: null, error: 'Not authenticated' };
        }

        const dbRow = profileUpdateToDbRow(updates);

        const { data, error } = await supabase
            .from('profiles')
            .update(dbRow)
            .eq('id', user.id)
            .select() // For profiles, users should be able to read their own data
            .maybeSingle();

        if (error) {
            console.error('Error updating profile:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToProfile(data as ProfileRow), error: null };
    } catch (error: unknown) {
        console.error('Unexpected error updating profile:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to update profile';
        return { data: null, error: errorMessage };
    }
}

/**
 * Fetch all user profiles (admin usage).
 */
export async function getAllUserProfiles(client?: SupabaseClient): Promise<{ data: UserProfile[]; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching all profiles:', error);
            return { data: [], error: error.message };
        }

        const profiles = (data as ProfileRow[]).map(dbRowToProfile);
        return { data: profiles, error: null };
    } catch (error: unknown) {
        console.error('Unexpected error fetching all profiles:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch all profiles';
        return { data: [], error: errorMessage };
    }
}

/**
 * Upload profile image
 */
export async function uploadProfileImage(file: File): Promise<{ url: string | null; error: string | null }> {
    try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return { url: null, error: 'Not authenticated' };
        }

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            return {
                url: null,
                error: 'Invalid file type. Please upload JPEG, PNG, or WebP images.'
            };
        }

        // Validate file size (2MB max)
        const maxSize = 2 * 1024 * 1024;
        if (file.size > maxSize) {
            return {
                url: null,
                error: 'File size too large. Maximum size is 2MB.'
            };
        }

        const fileExtension = file.name.split('.').pop();
        const fileName = `${user.id}/profile.${fileExtension}`;
        const filePath = `profiles/${fileName}`;

        const { error } = await supabase.storage
            .from('images')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: true,
                metadata: {
                    owner: user.id
                }
            });

        if (error) {
            console.error('Error uploading profile image:', error);
            return { url: null, error: error.message };
        }

        const { data } = supabase.storage
            .from('images')
            .getPublicUrl(filePath);

        // Update profile with new image URL
        await updateProfile({ profileImage: data.publicUrl });

        return { url: data.publicUrl, error: null };
    } catch (error: unknown) {
        console.error('Unexpected error uploading profile image:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to upload profile image';
        return { url: null, error: errorMessage };
    }
}

// Keeping helper functions but keeping them simple
export function validatePhoneNumber(phone: string): { valid: boolean; error?: string } {
    if (!phone) return { valid: true };
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    if (digitsOnly.length < 10) return { valid: false, error: 'Phone number must contain at least 10 digits' };
    return { valid: true };
}

export function validateDateOfBirth(dob: string): { valid: boolean; error?: string } {
    if (!dob) return { valid: true };
    const date = new Date(dob);
    if (isNaN(date.getTime())) return { valid: false, error: 'Invalid date format' };
    if (date > new Date()) return { valid: false, error: 'Date of birth cannot be in the future' };
    return { valid: true };
}

export function calculateAge(dob: string): number | null {
    if (!dob) return null;

    let birthDate: Date;

    // Parse YYYY-MM-DD format manually to avoid timezone issues
    const dateMatch = dob.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dateMatch) {
        const year = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
        const day = parseInt(dateMatch[3], 10);
        birthDate = new Date(year, month, day);
    } else {
        birthDate = new Date(dob);
    }

    if (isNaN(birthDate.getTime())) {
        return null;
    }

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}


/**
 * Admin: Update a specific user's profile
 */
export async function adminUpdateProfile(
    userId: string,
    updates: ProfileUpdateInput,
    client?: SupabaseClient
): Promise<{ data: UserProfile | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const dbRow = profileUpdateToDbRow(updates);

        const { data, error } = await supabaseClient
            .from('profiles')
            .update(dbRow)
            .eq('id', userId)
            .select()
            .maybeSingle();

        if (error) {
            console.error('Error updating user profile:', error);
            return { data: null, error: error.message };
        }

        return { data: dbRowToProfile(data as ProfileRow), error: null };
    } catch (error: unknown) {
        console.error('Unexpected error updating user profile:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to update user profile';
        return { data: null, error: errorMessage };
    }
}

/**
 * Admin: Delete a specific user's profile
 */
export async function adminDeleteProfile(userId: string, client?: SupabaseClient): Promise<{ error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { error } = await supabaseClient
            .from('profiles')
            .delete()
            .eq('id', userId);

        if (error) {
            console.error('Error deleting user profile:', error);
            return { error: error.message };
        }

        return { error: null };
    } catch (error: unknown) {
        console.error('Unexpected error deleting user profile:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to delete user profile';
        return { error: errorMessage };
    }
}

/**
 * Get a user profile by ID (admin usage)
 */
export async function getUserProfileById(userId: string, client?: SupabaseClient): Promise<{ data: UserProfile | null; error: string | null }> {
    try {
        const supabaseClient = client || supabase;
        const { data, error } = await supabaseClient
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

        if (error) {
            if (error.code === 'PGRST116') {
                return { data: null, error: null };
            }
            return { data: null, error: error.message };
        }

        if (!data) {
            return { data: null, error: null };
        }

        return { data: dbRowToProfile(data as ProfileRow), error: null };
    } catch (error: unknown) {
        console.error('Error fetching user profile:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch user profile';
        return { data: null, error: errorMessage };
    }
}

export const profileService = {
    getCurrentProfile: getCurrentUserProfile,
    getAll: getAllUserProfiles,
    getById: getUserProfileById,
    update: updateProfile,
    uploadImage: uploadProfileImage,
    validatePhone: validatePhoneNumber,
    validateDateOfBirth,
    calculateAge,
    // Admin functions
    adminUpdate: adminUpdateProfile,
    delete: adminDeleteProfile,

    /**
     * Check if user is eligible for the 10% first booking discount.
     */
    async checkFirstBookingEligibility(userId: string): Promise<boolean> {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('first_booking_discount_used')
                .eq('id', userId)
                .single();

            if (error || !data) return false;
            return !data.first_booking_discount_used;
        } catch (err) {
            console.error('Error checking first booking eligibility:', err);
            return false;
        }
    }
};
