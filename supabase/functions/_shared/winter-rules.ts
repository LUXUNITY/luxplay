export const WINTER_DATES = ["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"];
export const WINTER_FAMILY_PRICES: Record<number, number> = { 1: 2999, 2: 4999, 3: 6999, 4: 8999 };
export const GIVEAWAY_CLOSES = "2026-12-15T15:00:00Z";
export const GIVEAWAY_ANNOUNCED = "2026-12-16T15:00:00Z";
export function winterCharge(children: number, referred = false) {
  if (!Number.isInteger(children) || children < 1 || children > 4) throw new Error("Choose 1–4 children.");
  // Referral is half the entire original individual-ticket total, never stacked with packages.
  return referred ? Math.round(children * 2999 / 2) : WINTER_FAMILY_PRICES[children];
}
export function winterBookingLabel(row: { session_time: string; parent_name?: string }) {
  return row.session_time === "WINTER" ? (row.parent_name?.startsWith("[WINTER FAMILY]") ? "3PM–7PM 🎄 Winter Wonderland" : "4PM–8PM 🎄 Winter Wonderland") : null;
}
export function allocateWinterPayment(total: number, children: number, index: number) {
  return Math.floor(total / children) + (index < total % children ? 1 : 0);
}
