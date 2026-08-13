import { supabase } from '../lib/supabase';

export interface PaymentOrder {
    id: string;
    entity: string;
    amount: number;
    amount_paid: number;
    amount_due: number;
    currency: string;
    receipt: string;
    status: string;
    attempts: number;
    notes: any[];
    created_at: number;
}

export const paymentService = {
    /**
     * Create a Razorpay Order via Supabase Edge Function
     */
    async createOrder(bookingId: string, amount: number, currency: string = 'INR'): Promise<{ data: PaymentOrder | null; error: any }> {
        try {
            console.log('Creating Razorpay order for:', bookingId, amount);

            const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
                body: {
                    amount: amount * 100, // Convert to paise
                    currency: currency,
                    receipt: bookingId
                }
            });

            if (error) {
                console.error('Supabase Function Error:', error);
                return { data: null, error };
            }

            return { data, error: null };
        } catch (error) {
            console.error('Payment Service Error:', error);
            return { data: null, error };
        }
    },

    /**
     * Record a successful payment in the database
     */
    async createPaymentRecord(paymentData: {
        bookingId: string;
        amount: number;
        currency: string;
        providerOrderId: string;
        providerPaymentId: string;
        providerSignature: string;
        status: string;
        method?: string;
    }): Promise<{ error: any }> {
        try {
            const { error } = await supabase
                .from('payments')
                .insert({
                    booking_id: paymentData.bookingId,
                    amount: paymentData.amount,
                    currency: paymentData.currency,
                    provider: 'razorpay',
                    provider_order_id: paymentData.providerOrderId,
                    provider_payment_id: paymentData.providerPaymentId,
                    provider_signature: paymentData.providerSignature,
                    status: paymentData.status,
                    method: paymentData.method
                });

            if (error) {
                console.error('Error recording payment:', error);
                return { error };
            }
            return { error: null };
        } catch (error) {
            console.error('Payment Record Service Error:', error);
            return { error };
        }
    },

    /**
     * Create a Razorpay Order for SailPass subscription (requires auth).
     */
    async createSailPassOrder(membershipId: string, amount: number, currency: string = 'INR'): Promise<{ data: PaymentOrder | null; error: any }> {
        try {
            console.log('Creating Razorpay order for SailPass:', membershipId, amount);

            const { data: { session }, error: sessionError } = await supabase.auth.getSession();
            if (sessionError || !session) {
                return {
                    data: null,
                    error: { message: 'Authentication required. Please log in to continue.' }
                };
            }

            const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
                body: {
                    amount: amount * 100,
                    currency: currency,
                    receipt: `SAILPASS-${membershipId}`
                }
            });

            if (error) {
                console.error('Supabase Function Error:', error);
                let msg = error?.message ?? 'Failed to create order';
                const ctx = error && (error as { context?: Response }).context;
                if (ctx && typeof (ctx as Response).json === 'function') {
                    try {
                        const body = await (ctx as Response).json() as { error?: string };
                        if (body?.error) msg = body.error;
                    } catch { /* ignore */ }
                }
                return { data: null, error: { message: msg } };
            }

            if (!data || typeof data !== 'object' || !(data as PaymentOrder).id || (data as PaymentOrder).amount == null) {
                return {
                    data: null,
                    error: { message: 'Invalid order response from server. Please try again.' }
                };
            }

            return { data: data as PaymentOrder, error: null };
        } catch (error) {
            console.error('SailPass Payment Service Error:', error);
            return {
                data: null,
                error: { message: error instanceof Error ? error.message : 'Failed to create payment order' }
            };
        }
    },

    /**
     * Create a Razorpay Order for SailPass for guest (no auth). Calls public edge function create-sailpass-order.
     * Use when new user is buying SailPass; account is created after payment.
     */
    async createSailPassOrderGuest(membershipId: string, amount: number, currency: string = 'INR'): Promise<{ data: PaymentOrder | null; error: any }> {
        try {
            console.log('Creating Razorpay order for SailPass (guest):', membershipId, amount);

            const { data, error } = await supabase.functions.invoke('create-sailpass-order', {
                body: {
                    amount: amount * 100,
                    currency: currency,
                    receipt: `SAILPASS-${membershipId}`
                }
            });

            if (error) {
                console.error('Supabase Function Error:', error);
                let msg = error?.message ?? 'Failed to create order';
                const ctx = error && (error as { context?: Response }).context;
                if (ctx && typeof (ctx as Response).json === 'function') {
                    try {
                        const body = await (ctx as Response).json() as { error?: string };
                        if (body?.error) msg = body.error;
                    } catch { /* ignore */ }
                }
                return { data: null, error: { message: msg } };
            }

            if (!data || typeof data !== 'object' || !(data as PaymentOrder).id || (data as PaymentOrder).amount == null) {
                const bodyError = (data as { error?: string })?.error;
                return {
                    data: null,
                    error: { message: bodyError || 'Invalid order response from server. Please try again.' }
                };
            }

            return { data: data as PaymentOrder, error: null };
        } catch (error) {
            console.error('SailPass Guest Payment Service Error:', error);
            return {
                data: null,
                error: { message: error instanceof Error ? error.message : 'Failed to create payment order' }
            };
        }
    },

    /**
     * Record a successful SailPass subscription payment
     */
    async createSailPassPaymentRecord(paymentData: {
        membershipId: string;
        amount: number;
        currency: string;
        providerOrderId: string;
        providerPaymentId: string;
        providerSignature: string;
        status: string;
        method?: string;
    }): Promise<{ error: any }> {
        try {
            const { error } = await supabase
                .from('payments')
                .insert({
                    membership_id: paymentData.membershipId,
                    amount: paymentData.amount,
                    currency: paymentData.currency,
                    provider: 'razorpay',
                    provider_order_id: paymentData.providerOrderId,
                    provider_payment_id: paymentData.providerPaymentId,
                    provider_signature: paymentData.providerSignature,
                    status: paymentData.status,
                    method: paymentData.method,
                    payment_type: 'subscription'
                });

            if (error) {
                console.error('Error recording SailPass payment:', error);
                return { error };
            }
            return { error: null };
        } catch (error) {
            console.error('SailPass Payment Record Service Error:', error);
            return { error };
        }
    }
};
