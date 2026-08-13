import { serve } from "https://deno.land/std@0.131.0/http/server.ts";

/**
 * 🛠️ CONFIGURATION & CONSTANTS
 */
const ZOHO_REGION = Deno.env.get("ZOHO_REGION") || "in"; // Default to .in if not specified
const ZOHO_API_URL = `https://www.zohoapis.${ZOHO_REGION}/crm/v2`;
const ZOHO_AUTH_URL = `https://accounts.zoho.${ZOHO_REGION}/oauth/v2/token`;
const FETCH_TIMEOUT_MS = 8000;

/**
 * 📦 TYPES & INTERFACES
 */
interface SyncResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: any;
}

interface RequestPayload {
  type: "profile" | "booking";
  record: any;
}

/**
 * 🛡️ DEFENSIVE HELPERS
 */
async function fetchWithTimeout(url: string, options: any) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

async function safeJson(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text, error: "Response is not valid JSON" };
  }
}

function formatName(fullName: string | null | undefined, email: string) {
  const safeName = (fullName || "").trim();
  if (safeName) {
    const parts = safeName.split(/\s+/);
    const first = parts[0] || "Explorer";
    const last = parts.slice(1).join(" ") || "User";
    return { first, last };
  }
  // Fallback to email prefix
  const prefix = (email || "guest").split("@")[0].replace(/[._]/g, " ");
  const parts = prefix.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1));
  return {
    first: parts[0] || "Explorer",
    last: parts.slice(1).join(" ") || "User"
  };
}

/**
 * 🔐 AUTHENTICATION
 */
async function getAccessToken(): Promise<string> {
  const clientId = Deno.env.get("ZOHO_CLIENT_ID");
  const clientSecret = Deno.env.get("ZOHO_CLIENT_SECRET");
  const refreshToken = Deno.env.get("ZOHO_REFRESH_TOKEN");

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Missing Zoho environment credentials (ID, Secret, or Token)");
  }

  const params = new URLSearchParams({
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "refresh_token",
  });

  console.log("🔐 Requesting new access token...");
  const res = await fetchWithTimeout(ZOHO_AUTH_URL, { method: "POST", body: params });
  const data = await safeJson(res);

  if (!res.ok || !data.access_token) {
    console.error("❌ Token Refresh Failed:", data);
    throw new Error(`Zoho Auth Error: ${data.error || "No access token returned"}`);
  }

  return data.access_token;
}

/**
 * 👤 CONTACTS MODULE
 */
