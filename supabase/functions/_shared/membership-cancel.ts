// Use current Square invoice versions on every attempt: cancelling a PAID invoice must fail safely.
import { isCancelScheduled } from "./membership-rules.ts";
export type SquareCall = (path: string, init?: { method?: string; body?: unknown }) => Promise<any>;
export const renewalUnpaid = (invoice: any, today: string) => {
  const due = invoice.payment_requests?.[0]?.due_date;
  return !!due && due <= today && ["UNPAID", "PARTIALLY_PAID", "CANCELED"].includes(invoice.status);
};
export async function cancelMembership(square: SquareCall, subId: string, today: string) {
  const { subscription: sub } = await square(`subscriptions/${subId}?include=actions`);
  if (!sub) throw new Error("Could not confirm the subscription.");
  const invoices = [];
  for (const id of sub.invoice_ids ?? []) {
    const { invoice } = await square(`invoices/${id}`);
    if (!invoice) throw new Error("Could not confirm the renewal invoice.");
    invoices.push(invoice);
  }
  const immediate = invoices.some(i => renewalUnpaid(i, today));
  // Stop future renewals first, even if invoice cancellation needs another attempt.
  if (!isCancelScheduled(sub)) await square(`subscriptions/${subId}/cancel`, { method: "POST" });
  if (immediate) {
    for (const invoice of invoices) {
      if (["UNPAID", "PARTIALLY_PAID", "SCHEDULED", "PAYMENT_PENDING"].includes(invoice.status)) {
        const { invoice: cancelled } = await square(`invoices/${invoice.id}/cancel`, { method: "POST", body: { version: invoice.version } });
        if (cancelled?.status !== "CANCELED") throw new Error("The renewal payment could not be stopped. Please contact LuxPlay.");
      }
    }
  }
  return { immediate };
}
