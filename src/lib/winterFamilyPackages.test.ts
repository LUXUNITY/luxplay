import { describe, expect, it } from "vitest";
import { winterFamilyPackages, winterFamilyBenefits } from "./winterFamilyPackages";

describe("Christmas family offer", () => {
  it.each([
    [1, 2999, 2999, 0], [2, 4999, 5998, 999],
    [3, 6999, 8997, 1998], [4, 8999, 11996, 2997],
  ])("prices the %i-child package with its exact saving", (children, price, original, saving) => {
    const pack = winterFamilyPackages.find(p => p.children === children);
    expect(pack?.pricePence).toBe(price);
    expect(pack?.originalPricePence).toBe(original);
    expect(pack?.savingPence).toBe(saving);
    expect(original - price).toBe(saving);
  });
  it("includes two adults per booking, regardless of child count", () => {
    expect(winterFamilyBenefits.freeAdultsPerBooking).toBe(2);
  });
  it("gives each paying child their own gift", () => { expect(winterFamilyBenefits.giftsPerChild).toBe(1); });
  it("gives each paying child their own arcade card", () => { expect(winterFamilyBenefits.arcadeCardsPerChild).toBe(1); });
  it("gives each paying child their own hot meal", () => { expect(winterFamilyBenefits.hotMealsPerChild).toBe(1); });
  it("gives each paying child their own fruit drink", () => { expect(winterFamilyBenefits.fruitDrinksPerChild).toBe(1); });
});