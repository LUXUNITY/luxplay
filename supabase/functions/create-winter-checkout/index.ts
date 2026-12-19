import { issueClaimToken, saveClaim, withClaim } from "../_shared/checkout-claim.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { WINTER_SALES_PAUSED, WINTER_SALES_PAUSED_MESSAGE } from "../_shared/booking-pause.ts";
import { createClient } from "npm:@supabase/supabase-js@2.100.1";

import { corsHeaders as sdkCors } from "npm:@supabase/supabase-js@2.100.1/cors";
const corsHeaders = { ...sdkCors, "Access-Control-Allow-Headers": `${sdkCors["Access-Control-Allow-Headers"]}, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version` };
import { winterCharge } from "../_shared/winter-rules.ts";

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
  if (WINTER_SALES_PAUSED) return new Response(JSON.stringify({ error: WINTER_SALES_PAUSED_MESSAGE }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const claimToken = issueClaimToken(body);
    const { sessionDate, parentName, parentPhone } = body;
    const quantity = typeof body.ticketCount === "number" && Number.isFinite(body.ticketCount)
      ? body.ticketCount : 0;
    const familyOffer = body.familyPackage === true;
    const friendCode = typeof body.friendCode === "string" ? body.friendCode.trim().toUpperCase() : "";
    const parentEmail = typeof body.parentEmail === "string" ? body.parentEmail.trim().toLowerCase() : "";
    if (familyOffer && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(parentEmail) || parentEmail.length > 255)) return json({ error: "Please enter a valid email." }, 400);
    if (friendCode && (!familyOffer || !/^WX[A-F0-9]{32}$/.test(friendCode))) return json({ error: "Invalid winner friend code." }, 400);
    if (parentPhone !== undefined && (typeof parentPhone !== "string" || parentPhone.length > 40)) return json({ error: "Invalid phone number." }, 400);

    if (typeof sessionDate !== "string" || !EVENT_DATES.includes(sessionDate)) {
      return json({ error: "Please pick a Winter Wonderland night (19–23 December)." }, 400);
    }
    if (sessionDate < ukTodayISO()) {
      return json({ error: "That night has already happened — please pick another." }, 400);
    }
    if (typeof parentName !== "string" || !parentName.trim() || parentName.length > 250) {
      return json({ error: "Please enter a parent or guardian name." }, 400);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > (familyOffer ? 4 : MAX_PER_BOOKING)) {
      return json({ error: `Choose between 1 and ${MAX_PER_BOOKING} tickets.` }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { data: availability, error: capacityError } = await supabase.rpc("winter_availability");
    const capacity = availability?.find((r: { session_date: string }) => r.session_date === sessionDate);
    if (capacityError || !capacity) return json({ error: "We could not check remaining tickets. Please try again." }, 503);
    const left = Number(capacity.remaining);
    if (left < quantity) return json({ error: "SESSION_FULL", message: `Only ${left} tickets left. Please choose another night.` }, 409);
    let referralKey: string | undefined;
    if (friendCode) {
      const { data: reserved, error } = await supabase.rpc("reserve_winter_friend", { p_code: friendCode, p_email: parentEmail, p_date: sessionDate, p_children: quantity });
      if (error) return json({ error: error.message }, 400);
      if (reserved?.url) return json({ url: reserved.url });
      referralKey = reserved?.key;
    }
    const total = familyOffer ? winterCharge(quantity, !!friendCode) : PRICE_PENCE * quantity;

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
        idempotency_key: referralKey || crypto.randomUUID(),
        order: {
          location_id: locationId,
          line_items: [{
            name: familyOffer ? `Winter Wonderland — ${nightLabel} 3PM–7PM — ${quantity} children + 2 adults${friendCode ? " — friend 50% off" : ""}` : `Winter Wonderland — ${nightLabel} 4PM–8PM — child ticket (2 adults free)`,
            quantity: familyOffer ? "1" : String(quantity),
            base_price_money: { amount: familyOffer ? total : PRICE_PENCE, currency: "GBP" },
          }],
          metadata: {
            type: "softplay",
            bundle: "winter",
            sessionTime: EVENT_SESSION,
            sessionDate,
            childCount: String(quantity),
            ...(familyOffer ? { familyOffer: "2026-v2", parentEmail, adults: "2", ...(friendCode ? { friendCode } : {}) } : {}),
            parentName: parentName.trim().slice(0, 250),
            ...(typeof parentPhone === "string" && parentPhone.trim()
              ? { parentPhone: parentPhone.trim().slice(0, 250) } : {}),
          },
        },
        checkout_options: {
          redirect_url: withClaim(`${origin}/softplay-success`, claimToken),
          ask_for_shipping_address: false,
        },
      }),
    });
    const result = await resp.json();
    if (!resp.ok) {
      console.error("Square winter checkout error:", JSON.stringify(result));
      return json({ error: result.errors?.[0]?.detail || "Checkout failed" }, 500);
    }
    const url = result.payment_link?.url;
    if (!url || !result.payment_link?.order_id) return json({ error: "Checkout could not start." }, 502);
    if (!(await saveClaim(result.payment_link.order_id, claimToken))) return json({ error: "Checkout could not start. Please try again." }, 502);
    if (friendCode) {
      const { error } = await supabase.from("winter_giveaway_state").update({ friend_order_id: result.payment_link.order_id, friend_payment_url: url }).eq("id", 1).eq("friend_code", friendCode);
      if (error) return json({ error: "Could not save friend checkout. Please retry." }, 503);
    }
    return json({ url });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
