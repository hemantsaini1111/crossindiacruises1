/**
 * SailPass Service
 * Frontend service for SailPass API calls
 * Works with the 'members' table schema
 */

import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import { calculateDiscount as calcDiscount, sailPassTiers } from '../data/sailpassTiers';
// import { nmService } from './nmService';
import type {
    SailPassMembership,
    BenefitsSummary,
    SavingsSummary,
    SailPassTier
} from '../types/sailpass';

/**
 * Database row structure matching 'members' table
 */
interface MemberRow {
    id: string;
    user_id: string;
    tier: SailPassTier;
    member_id: string;
    status: 'active' | 'expired' | 'cancelled';
    activated_at: string;
    expires_at: string;
    primary_name: string;
    primary_email: string;
    primary_phone: string;
    primary_dob: string | null;
    created_at: string;
    updated_at: string;
}


/**
 * Convert database row to frontend format (for backward compatibility)
 */
function dbRowToMembership(row: MemberRow, familyMembers?: any[]): SailPassMembership {
    const spouse = familyMembers?.find(fm => fm.role === 'spouse');
    const children = familyMembers?.filter(fm => fm.role === 'child') || [];
    const r = row as MemberRow & { primaryName?: string; primaryEmail?: string; primaryPhone?: string; primaryDob?: string };
    const primaryName = row.primary_name ?? r.primaryName ?? '';
    const primaryEmail = row.primary_email ?? r.primaryEmail ?? '';
    const primaryPhone = row.primary_phone ?? r.primaryPhone ?? '';
    const primaryDob = row.primary_dob ?? r.primaryDob ?? '';

    return {
        id: row.id,
        userId: row.user_id,
        tier: row.tier,
        memberId: row.member_id,
        validFrom: row.activated_at,
        validUntil: row.expires_at,
        isActive: row.status === 'active',
        primaryMember: {
            name: primaryName,
            email: primaryEmail,
            phone: primaryPhone,
            dateOfBirth: primaryDob
        },
        spouse: spouse ? { name: spouse.name, dateOfBirth: spouse.date_of_birth || '' } : null,
        children: children.map(c => ({ name: c.name, dateOfBirth: c.date_of_birth || '' })),
        paymentId: null, // Not in members table
        amountPaid: 0, // Not in members table
        currency: 'INR',
        referralCode: null, // Not in members table
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export const sailpassService = {
    /**
     * Get user's active SailPass membership from 'members' table
     */
    async getMembership(userId: string): Promise<{ data: SailPassMembership | null; error: string | null }> {
        try {
            const { data: memberData, error: memberError } = await supabase
                .from('members')
                .select('*')
                .eq('user_id', userId)
                .eq('status', 'active')
                .gte('expires_at', new Date().toISOString())
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (memberError) {
                if (memberError.code === 'PGRST116') {
                    // No rows found - user doesn't have membership
                    return { data: null, error: null };
                }
                return { data: null, error: memberError.message };
            }

            if (!memberData) {
                return { data: null, error: null };
            }

            // Fetch family members
            const { data: familyData } = await supabase
                .from('family_members')
                .select('*')
                .eq('member_id', memberData.id);

            return {
                data: dbRowToMembership(memberData as MemberRow, familyData || []),
                error: null
            };
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch membership';
            return { data: null, error: errorMessage };
        }
    },

    /**
     * Get membership by ID
     */
    async getMembershipById(membershipId: string): Promise<{ data: SailPassMembership | null; error: string | null }> {
        try {
            const { data, error } = await supabase
                .from('members')
                .select('*')
                .eq('id', membershipId)
                .maybeSingle();

            if (error) {
                if (error.code === 'PGRST116') {
                    // No rows found
                    return { data: null, error: null };
                }
                return { data: null, error: error.message };
            }

            if (!data) {
                return { data: null, error: null };
            }

            // Fetch family members
            const { data: familyData } = await supabase
                .from('family_members')
                .select('*')
                .eq('member_id', data.id);

            return {
                data: dbRowToMembership(data as MemberRow, familyData || []),
                error: null
            };
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch membership';
            return { data: null, error: errorMessage };
        }
    },

    /**
     * Check if user has active membership (quick check)
     * Returns membership details including tier and member ID
     * @param userId - The user ID to check
     * @param client - Optional Supabase client (use supabaseAdmin for admin operations)
     */
    async checkMembershipStatus(userId: string, client?: SupabaseClient): Promise<{
        hasMembership: boolean;
        tier: SailPassTier | null;
        memberId: string | null;
        membershipId: string | null;
    }> {
        try {
            const supabaseClient = client || supabase;

            // Check new 'members' table first
            const { data, error } = await supabaseClient
                .from('members')
                .select('id, tier, member_id')
                .eq('user_id', userId)
                .eq('status', 'active')
                .gte('expires_at', new Date().toISOString())
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (!error && data) {
                return {
                    hasMembership: true,
                    tier: data.tier,
                    memberId: data.member_id,
                    membershipId: data.id
                };
            }

            return { hasMembership: false, tier: null, memberId: null, membershipId: null };
        } catch (err: unknown) {
            console.error('Error checking membership status:', err);
            return { hasMembership: false, tier: null, memberId: null, membershipId: null };
        }
    },

    /**
     * Get all active memberships (admin usage)
     */
    async getAllActiveMemberships(client?: SupabaseClient): Promise<{ data: any[]; error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { data, error } = await supabaseClient
                .from('members')
                .select('id, user_id, tier, member_id, status, expires_at, primary_name')
                .eq('status', 'active')
                .gte('expires_at', new Date().toISOString());

            if (error) {
                console.error('Error fetching all memberships:', error);
                return { data: [], error: error.message };
            }

            return { data: data || [], error: null };
        } catch (err: unknown) {
            console.error('Unexpected error fetching all memberships:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch all memberships';
            return { data: [], error: errorMessage };
        }
    },

    /**
     * Check if user can use cruise discount benefit
     * Returns available discount percentage and whether benefit can be used
     */
    async checkCruiseDiscountAvailability(memberId: string): Promise<{
        canUse: boolean;
        discountPercentage: number;
        usedCount: number;
        limitCount: number;
    }> {
        try {
            // Get membership tier
            const { data: member } = await supabase
                .from('members')
                .select('tier')
                .eq('id', memberId)
                .single();

            if (!member) {
                return { canUse: false, discountPercentage: 0, usedCount: 0, limitCount: 0 };
            }

            const tier = sailPassTiers[member.tier as SailPassTier];
            const currentDate = new Date();
            const periodStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const periodEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);

            // Check benefit usage for cruise discounts
            const { data: benefitUsage } = await supabase
                .from('benefit_usage')
                .select('*')
                .eq('member_id', memberId)
                .eq('benefit_type', 'cruise_discount')
                .gte('period_start', periodStart.toISOString())
                .lte('period_end', periodEnd.toISOString())
                .single();

            const usedCount = benefitUsage?.used_count || 0;
            const limitCount = tier.cruiseDiscountCount;
            const canUse = usedCount < limitCount;

            return {
                canUse,
                discountPercentage: tier.cruiseDiscount,
                usedCount,
                limitCount
            };
        } catch (err: any) {
            console.error('Error checking cruise discount availability:', err);
            return { canUse: false, discountPercentage: 0, usedCount: 0, limitCount: 0 };
        }
    },

    /**
     * Record benefit usage when discount is applied
     */
    async recordBenefitUsage(memberId: string, benefitType: string): Promise<{ error: string | null }> {
        try {
            const currentDate = new Date();
            const periodStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const periodEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);

            // Get or create benefit usage record
            const { data: existing } = await supabase
                .from('benefit_usage')
                .select('*')
                .eq('member_id', memberId)
                .eq('benefit_type', benefitType)
                .gte('period_start', periodStart.toISOString())
                .lte('period_end', periodEnd.toISOString())
                .single();

            if (existing) {
                // Update existing record
                const { error } = await supabase
                    .from('benefit_usage')
                    .update({
                        used_count: existing.used_count + 1,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', existing.id);

                if (error) {
                    return { error: error.message };
                }
            } else {
                // Get membership tier to determine limit
                const { data: member } = await supabase
                    .from('members')
                    .select('tier')
                    .eq('id', memberId)
                    .single();

                if (!member) {
                    return { error: 'Membership not found' };
                }

                const tier = sailPassTiers[member.tier as SailPassTier];
                let limitCount = 0;

                if (benefitType === 'cruise_discount') {
                    limitCount = tier.cruiseDiscountCount;
                } else if (benefitType === 'yacht_charter_1') {
                    limitCount = tier.yachtCharterCount;
                } else if (benefitType === 'yacht_charter_2') {
                    limitCount = tier.yachtCharterCount;
                }

                // Create new record
                const { error } = await supabase
                    .from('benefit_usage')
                    .insert({
                        member_id: memberId,
                        benefit_type: benefitType,
                        used_count: 1,
                        limit_count: limitCount,
                        period_start: periodStart.toISOString(),
                        period_end: periodEnd.toISOString()
                    });

                if (error) {
                    return { error: error.message };
                }
            }

            return { error: null };
        } catch (err: any) {
            return { error: err.message || 'Failed to record benefit usage' };
        }
    },

    /**
     * Get remaining benefits for a membership
     */
    async getRemainingBenefits(membershipId: string): Promise<{ data: BenefitsSummary | null; error: string | null }> {
        try {
            // Get membership to know the tier
            const { data: member } = await supabase
                .from('members')
                .select('tier')
                .eq('id', membershipId)
                .single();

            const tierName = member?.tier || 'privilege';
            const tier = sailPassTiers[tierName as SailPassTier];

            return {
                data: {
                    cruiseDiscounts: { used: 0, total: tier.cruiseDiscountCount, percentage: tier.cruiseDiscount },
                    yachtCharters: {
                        used: 0,
                        total: tier.yachtCharterCount,
                        firstDiscount: tier.yachtDiscount1 || 0,
                        secondDiscount: tier.yachtDiscount2 || 0
                    },
                    celebrationCake: { used: false, available: tier.celebrationCake },
                    cabinUpgrade: { available: tier.cabinUpgrade },
                    earlyAccess: { available: true, hours: tier.earlyAccessHours },
                    pencilBooking: { used: 0, total: tier.pencilBookingCount, hours: tier.pencilBookingHours },
                },
                error: null,
            };
        } catch (err: any) {
            return { data: null, error: err.message || 'Failed to fetch benefits' };
        }
    },

    /**
     * Get savings summary for a membership
     */
    async getSavingsSummary(_membershipId: string): Promise<{ data: SavingsSummary | null; error: string | null }> {
        try {
            // This will be implemented when backend is ready
            // For now, return mock data structure
            return {
                data: {
                    membershipCost: 4999,
                    totalSaved: 0,
                    netProfit: -4999,
                    bookings: [],
                },
                error: null,
            };
        } catch (err: any) {
            return { data: null, error: err.message || 'Failed to fetch savings' };
        }
    },

    /**
     * Calculate discount for a booking
     * This is a frontend calculation - backend will verify
     */
    calculateDiscount(
        tier: SailPassTier,
        bookingType: 'cruise' | 'yacht',
        amount: number,
        yachtCharterNumber: number = 1
    ): number {
        return calcDiscount(tier, bookingType, amount, yachtCharterNumber);
    },

    /**
     * Create a new SailPass membership after successful payment.
     * @param membershipData - Membership and primary member details
     * @param client - Optional Supabase client (e.g. with new user's session token) so the insert is authenticated and passes RLS
     */
    async createMembership(
        membershipData: {
            userId: string | null;
            tier: SailPassTier;
            primaryMember: {
                name: string;
                email: string;
                phone: string;
                dateOfBirth: string;
            };
            spouse: {
                name: string;
                dateOfBirth: string;
            } | null;
            children: Array<{
                name: string;
                dateOfBirth: string;
            }>;
            paymentId: string;
            amountPaid: number;
            currency: string;
            referralCode?: string | null;
        },
        client?: SupabaseClient
    ): Promise<{ data: SailPassMembership | null; error: string | null }> {
        try {
            const db = client ?? supabase;

            // Calculate validity dates (12 months from now)
            const validFrom = new Date().toISOString();
            const validUntil = new Date();
            validUntil.setFullYear(validUntil.getFullYear() + 1);

            // Generate member ID (format: SP-{TIER}-{YYYYMMDD}-{SEQUENCE})
            const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
            const tierCode = membershipData.tier.toUpperCase().slice(0, 4);
            const sequence = String(Date.now()).slice(-4);
            const memberId = `SP-${tierCode}-${dateStr}-${sequence}`;

            const primaryDob = membershipData.primaryMember.dateOfBirth?.trim() || null;
            const primaryDobDate = primaryDob ? (primaryDob.includes('T') ? primaryDob.slice(0, 10) : primaryDob) : null;

            let data: MemberRow | null = null;

            // Guest flow: use RPC so DB inserts with auth.uid() from JWT — fixes RLS and FK timing
            if (client) {
                const { data: rpcData, error: rpcError } = await db.rpc('create_member_for_self', {
                    p_tier: membershipData.tier,
                    p_member_id: memberId,
                    p_activated_at: validFrom,
                    p_expires_at: validUntil.toISOString(),
                    p_primary_name: membershipData.primaryMember.name,
                    p_primary_email: membershipData.primaryMember.email,
                    p_primary_phone: membershipData.primaryMember.phone,
                    p_primary_dob: primaryDobDate,
                });
                if (rpcError) {
                    console.error('Error creating membership (RPC):', rpcError);
                    return { data: null, error: rpcError.message };
                }
                data = (rpcData as MemberRow) ?? null;
            } else {
                // Logged-in user: direct insert (user already exists in auth.users)
                if (!membershipData.userId) {
                    return { data: null, error: 'User ID is required' };
                }
                const insertPayload = {
                    user_id: membershipData.userId,
                    tier: membershipData.tier,
                    member_id: memberId,
                    status: 'active',
                    activated_at: validFrom,
                    expires_at: validUntil.toISOString(),
                    primary_name: membershipData.primaryMember.name,
                    primary_email: membershipData.primaryMember.email,
                    primary_phone: membershipData.primaryMember.phone,
                    primary_dob: primaryDobDate,
                };
                const result = await db.from('members').insert(insertPayload).select().single();
                if (result.error) {
                    console.error('Error creating membership:', result.error);
                    return { data: null, error: result.error.message };
                }
                data = result.data as MemberRow | null;
            }

            if (!data) {
                return { data: null, error: 'Failed to create membership' };
            }

            // Insert family members if provided
            if (membershipData.spouse || membershipData.children.length > 0) {
                const familyMembers = [
                    ...(membershipData.spouse ? [{
                        member_id: data.id,
                        role: 'spouse' as const,
                        name: membershipData.spouse.name,
                        date_of_birth: membershipData.spouse.dateOfBirth || null
                    }] : []),
                    ...membershipData.children.map(child => ({
                        member_id: data.id,
                        role: 'child' as const,
                        name: child.name,
                        date_of_birth: child.dateOfBirth || null
                    }))
                ];

                if (familyMembers.length > 0) {
                    const { error: familyError } = await db
                        .from('family_members')
                        .insert(familyMembers);

                    if (familyError) {
                        console.error('Error creating family members:', familyError);
                        // Don't fail the whole request, just log the error
                    }
                }
            }

            const memberRow = data as MemberRow;
            const { data: familyData } = await db
                .from('family_members')
                .select('*')
                .eq('member_id', memberRow.id);

            // Award 500 NM Signup Bonus for Signature Tier
            if (membershipData.tier === 'signature' && memberRow.user_id) {
                // Try RPC first (if user created it)
                const { error: bonusError } = await supabase.rpc('award_signup_bonus', {
                    p_member_id: memberRow.id,
                    p_user_id: memberRow.user_id
                });
                
                if (bonusError) {
                    console.warn('RPC failed or missing, falling back to dashboard sync for NM bonus');
                    if (typeof window !== 'undefined') {
                        window.localStorage.setItem('pending_sailpass_bonus', 'true');
                    }
                }
            }

            return { data: dbRowToMembership(memberRow, familyData || []), error: null };
        } catch (err: unknown) {
            console.error('SailPass Membership Creation Error:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to create membership';
            return { data: null, error: errorMessage };
        }
    },

    async createFreeMembershipForGuest(params: {
        password: string;
        tier: SailPassTier;
        primaryMember: { name: string; email: string; phone: string; dateOfBirth: string };
        spouse: { name: string; dateOfBirth: string } | null;
        children: Array<{ name: string; dateOfBirth: string }>;
    }): Promise<{ data: SailPassMembership | null; error: string | null }> {
        const complimentaryId = `FREE_SIGNATURE_${Date.now()}`;
        return this.createMembershipAfterPayment({
            userId: null,
            password: params.password,
            tier: params.tier,
            primaryMember: params.primaryMember,
            spouse: params.spouse,
            children: params.children,
            razorpayPaymentId: complimentaryId,
            razorpayOrderId: `FREE_ORDER_${Date.now()}`,
            razorpaySignature: `FREE_SIG_${complimentaryId}`,
            amountPaid: 0,
            currency: 'INR',
        });
    },

    async createMembershipAfterPayment(params: {
        userId: string | null;
        password?: string;
        tier: SailPassTier;
        primaryMember: { name: string; email: string; phone: string; dateOfBirth: string };
        spouse: { name: string; dateOfBirth: string } | null;
        children: Array<{ name: string; dateOfBirth: string }>;
        razorpayPaymentId: string;
        razorpayOrderId: string;
        razorpaySignature: string;
        amountPaid: number;
        currency?: string;
    }): Promise<{ data: SailPassMembership | null; error: string | null }> {
        try {
            const { data, error } = await supabase.functions.invoke('create-sailpass-member-after-payment', {
                body: { ...params }
            });

            if (error) {
                console.error('Edge Function Error:', error);
                const context = (error as { context?: Response }).context;
                if (context) {
                    try {
                        const payload = await context.json();
                        if (payload?.error) {
                            return { data: null, error: payload.error };
                        }
                    } catch {
                        // Fall through to generic message
                    }
                }
                return { data: null, error: error.message || 'Error occurred while creating membership' };
            }

            if (!data || !data.data) {
                return { data: null, error: data?.error || 'No member returned' };
            }

            // data.data receives the member table row from the edge function
            const row = data.data as MemberRow;
            return { data: dbRowToMembership(row, []), error: null };
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to create membership';
            return { data: null, error: msg };
        }
    },
};
