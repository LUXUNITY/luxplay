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

export const winterFamilyPaymentsEnabled = false;
export const winterMoney = (pence: number) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
export type WinterFamilyPackage = typeof winterFamilyPackages[number];