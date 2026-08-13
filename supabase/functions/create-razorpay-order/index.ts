import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * CORS headers
 */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    /**
     * 1️⃣ Read Authorization header from frontend
     */
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing Authorization header" }),
        { status: 401, headers: corsHeaders }
      );
    }

    /**
     * 2️⃣ Create Supabase admin client (SERVICE ROLE)
     */
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    /**
     * 3️⃣ Verify user using access token
     */
    const {
      data: { user },
      error: userError,
    } = await supabaseAdmin.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized user" }),
        { status: 401, headers: corsHeaders }
      );
    }

    /**
     * 4️⃣ Parse request body
     */
    const { amount, currency = "INR", receipt } = await req.json();

    if (!amount || amount < 100) {
      return new Response(
        JSON.stringify({ error: "Amount must be at least ₹1" }),
        { status: 400, headers: corsHeaders }
      );
    }

    /**
     * 5️⃣ Razorpay credentials
     */
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({ error: "Payment configuration error" }),
        { status: 500, headers: corsHeaders }
      );
    }

    const razorpayAuth = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

    console.log(
      `User ${user.id} creating Razorpay order | receipt=${receipt}`
    );

    /**
     * 6️⃣ Create Razorpay order
     */
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: razorpayAuth,
      },
      body: JSON.stringify({
        amount: Math.round(amount), // paise
        currency,
        receipt,
      }),
    });

    const orderData = await response.json();

    if (!response.ok) {
      console.error("Razorpay Error:", orderData);
      return new Response(
        JSON.stringify({
          error: orderData?.error?.description || "Razorpay order failed",
        }),
        { status: 500, headers: corsHeaders }
      );
    }

    /**
     * 7️⃣ Return order to frontend
     */
    return new Response(JSON.stringify(orderData), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Edge Function Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal Server Error" }),
      { status: 500, headers: corsHeaders }
    );
  }
});
