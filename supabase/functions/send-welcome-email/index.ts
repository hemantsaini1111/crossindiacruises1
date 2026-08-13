import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "npm:resend";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "*",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
    // Handle CORS preflight request
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { email, first_name } = await req.json();

        if (!email) {
            return new Response(
                JSON.stringify({ error: "Email is required" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f8fb;">
      <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px;">
        
        <h2 style="color: #0a3d62;">Welcome Aboard! 🌊</h2>
        
        <p>Hi ${first_name || "there"},</p>
        
        <p>
          Welcome to <strong>Cross India Cruises</strong>! 🚢✨  
          We’re excited to have you join our community of explorers and travel lovers.
        </p>
        
        <p>
          From scenic river cruises and sunset sailings to private charters and vibrant party cruises —
          unforgettable experiences await you.
        </p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="https://crossindiacruises.com/browse" 
             style="background-color: #0a3d62; color: #ffffff; padding: 14px 24px; 
                    text-decoration: none; border-radius: 6px; font-weight: bold;">
            Book Your Experience
          </a>
        </div>

        <p>If you need any assistance, simply reply to this email — we’re happy to help.</p>

        <p style="margin-top: 30px;">
          See you onboard! 🌅<br/>
          <strong>— The Cross India Cruises Team</strong>
        </p>

      </div>
    </div>
    `;

        const response = await resend.emails.send({
            from: "Cross India Cruises <welcome@crossindiacruises.com>",
            to: email,
            subject: "🌊 Welcome Aboard – Your Cruise Experience Awaits!",
            html: htmlContent,
        });

        return new Response(JSON.stringify(response), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
