import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";
import { Resend } from "npm:resend";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // 🔐 1️⃣ Strict Internal Authorization Check
    const authHeader = req.headers.get("authorization");
    const apiKeyHeader = req.headers.get("apikey");

    if (
      !authHeader ||
      !apiKeyHeader ||
      authHeader !== `Bearer ${SERVICE_ROLE_KEY}` ||
      apiKeyHeader !== SERVICE_ROLE_KEY
    ) {
      console.error("Unauthorized request");
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 📦 2️⃣ Parse Request Body
    const { record } = await req.json();

    if (!record) {
      return new Response(
        JSON.stringify({ error: "No booking record provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const {
      id,
      customer_name,
      customer_email,
      booking_reference,
      itinerary_name,
      journey_date,
      total_passengers,
      total_amount,
      confirmation_email_sent
    } = record;

    if (!id || !customer_email || !itinerary_name) {
      return new Response(
        JSON.stringify({ error: "Missing required booking fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 🚫 3️⃣ Prevent Duplicate Emails
    if (confirmation_email_sent) {
      return new Response(
        JSON.stringify({ message: "Confirmation email already sent" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 📅 4️⃣ Format Travel Date
    const formattedDate = new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(journey_date));

    // ✉️ 5️⃣ Build Email Template
    const htmlContent = `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
        <div style="background: #0a3d62; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">Booking Confirmed!</h1>
        </div>

        <div style="padding: 30px;">
          <p>Dear <strong>${customer_name}</strong>,</p>
          <p>Your booking with <strong>Cross India Cruises</strong> has been successfully confirmed.</p>

          <div style="background: #f9f9f9; padding: 20px; border-left: 4px solid #0a3d62; margin: 20px 0;">
            <p><strong>Booking ID:</strong> ${booking_reference || id}</p>
            <p><strong>Package:</strong> ${itinerary_name}</p>
            <p><strong>Travel Date:</strong> ${formattedDate}</p>
            <p><strong>Guests:</strong> ${total_passengers}</p>
            <p><strong>Amount Paid:</strong> ₹${total_amount}</p>
          </div>

          <h3>What happens next?</h3>
          <ul>
            <li>Detailed itinerary & boarding instructions will be shared soon.</li>
            <li>Our support team may contact you for coordination.</li>
            <li>Please carry valid government ID during travel.</li>
          </ul>

          <p>We look forward to hosting you onboard!</p>
          <p><strong>Team Cross India Cruises</strong></p>
        </div>

        <div style="background: #f4f4f4; padding: 15px; text-align: center; font-size: 12px;">
          © ${new Date().getFullYear()} Cross India Cruises. All rights reserved.
        </div>
      </div>
    `;

    // 📤 6️⃣ Send Email (Subject = itinerary_name)
    const { data, error } = await resend.emails.send({
      from: "Cross India Cruises <reservations@crossindiacruises.com>",
      to: customer_email,
      subject: itinerary_name,
      html: htmlContent,
    });

    if (error) {
      console.error("Resend error:", error);
      throw error;
    }

    // 🗄 7️⃣ Update confirmation_email_sent
    const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const { error: updateError } = await supabaseAdmin
      .from("bookings")
      .update({ confirmation_email_sent: true })
      .eq("id", id);

    if (updateError) {
      console.error("Failed to update confirmation flag:", updateError);
    }

    return new Response(
      JSON.stringify({ success: true, emailId: data?.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Function error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal Server Error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});