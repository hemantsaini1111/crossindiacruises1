import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0'
import * as crypto from "https://deno.land/std@0.177.0/node/crypto.ts"

// const corsHeaders = {
//   "Access-Control-Allow-Origin": "*",
//   "Access-Control-Allow-Methods": "POST, OPTIONS",
//   "Access-Control-Allow-Headers":
//     "authorization, x-client-info, apikey, content-type",
// }
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    const body = await req.json()

    const {
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      userId,
      password,
      tier,
      primaryMember,
      amountPaid,
      currency,
      spouse,
      children
    } = body

    // ==========================
    // 1️⃣ BASIC VALIDATION
    // ==========================
    if (
      !razorpayPaymentId ||
      !razorpayOrderId ||
      !razorpaySignature ||
      !tier ||
      !primaryMember
    ) {
      return new Response(
        JSON.stringify({ error: "Missing required inputs" }),
        { status: 400, headers: corsHeaders }
      )
    }

    const razorpaySecret = Deno.env.get("RAZORPAY_KEY_SECRET")

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )

    // ==========================
    // 2️⃣ VERIFY RAZORPAY SIGNATURE (skip for complimentary / free memberships)
    // ==========================
    const paidAmount = Number(amountPaid ?? 0)
    const isComplimentary = paidAmount === 0

    if (!isComplimentary) {
      if (!razorpaySecret) {
        throw new Error("RAZORPAY_KEY_SECRET not configured")
      }

      const generatedSignature = crypto
        .createHmac("sha256", razorpaySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex")

      if (generatedSignature !== razorpaySignature) {
        return new Response(
          JSON.stringify({ error: "Invalid payment signature" }),
          { status: 400, headers: corsHeaders }
        )
      }
    }

    // ==========================
    // 3️⃣ IDEMPOTENCY CHECK
    // ==========================
    const { data: existingPayment } = await supabaseAdmin
      .from("payments")
      .select("membership_id")
      .eq("provider_payment_id", razorpayPaymentId)
      .eq("payment_type", "subscription")
      .maybeSingle()

    if (existingPayment?.membership_id) {
      const { data: existingMembership } = await supabaseAdmin
        .from("members")
        .select("*")
        .eq("id", existingPayment.membership_id)
        .single()

      return new Response(
        JSON.stringify({ data: existingMembership }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // ==========================
    // 4️⃣ RESOLVE OR CREATE USER (SUPABASE v2 SAFE)
    // ==========================
    let finalUserId = userId

    if (!finalUserId) {
      if (!password || !primaryMember.email) {
        throw new Error("Password and Email required for guest account")
      }

      const emailToUse = primaryMember.email.trim().toLowerCase()

      // Supabase v2 compatible way to check existing users
      const { data: usersData, error: listError } =
        await supabaseAdmin.auth.admin.listUsers({
          page: 1,
          perPage: 1000,
        })

      if (listError) {
        throw new Error(listError.message)
      }

      const existingUser = usersData.users.find(
        (u) => u.email?.toLowerCase() === emailToUse
      )

      if (existingUser) {
        finalUserId = existingUser.id
      } else {
        const { data: newAuthUser, error: userError } =
          await supabaseAdmin.auth.admin.createUser({
            email: emailToUse,
            password: password,
            email_confirm: true,
            user_metadata: { full_name: primaryMember.name.trim() }
          })

        if (userError || !newAuthUser.user) {
          throw new Error(userError?.message || "User creation failed")
        }

        finalUserId = newAuthUser.user.id
      }
    }

    // ==========================
    // 5️⃣ VALIDATE TIER
    // ==========================
    const allowedTiers = ["signature", "privilege", "elite"]
    const tierLower = tier.toLowerCase().trim()

    if (!allowedTiers.includes(tierLower)) {
      throw new Error("Invalid tier selected")
    }

    // ==========================
    // 6️⃣ CREATE MEMBERSHIP
    // ==========================
    const activatedAt = new Date()
    const expiresAt = new Date()
    expiresAt.setFullYear(expiresAt.getFullYear() + 1)

    const dateStr = activatedAt.toISOString().slice(0, 10).replace(/-/g, "")
    const tierCode = tierLower.substring(0, 4).toUpperCase()
    const randomPart = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()
    const memberIdString = `SP-${tierCode}-${dateStr}-${randomPart}`

    const { data: newMember, error: memberError } =
      await supabaseAdmin
        .from("members")
        .insert([{
          user_id: finalUserId,
          tier: tierLower,
          member_id: memberIdString,
          status: "active",
          activated_at: activatedAt.toISOString(),
          expires_at: expiresAt.toISOString(),
          primary_name: primaryMember.name.trim(),
          primary_email: primaryMember.email.trim(),
          primary_phone: primaryMember.phone.trim(),
          primary_dob: primaryMember.dateOfBirth?.trim() || null
        }])
        .select()
        .single()

    if (memberError || !newMember) {
      throw new Error(memberError?.message || "Membership creation failed")
    }

    // ==========================
    // 7️⃣ INSERT FAMILY MEMBERS
    // ==========================
    const familyMembers = []

    if (spouse?.name?.trim()) {
      familyMembers.push({
        member_id: newMember.id,
        role: "spouse",
        name: spouse.name.trim(),
        date_of_birth: spouse.dateOfBirth?.trim() || null
      })
    }

    if (Array.isArray(children)) {
      for (const child of children) {
        if (child?.name?.trim()) {
          familyMembers.push({
            member_id: newMember.id,
            role: "child",
            name: child.name.trim(),
            date_of_birth: child.dateOfBirth?.trim() || null
          })
        }
      }
    }

    if (familyMembers.length > 0) {
      await supabaseAdmin.from("family_members").insert(familyMembers)
    }

    // ==========================
    // 8️⃣ RECORD PAYMENT
    // ==========================
    await supabaseAdmin.from("payments").insert([{
      membership_id: newMember.id,
      amount: paidAmount,
      currency: currency || "INR",
      provider: isComplimentary ? "complimentary" : "razorpay",
      provider_order_id: razorpayOrderId,
      provider_payment_id: razorpayPaymentId,
      provider_signature: razorpaySignature,
      status: "captured",
      method: isComplimentary ? "complimentary" : "razorpay",
      payment_type: "subscription"
    }])

    // ==========================
    // 9️⃣ SUCCESS RESPONSE
    // ==========================
    return new Response(
      JSON.stringify({ data: newMember }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )

  } catch (error: any) {
    console.error("Edge Function Error:", error)

    return new Response(
      JSON.stringify({ error: error.message || "Internal Server Error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})