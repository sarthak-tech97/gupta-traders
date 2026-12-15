// =============================================================================
// SUPABASE EDGE FUNCTION: submit-enquiry
// Validates public enquiries server-side, blocks spam/bots, enforces rate limit,
// generates unique GT-YYYY-XXXX reference, saves via service_role, and returns
// ONLY receipt-safe fields (never exposes other customers or internal notes).
// =============================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const VALID_PURPOSES = [
  "Showroom Visit / Test Ride",
  "Request a Callback",
  "Price, Finance & EMI Details",
];

// Basic IP rate limiting (max 5 submissions per 10 minutes per instance)
const rateMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (rateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 5) return true;
  recent.push(now);
  rateMap.set(ip, recent);
  return false;
}

function generateReference(): string {
  const year = new Date().getFullYear();
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const alpha = Array.from(bytes)
    .map((b) => (b % 36).toString(36).toUpperCase())
    .join("")
    .padEnd(3, "X")
    .slice(0, 3);
  const digits = Math.floor(100 + Math.random() * 900);
  return `GT-${year}-${alpha}${digits}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return new Response(
        JSON.stringify({ error: "Too many enquiries sent recently. Please wait a few minutes or call the showroom directly." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();

    // Anti-spam honeypot check
    if (body.website_hp && String(body.website_hp).trim() !== "") {
      return new Response(JSON.stringify({ error: "Invalid submission." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const customer_name = String(body.customer_name || "").trim().slice(0, 100);
    const mobile = String(body.mobile || "").replace(/\D/g, "");
    const email = body.email ? String(body.email).trim().slice(0, 120) : null;
    const city_area = body.city_area ? String(body.city_area).trim().slice(0, 120) : null;
    const purpose = String(body.purpose || "").trim();
    const bike_id = body.bike_id ? String(body.bike_id).trim() : null;
    const consent_given = body.consent_given === true;

    if (customer_name.length < 2) {
      return new Response(JSON.stringify({ error: "Please enter your full name." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      return new Response(JSON.stringify({ error: "Please enter a valid 10-digit Indian mobile number." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ error: "Please provide a valid email address." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!VALID_PURPOSES.includes(purpose)) {
      return new Response(JSON.stringify({ error: "Please choose a valid enquiry purpose." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!consent_given) {
      return new Response(JSON.stringify({ error: "Contact consent is required." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    let verifiedBikeId: string | null = null;
    let bikeSnapshotName = "General Showroom Enquiry";
    let bikeSnapshotCategory = "new";
    let bikeSnapshotPrice: number | null = null;

    if (bike_id) {
      const { data: bike, error: bikeErr } = await supabase
        .from("bikes")
        .select("id, name, category, price")
        .eq("id", bike_id)
        .maybeSingle();

      if (bikeErr || !bike) {
        return new Response(JSON.stringify({ error: "Selected motorcycle was not found." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      verifiedBikeId = bike.id;
      bikeSnapshotName = bike.name;
      bikeSnapshotCategory = bike.category;
      bikeSnapshotPrice = bike.price;
    }

    const visit_date =
      purpose === "Showroom Visit / Test Ride" && body.visit_date ? String(body.visit_date) : null;
    const visit_time =
      purpose === "Showroom Visit / Test Ride" && body.visit_time ? String(body.visit_time).slice(0, 60) : null;
    const callback_time =
      purpose === "Request a Callback" && body.callback_time ? String(body.callback_time).slice(0, 80) : null;
    const down_payment =
      purpose === "Price, Finance & EMI Details" && body.down_payment ? String(body.down_payment).slice(0, 80) : null;
    const exchange_old_bike =
      purpose === "Price, Finance & EMI Details" ? Boolean(body.exchange_old_bike) : false;
    const message = body.message ? String(body.message).trim().slice(0, 500) : null;

    const ref_number = generateReference();

    const { data: saved, error: insertErr } = await supabase
      .from("enquiries")
      .insert({
        ref_number,
        bike_id: verifiedBikeId,
        bike_snapshot_name: bikeSnapshotName,
        bike_snapshot_category: bikeSnapshotCategory,
        bike_snapshot_price: bikeSnapshotPrice,
        customer_name,
        mobile,
        email,
        city_area,
        purpose,
        visit_date,
        visit_time,
        callback_time,
        down_payment,
        exchange_old_bike,
        message,
        status: "New",
        consent_given: true,
      })
      .select(
        "id, ref_number, customer_name, mobile, city_area, bike_snapshot_name, bike_snapshot_category, bike_snapshot_price, purpose, visit_date, visit_time, callback_time, down_payment, exchange_old_bike, created_at"
      )
      .single();

    if (insertErr || !saved) {
      return new Response(JSON.stringify({ error: "Unable to save enquiry. Please try again." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Record initial status entry in enquiry_history
    await supabase.from("enquiry_history").insert({
      enquiry_id: saved.id,
      old_status: null,
      new_status: "New",
      note: "Enquiry submitted from public website.",
      changed_by: "system:public-form",
    });

    // Strip internal UUID before returning receipt-safe object to browser
    const { id: _internalId, ...safeReceipt } = saved;

    return new Response(JSON.stringify({ success: true, receipt: safeReceipt }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (_err) {
    return new Response(JSON.stringify({ error: "Invalid request data." }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
