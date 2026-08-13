/**
 * Public Edge Function: Create Razorpay order for SailPass (guest checkout).
 * Does NOT require auth — used when a new user is buying SailPass; account is created after payment.
 * Validates receipt prefix SAILPASS- to ensure this endpoint is only used for SailPass orders.
 */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let body: { amount?: number; currency?: string; receipt?: string }
    try {
      body = await req.json()
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid request body (expected JSON)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }
    const amount = body?.amount
    const currency = body?.currency ?? "INR"
    const receipt = body?.receipt

    if (!amount || amount < 100) {
      return new Response(
        JSON.stringify({ error: "Amount must be at least ₹1" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!receipt || typeof receipt !== "string" || !receipt.startsWith("SAILPASS-")) {
      return new Response(
        JSON.stringify({ error: "Invalid receipt for SailPass order (must start with SAILPASS-)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({ error: "Payment configuration error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const razorpayAuth = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

    console.log(`SailPass guest order | receipt=${receipt} amount=${amount}`);

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: razorpayAuth,
      },
      body: JSON.stringify({
        amount: Math.round(amount),
        currency,
        receipt,
      }),
    });

    const orderData = await response.json();

    if (!response.ok) {
      const errMsg = orderData?.error?.description || orderData?.error?.reason || "Razorpay order failed"
      console.error("Razorpay Error:", orderData)
      return new Response(
        JSON.stringify({ error: errMsg }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    if (!orderData?.id || orderData?.amount == null) {
      console.error("Razorpay returned invalid order:", orderData)
      return new Response(
        JSON.stringify({ error: "Invalid order response from payment provider" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    return new Response(JSON.stringify(orderData), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("create-sailpass-order Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal Server Error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
