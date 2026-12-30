import { CHRISTMAS_CLOSED_DATES } from "../_shared/booking-pause.ts";
// Admin-only actions: lookup + redeem orders, lookup + check-in bookings.
// Gated by ADMIN_PASSWORD secret sent in the `x-admin-password` header.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { winterBookingLabel } from "../_shared/winter-rules.ts";
import { syncMembership, canCheckInMembershipBooking } from "../_shared/membership-sync.ts";
import { MEMBERSHIP_PLANS, decideStatus, canEnter, creditsLeft, isTicketOnlyEventSession } from "../_shared/membership-rules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const timingSafeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// Strip everything except A-Z0-9 and uppercase — staff can type "vv8b9c".
const compact = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "");

// Build every plausible booking code from a compacted string, without assuming
// whether the staff member typed the prefix or not. Codes whose core itself
// begins with "SP"/"B" (e.g. SP-SPH-6R4) broke the old prefix-stripping logic.
const bookingCandidates = (c: string, prefix: string) => {
  const out = new Set<string>();
  const cores = new Set<string>();
  if (c.length >= 6) cores.add(c.slice(-6)); // last 6 chars = the core
  if (c.length === 6) cores.add(c);
  if (c.startsWith(prefix)) {
    const stripped = c.slice(prefix.length);
    if (stripped.length >= 6) cores.add(stripped.slice(0, 6));
  }
  for (const core of cores) {
    if (core.length === 6) out.add(`${prefix}-${core.slice(0, 3)}-${core.slice(3)}`);
  }
  return Array.from(out);
};

