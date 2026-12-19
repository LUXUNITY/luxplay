// Who may confirm a payment. Pure rules shared by the checkout/verify functions and tests.
//
// Each checkout records its Square order in `checkout_claims`. When the site asks for a
// secure return, the buyer's browser alone receives a one-time proof in the redirect and
// only its hash is stored — so knowing an order number is never enough to read a booking,
// trigger fulfilment or trigger a refund.

/** Checkouts started before this moment have no claim record; they may still complete until then. */
export const UNRECORDED_ORDERS_ALLOWED_UNTIL = Date.parse("2026-12-19T13:30:00Z");
/** Checkouts started by a site version that cannot carry the proof stay confirmable for this long. */
export const UNBOUND_CLAIM_TTL_MS = 24 * 60 * 60 * 1000;

export type ClaimRow = { claim_hash: string | null; created_at: string } | null;

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newClaimToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const withClaim = (url: string, token: string | null) =>
  token ? `${url}${url.includes("?") ? "&" : "?"}claim=${token}` : url;

export function claimAllowed(row: ClaimRow, suppliedHash: string | null, now: number): boolean {
  if (!row) return now < UNRECORDED_ORDERS_ALLOWED_UNTIL;
  if (row.claim_hash) return !!suppliedHash && suppliedHash === row.claim_hash;
  return now - Date.parse(row.created_at) < UNBOUND_CLAIM_TTL_MS;
}
