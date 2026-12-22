import { issueClaimToken, saveClaim, withClaim } from "../_shared/checkout-claim.ts";
import { BOOKINGS_PAUSED, BOOKINGS_PAUSED_MESSAGE, MAIN_SOFT_PLAY_PAUSED, MAIN_SOFT_PLAY_PAUSED_MESSAGE } from "../_shared/booking-pause.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Deal bundles (2hr soft play + 60 arcade credits + extras)
const DEALS: Record<string, { price: number; label: string }> = {
  play: {
    price: 1499,
    label: "Play Deal — 2hr Soft Play + 60 Arcade Credits + Juice + Ice Pop",
  },
  allin: {
    price: 1999,
    label: "All-In Deal — 2hr Soft Play + 60 Arcade Credits + Can/Soft Drink + Sandwich + Cupcake + Ice Pop",
  },
};
const BUNDLE_PRICE_PENCE = DEALS.play.price;


const STANDARD_SESSIONS = ["10:00", "12:00", "14:00", "16:00", "18:00"];
const REMOVED_TODAY_SESSIONS: string[] = [];
const MAX_CAPACITY = 40; // shares soft play capacity
const MAX_CHILDREN_PER_BOOKING = 6;

const getUKTDateISO = () => {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
};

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
  "2026-11-25": ["16:00", "18:00"], // One-off evening session closure
  "2026-12-19": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-20": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-21": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-22": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-12-23": ["14:00", "16:00", "18:00"], // Winter Wonderland evening — event tickets only
  "2026-11-24": ["10:00", "12:00", "14:00", "16:00", "18:00"], // Closed all day for Steve’s funeral
  "2026-08-15": ["14:00"], // private party
  "2026-09-01": ["14:00"], // private party
  "2026-09-05": ["10:00"], // private party
  "2026-10-10": ["12:00"],
  "2026-10-28": ["12:00"],
  "2026-10-30": ["14:00", "16:00", "18:00"],
  "2026-10-31": ["14:00", "16:00", "18:00"],
};

const getValidSessions = (sessionDate: string) => {
  const base = sessionDate === getUKTDateISO()
    ? STANDARD_SESSIONS.filter((s) => !REMOVED_TODAY_SESSIONS.includes(s))
    : STANDARD_SESSIONS;
  const blocked = BLOCKED_SLOTS[sessionDate] ?? [];
  return base.filter((s) => !blocked.includes(s));
};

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
const isBookableDate = (d: unknown): boolean => {
  if (typeof d !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const today = ukTodayISO();
  if (d < today || d < OPENING_DATE) return false;
  const max = new Date(`${today}T00:00:00Z`);
  max.setUTCDate(max.getUTCDate() + BOOKING_WINDOW_DAYS - 1);
  return d <= max.toISOString().slice(0, 10);
};


serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if ((BOOKINGS_PAUSED || MAIN_SOFT_PLAY_PAUSED) && req.method !== "OPTIONS") return new Response(JSON.stringify({ error: BOOKINGS_PAUSED ? BOOKINGS_PAUSED_MESSAGE : MAIN_SOFT_PLAY_PAUSED_MESSAGE }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  try {
    const body = await req.json();
    const claimToken = issueClaimToken(body);
    const { sessionTime, sessionDate, parentName, parentPhone } = body;

    const dealKey = typeof body.deal === "string" && DEALS[body.deal] ? body.deal : "play";
    const deal = DEALS[dealKey];

    let quantity = 0;

    if (typeof body.childCount === "number" && Number.isFinite(body.childCount)) {
      quantity = Math.floor(body.childCount);
    }

    if (!sessionTime || !sessionDate || !parentName || quantity < 1) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!isBookableDate(sessionDate)) {
      return new Response(JSON.stringify({ error: "That session is no longer available — please pick another date." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (quantity > MAX_CHILDREN_PER_BOOKING) {
      return new Response(JSON.stringify({ error: `Maximum ${MAX_CHILDREN_PER_BOOKING} children per booking` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!getValidSessions(sessionDate).includes(sessionTime)) {
      return new Response(JSON.stringify({ error: "Invalid session time" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { count, error: countError } = await supabase
      .from("soft_play_bookings")
      .select("id", { count: "exact", head: true })
      .eq("session_date", sessionDate)
      .eq("session_time", sessionTime);

    if (countError) {
      console.error("Capacity check failed:", countError);
      return new Response(JSON.stringify({ error: "Could not verify session availability" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const spotsLeft = MAX_CAPACITY - (count ?? 0) - getHeldSpots(sessionDate, sessionTime);
    if (spotsLeft < quantity) {
      return new Response(JSON.stringify({
        error: "SESSION_FULL",
        message: spotsLeft <= 0
          ? "Sorry, this session is fully booked. Please pick another time."
          : `Only ${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left in this session.`,
      }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const accessToken = Deno.env.get("SQUARE_ACCESS_TOKEN");
    const locationId = Deno.env.get("SQUARE_LOCATION_ID");
    if (!accessToken || !locationId) {
      return new Response(JSON.stringify({ error: "Square not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const origin = Deno.env.get("SITE_URL") || "https://luxplay.uk";

    const payload = {
      idempotency_key: crypto.randomUUID(),
      order: {
        location_id: locationId,
        line_items: [{
          name: `${deal.label} — ${sessionTime}`,
          quantity: String(quantity),
          base_price_money: { amount: deal.price, currency: "GBP" },
        }],
        metadata: {
          type: "softplay",
          bundle: dealKey === "allin" ? "all-in-deal" : "play-deal",

          sessionTime,
          sessionDate,
          childCount: String(quantity),
          parentName: parentName.slice(0, 250),
          ...(parentPhone && parentPhone.trim() ? { parentPhone: parentPhone.trim().slice(0, 250) } : {}),
        },
      },
      checkout_options: {
        redirect_url: withClaim(`${origin}/softplay-success`, claimToken),
        ask_for_shipping_address: false,
      },
    };

    const resp = await fetch(`${SQUARE_BASE}/v2/online-checkout/payment-links`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Square-Version": SQUARE_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const json = await resp.json();
    if (!resp.ok) {
      console.error("Square error:", JSON.stringify(json));
      const err = json.errors?.[0];
      const detail = err ? `${err.code || ""}: ${err.detail || ""} (field: ${err.field || "?"})` : "Square checkout failed";
      return new Response(JSON.stringify({ error: detail }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!(await saveClaim(json.payment_link?.order_id, claimToken))) {
      return new Response(JSON.stringify({ error: "Checkout could not start. Please try again." }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ url: json.payment_link?.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
