/**
 * Nautical Miles (NM) Service
 * Handles all NM wallet operations: earn, reverse, redeem, balance, history
 * Rules:
 *  - 1 NM per ₹100 spent on eligible transactions
 *  - Minimum 1,000 NM to redeem
 *  - NM expire 24 months from earn date
 *  - Cancelled/refunded bookings reverse the NM earned
 */

import { supabase } from '../lib/supabase';

export interface NMTransaction {
    id: string;
    member_id: string;
    user_id: string;
    type: 'earn' | 'reverse' | 'redeem';
    miles: number;
    booking_id: string | null;
    description: string | null;
    amount_paid: number | null;
    earned_at: string;
    expires_at: string | null;
    created_at: string;
}

export interface NMRedemption {
    id: string;
    member_id: string;
    user_id: string;
    miles_redeemed: number;
    booking_id: string | null;
    discount_value: number | null;
    redeemed_at: string;
}

export interface NMBalance {
    total: number;
    expiringSoon: { miles: number; expiresAt: string } | null;
}

const NM_PER_RUPEE = 1 / 100; // 1 NM per ₹100
const MIN_REDEMPTION = 1000; // Minimum 1,000 NM to redeem
const EXPIRY_MONTHS = 24; // NM expire after 24 months
const EXPIRY_ALERT_DAYS = 60; // Warn if expiring within 60 days

