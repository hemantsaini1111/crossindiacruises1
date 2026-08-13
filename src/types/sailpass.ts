/**
 * SailPass Type Definitions
 * 
 * These interfaces define the SailPass membership system types
 */

export type SailPassTier = 'signature' | 'privilege' | 'elite';

export interface FamilyMember {
    name: string;
    dateOfBirth: string; // YYYY-MM-DD
    relationship?: 'spouse' | 'child' | 'parent' | 'sibling' | 'other' | string;
}

export interface PrimaryMember {
    name: string;
    email: string;
    phone: string;
    dateOfBirth: string; // YYYY-MM-DD
}

/**
 * Database row structure (as returned from Supabase)
 * Matches the schema: public.members table
 */
export interface SailPassMembershipRow {
    id: string; // UUID
    user_id: string | null; // UUID
    tier: SailPassTier;
    member_id: string; // SP-PRIV-20260218-0001
    valid_from: string; // ISO timestamp
    valid_until: string; // ISO timestamp
    is_active: boolean;
    primary_member: PrimaryMember; // JSONB
    spouse: FamilyMember | null; // JSONB
    children: FamilyMember[]; // JSONB array
    payment_id: string | null; // UUID
    amount_paid: number;
    currency: string;
    referral_code: string | null;
    created_at: string; // ISO timestamp
    updated_at: string; // ISO timestamp
}

/**
 * Frontend Membership interface (camelCase)
 */
export interface SailPassMembership {
    id: string;
    userId: string | null;
    tier: SailPassTier;
    memberId: string;
    validFrom: string;
    validUntil: string;
    isActive: boolean;
    primaryMember: PrimaryMember;
    spouse: FamilyMember | null;
    children: FamilyMember[];
    paymentId: string | null;
    amountPaid: number;
    currency: string;
    referralCode: string | null;
    createdAt: string;
    updatedAt: string;
}

/**
 * Benefit types available in SailPass
 */
export type BenefitType =
    | 'cruise_discount'
    | 'yacht_discount_1'
    | 'yacht_discount_2'
    | 'celebration_cake'
    | 'cabin_upgrade'
    | 'early_access'
    | 'pencil_booking';

/**
 * Database row structure for benefits
 */
export interface SailPassBenefitRow {
    id: string; // UUID
    membership_id: string; // UUID
    booking_id: string | null; // UUID
    benefit_type: BenefitType;
    discount_percentage: number | null;
    discount_amount: number | null;
    used_at: string | null; // ISO timestamp
    is_used: boolean;
    notes: string | null;
    created_at: string; // ISO timestamp
}

/**
 * Frontend Benefit interface
 */
export interface SailPassBenefit {
    id: string;
    membershipId: string;
    bookingId: string | null;
    benefitType: BenefitType;
    discountPercentage: number | null;
    discountAmount: number | null;
    usedAt: string | null;
    isUsed: boolean;
    notes: string | null;
    createdAt: string;
}

/**
 * Benefits summary for dashboard
 */
export interface BenefitsSummary {
    cruiseDiscounts: {
        used: number;
        total: number;
        percentage: number;
    };
    yachtCharters: {
        used: number;
        total: number;
        firstDiscount: number; // 15% or 10%
        secondDiscount: number; // 15% or 10%
    };
    celebrationCake: {
        used: boolean;
        available: boolean;
    };
    cabinUpgrade: {
        available: boolean;
    };
    earlyAccess: {
        available: boolean;
        hours: number; // 72 or 120 (5 days)
    };
    pencilBooking: {
        used: number;
        total: number;
        hours: number; // 48 or 72
    };
}

/**
 * Savings summary
 */
export interface SavingsSummary {
    membershipCost: number;
    totalSaved: number;
    netProfit: number; // totalSaved - membershipCost
    bookings: Array<{
        bookingId: string;
        bookingName: string;
        originalAmount: number;
        discountedAmount: number;
        savings: number;
        date: string;
    }>;
}

/**
 * Tier configuration
 */
export interface TierConfig {
    name: string;
    displayName: string;
    price: number;
    cruiseDiscount: number; // percentage
    cruiseDiscountCount: number;
    yachtDiscount1: number | null; // percentage
    yachtDiscount2: number | null; // percentage
    yachtCharterCount: number;
    celebrationCake: boolean;
    cabinUpgrade: boolean;
    earlyAccessHours: number;
    pencilBookingHours: number;
    pencilBookingCount: number;
    relationshipManager: boolean;
    coverage: string; // "Family of 4"
    isPopular?: boolean;
    /** Optional promo lines shown on the tier card (e.g. Signature Sunderban offer) */
    promoLines?: string[];
}

/**
 * Registration form data
 */
export interface SailPassRegistrationData {
    tier: SailPassTier;
    primaryMember: PrimaryMember;
    spouse: FamilyMember | null;
    children: FamilyMember[];
    referralCode: string | null;
    agreeToTerms: boolean;
}

/**
 * Calculator input
 */
export interface CalculatorInput {
    tripId: string;
    tripName: string;
    pricePerPerson: number;
    familySize: number;
    tier: SailPassTier;
}

/**
 * Calculator result
 */
export interface CalculatorResult {
    originalPrice: number;
    discountedPrice: number;
    savings: number;
    membershipCost: number;
    netSavings: number; // savings - membershipCost (can be negative)
}
