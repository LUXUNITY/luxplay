import { describe, expect, it } from "vitest";
import { WINTER_WONDERLAND_VISIBLE } from "./publicPromotions";

describe("restored Winter Wonderland preview", () => {
  it("shows the promotion following the owner's request to restore it for review", () => {
    expect(WINTER_WONDERLAND_VISIBLE).toBe(true);
  });
});