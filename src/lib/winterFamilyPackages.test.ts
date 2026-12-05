import { describe, expect, it } from "vitest";
import { winterFamilyPackages, winterFamilyBenefits, winterFamilyEvent, winterCountdown, winterGiveaway } from "./winterFamilyPackages";

describe("Christmas family offer", () => {
  it("announces the giveaway winner on 16 December 2026 at 3pm UK time", () => {
    expect(winterGiveaway.winnerAnnouncedAt).toBe("2026-12-16T15:00:00Z");
  });
  it("closes the giveaway on 15 December 2026 at 3pm UK time", () => {
    expect(winterGiveaway.closesAt).toBe("2026-12-15T15:00:00Z");
    expect(winterCountdown(winterGiveaway.closesAt, Date.parse("2026-12-15T14:59:59Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 });
    expect(winterCountdown(winterGiveaway.closesAt, Date.parse("2026-12-15T15:00:00Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it("advertises 3–7pm across 19–23 December without altering issued terms", () => {
    expect(winterFamilyEvent.startsAt).toBe("2026-12-19T15:00:00Z");
    expect(winterFamilyEvent.endsAt).toBe("2026-12-23T19:00:00Z");
    expect(winterFamilyEvent.timesLabel).toBe("3–7pm");
  });
  it("has four hours of entertainment", () => { expect(winterFamilyEvent.durationHours).toBe(4); });
  it("announces the best-dressed winner at 6pm", () => { expect(winterFamilyEvent.bestDressedWinnerTime).toBe("6pm"); });
  it("counts down to a fixed start rather than resetting", () => {
    expect(winterCountdown(winterFamilyEvent.startsAt, Date.parse("2026-12-18T14:00:00Z"))).toEqual({ days: 1, hours: 1, minutes: 0, seconds: 0 });
    expect(winterCountdown(winterFamilyEvent.startsAt, Date.parse("2026-12-19T14:59:59Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1 });
  });
  it("never displays negative remaining time", () => {
    expect(winterCountdown(winterFamilyEvent.startsAt, Date.parse("2026-12-20T15:00:00Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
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