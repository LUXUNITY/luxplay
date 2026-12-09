// Draft family offer: separate from the existing live ticket checkout.
export const winterFamilyPackages = [
  { children: 1, pricePence: 2999, originalPricePence: 2999, savingPence: 0 },
  { children: 2, pricePence: 4999, originalPricePence: 5998, savingPence: 999 },
  { children: 3, pricePence: 6999, originalPricePence: 8997, savingPence: 1998 },
  { children: 4, pricePence: 8999, originalPricePence: 11996, savingPence: 2997 },
] as const;

export const winterFamilyBenefits = {
  freeAdultsPerBooking: 2,
  giftsPerChild: 1,
  arcadeCardsPerChild: 1,
  hotMealsPerChild: 1,
  fruitDrinksPerChild: 1,
} as const;

export const winterFamilyPaymentsEnabled = true;
export const winterGiveaway = {
  prizeDate: "2026-12-21",
  prizeDateLabel: "Monday 21 December 2026, 3–7pm",
  closesAt: "2026-12-15T15:00:00Z",
  closingLabel: "Tuesday 15 December 2026 at 3pm (UK time)",
  winnerAnnouncedAt: "2026-12-16T15:00:00Z",
  winnerAnnouncementLabel: "Wednesday 16 December 2026 at 3pm (UK time)",
} as const;
// Revised preview terms must not change the live per-ticket catalog or issued tickets.
export const winterFamilyEvent = {
  startsAt: "2026-12-19T15:00:00Z",
  endsAt: "2026-12-23T19:00:00Z",
  timesLabel: "3–7pm",
  bestDressedWinnerTime: "6pm",
  durationHours: 4,
  datesLabel: "Saturday 19th – Wednesday 23rd December 2026",
} as const;

export function winterCountdown(target: string, now: number) {
  const seconds = Math.max(0, Math.floor((Date.parse(target) - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
export const winterMoney = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
export type WinterFamilyPackage = typeof winterFamilyPackages[number];