const orderCandidates = (c: string) => {
  const out = new Set<string>();
  const cores = new Set<string>();
  if (c.length >= 8) cores.add(c.slice(-8));
  if (c.length === 8) cores.add(c);
  if (c.startsWith("LUX") && c.length >= 11) cores.add(c.slice(3, 11));
  for (const core of cores) {
    if (core.length === 8) out.add(`LUX-${core.slice(0, 4)}-${core.slice(4)}`);
  }
  return Array.from(out);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const adminPassword = Deno.env.get("ADMIN_PASSWORD") ?? "";
  const provided = req.headers.get("x-admin-password") ?? "";
  if (!adminPassword || !provided || !timingSafeEqual(provided, adminPassword)) {
    return json(401, { error: "Unauthorized" });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid JSON" });
  }

  const action = String(body?.action ?? "");
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  // Single smart lookup: accepts full codes, codes without dashes, or just the
  // 6/8 character core without any prefix. Searches orders + both booking tables.
  // ---- Memberships: scan pass (LMxxxxxx), check in, give monthly credits ----
  const ukNow = () => {
    const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date());
    const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
    return { date: `${g("year")}-${g("month")}-${g("day")}`, hour: Number(g("hour")) };
  };
  const currentSession = (h: number) => (["10:00", "12:00", "14:00", "16:00", "18:00"].find((s) => h >= Number(s.slice(0, 2)) && h < Number(s.slice(0, 2)) + 2) ?? null);
  const memberView = async (m: any) => {
    // Re-check payment state with Square on every scan (also links new subscriptions).
    await syncMembership(supabase, m);
    const now = ukNow();
    const session = currentSession(now.hour);
    const { data: booking } = await supabase.from("soft_play_bookings").select("booking_code, session_time, checked_in")
      .eq("stripe_session_id", `membership:${m.id}`).eq("session_date", now.date).order("session_time");
    const { data: checkins } = await supabase.from("membership_checkins").select("session_time").eq("membership_id", m.id).eq("session_date", now.date);
    const plan = MEMBERSHIP_PLANS[m.tier];
    return { id: m.id, pass_code: m.pass_code, child_name: m.child_name, child_dob: m.child_dob, parent_name: m.parent_name, tier: plan?.name ?? m.tier,
      status: m.status, can_enter: canEnter(m.status), paid_until: m.paid_until, cafe_discount: plan?.discount ?? 0,
      credits_left: creditsLeft(m.tier, m.credits_month, m.credits_given), credits_total: plan?.credits ?? 0,
      today_bookings: booking ?? [], current_session: session, checked_in_this_session: (checkins ?? []).some((c: any) => c.session_time === session) };
  };

  if (action === "lookup_membership" || ((action === "lookup" || action === "lookup_booking") && /^LM[A-Z0-9]{6}$/.test(compact(String(body.code ?? ""))))) {
    const { data: m } = await supabase.from("memberships").select("*").eq("pass_code", compact(String(body.code ?? ""))).maybeSingle();
    if (!m) return json(404, { error: "Membership pass not found" });
    return json(200, { kind: "membership", data: await memberView(m) });
  }

  if (action === "list_memberships") {
    const { data: all } = await supabase.from("memberships").select("*").neq("status", "pending").order("created_at", { ascending: false });
    const { data: pend } = await supabase.from("memberships").select("*").eq("status", "pending").not("square_order_id", "is", null).gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString());
    const rows = [...(pend ?? []), ...(all ?? [])];
    for (const m of rows) await syncMembership(supabase, m);
    const ids = rows.map((m) => m.id);
    const { data: bk } = ids.length ? await supabase.from("soft_play_bookings").select("stripe_session_id").in("stripe_session_id", ids.map((i) => `membership:${i}`)) : { data: [] };
    const { data: ci } = ids.length ? await supabase.from("membership_checkins").select("membership_id").in("membership_id", ids) : { data: [] };
    const count = (arr: any[] | null, key: string, val: string) => (arr ?? []).filter((r) => r[key] === val).length;
    return json(200, { members: rows.filter((m) => m.status !== "pending").map((m) => ({
      pass_code: m.pass_code, child_name: m.child_name, parent_name: m.parent_name, parent_email: m.parent_email, parent_phone: m.parent_phone,
      tier: MEMBERSHIP_PLANS[m.tier]?.name ?? m.tier, status: m.status, paid_until: m.paid_until, card_on_file: m.card_on_file, cancel_requested: m.cancel_requested,
      joined: m.created_at, sessions_booked: count(bk, "stripe_session_id", `membership:${m.id}`), sessions_used: count(ci, "membership_id", m.id),
    })) });
  }

  if (action === "membership_checkin") {
    const { data: m } = await supabase.from("memberships").select("*").eq("id", String(body.id ?? "")).maybeSingle();
    if (!m) return json(404, { error: "Membership not found" });
    const v = await memberView(m);
    if (!v.can_enter) return json(403, { error: `Pass is ${v.status.toUpperCase()} — payment needed before entry.` });
    if (!v.current_session) return json(400, { error: "No soft play session is running right now." });
    const now = ukNow();
    if (CHRISTMAS_CLOSED_DATES.includes(now.date)) return json(403, { error: "Closed for Christmas — reopening 27 December." });
    if (isTicketOnlyEventSession(now.date, v.current_session)) return json(403, { error: "Winter Wonderland is on tonight — a Winter Wonderland ticket is needed for entry." });
    const { error } = await supabase.from("membership_checkins").insert({ membership_id: m.id, session_date: now.date, session_time: v.current_session });
    if (error) return json(409, { error: `${m.child_name} is already checked in for this session.` });
    await supabase.from("soft_play_bookings").update({ checked_in: true, checked_in_at: new Date().toISOString() })
      .eq("stripe_session_id", `membership:${m.id}`).eq("session_date", now.date).eq("session_time", v.current_session);
    return json(200, { ok: true, data: await memberView(m) });
  }

  if (action === "membership_give_credits") {
    const { data: m } = await supabase.from("memberships").select("*").eq("id", String(body.id ?? "")).maybeSingle();
    if (!m) return json(404, { error: "Membership not found" });
    await syncMembership(supabase, m);
    if (!canEnter(m.status)) return json(403, { error: "Pass is not active." });
    const amount = Math.floor(Number(body.amount ?? 0));
    const left = creditsLeft(m.tier, m.credits_month, m.credits_given);
    if (amount < 1 || amount > left) return json(400, { error: `Only ${left} credits left this month.` });
    const month = new Date().toISOString().slice(0, 7);
    const given = (m.credits_month === month ? m.credits_given : 0) + amount;
    await supabase.from("memberships").update({ credits_month: month, credits_given: given }).eq("id", m.id);
    return json(200, { ok: true, data: await memberView({ ...m, credits_month: month, credits_given: given }) });
  }

  if (action === "lookup" || action === "lookup_order" || action === "lookup_booking") {
    const raw = String(body.code ?? "");
    const c = compact(raw);
    if (!c) return json(400, { error: "code required" });

    const typedBaby = c.startsWith("BSP");
    const typedBig = !typedBaby && c.startsWith("SP");

    // 0. New-style plain codes (no dashes, no prefix) — exact match on the
    // compacted characters across all three tables.
    {
      const { data } = await supabase
        .from("orders").select("*").eq("redemption_code", c).maybeSingle();
      if (data) return json(200, { kind: "order", data });
      const { data: b0 } = await supabase
        .from("soft_play_bookings").select("*").eq("booking_code", c).maybeSingle();
      if (b0) return json(200, { kind: "booking", table: "soft_play_bookings", data: b0 });
      const { data: bb0 } = await supabase
        .from("baby_soft_play_bookings").select("*").eq("booking_code", c).maybeSingle();
      if (bb0) return json(200, { kind: "baby_booking", table: "baby_soft_play_bookings", data: bb0 });
    }


    // 1. Orders (LUX-XXXX-XXXX)
    for (const code of orderCandidates(c)) {
      const { data } = await supabase
        .from("orders").select("*").eq("redemption_code", code).maybeSingle();
      if (data) return json(200, { kind: "order", data });
    }

    // 2. Big soft play (SP-XXX-XXX) — skip only if the user explicitly typed BSP
    if (!typedBaby) {
      for (const code of bookingCandidates(c, "SP")) {
        const { data } = await supabase
          .from("soft_play_bookings").select("*").eq("booking_code", code).maybeSingle();
        if (data) return json(200, { kind: "booking", table: "soft_play_bookings", data });
      }
    }

    // 3. Baby soft play (BSP-XXX-XXX) — skip only if they explicitly typed SP
    if (!typedBig) {
      for (const code of bookingCandidates(c, "BSP")) {
        const { data } = await supabase
          .from("baby_soft_play_bookings").select("*").eq("booking_code", code).maybeSingle();
        if (data) return json(200, { kind: "baby_booking", table: "baby_soft_play_bookings", data });
      }
    }

    // 4. Fallback: suffix match on the raw characters typed (handles partials
    // and any prefix confusion, e.g. "sph6r4" for SP-SPH-6R4).
    const tail = c.length >= 4 ? c.slice(-6) : "";
    if (tail) {
      const like = `%${tail.slice(0, 3)}-${tail.slice(3)}`;
      const { data: b2 } = await supabase
        .from("soft_play_bookings").select("*").ilike("booking_code", like).limit(1);
      if (b2?.[0]) return json(200, { kind: "booking", table: "soft_play_bookings", data: b2[0] });
      const { data: bb2 } = await supabase
        .from("baby_soft_play_bookings").select("*").ilike("booking_code", like).limit(1);
      if (bb2?.[0]) return json(200, { kind: "baby_booking", table: "baby_soft_play_bookings", data: bb2[0] });
    }

    // 5. Last resort: exact match on whatever was typed
    const typed = raw.toUpperCase().trim();
    const { data: o } = await supabase
      .from("orders").select("*").eq("redemption_code", typed).maybeSingle();
    if (o) return json(200, { kind: "order", data: o });
    const { data: b } = await supabase
      .from("soft_play_bookings").select("*").eq("booking_code", typed).maybeSingle();
    if (b) return json(200, { kind: "booking", table: "soft_play_bookings", data: b });
    const { data: bb } = await supabase
      .from("baby_soft_play_bookings").select("*").eq("booking_code", typed).maybeSingle();
    if (bb) return json(200, { kind: "baby_booking", table: "baby_soft_play_bookings", data: bb });

    // 6. Broad fallback: receipt / transaction ID, email address, or name.
    // Customers who never received their code email can still be found this way.
    {
      const term = raw.trim();
      const matches: any[] = [];
      const push = (kind: string, table: string | null, rows: any[] | null) => {
        for (const r of rows ?? []) matches.push({ kind, table, data: r });
      };

      // Receipt / Square transaction or order id (often long, mixed case)
      if (term.length >= 6) {
        const like = `%${term}%`;
        const [o1, s1, b1] = await Promise.all([
          supabase.from("orders").select("*").ilike("stripe_session_id", like).limit(5),
          supabase.from("soft_play_bookings").select("*").ilike("stripe_session_id", like).limit(5),
          supabase.from("baby_soft_play_bookings").select("*").ilike("stripe_session_id", like).limit(5),
        ]);
        push("order", null, o1.data);
        push("booking", "soft_play_bookings", s1.data);
        push("baby_booking", "baby_soft_play_bookings", b1.data);
      }

      // Email address
      if (!matches.length && term.includes("@")) {
        const like = `%${term}%`;
        const [o2, s2, b2] = await Promise.all([
          supabase.from("orders").select("*").ilike("customer_email", like)
            .order("created_at", { ascending: false }).limit(10),
          supabase.from("soft_play_bookings").select("*").ilike("parent_email", like)
            .order("created_at", { ascending: false }).limit(10),
          supabase.from("baby_soft_play_bookings").select("*").ilike("parent_email", like)
            .order("created_at", { ascending: false }).limit(10),
        ]);
        push("order", null, o2.data);
        push("booking", "soft_play_bookings", s2.data);
        push("baby_booking", "baby_soft_play_bookings", b2.data);
      }

      // Customer name (bookings only)
      if (!matches.length && /[a-z]/i.test(term) && term.length >= 3) {
        const like = `%${term}%`;
        const [s3, b3] = await Promise.all([
          supabase.from("soft_play_bookings").select("*").ilike("parent_name", like)
            .order("session_date", { ascending: false }).limit(10),
          supabase.from("baby_soft_play_bookings").select("*").ilike("parent_name", like)
            .order("session_date", { ascending: false }).limit(10),
        ]);
        push("booking", "soft_play_bookings", s3.data);
        push("baby_booking", "baby_soft_play_bookings", b3.data);
      }

      if (matches.length === 1) {
        const m = matches[0];
        return json(200, { kind: m.kind, table: m.table, data: m.data });
      }
      if (matches.length > 1) return json(200, { kind: "matches", matches });
    }

    return json(200, { kind: null, data: null });
  }


  if (action === "redeem_order") {
    const id = String(body.id ?? "");
    if (!id) return json(400, { error: "id required" });
    const { error } = await supabase
      .from("orders")
      .update({ redeemed: true, redeemed_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return json(500, { error: error.message });
    return json(200, { ok: true });
  }

  if (action === "checkin_booking") {
    const id = String(body.id ?? "");
    const table = String(body.table ?? "soft_play_bookings");
    if (!id) return json(400, { error: "id required" });
    if (table !== "soft_play_bookings" && table !== "baby_soft_play_bookings") {
      return json(400, { error: "invalid table" });
    }
    const { data: booking, error: lookupError } = await supabase.from(table).select("stripe_session_id").eq("id", id).maybeSingle();
    if (lookupError || !booking) return json(404, { error: "Booking not found." });
    if (!await canCheckInMembershipBooking(supabase, booking)) return json(403, { error: "This membership has ended or is not active. Entry is not allowed." });
    const { error } = await supabase
      .from(table)
      .update({ checked_in: true, checked_in_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return json(500, { error: error.message });
    return json(200, { ok: true });
  }

  // Find Square payments in a time window (for customers whose booking never saved)
  if (action === "square_payments") {
    const token = Deno.env.get("SQUARE_ACCESS_TOKEN") ?? "";
    const q = new URLSearchParams({ begin_time: String(body.begin), end_time: String(body.end), limit: "50" });
    const r = await fetch(`https://connect.squareup.com/v2/payments?${q}`, {
      headers: { Authorization: `Bearer ${token}`, "Square-Version": "2024-12-18" },
    });
    const j = await r.json();
    const out = (j.payments ?? []).map((p: any) => ({
      order_id: p.order_id, receipt: p.receipt_number, amount: p.amount_money?.amount,
      status: p.status, email: p.buyer_email_address, at: p.created_at,
    }));
    return json(200, { payments: out });
  }

  // Re-send the booking confirmation (QR codes) for a booking's order
  if (action === "send_booking_email") {
    const code = String(body.code ?? "");
    const { data: row } = await supabase.from("soft_play_bookings").select("*").eq("booking_code", code).maybeSingle();
    if (!row) return json(404, { error: "not found" });
    const { data: rows } = await supabase.from("soft_play_bookings").select("*").eq("stripe_session_id", row.stripe_session_id);
    const all = rows ?? [row];
    const labels: Record<string, string> = { "10:00": "10:00 AM", "12:00": "12:00 PM", "14:00": "2:00 PM", "16:00": "4:00 PM", "18:00": "6:00 PM", "HALLOWEEN": "4PM–9PM 🎃 Halloween Spooktacular", "WINTER": "4PM–8PM 🎄 Winter Wonderland" };
    const sessionDate = new Date(`${row.session_date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    const { data, error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "softplay-booking",
        recipientEmail: row.parent_email,
        idempotencyKey: `softplay-${row.stripe_session_id}-${Date.now()}`,
        templateData: {
          childCount: all.length, parentName: row.parent_name, sessionTime: winterBookingLabel(row) || labels[row.session_time] || row.session_time,
          sessionDate, bookingCode: all[0].booking_code, bookingCodes: all.map((r: any) => r.booking_code),
          totalAmount: `£${(all.reduce((a: number, r: any) => a + (r.amount_paid || 0), 0) / 100).toFixed(2)}`,
        },
      },
    });
    if (error) return json(500, { error: error.message });
    return json(200, { ok: true, data });
  }

  // One-off custom ticket email (no booking row) — staff supply template data directly
  if (action === "send_booking_contact") {
    const code = String(body.code ?? "");
    const message = String(body.message ?? "").trim();
    if (!message) return json(400, { error: "Message required" });
    const { data: row, error: lookupError } = await supabase.from("soft_play_bookings")
      .select("parent_name,parent_email,stripe_session_id").eq("booking_code", code).maybeSingle();
    if (lookupError) return json(500, { error: "Could not find booking" });
    if (!row) return json(404, { error: "Booking not found" });
    const { data, error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "booking-contact",
        recipientEmail: row.parent_email,
        idempotencyKey: `booking-contact-${row.stripe_session_id}-${String(body.reference ?? "update")}`,
        templateData: { parentName: row.parent_name, message },
      },
    });
    if (error || !data?.success) return json(500, { error: "Could not queue customer message" });
    return json(200, { ok: true, data });
  }

  // One-off custom ticket email (no booking row) — staff supply template data directly
  if (action === "send_custom_ticket_email") {
    const { data, error } = await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "softplay-booking",
        recipientEmail: String(body.email ?? ""),
        idempotencyKey: `custom-${Date.now()}`,
        templateData: body.templateData ?? {},
      },
    });
    if (error) return json(500, { error: error.message });
    return json(200, { ok: true, data });
  }

  return json(400, { error: "Unknown action" });
});