async function syncProfile(profile: any, token: string): Promise<any> {
  if (!profile?.email) throw new Error("Profile record missing required 'email' field");

  const { first, last } = formatName(profile.full_name, profile.email);
  
  const payload = {
    data: [{
      First_Name: first,
      Last_Name: last,
      Email: profile.email,
      Phone: profile.phone_number || null,
      Mobile: profile.phone_number || null,
      Mailing_City: profile.city || null,
      Mailing_State: profile.state || null,
      Mailing_Country: profile.country || "India",
      Date_of_Birth: profile.date_of_birth || null,
      Supabase_ID: profile.id || null,
    }],
    trigger: ["workflow"]
  };

  console.log(`👤 Syncing Contact: ${profile.email}`);
  const res = await fetchWithTimeout(`${ZOHO_API_URL}/Contacts/upsert`, {
    method: "POST",
    headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await safeJson(res);
  if (!res.ok) throw new Error(`Zoho Contact Upsert Failed: ${JSON.stringify(data)}`);
  return data;
}

async function getContactDataByEmail(email: string, token: string) {
  const encodedEmail = encodeURIComponent(email);
  const res = await fetchWithTimeout(`${ZOHO_API_URL}/Contacts/search?email=${encodedEmail}`, {
    headers: { Authorization: `Zoho-oauthtoken ${token}` }
  });

  const data = await safeJson(res);
  const contact = data?.data?.[0];
  
  if (!contact) return null;

  return {
    id: contact.id,
    accountId: contact.Account_Name?.id || null,
    phone: contact.Phone || contact.Mobile || null
  };
}

/**
 * 🚢 DEALS MODULE
 */
async function syncBooking(booking: any, token: string, stage: string): Promise<any> {
  if (!booking?.customer_email || !booking?.customer_name) {
    throw new Error("Booking record missing customer_email or customer_name");
  }

  // Ensure contact exists
  let contact = await getContactDataByEmail(booking.customer_email, token);
  
  if (!contact) {
    console.log("🔍 Contact not found. Performing auto-creation...");
    const syncRes = await syncProfile({
      full_name: booking.customer_name,
      email: booking.customer_email,
      phone_number: booking.customer_phone,
      id: `GUEST-${booking.id}`
    }, token);

    const newId = syncRes?.data?.[0]?.details?.id;
    if (!newId) throw new Error("Contact auto-creation returned no ID");
    
    contact = { id: newId, accountId: null, phone: booking.customer_phone };
  }

  const payload = {
    data: [{
      Deal_Name: `${booking.itinerary_name || "Cruise"} - ${booking.customer_name}`,
      Amount: Number(booking.total_amount) || 0,
      Closing_Date: booking.journey_date || new Date().toISOString().split("T")[0],
      Stage: stage,
      PNR: booking.pnr || null,
      Currency: (booking.currency === "₹" || !booking.currency) ? "INR" : booking.currency,
      Description: `Supabase Ref: ${booking.id}\nPNR: ${booking.pnr}\nItinerary: ${booking.itinerary_name}`,
      Contact_Name: contact.id,
      ...(contact.accountId && { Account_Name: contact.accountId }),
      Phone: booking.customer_phone || contact.phone || null
    }],
    trigger: ["workflow"]
  };

  console.log(`🚢 Syncing Deal (Stage: ${stage}): ${booking.customer_email}`);
  const res = await fetchWithTimeout(`${ZOHO_API_URL}/Deals`, {
    method: "POST",
    headers: { Authorization: `Zoho-oauthtoken ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await safeJson(res);
  if (!res.ok) throw new Error(`Zoho Deal Creation Failed: ${JSON.stringify(data)}`);
  return data;
}

/**
 * 🚀 MAIN SERVER HANDLER
 */
serve(async (req) => {
  const rid = crypto.randomUUID().split("-")[0]; // Request Correlation ID
  
  try {
    // 1. Parse & Validate Payload
    const body: RequestPayload = await req.json().catch(() => ({}));
    const { type, record } = body;

    console.log(`[${rid}] 📥 Incoming Sync Request: ${type}`);

    if (!type || !record || typeof record !== "object") {
      return new Response(JSON.stringify({
        success: false,
        message: "Invalid payload: 'type' (profile|booking) and 'record' (object) are required"
      }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    // 2. Authorize
    const accessToken = await getAccessToken();

    // 3. Orchestrate Business Logic
    let result;
    if (type === "profile") {
      result = await syncProfile(record, accessToken);
    } 
    else if (type === "booking") {
      const isEnquiry = record.booking_kind === "enquiry";
      const isPaid = record.payment_status === "paid";

      if (!isEnquiry && !isPaid) {
        return new Response(JSON.stringify({
          success: true,
          message: "Skipped: Direct booking is not yet paid"
        }), { status: 200, headers: { "Content-Type": "application/json" } });
      }

      const stage = isEnquiry ? "Enquiry" : "Closed Won";
      result = await syncBooking(record, accessToken, stage);
    } 
    else {
      throw new Error(`Unsupported sync type: ${type}`);
    }

    // 4. Return Standardized Success
    console.log(`[${rid}] ✅ Sync Completed Successfully`);
    return new Response(JSON.stringify({
      success: true,
      message: `${type} synced successfully`,
      data: result
    } as SyncResponse), { status: 200, headers: { "Content-Type": "application/json" } });

  } catch (error: any) {
    // 5. Global Error Handler (Fault Tolerant)
    console.error(`[${rid}] 🔥 ERROR:`, error.message);
    
    return new Response(JSON.stringify({
      success: false,
      message: error.message || "An unexpected error occurred during sync",
      error: error.stack || null
    } as SyncResponse), { status: 500, headers: { "Content-Type": "application/json" } });
  }
});