import { describe, expect, it } from "vitest";
import { WINTER_WONDERLAND_VISIBLE } from "./publicPromotions";

describe("temporarily hidden Winter Wonderland offer", () => {
  it("keeps public promotion disabled until the owner asks to restore it", () => {
    expect(WINTER_WONDERLAND_VISIBLE).toBe(false);
  });
});