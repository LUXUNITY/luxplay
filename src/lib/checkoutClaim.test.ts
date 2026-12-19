import { describe, expect, it } from "vitest";
import { claimAllowed, newClaimToken, sha256Hex, UNBOUND_CLAIM_TTL_MS, UNRECORDED_ORDERS_ALLOWED_UNTIL, withClaim } from "../../supabase/functions/_shared/checkout-claim-rules";

describe("payment confirmation proof", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  const recent = new Date(now - 60_000).toISOString();

  it("opens a protected order only with the buyer's own proof", async () => {
    const token = newClaimToken();
    const row = { claim_hash: await sha256Hex(token), created_at: recent };
    expect(claimAllowed(row, await sha256Hex(token), now)).toBe(true);
    expect(claimAllowed(row, await sha256Hex(newClaimToken()), now)).toBe(false);
    expect(claimAllowed(row, null, now)).toBe(false);
  });

  it("refuses order numbers the site never issued", () => {
    expect(claimAllowed(null, null, now)).toBe(false);
    expect(claimAllowed(null, null, UNRECORDED_ORDERS_ALLOWED_UNTIL - 1)).toBe(true);
    expect(claimAllowed(null, null, UNRECORDED_ORDERS_ALLOWED_UNTIL)).toBe(false);
  });

  it("lets a checkout from an older site version complete for one day only", () => {
    expect(claimAllowed({ claim_hash: null, created_at: recent }, null, now)).toBe(true);
    const old = new Date(now - UNBOUND_CLAIM_TTL_MS).toISOString();
    expect(claimAllowed({ claim_hash: null, created_at: old }, null, now)).toBe(false);
  });

  it("adds the proof to the return address", () => {
    expect(withClaim("https://luxplay.uk/softplay-success", "abc")).toBe("https://luxplay.uk/softplay-success?claim=abc");
    expect(withClaim("https://luxplay.uk/softplay-success", null)).toBe("https://luxplay.uk/softplay-success");
  });
});
