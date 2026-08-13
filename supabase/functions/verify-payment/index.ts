
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as crypto from "https://deno.land/std@0.177.0/node/crypto.ts";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-application-name',
}

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const {
            booking_id,
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature
        } = await req.json()

        // 1. Verify Signature
        const secret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? ''
        if (!secret) throw new Error('Server configuration error: Missing RAZORPAY_KEY_SECRET')

        const generated_signature = crypto
            .createHmac("sha256", secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");

        if (generated_signature !== razorpay_signature) {
            throw new Error('Invalid payment signature')
        }

        // 2. Initialize Admin DB Client
        const supabaseAdmin = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        // 3. Idempotency Check: Check if payment already recorded
        const { data: existingPayment } = await supabaseAdmin
            .from('payments')
            .select('id')
            .eq('provider_payment_id', razorpay_payment_id)
            .single()

        if (existingPayment) {
            console.log("Payment already recorded, skipping.")
            return new Response(JSON.stringify({ success: true }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            })
        }

        // 4. Fetch Booking Amount for specific record
        const { data: bookingData, error: fetchError } = await supabaseAdmin
            .from('bookings')
            .select('total_amount, currency')
            .eq('id', booking_id)
            .single()

        if (fetchError || !bookingData) {
            throw new Error('Booking not found for verification')
        }

        // 5. Record Payment
        const { error: paymentError } = await supabaseAdmin
            .from('payments')
            .insert({
                booking_id: booking_id,
                amount: bookingData.total_amount,
                currency: bookingData.currency || 'INR',
                provider: 'razorpay',
                provider_order_id: razorpay_order_id,
                provider_payment_id: razorpay_payment_id,
                provider_signature: razorpay_signature,
                status: 'captured',
                method: 'razorpay'
            })

        if (paymentError) {
            console.error('Payment insert error', paymentError)
            throw new Error('Failed to record payment')
        }

        // 6. Update Booking Status
        const { error: bookingError } = await supabaseAdmin
            .from('bookings')
            .update({
                payment_status: 'paid',
                booking_status: 'confirmed',
                transaction_id: razorpay_payment_id
            })
            .eq('id', booking_id)

        if (bookingError) {
            console.error('Booking update error', bookingError)
            throw new Error('Failed to update booking status')
        }

        return new Response(
            JSON.stringify({ success: true }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            }
        )

    } catch (error) {
        console.error('Verify Pament Error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400
            }
        )
    }
})
