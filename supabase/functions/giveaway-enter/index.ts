import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { WINTER_SALES_PAUSED, WINTER_SALES_PAUSED_MESSAGE } from "../_shared/booking-pause.ts";
import { createClient } from "npm:@supabase/supabase-js@2.100.1";

import { corsHeaders as sdkCors } from "npm:@supabase/supabase-js@2.100.1/cors";
const corsHeaders = { ...sdkCors, "Access-Control-Allow-Headers": `${sdkCors["Access-Control-Allow-Headers"]}, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version` };
// Mirrors winterGiveaway.closesAt in src/lib/winterFamilyPackages.ts
const CLOSES_AT = Date.parse("2026-12-15T15:00:00Z");
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (WINTER_SALES_PAUSED) return new Response(JSON.stringify({ error: WINTER_SALES_PAUSED_MESSAGE }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (Date.now() >= CLOSES_AT) return json({ error: "Sorry, the giveaway has closed." }, 400);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  if (body.website) return json({ ok: true });
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const consent = body.marketingConsent === true;
  if (!name || name.length > 100) return json({ error: "Please enter your name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 255) return json({ error: "Please enter a valid email address." }, 400);
  if (phone.length > 30 || (phone && !/^[0-9+\s()-]{6,30}$/.test(phone))) return json({ error: "Please enter a valid phone number." }, 400);
  const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
  const { error } = await db.from("giveaway_entries").insert({ parent_name: name, email, phone: phone || null, marketing_consent: consent });
  if (error?.code === "23505") return json({ ok: true, alreadyEntered: true });
  if (error) { console.error("giveaway insert failed", error.message); return json({ error: "Something went wrong. Please try again." }, 500); }
  return json({ ok: true });
});
