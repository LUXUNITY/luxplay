import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MAIN_SOFT_PLAY_HIDDEN, BOOKINGS_PAUSED } from "./bookingPause";
import { MAIN_SOFT_PLAY_PAUSED, BOOKINGS_PAUSED as serverPaused } from "../../supabase/functions/_shared/booking-pause";
import { CHRISTMAS_CLOSED_DATES } from "./openingHours";
import { isVenueClosed, isBabySlotBlocked, isSoftPlaySlotBlocked, getSessionClosureLabel, getBabySlotsForDate } from "../components/softplay/dateSlots";
import { CHRISTMAS_CLOSED_DATES as serverDates } from "../../supabase/functions/_shared/booking-pause";

const sessions = ["10:00", "12:00", "14:00", "16:00", "18:00"];
describe("Christmas 2026 hours", () => {
  it("keeps big soft play hidden and paused while baby bookings are open", () => {
    expect(MAIN_SOFT_PLAY_HIDDEN).toBe(true);
    expect(MAIN_SOFT_PLAY_PAUSED).toBe(true);
    expect(BOOKINGS_PAUSED).toBe(false);
    expect(serverPaused).toBe(false);
  });
  it("closes both areas 24–26 December and reopens 27 December", () => {
    expect(CHRISTMAS_CLOSED_DATES).toEqual(["2026-12-24", "2026-12-25", "2026-12-26"]);
    expect(serverDates).toEqual(CHRISTMAS_CLOSED_DATES);
    for (const date of CHRISTMAS_CLOSED_DATES) {
      expect(isVenueClosed(date)).toBe(true);
      for (const time of sessions) {
        expect(isBabySlotBlocked(date, time)).toBe(true);
        expect(isSoftPlaySlotBlocked(date, time)).toBe(true);
        expect(getSessionClosureLabel(date, time)).toBe("🎄 CLOSED FOR CHRISTMAS — BACK 27 DEC");
      }
    }
    expect(isVenueClosed("2026-12-27")).toBe(false);
    for (const time of sessions) {
      expect(isBabySlotBlocked("2026-12-27", time)).toBe(false);
      expect(getSessionClosureLabel("2026-12-27", time)).toBe(null);
      expect(isBabySlotBlocked("2026-12-23", time)).toBe(false);
      expect(isBabySlotBlocked("2026-12-28", time)).toBe(false);
      expect(isSoftPlaySlotBlocked("2026-12-28", time)).toBe(false);
    }
  });
  for (const name of ["create-softplay-checkout", "create-baby-softplay-checkout", "create-refresh-play-checkout", "create-baby-deal-checkout", "redeem-loyalty-session", "membership"]) {
    it(`${name} rejects Christmas dates and leaves reopening sessions open`, () => {
      const source = readFileSync(`supabase/functions/${name}/index.ts`, "utf8");
      const map = source.match(/const BLOCKED_SLOTS: Record<string, string\[\]> = (\{[\s\S]*?\n\});/);
      if (!map) throw new Error("Missing closure map");
      const blocked = Function(`return (${map[1]})`)() as Record<string, string[]>;
      for (const date of CHRISTMAS_CLOSED_DATES) expect(blocked[date]).toEqual(sessions);
      expect(blocked["2026-12-27"] ?? []).toEqual([]);
      expect(blocked["2026-12-28"] ?? []).toEqual([]);
    });
  }
  it("offers only baby sessions ending by 6pm from 22 December onwards", () => {
    for (const date of ["2026-12-22", "2026-12-27", "2026-12-28", "2027-01-02"]) {
      expect(getBabySlotsForDate(date).map(s => s.time)).toEqual(["10:00", "12:00", "14:00", "16:00"]);
      expect(getBabySlotsForDate(date).at(-1)?.label).toBe("4–6PM");
    }
  });
  for (const name of ["create-baby-softplay-checkout", "create-baby-deal-checkout"]) {
    it(`${name} refuses 6–8pm new bookings`, () => {
      const source = readFileSync(`supabase/functions/${name}/index.ts`, "utf8");
      const match = source.match(/const STANDARD_SESSIONS = (\[[^;]+\]);/);
      if (!match) throw new Error("Missing session rules");
      const allowed = Function(`return (${match[1]})`)() as string[];
      expect(allowed.includes("18:00")).toBe(false);
      expect(allowed.includes("16:00")).toBe(true);
    });
  }
});
