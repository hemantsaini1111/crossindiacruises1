import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import { Resend } from "npm:resend";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { payment_id } = await req.json();

        if (!payment_id) {
            return new Response(JSON.stringify({ error: "payment_id is required" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

        // 1. Fetch payment and join with member details
        // Note: Adjust 'members' to your actual foreign key relationship name if different
        const { data: payment, error: paymentError } = await supabaseAdmin
            .from("payments")
            .select("*, members(*)")
            .eq("id", payment_id)
            .single();

        if (paymentError || !payment) {
            console.error("Payment not found:", paymentError);
            return new Response(JSON.stringify({ error: "Payment not found" }), {
                status: 404,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const member = payment.members;
        if (!member) {
            return new Response(JSON.stringify({ error: "Membership details not found for this payment" }), {
                status: 404,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // 2. Validate Eligibility
        // We check if it's a subscription and if status is 'paid' or 'captured'
        const allowedStatuses = ["paid", "captured"];
        if (payment.payment_type !== "subscription" || !allowedStatuses.includes(payment.status)) {
            return new Response(JSON.stringify({
                error: "Payment is not a successful subscription",
                details: { type: payment.payment_type, status: payment.status }
            }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // 3. Prevent Duplicate Sending
        if (member.welcome_email_sent) {
            return new Response(JSON.stringify({ message: "Welcome email already sent for this membership" }), {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // 4. Prepare Personalized Content
        const tierName = member.tier.charAt(0).toUpperCase() + member.tier.slice(1);
        const startDate = new Date(member.activated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
        const endDate = new Date(member.expires_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
        const memberName = member.primary_name || "Valued Explorer";

        // 5. Generate Premium HTML Email Template
        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to SailPass</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f8fb; }
        .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #0a3d62 0%, #0a3d62 100%); padding: 40px 20px; text-align: center; color: #ffffff; }
        .tier-badge { display: inline-block; padding: 6px 16px; background: rgba(212, 175, 55, 0.2); border: 1px solid #d4af37; color: #d4af37; border-radius: 20px; font-weight: bold; font-size: 14px; text-transform: uppercase; margin-bottom: 15px; letter-spacing: 1px; }
        .content { padding: 40px 30px; }
        .greeting { font-size: 24px; color: #0a3d62; margin-bottom: 20px; }
        .membership-card { background: #f9fbfc; border: 1px solid #e1e8ed; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .card-row { display: flex; justify-content: space-between; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 8px; }
        .card-row:last-child { border-bottom: none; margin-bottom: 0; }
        .label { color: #666; font-size: 13px; text-transform: uppercase; }
        .value { color: #0a3d62; font-weight: bold; font-size: 15px; }
        .benefits-title { font-size: 18px; color: #0a3d62; margin: 30px 0 15px; border-left: 4px solid #d4af37; padding-left: 15px; }
        .benefits-list { list-style: none; padding: 0; }
        .benefit-item { padding: 12px 0; border-bottom: 1px solid #f0f4f7; display: flex; align-items: flex-start; }
        .benefit-item:last-child { border-bottom: none; }
        .benefit-icon { color: #d4af37; margin-right: 12px; font-weight: bold; }
        .cta-container { text-align: center; margin: 40px 0; }
        .cta-button { background-color: #0a3d62; color: #ffffff !important; padding: 16px 32px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; transition: background 0.3s; }
        .footer { background: #f9fbfc; padding: 30px; text-align: center; border-top: 1px solid #e1e8ed; color: #666; font-size: 14px; }
        .footer-branding { color: #0a3d62; font-weight: bold; margin-bottom: 5px; }
        .footer-tagline { font-style: italic; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="tier-badge">${tierName} Tier</div>
          <h1 style="margin: 0; font-size: 28px; letter-spacing: 1px;">Welcome to SailPass</h1>
        </div>
        
        <div class="content">
          <div class="greeting">Dear ${memberName},</div>
          <p>Welcome to <strong>SailPass by Crossindia Cruises</strong>. You are now part of an exclusive circle of travelers privileged to experience India's sacred waterways like never before.</p>
          
          <div class="membership-card">
            <div style="margin-bottom: 15px; font-weight: bold; color: #0a3d62;">Membership Credentials</div>
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #eee; color: #666; font-size: 13px;">MEMBERSHIP ID</td>
                <td align="right" style="padding: 10px 0; border-bottom: 1px solid #eee; color: #0a3d62; font-weight: bold;">${member.member_id}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #eee; color: #666; font-size: 13px;">TIER</td>
                <td align="right" style="padding: 10px 0; border-bottom: 1px solid #eee; color: #0a3d62; font-weight: bold;">${tierName}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; border-bottom: 1px solid #eee; color: #666; font-size: 13px;">VALID FROM</td>
                <td align="right" style="padding: 10px 0; border-bottom: 1px solid #eee; color: #0a3d62; font-weight: bold;">${startDate}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-size: 13px;">VALID UNTIL</td>
                <td align="right" style="padding: 10px 0; color: #0a3d62; font-weight: bold;">${endDate}</td>
              </tr>
            </table>
          </div>

          <div class="benefits-title">Your Exclusive Privileges</div>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; ₹1,250 off per pax on Sundarban Tiger Reserve Tour</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; ₹1,250 off per pax on Pirates Party Adventure Boat Tour</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; 15% off on Andamans Tour Package</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; 15% off on Kerala Houseboat Experience</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; 20% off on Village Homestay tariffs</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; 15% off on Goa & Mumbai Yacht First Yacht Charters</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; 10% off on select cruise events</td></tr>
            <tr><td style="padding: 10px 0; border-bottom: 1px solid #f0f4f7;"><span style="color:#d4af37;">⚓</span> &nbsp; Complimentary Hooghly Heritage Cruise (once per year)</td></tr>
            <tr><td style="padding: 10px 0;"><span style="color:#d4af37;">⚓</span> &nbsp; Exclusive birthday & anniversary privileges</td></tr>
          </table>

          <div class="cta-container">
            <a href="https://crossindiacruises.com/login" class="cta-button">Login to Your SailPass Account</a>
          </div>

          <p style="font-size: 14px; color: #666; text-align: center;">Need assistance? Our concierge team is available at support@crossindiacruises.com</p>
        </div>
        
        <div class="footer">
          <div class="footer-branding">Support Team – Crossindia SailPass</div>
          <div class="footer-tagline">Sail Beyond Ordinary</div>
          <p style="margin-top: 15px; font-size: 12px; color: #999;">&copy; 2026 Crossindia Cruises. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
    `;

        // 6. Send via Resend
        const { data: resData, error: resError } = await resend.emails.send({
            from: "Crossindia SailPass <sailpass@crossindiacruises.com>",
            to: [member.primary_email],
            subject: `Welcome to SailPass ${tierName} – Your Journey Begins!`,
            html: htmlContent,
        });

        if (resError) {
            console.error("Resend API Error:", resError);
            throw resError;
        }

        // 7. Success - Update flag to prevent duplicate emails
        const { error: updateError } = await supabaseAdmin
            .from("members")
            .update({ welcome_email_sent: true })
            .eq("id", member.id);

        if (updateError) {
            console.error("Failed to update email flag:", updateError);
            // We don't throw here because the email was already sent
        }

        return new Response(JSON.stringify({
            success: true,
            id: resData?.id,
            message: "Welcome email delivered successfully"
        }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error: any) {
        console.error("SailPass Welcome Function Error:", error);
        return new Response(JSON.stringify({ error: error.message || "Internal Server Error" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
