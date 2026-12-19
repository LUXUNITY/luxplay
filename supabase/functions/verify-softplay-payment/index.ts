import { checkClaim, CLAIM_DENIED_MESSAGE } from "../_shared/checkout-claim.ts";
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

import { allocateWinterPayment, winterBookingLabel, winterCharge } from "../_shared/winter-rules.ts";

const SQUARE_BASE = "https://connect.squareup.com";
const SQUARE_VERSION = "2024-12-18";

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

const SESSION_LABELS: Record<string, string> = {
  "10:00": "10:00 AM",
  "12:00": "12:00 PM",
  "14:00": "2:00 PM",
  "16:00": "4:00 PM",
  "18:00": "6:00 PM",
  "HALLOWEEN": "4PM–9PM 🎃 Halloween Spooktacular",
  "WINTER": "4PM–8PM 🎄 Winter Wonderland",
};

function formatSessionDate(dateValue: string): string {
  return new Date(`${dateValue}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function queueBookingEmails(supabase: any, rows: any[], sessionId: string) {
  if (!rows?.length) return;
  const primary = rows[0];
  if (!primary?.parent_email) return;
  const bookingCodes = rows.map((entry) => entry.booking_code);
  const childCount = rows.length;
  const totalAmount = rows.reduce((sum, entry) => sum + (entry.amount_paid || 0), 0);
  const sessionTime = winterBookingLabel(primary) || SESSION_LABELS[primary.session_time] || primary.session_time;
  const sessionDate = formatSessionDate(primary.session_date);

  const customerEmail = await supabase.functions.invoke("send-transactional-email", {
    body: {
      templateName: "softplay-booking",
      recipientEmail: primary.parent_email,
      idempotencyKey: `softplay-${primary.stripe_session_id || sessionId}`,
      templateData: {
        childCount,
        parentName: primary.parent_name,
        sessionTime,
        sessionDate,
        bookingCode: primary.booking_code,
        bookingCodes,
        totalAmount: `£${(totalAmount / 100).toFixed(2)}`,
      },
    },
  });
  if (customerEmail.error) console.error("Customer booking email failed:", customerEmail.error);

  const adminEmail = await supabase.functions.invoke("send-transactional-email", {
    body: {
      templateName: "admin-purchase-notification",
      recipientEmail: "luxplayuk@gmail.com",
      idempotencyKey: `admin-softplay-${primary.stripe_session_id || sessionId}`,
      templateData: {
        type: "softplay",
        customerEmail: primary.parent_email,
        childCount,
        parentName: primary.parent_name,
        sessionTime,
        sessionDate,
        bookingCode: primary.booking_code,
        bookingCodes,
        amountPaid: `£${(totalAmount / 100).toFixed(2)}`,
      },
    },
  });
  if (adminEmail.error) console.error("Admin booking email failed:", adminEmail.error);
}

async function squareRefund(accessToken: string, paymentId: string, amount: number) {
  try {
    await fetch(`${SQUARE_BASE}/v2/refunds`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Square-Version": SQUARE_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Stable key: a retry can never refund the same payment twice.
        idempotency_key: `full-${paymentId}`.slice(0, 45),
        payment_id: paymentId,
        amount_money: { amount, currency: "GBP" },
        reason: "Session full",
      }),
    });
  } catch (e) {
    console.error("Refund failed:", e);
  }
}


// Square order IDs are short alphanumeric tokens; reject anything else before calling Square.
const VALID_ORDER_ID = /^[A-Za-z0-9_-]{10,64}$/;
const maskEmail = (e: string) => { const [u, d] = String(e || "").split("@"); return d ? `${u.slice(0, 1)}***@${d}` : ""; };
// Only return what the thank-you page needs — never full contact details.
// deno-lint-ignore no-explicit-any
const publicRow = (r: any) => { if (!r) return r; const { parent_phone: _p, user_id: _u, ...rest } = r; return { ...rest, ...(r.parent_email !== undefined ? { parent_email: maskEmail(r.parent_email) } : {}), ...(r.customer_email !== undefined ? { customer_email: maskEmail(r.customer_email) } : {}) }; };

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { sessionId, claim } = await req.json();
    if (!sessionId || typeof sessionId !== "string" || !VALID_ORDER_ID.test(sessionId)) {
      return new Response(JSON.stringify({ error: "Missing order ID" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only the buyer (who holds the proof issued at checkout) may confirm this order.
    // Checked before any booking, order or Square lookup.
    if (!(await checkClaim(sessionId, claim))) {
      return new Response(JSON.stringify({ error: CLAIM_DENIED_MESSAGE }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = Deno.env.get("SQUARE_ACCESS_TOKEN");
    if (!accessToken) {
      return new Response(JSON.stringify({ error: "Square not configured" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Idempotent check — use stripe_session_id column to store Square order ID
    const { data: existing } = await supabase
      .from("soft_play_bookings")
      .select("*")
      .eq("stripe_session_id", sessionId);

    if (existing && existing.length > 0) {
      await queueBookingEmails(supabase, existing, sessionId);
      return new Response(JSON.stringify({ booking: publicRow(existing[0]), bookings: (existing ?? []).map(publicRow) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
      });
    }

    // Fetch order from Square
    const orderResp = await fetch(`${SQUARE_BASE}/v2/orders/${sessionId}`, {
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Square-Version": SQUARE_VERSION,
      },
    });
    const orderJson = await orderResp.json();
    if (!orderResp.ok) {
      console.error("Square order fetch failed:", orderJson.errors?.[0]?.code);
      return new Response(JSON.stringify({ error: "Could not verify payment" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const order = orderJson.order;

    // Verify payment by looking up payments for this order (order.state can stay OPEN
    // even after a successful payment on Square Payment Links).
    let parentEmail = "";
    let paymentId: string | undefined;
    let paymentCompleted = false;

    const tenderPaymentId = order?.tenders?.[0]?.payment_id || order?.tenders?.[0]?.id;
    if (tenderPaymentId) {
      paymentId = tenderPaymentId;
      const payResp = await fetch(`${SQUARE_BASE}/v2/payments/${tenderPaymentId}`, {
        headers: { "Authorization": `Bearer ${accessToken}`, "Square-Version": SQUARE_VERSION },
      });
      if (payResp.ok) {
        const payJson = await payResp.json();
        parentEmail = payJson.payment?.buyer_email_address || "";
        if (payJson.payment?.status === "COMPLETED" || payJson.payment?.status === "APPROVED") {
          paymentCompleted = true;
        }
      }
    }

    // Fallback: search recent payments for this order id (wider window — the
    // previous 10-payment window missed payments on busy days, which left
    // paying customers with no booking at all).
    if (!paymentCompleted) {
      const searchResp = await fetch(`${SQUARE_BASE}/v2/payments?limit=100&sort_order=DESC`, {
        headers: { "Authorization": `Bearer ${accessToken}`, "Square-Version": SQUARE_VERSION },
      });
      if (searchResp.ok) {
        const searchJson = await searchResp.json();
        const match = (searchJson.payments || []).find((p: any) => p.order_id === sessionId);
        if (match) {
          paymentId = match.id;
          parentEmail = parentEmail || match.buyer_email_address || "";
          if (match.status === "COMPLETED" || match.status === "APPROVED") {
            paymentCompleted = true;
          }
        }
      }
    }

    // Final safety net: Square marks a paid Payment Link order as fully settled
    // (nothing left due) even when state stays OPEN.
    if (!paymentCompleted) {
      const due = order?.net_amount_due_money?.amount;
      const total = Number(order?.total_money?.amount || 0);
      if ((due !== undefined && Number(due) === 0 && total > 0) || (order?.tenders?.length && total > 0)) {
        paymentCompleted = true;
      }
    }

    // Email may also be captured on the order fulfilment rather than the payment.
    if (!parentEmail) {
      parentEmail =
        order?.fulfillments?.[0]?.pickup_details?.recipient?.email_address ||
        order?.fulfillments?.[0]?.shipment_details?.recipient?.email_address ||
        order?.metadata?.parentEmail ||
        "";
    }

    if (!paymentCompleted && order?.state !== "COMPLETED") {
      console.error("Payment not completed. Order state:", order?.state);
      return new Response(JSON.stringify({ error: "Payment not completed" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


    if (order?.metadata?.type !== "softplay") {
      return new Response(JSON.stringify({ error: "This payment isn't for this type of purchase." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const meta = order.metadata || {};
    const quantity = Math.max(1, parseInt(meta.childCount || "1", 10) || 1);
    const totalAmount = Number(order.total_money?.amount || 0);
    if (meta.familyOffer === "2026-v2") {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 4 || meta.sessionTime !== "WINTER" || totalAmount !== winterCharge(quantity, !!meta.friendCode)) {
        return new Response(JSON.stringify({ error: "Ticket terms could not be verified." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (meta.friendCode) {
        const { data: friend } = await supabase.from("winter_giveaway_state").select("friend_code,friend_order_id,friend_email,friend_used_at").eq("id", 1).single();
        if (!friend || friend.friend_code !== meta.friendCode || friend.friend_order_id !== sessionId || friend.friend_email !== meta.parentEmail || friend.friend_used_at) {
          return new Response(JSON.stringify({ error: "Friend checkout could not be verified. Contact LuxPlay with your receipt." }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      }
      parentEmail = meta.parentEmail;
    }
    const perChildAmount = Math.round(totalAmount / quantity);
    const isRefreshPlay = meta.bundle === "refresh-play";
    const parentNameTagged = isRefreshPlay
      ? `[REFRESH&PLAY] ${meta.parentName || "Unknown"}`
      : meta.familyOffer === "2026-v2"
      ? `[WINTER FAMILY] ${meta.parentName || "Unknown"}`
      : meta.bundle === "winter"
      ? `[WINTER] ${meta.parentName || "Unknown"}`
      : meta.bundle === "halloween"
      ? `[HALLOWEEN] ${meta.parentName || "Unknown"}`
      : meta.parentName || "Unknown";

    const rows = Array.from({ length: quantity }, (_, i) => ({
      stripe_session_id: sessionId,
      session_time: meta.sessionTime || "10:00",
      session_date: meta.sessionDate || new Date().toISOString().split("T")[0],
      child_name: isRefreshPlay ? `R&P Child ${i + 1}` : `Child ${i + 1}`,
      parent_name: parentNameTagged,
      parent_email: parentEmail,
      parent_phone: meta.parentPhone || null,
      amount_paid: meta.familyOffer === "2026-v2" ? allocateWinterPayment(totalAmount, quantity, i) : perChildAmount || 400,
      currency: (order.total_money?.currency || "GBP").toLowerCase(),
      booking_code: generateBookingCode(),
      ...(meta.loyaltyUserId ? { user_id: meta.loyaltyUserId } : {}),
    }));

    const { data: bookings, error } = meta.familyOffer === "2026-v2"
      ? await supabase.rpc("fulfil_winter_family", { p_order: sessionId, p_rows: rows, p_friend_code: meta.friendCode || null })
      : await supabase.from("soft_play_bookings").insert(rows).select();

    if (error) {
      console.error("Failed to insert bookings:", error);
      const isSessionFull =
        (error.message || "").includes("SESSION_FULL") ||
        (error as any).code === "23514";

      if (isSessionFull && paymentId && totalAmount > 0) {
        await squareRefund(accessToken, paymentId, totalAmount);
        return new Response(JSON.stringify({
          error: "SESSION_FULL",
          message: "Sorry — this session filled up before your payment completed. You've been automatically refunded. Please pick another time.",
        }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      return new Response(JSON.stringify({ error: "Failed to save booking" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Loyalty stamps — one per paid child session, credited to the signed-in account.
    if (meta.loyaltyUserId && bookings?.length) {
      const { error: stampError } = await supabase.from("loyalty_stamps").insert(
        bookings.map((b: any) => ({
          user_id: meta.loyaltyUserId,
          source: "softplay",
          booking_code: b.booking_code,
          session_date: b.session_date,
        })),
      );
      if (stampError) console.error("Loyalty stamp insert failed:", stampError);
    }

    await queueBookingEmails(supabase, bookings || [], sessionId);

    return new Response(JSON.stringify({ booking: publicRow(bookings?.[0]), bookings: (bookings ?? []).map(publicRow) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200,
    });
  } catch (error) {
    console.error("Payment confirmation failed:", (error as Error).message);
    return new Response(JSON.stringify({ error: "We couldn't confirm your payment just now. Please try again." }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
