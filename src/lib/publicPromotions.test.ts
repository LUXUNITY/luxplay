import { describe, expect, it } from "vitest";
import { WINTER_WONDERLAND_VISIBLE } from "./publicPromotions";
import { BOOKINGS_PAUSED, MAIN_SOFT_PLAY_HIDDEN } from "./bookingPause";
import * as server from "../../supabase/functions/_shared/booking-pause";

describe("site visibility switches", () => {
  it("hides Winter Wonderland and stops new ticket sales", () => {
    expect(WINTER_WONDERLAND_VISIBLE).toBe(false);
    expect(server.WINTER_SALES_PAUSED).toBe(true);
  });
  it("lifts the full closure but keeps main soft play off, mirrored on the server", () => {
    expect(BOOKINGS_PAUSED).toBe(false);
    expect(MAIN_SOFT_PLAY_HIDDEN).toBe(true);
    expect(server.BOOKINGS_PAUSED).toBe(BOOKINGS_PAUSED);
    expect(server.MAIN_SOFT_PLAY_PAUSED).toBe(MAIN_SOFT_PLAY_HIDDEN);
  });
});
