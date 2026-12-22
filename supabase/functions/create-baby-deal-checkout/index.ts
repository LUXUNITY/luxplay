import { issueClaimToken, saveClaim, withClaim } from "../_shared/checkout-claim.ts";
import { BOOKINGS_PAUSED, BOOKINGS_PAUSED_MESSAGE } from "../_shared/booking-pause.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const DEAL_PRICE_PENCE = 599;
const STANDARD_SESSIONS = ["10:00", "12:00", "14:00", "16:00"]; // Last baby session finishes at 6pm.
const MAX_CAPACITY = 15;
const MAX_BABIES_PER_BOOKING = 4;
const SQUARE_BASE = "https://connect.squareup.com";
const SQUARE_VERSION = "2024-12-18";

const BOOKING_WINDOW_DAYS = 14;
const OPENING_DATE = "2026-06-13";
const ukTodayISO = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
};
// Reject past dates, pre-opening dates and dates beyond the booking window so a
// stale tab or tampered request can never take money for an unbookable session.
const HELD_SPOTS: Record<string, Record<string, number>> = {
  "2026-10-03": { "12:00": 15, "14:00": 15 },
  "2026-10-11": { "12:00": 10 },
  "2026-10-31": { "12:00": 10 },
};
const getHeldSpots = (d: string, t: string) => HELD_SPOTS[d]?.[t] ?? 0;
const BLOCKED_SLOTS: Record<string, string[]> = {
  "2026-12-24": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Christmas closure — reopen 28 December
  "2026-12-25": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Christmas closure — reopen 28 December
  "2026-12-26": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Christmas closure — reopen 28 December
  "2026-12-27": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Christmas closure — reopen 28 December
  // 19–23 Dec afternoons reopened for baby soft play (18 Dec 2026): Winter Wonderland is off sale.
  "2026-11-25": ["16:00", "18:00"], // One-off evening session closure
  "2026-11-24": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Closed all day for Steve’s funeral
  "2026-08-15": ["14:00"], // private party
  "2026-09-01": ["14:00"], // private party
  "2026-09-05": ["10:00"], // private party
  "2026-10-10": ["12:00"],
  "2026-10-28": ["12:00"],
  "2026-10-30": ["14:00", "16:00", "18:00"],
  "2026-10-31": ["14:00", "16:00", "18:00"],
};

const isBookableDate = (d: unknown): boolean => {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const today = ukTodayISO();
  if (d < today || d < OPENING_DATE) return false;
  const max = new Date(`${today}T00:00:00Z`);
  max.setUTCDate(max.getUTCDate() + BOOKING_WINDOW_DAYS - 1);
  return d <= max.toISOString().slice(0, 10);
};


serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (BOOKINGS_PAUSED && req.method !== "OPTIONS") return new Response(JSON.stringify({ error: BOOKINGS_PAUSED_MESSAGE }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const body = await req.json();
    const claimToken = issueClaimToken(body);
    const { sessionTime, sessionDate, parentName, parentPhone } = body;
    const quantity = typeof body.babyCount === "number" && Number.isFinite(body.babyCount)
      ? Math.floor(body.babyCount)
      : 0;

    if (!sessionDate || !parentName?.trim() || !STANDARD_SESSIONS.includes(sessionTime) || (BLOCKED_SLOTS[sessionDate] ?? []).includes(sessionTime) || quantity < 1) {
      return new Response(JSON.stringify({ error: "Missing or invalid booking details" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!isBookableDate(sessionDate)) {
      return new Response(JSON.stringify({ error: "That session is no longer available — please pick another date." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (quantity > MAX_BABIES_PER_BOOKING) {
      return new Response(JSON.stringify({ error: `Maximum ${MAX_BABIES_PER_BOOKING} babies per booking` }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { count, error: countError } = await supabase
      .from("baby_soft_play_bookings")
      .select("id", { count: "exact", head: true })
      .eq("session_date", sessionDate)
      .eq("session_time", sessionTime);

    if (countError) throw new Error("Could not verify baby session availability");
    const spotsLeft = MAX_CAPACITY - (count ?? 0) - getHeldSpots(sessionDate, sessionTime);
    if (spotsLeft < quantity) {
      return new Response(JSON.stringify({
        error: "SESSION_FULL",
        message: spotsLeft <= 0 ? "This baby session is full." : `Only ${spotsLeft} baby spots remain.`,
      }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const accessToken = Deno.env.get("SQUARE_ACCESS_TOKEN");
    const locationId = Deno.env.get("SQUARE_LOCATION_ID");
    if (!accessToken || !locationId) throw new Error("Square not configured");

    const origin = Deno.env.get("SITE_URL") || "https://luxplay.uk";
    const payload = {
      idempotency_key: crypto.randomUUID(),
      order: {
        location_id: locationId,
        line_items: [{
          name: `Baby Chill & Play Deal — 2hr Baby Soft Play + Cold Drink + Ice Pop — ${sessionTime}`,
          quantity: String(quantity),
          base_price_money: { amount: DEAL_PRICE_PENCE, currency: "GBP" },
        }],
        metadata: {
          type: "baby-softplay",
          bundle: "baby-chill-play",
          sessionTime,
          sessionDate,
          babyCount: String(quantity),
          parentName: parentName.trim().slice(0, 250),
          ...(parentPhone?.trim() ? { parentPhone: parentPhone.trim().slice(0, 250) } : {}),
        },
      },
      checkout_options: {
        redirect_url: withClaim(`${origin}/baby-softplay-success`, claimToken),
        ask_for_shipping_address: false,
      },
    };

    const response = await fetch(`${SQUARE_BASE}/v2/online-checkout/payment-links`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Square-Version": SQUARE_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) {
      console.error("Square baby deal checkout error:", result);
      throw new Error(result.errors?.[0]?.detail || "Square checkout failed");
    }

    if (!(await saveClaim(result.payment_link?.order_id, claimToken))) throw new Error("Checkout could not start. Please try again.");

    return new Response(JSON.stringify({ url: result.payment_link?.url }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});