export const nmService = {
    /**
     * Calculate NM for a given amount
     */
    calculateNM(amountInRupees: number): number {
        return Math.floor(amountInRupees * NM_PER_RUPEE);
    },

    /**
     * Get current NM balance (sum of active, non-expired transactions)
     */
    async getBalance(userId: string): Promise<{ data: NMBalance | null; error: string | null }> {
        try {
            const now = new Date().toISOString();

            const { data, error } = await supabase
                .from('nm_transactions')
                .select('miles, expires_at, earned_at')
                .eq('user_id', userId)
                .or(`expires_at.gt.${now},expires_at.is.null`); // non-expired

            if (error) return { data: null, error: error.message };

            const total = (data || []).reduce((sum, t) => sum + (t.miles || 0), 0);

            // Find miles expiring within 60 days
            const alertDate = new Date();
            alertDate.setDate(alertDate.getDate() + EXPIRY_ALERT_DAYS);
            const expiringSoon = (data || [])
                .filter(t => t.expires_at && new Date(t.expires_at) < alertDate && new Date(t.expires_at) > new Date() && t.miles > 0)
                .reduce((acc, t) => {
                    if (!acc) return { miles: t.miles, expiresAt: t.expires_at! };
                    return new Date(t.expires_at!) < new Date(acc.expiresAt)
                        ? { miles: acc.miles + t.miles, expiresAt: t.expires_at! }
                        : { miles: acc.miles + t.miles, expiresAt: acc.expiresAt };
                }, null as { miles: number; expiresAt: string } | null);

            return { data: { total: Math.max(0, total), expiringSoon }, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    },

    /**
     * Get earn history (type = 'earn' or 'reverse')
     */
    async getEarnHistory(userId: string): Promise<{ data: NMTransaction[]; error: string | null }> {
        try {
            const { data, error } = await supabase
                .from('nm_transactions')
                .select('*')
                .eq('user_id', userId)
                .in('type', ['earn', 'reverse'])
                .order('earned_at', { ascending: false });

            if (error) return { data: [], error: error.message };
            return { data: (data || []) as NMTransaction[], error: null };
        } catch (err: any) {
            return { data: [], error: err.message };
        }
    },

    /**
     * Get redemption history
     */
    async getRedemptionHistory(userId: string): Promise<{ data: NMRedemption[]; error: string | null }> {
        try {
            const { data, error } = await supabase
                .from('nm_redemptions')
                .select('*')
                .eq('user_id', userId)
                .order('redeemed_at', { ascending: false });

            if (error) return { data: [], error: error.message };
            return { data: (data || []) as NMRedemption[], error: null };
        } catch (err: any) {
            return { data: [], error: err.message };
        }
    },

    /**
     * Earn NM for a booking (1 NM per ₹100)
     */
    async earnNM(params: {
        memberId: string;
        userId: string;
        bookingId: string | null;
        amountPaid: number;
        description?: string;
    }): Promise<{ data: NMTransaction | null; error: string | null }> {
        try {
            const miles = this.calculateNM(params.amountPaid);
            if (miles <= 0) return { data: null, error: 'Amount too low to earn NM' };

            const earnedAt = new Date();
            const expiresAt = new Date(earnedAt);
            expiresAt.setMonth(expiresAt.getMonth() + EXPIRY_MONTHS);

            const { data, error } = await supabase
                .from('nm_transactions')
                .insert({
                    member_id: params.memberId,
                    user_id: params.userId,
                    type: 'earn',
                    miles,
                    booking_id: params.bookingId,
                    description: params.description || `Earned from booking`,
                    amount_paid: params.amountPaid,
                    earned_at: earnedAt.toISOString(),
                    expires_at: expiresAt.toISOString(),
                })
                .select()
                .single();

            if (error) return { data: null, error: error.message };
            return { data: data as NMTransaction, error: null };
        } catch (err: any) {
            return { data: null, error: err.message };
        }
    },

    /**
     * Reverse NM when booking is cancelled/refunded
     */
    async reverseNM(params: {
        memberId: string;
        userId: string;
        bookingId: string;
        milesEarned: number;
        description?: string;
    }): Promise<{ error: string | null }> {
        try {
            const { error } = await supabase
                .from('nm_transactions')
                .insert({
                    member_id: params.memberId,
                    user_id: params.userId,
                    type: 'reverse',
                    miles: -Math.abs(params.milesEarned),
                    booking_id: params.bookingId,
                    description: params.description || `Reversed: booking cancelled`,
                    earned_at: new Date().toISOString(),
                    expires_at: null,
                });

            return { error: error?.message || null };
        } catch (err: any) {
            return { error: err.message };
        }
    },

    /**
     * Redeem NM (minimum 1,000 NM required)
     */
    async redeemNM(params: {
        memberId: string;
        userId: string;
        milesToRedeem: number;
        bookingId?: string;
        discountValue?: number;
    }): Promise<{ error: string | null }> {
        try {
            if (params.milesToRedeem < MIN_REDEMPTION) {
                return { error: `Minimum ${MIN_REDEMPTION} NM required to redeem` };
            }

            // Check current balance
            const { data: balance } = await this.getBalance(params.userId);
            if (!balance || balance.total < params.milesToRedeem) {
                return { error: 'Insufficient NM balance' };
            }

            // Insert redeem transaction
            const { error: txError } = await supabase
                .from('nm_transactions')
                .insert({
                    member_id: params.memberId,
                    user_id: params.userId,
                    type: 'redeem',
                    miles: -Math.abs(params.milesToRedeem),
                    booking_id: params.bookingId || null,
                    description: `Redeemed ${params.milesToRedeem} NM`,
                    earned_at: new Date().toISOString(),
                    expires_at: null,
                });

            if (txError) return { error: txError.message };

            // Record in redemptions table
            const { error: redError } = await supabase
                .from('nm_redemptions')
                .insert({
                    member_id: params.memberId,
                    user_id: params.userId,
                    miles_redeemed: params.milesToRedeem,
                    booking_id: params.bookingId || null,
                    discount_value: params.discountValue || null,
                    redeemed_at: new Date().toISOString(),
                });

            return { error: redError?.message || null };
        } catch (err: any) {
            return { error: err.message };
        }
    },

    /**
     * Delete specific transactions by ID (used to clean up duplicates)
     */
    async deleteTransactionsByIds(ids: string[]): Promise<{ error: string | null }> {
        try {
            if (ids.length === 0) return { error: null };
            const { error } = await supabase
                .from('nm_transactions')
                .delete()
                .in('id', ids);
            return { error: error?.message || null };
        } catch (err: any) {
            return { error: err.message };
        }
    },

    MIN_REDEMPTION,
    EXPIRY_ALERT_DAYS,
};
