import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Winter Wonderland — 4PM–8PM, £29.99 per child, 75 tickets per night.
// Mirrors src/lib/winterWonderland.ts
const EVENT_DATES = ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
const EVENT_SESSION = "WINTER";
const PRICE_PENCE = 2999;
const MAX_CAPACITY = 75;
const MAX_PER_BOOKING = 8;

const SQUARE_BASE = "https://connect.squareup.com";
const SQUARE_VERSION = "2024-12-18";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const ukTodayISO = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const { sessionDate, parentName, parentPhone } = body;
    const quantity = typeof body.ticketCount === "number" && Number.isFinite(body.ticketCount)
      ? Math.floor(body.ticketCount) : 0;

    if (typeof sessionDate !== "string" || !EVENT_DATES.includes(sessionDate)) {
      return json({ error: "Please pick a Winter Wonderland night (19–23 December)." }, 400);
    }
    if (sessionDate < ukTodayISO()) {
      return json({ error: "That night has already happened — please pick another." }, 400);
    }
    if (typeof parentName !== "string" || !parentName.trim() || parentName.length > 250) {
      return json({ error: "Please enter a parent or guardian name." }, 400);
    }
    if (quantity < 1 || quantity > MAX_PER_BOOKING) {
      return json({ error: `Choose between 1 and ${MAX_PER_BOOKING} tickets.` }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    // Retry the capacity check a few times — short backend blips must not
    // stop customers paying. If it still can't be read, let the sale through
    // (the database trigger enforces the hard 75 cap when the ticket is saved).
    let count: number | null = null;
    for (let attempt = 0; attempt < 3 && count === null; attempt++) {
      const res = await supabase
        .from("soft_play_bookings")
        .select("id", { count: "exact", head: true })
        .eq("session_date", sessionDate)
        .eq("session_time", EVENT_SESSION);
      if (!res.error) count = res.count ?? 0;
      else {
        console.error(`Winter capacity check failed (attempt ${attempt + 1}):`, res.error);
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }
    const left = MAX_CAPACITY - (count ?? 0);
    if (count !== null && left < quantity) {
      return json({
        error: "SESSION_FULL",
        message: left <= 0
          ? "Sorry — this night is SOLD OUT! 🎄 Try another night."
          : `Only ${left} ticket${left === 1 ? "" : "s"} left for this night!`,
      }, 409);
    }

    const accessToken = Deno.env.get("SQUARE_ACCESS_TOKEN");
    const locationId = Deno.env.get("SQUARE_LOCATION_ID");
    if (!accessToken || !locationId) return json({ error: "Payments not configured" }, 500);

    const origin = Deno.env.get("SITE_URL") || "https://luxplay.uk";
    const nightLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
      .format(new Date(`${sessionDate}T12:00:00Z`));

    const resp = await fetch(`${SQUARE_BASE}/v2/online-checkout/payment-links`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Square-Version": SQUARE_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        idempotency_key: crypto.randomUUID(),
        order: {
          location_id: locationId,
          line_items: [{
            name: `🎄 Winter Wonderland — ${nightLabel} 4PM–8PM — child ticket (2 adults free)`,
            quantity: String(quantity),
            base_price_money: { amount: PRICE_PENCE, currency: "GBP" },
          }],
          metadata: {
            type: "softplay",
            bundle: "winter",
            sessionTime: EVENT_SESSION,
            sessionDate,
            childCount: String(quantity),
            parentName: parentName.trim().slice(0, 250),
            ...(typeof parentPhone === "string" && parentPhone.trim()
              ? { parentPhone: parentPhone.trim().slice(0, 250) } : {}),
          },
        },
        checkout_options: {
          redirect_url: `${origin}/softplay-success`,
          ask_for_shipping_address: false,
        },
      }),
    });
    const result = await resp.json();
    if (!resp.ok) {
      console.error("Square winter checkout error:", JSON.stringify(result));
      return json({ error: result.errors?.[0]?.detail || "Checkout failed" }, 500);
    }
    return json({ url: result.payment_link?.url });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
