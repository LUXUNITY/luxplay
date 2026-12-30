import { describe, it, expect, vi } from "vitest";
import { cancelMembership } from "../../supabase/functions/_shared/membership-cancel";
import { syncMembership, canCheckInMembershipBooking } from "../../supabase/functions/_shared/membership-sync";
const today = "2026-12-30";
function provider(invoice: any, scheduled = false) {
  let cancelled = scheduled;
  const call = vi.fn(async (path: string, init?: any): Promise<any> => {
    if (path === "subscriptions/sub?include=actions") return { subscription: { id: "sub", status: "ACTIVE", canceled_date: cancelled ? "2027-01-20" : null, invoice_ids: ["inv"] } };
    if (path === "invoices/inv") return { invoice: { ...invoice } };
    if (path === "subscriptions/sub/cancel") { cancelled = true; return { subscription: { canceled_date: "2027-01-20" } }; }
    if (path === "invoices/inv/cancel") {
      if (init.body.version !== invoice.version) throw new Error("Version mismatch");
      invoice.status = "CANCELED"; invoice.version++; return { invoice: { ...invoice } };
    }
    throw new Error(`Unexpected request ${path}`);
  });
  return call;
}
const renewal = (status: string) => ({ id: "inv", status, version: 10, payment_requests: [{ due_date: "2026-12-20" }] });
describe("unpaid membership cancellations", () => {
  it.each(["UNPAID", "PARTIALLY_PAID"])("stops an %s renewal and ends the pass immediately", async (status) => {
    const call = provider(renewal(status));
    expect(await cancelMembership(call, "sub", today)).toEqual({ immediate: true });
    expect(call).toHaveBeenCalledWith("invoices/inv/cancel", { method: "POST", body: { version: 10 } });
    expect(call).toHaveBeenCalledWith("subscriptions/sub/cancel", { method: "POST" });
  });
  it("keeps a fully paid pass through its paid period", async () => {
    const call = provider(renewal("PAID"));
    expect(await cancelMembership(call, "sub", today)).toEqual({ immediate: false });
    expect(call.mock.calls.some(([p]) => p === "invoices/inv/cancel")).toBe(false);
  });
  it("does not cancel twice on retry and still records immediate end", async () => {
    const call = provider(renewal("UNPAID"));
    await cancelMembership(call, "sub", today);
    expect(await cancelMembership(call, "sub", today)).toEqual({ immediate: true });
    expect(call.mock.calls.filter(([p]) => p.endsWith("/cancel"))).toHaveLength(2);
  });
  it("does not report success when Square fails to stop an invoice", async () => {
    const call = provider(renewal("UNPAID"), true);
    call.mockImplementationOnce(async () => ({ subscription: { status: "ACTIVE", canceled_date: "2027-01-20", invoice_ids: ["inv"] } }))
      .mockImplementationOnce(async () => ({ invoice: renewal("UNPAID") }))
      .mockImplementationOnce(async () => { throw new Error("Version mismatch — payment arrived"); });
    await expect(cancelMembership(call, "sub", today)).rejects.toThrow("Version mismatch");
  });
  it("does not reactivate a refunded or immediately ended pass in parent or staff sync", async () => {
    const db = { from: vi.fn() };
    const pass = { ended_at: "2026-12-30T16:00:00Z", status: "active", square_subscription_id: "sub", cancel_requested: false };
    await syncMembership(db, pass);
    expect(pass.status).toBe("cancelled");
    expect(pass.cancel_requested).toBe(true);
    expect(db.from).not.toHaveBeenCalled();
  });
});

describe("reserved membership ticket entry", () => {
  it("refuses a reserved ticket belonging to an ended pass", async () => {
    const db = { from: vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { status: "active", ended_at: "2026-12-30T16:00:00Z" } }) }) }) })) };
    expect(await canCheckInMembershipBooking(db, { stripe_session_id: "membership:ended" })).toBe(false);
  });
  it("leaves ordinary paid tickets unaffected", async () => {
    const db = { from: vi.fn() };
    expect(await canCheckInMembershipBooking(db, { stripe_session_id: "square-paid-order" })).toBe(true);
    expect(db.from).not.toHaveBeenCalled();
  });
});
