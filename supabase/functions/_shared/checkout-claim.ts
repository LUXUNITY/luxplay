import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { claimAllowed, newClaimToken, sha256Hex } from "./checkout-claim-rules.ts";

export { withClaim } from "./checkout-claim-rules.ts";

const db = () => createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

export const CLAIM_DENIED_MESSAGE =
  "We couldn't confirm this link. Your booking details are in your confirmation email — or show your receipt at the desk.";

/** A one-time proof for the buyer's redirect, only when the site says it can carry it back. */
// deno-lint-ignore no-explicit-any
export const issueClaimToken = (body: any): string | null => (body?.secureReturn === true ? newClaimToken() : null);

/** Records the checkout's order. Returns false when it could not be saved (do not send the buyer to pay). */
export async function saveClaim(orderId: string | undefined, token: string | null): Promise<boolean> {
  if (!orderId) return false;
  const { error } = await db().from("checkout_claims").upsert(
    { order_id: orderId, claim_hash: token ? await sha256Hex(token) : null },
    { onConflict: "order_id", ignoreDuplicates: true },
  );
  if (error) console.error("Could not record checkout claim:", error.message);
  return !error;
}

/** True only when this caller may confirm this order. Runs before any Square or booking lookup. */
export async function checkClaim(orderId: string, token: unknown): Promise<boolean> {
  const { data, error } = await db().from("checkout_claims").select("claim_hash,created_at").eq("order_id", orderId).maybeSingle();
  if (error) { console.error("Checkout claim lookup failed:", error.message); return false; }
  const supplied = typeof token === "string" && /^[a-f0-9]{64}$/.test(token) ? await sha256Hex(token) : null;
  return claimAllowed(data, supplied, Date.now());
}
