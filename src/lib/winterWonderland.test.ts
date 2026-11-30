import { describe, expect, it } from "vitest";
import { winterDatesLabel, winterTimesLabel, winterTicketPrice, winterWonderlandDeal as deal, winterSpacesLeft } from "./winterWonderland";

describe("Winter Wonderland draft offer", () => {
  it("prices a child ticket at £29.99", () => {
    expect(deal.childPricePence).toBe(2999);
    expect(winterTicketPrice()).toBe("£29.99");
  });
  it("includes two adults per child ticket", () => {
    expect(deal.freeAdultsPerChild).toBe(2);
  });
  it("runs on all five nights from 19–23 December 2026", () => {
    expect(deal.dates).toEqual(["2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23"]);
    expect(winterDatesLabel()).toBe("19–23 December 2026");
  });
  it("runs from 4pm to 8pm", () => {
    expect(deal.startsAt).toBe("16:00");
    expect(deal.endsAt).toBe("20:00");
    expect(winterTimesLabel()).toBe("4pm–8pm");
  });
  it("includes one welcome gift per child", () => {
    expect(deal.welcomeGiftsPerChild).toBe(1);
  });
  it("excludes prize-winning and ticket-dispensing machines from unlimited play", () => {
    expect(deal.arcadePolicy).toBe("selected-games-excluding-prize-and-ticket-machines");
  });
  it("retains members’ usual food and drink discounts", () => {
    expect(deal.memberFoodDrinkDiscounts).toBe("usual-discounts");
  });
  it("sells 75 tickets per night", () => {
    expect(deal.capacityPerNight).toBe(75);
    expect(winterSpacesLeft(0)).toBe(75);
    expect(winterSpacesLeft(70)).toBe(5);
    expect(winterSpacesLeft(80)).toBe(0);
  });
});
