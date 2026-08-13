/**
 * Creates a SailPass membership after payment. Uses service role so RLS is bypassed.
 * Works with or without email confirmation (no session required).
 * Verifies Razorpay signature before inserting.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import * as crypto from 'https://deno.land/std@0.177.0/node/crypto.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-application-name',
}

interface Body {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
  user_id: string
  tier: string
  primary_name: string
  primary_email: string
  primary_phone: string
  primary_dob: string | null
  spouse_name?: string | null
  spouse_dob?: string | null
  children?: Array<{ name: string; date_of_birth: string | null }>
  amount_paid: number
  currency?: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    let body: Body
    try {
      body = (await req.json()) as Body
    } catch {
      throw new Error('Invalid request body (expected JSON)')
    }
    if (!body || typeof body !== 'object') {
      throw new Error('Missing request body')
    }
    const razorpay_payment_id = body.razorpay_payment_id && String(body.razorpay_payment_id).trim()
    const razorpay_order_id = body.razorpay_order_id && String(body.razorpay_order_id).trim()
    const razorpay_signature = body.razorpay_signature && String(body.razorpay_signature).trim()
    let user_id = body.user_id && String(body.user_id).trim()
    const tier = body.tier && String(body.tier).trim()
    const primary_name = (body.primary_name != null ? String(body.primary_name) : '').trim()
    const primary_email = (body.primary_email != null ? String(body.primary_email) : '').trim()
    const primary_phone = (body.primary_phone != null ? String(body.primary_phone) : '').trim()
    // Schema: members.primary_dob is date (nullable). Send YYYY-MM-DD or null.
    const primary_dobRaw = body.primary_dob != null && body.primary_dob !== '' ? String(body.primary_dob).trim() : null
    const primary_dob = primary_dobRaw && /^\d{4}-\d{2}-\d{2}/.test(primary_dobRaw) ? primary_dobRaw.slice(0, 10) : null
    const spouse_name = body.spouse_name != null && body.spouse_name !== '' ? String(body.spouse_name).trim() : null
    const spouse_dob = body.spouse_dob != null && body.spouse_dob !== '' ? String(body.spouse_dob).trim() : null
    const children = Array.isArray(body.children) ? body.children : []
    const amount_paid = typeof body.amount_paid === 'number' ? body.amount_paid : Number(body.amount_paid)
    const currency = (body.currency != null ? String(body.currency) : 'INR').trim() || 'INR'

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !user_id || !tier) {
      throw new Error('Missing required fields: payment_id, order_id, signature, user_id, tier')
    }
    if (!primary_name || !primary_email || !primary_phone) {
      throw new Error('Missing required fields: primary_name, primary_email, primary_phone')
    }
    if (Number.isNaN(amount_paid) || amount_paid <= 0) {
      throw new Error('Invalid amount_paid')
    }

    const allowedTiers = ['signature', 'privilege', 'elite']
    const tierLower = (tier || '').toLowerCase()
    if (!allowedTiers.includes(tierLower)) {
      throw new Error(`Invalid tier: ${tier}. Allowed: ${allowedTiers.join(', ')}`)
    }

    // 1. Verify Razorpay signature
    const secret = Deno.env.get('RAZORPAY_KEY_SECRET') ?? ''
    if (!secret) throw new Error('Server configuration error: Missing RAZORPAY_KEY_SECRET')
    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex')
    if (generated_signature !== razorpay_signature) {
      throw new Error(
        'Invalid payment signature. Ensure production uses the same Razorpay keys (live or test) for the frontend and all Edge Functions.'
      )
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 2. Resolve user_id: use provided id if user exists, else create user (handles signUp race)
    let authUser = await supabaseAdmin.auth.admin.getUserById(user_id)
    if (authUser.error || !authUser.data?.user) {
      const createRes = await supabaseAdmin.auth.admin.createUser({
        email: primary_email,
        email_confirm: true,
        user_metadata: { full_name: primary_name },
      })
      if (createRes.data?.user) {
        user_id = createRes.data.user.id
      } else if (createRes.error?.message?.includes('already') || createRes.error?.message?.includes('registered')) {
        await new Promise((r) => setTimeout(r, 1000))
        authUser = await supabaseAdmin.auth.admin.getUserById(user_id)
        if (authUser.error || !authUser.data?.user) {
          throw new Error('User account not found. Please try again or contact support with your Payment ID.')
        }
      } else {
        throw new Error(createRes.error?.message || 'User account could not be created. Please contact support with your Payment ID.')
      }
    }

    // 3. Idempotency: already have a payment for this payment_id?
    const { data: existingPayment } = await supabaseAdmin
      .from('payments')
      .select('id, membership_id')
      .eq('provider_payment_id', razorpay_payment_id)
      .eq('payment_type', 'subscription')
      .maybeSingle()

    if (existingPayment?.membership_id) {
      const { data: existingMember, error: existingErr } = await supabaseAdmin
        .from('members')
        .select('*')
        .eq('id', existingPayment.membership_id)
        .single()
      if (existingErr || !existingMember) {
        console.error('Idempotency: payment exists but member not found', existingErr)
        throw new Error('Payment already recorded but membership data inconsistent. Contact support with your Payment ID.')
      }
      return new Response(JSON.stringify({ data: existingMember, already_created: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    // 4. Create member row — schema: user_id, tier, member_id, status, activated_at, expires_at, primary_*, (created_at/updated_at default)
    const validFrom = new Date().toISOString()
    const validUntil = new Date()
    validUntil.setFullYear(validUntil.getFullYear() + 1)
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const tierCode = tierLower.toUpperCase().slice(0, 4)
    const memberId = `SP-${tierCode}-${dateStr}-${String(Date.now()).slice(-4)}`

    const { data: memberRow, error: memberError } = await supabaseAdmin
      .from('members')
      .insert({
        user_id,
        tier: tierLower,
        member_id: memberId,
        status: 'active',
        activated_at: validFrom,
        expires_at: validUntil.toISOString(),
        primary_name,
        primary_email,
        primary_phone,
        primary_dob: primary_dob ?? null,
      })
      .select()
      .single()
    if (memberError) {
      console.error('Member insert error', memberError)
      throw new Error(`Membership create failed: ${memberError.message || memberError.code || 'unknown'}`)
    }

    // 5. Family members — schema: member_id, role ('spouse'|'child'), name, date_of_birth (date, nullable)
    const toDateOnly = (s: string | null | undefined): string | null => {
      if (s == null || typeof s !== 'string') return null
      const t = s.trim()
      if (!t) return null
      return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : null
    }
    const familyRows: { member_id: string; role: string; name: string; date_of_birth: string | null }[] = []
    if (spouse_name?.trim()) {
      familyRows.push({
        member_id: memberRow.id,
        role: 'spouse',
        name: spouse_name.trim(),
        date_of_birth: toDateOnly(spouse_dob),
      })
    }
    for (const c of children) {
      if (c?.name?.trim()) {
        familyRows.push({
          member_id: memberRow.id,
          role: 'child',
          name: c.name.trim(),
          date_of_birth: toDateOnly(c.date_of_birth),
        })
      }
    }
    if (familyRows.length > 0) {
      const { error: familyErr } = await supabaseAdmin.from('family_members').insert(familyRows)
      if (familyErr) {
        console.error('Family members insert error', familyErr)
        throw new Error(`Family members save failed: ${familyErr.message}`)
      }
    }

    // 6. Record payment — schema: membership_id, amount, currency, provider, provider_*, status, method, payment_type; booking_id null for subscription
    const { error: paymentErr } = await supabaseAdmin.from('payments').insert({
      booking_id: null,
      membership_id: memberRow.id,
      amount: amount_paid,
      currency: currency || 'INR',
      provider: 'razorpay',
      provider_order_id: razorpay_order_id,
      provider_payment_id: razorpay_payment_id,
      provider_signature: razorpay_signature,
      status: 'captured',
      method: 'razorpay',
      payment_type: 'subscription',
    })
    if (paymentErr) {
      console.error('Payment insert error', paymentErr)
      throw new Error(`Payment record failed: ${paymentErr.message}`)
    }

    return new Response(JSON.stringify({ data: memberRow }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create SailPass member'
    console.error('create-sailpass-member error:', err)
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
