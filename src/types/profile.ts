import type { FamilyMember } from './sailpass';

/**
 * Complete Profile from Database (snake_case)
 * Matches public.profiles table after user_profile_details migration
 */
export interface ProfileRow {
    id: string;                          // UUID from auth.users
    email: string | null;
    full_name: string | null;
    role: 'user' | 'admin';
    status: 'active' | 'blocked' | 'suspended';

    // Personal Information
    phone_number: string | null;
    date_of_birth: string | null;        // DATE → ISO string YYYY-MM-DD
    gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
    profile_image_url: string | null;
    bio: string | null;

    // Address Information
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    postal_code: string | null;

    // Emergency Contact
    emergency_contact_name: string | null;
    emergency_contact_phone: string | null;
    emergency_contact_relation: string | null;

    // Preferences
    newsletter_subscribed: boolean;
    email_notifications: boolean;
    preferred_language: string;
    first_booking_discount_used: boolean;
    family_members: FamilyMember[] | null;

    // Timestamps
    created_at: string;                  // ISO timestamp
    updated_at: string;                  // ISO timestamp
}

/**
 * Frontend Profile Interface (camelCase)
 * Used in React components
 */
export interface UserProfile {
    id: string;
    email: string;
    fullName: string;
    role: 'user' | 'admin';
    status: 'active' | 'blocked' | 'suspended';

    // Personal Information
    phoneNumber: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | '';
    profileImage: string;
    bio: string;

    // Address
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;

    // Emergency Contact
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelation: string;

    // Preferences
    newsletterSubscribed: boolean;
    emailNotifications: boolean;
    preferredLanguage: string;
    firstBookingDiscountUsed: boolean;
    familyMembers: FamilyMember[];

    // Timestamps
    createdAt: string;
    updatedAt: string;
}

/**
 * Profile Update Input
 * All fields optional except what's being updated
 */
export interface ProfileUpdateInput {
    fullName?: string;
    role?: 'user' | 'admin';
    status?: 'active' | 'blocked' | 'suspended';
    phoneNumber?: string;
    dateOfBirth?: string;
    gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say' | '';
    profileImage?: string;
    bio?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    emergencyContactRelation?: string;
    newsletterSubscribed?: boolean;
    emailNotifications?: boolean;
    preferredLanguage?: string;
    familyMembers?: FamilyMember[];
}

/**
 * Public Profile (non-sensitive data only)
 * Matches public.public_profiles view
 */
export interface PublicProfile {
    id: string;
    fullName: string;
    profileImage: string;
    bio: string;
    city: string;
    state: string;
    country: string;
    createdAt: string;
}

/**
 * Address Information
 * Separate interface for address management
 */
export interface Address {
    line1: string;
    line2: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
}

/**
 * Emergency Contact Information
 */
export interface EmergencyContact {
    name: string;
    phone: string;
    relation: string;
}

/**
 * User Preferences
 */
export interface UserPreferences {
    newsletterSubscribed: boolean;
    emailNotifications: boolean;
    preferredLanguage: string;
}

/**
 * Profile Form Data
 * Used for profile editing forms
 */
export interface ProfileFormData {
    // Basic Info
    fullName: string;
    email: string;
    phoneNumber: string;
    dateOfBirth: string;
    gender: string;
    bio: string;

    // Address
    address: Address;

    // Emergency Contact
    emergencyContact: EmergencyContact;

    // Preferences
    preferences: UserPreferences;

    // Family Members
    familyMembers: FamilyMember[];
}

/**
 * Profile Validation Errors
 */
export interface ProfileValidationErrors {
    fullName?: string;
    phoneNumber?: string;
    dateOfBirth?: string;
    addressLine1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    emergencyContactPhone?: string;
}
