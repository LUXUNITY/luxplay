import { describe, expect, it } from "vitest";
import { winterCharge, allocateWinterPayment, winterBookingLabel, GIVEAWAY_CLOSES, GIVEAWAY_ANNOUNCED } from "../../supabase/functions/_shared/winter-rules";
import { winterFamilyPaymentsEnabled, winterGiveaway } from "./winterFamilyPackages";
describe("Winter launch rules",()=>{
  it.each([[1,2999],[2,4999],[3,6999],[4,8999]])("charges the %i child family package exactly",(children,total)=>expect(winterCharge(children)).toBe(total));
  it.each([[1,1500],[2,2999],[3,4499],[4,5998]])("halves the friend's entire %i child original ticket total without stacking",(children,total)=>expect(winterCharge(children,true)).toBe(total));
  it("rejects fractional or out-of-range children",()=>{for(const n of [0,1.5,5]) expect(()=>winterCharge(n)).toThrow();});
  it("allocates the exact paid amount across all child QR tickets",()=>{expect([0,1,2].map(i=>allocateWinterPayment(6999,3,i))).toEqual([2333,2333,2333]); expect([0,1,2,3].map(i=>allocateWinterPayment(8999,4,i))).toEqual([2250,2250,2250,2249]);});
  it("preserves 4–8pm on legacy issued tickets",()=>expect(winterBookingLabel({session_time:"WINTER",parent_name:"[WINTER] Parent"})).toBe("4PM–8PM 🎄 Winter Wonderland"));
  it("uses 3–7pm for new family tickets",()=>expect(winterBookingLabel({session_time:"WINTER",parent_name:"[WINTER FAMILY] Parent"})).toBe("3PM–7PM 🎄 Winter Wonderland"));
  it("reserves the owner's 21 December prize date",()=>expect(winterGiveaway.prizeDate).toBe("2026-12-21"));
  it("enables approved family-package payments",()=>expect(winterFamilyPaymentsEnabled).toBe(true));
  it("matches the entry closing deadline",()=>expect(GIVEAWAY_CLOSES).toBe(winterGiveaway.closesAt));
  it("matches the winner announcement deadline",()=>expect(GIVEAWAY_ANNOUNCED).toBe(winterGiveaway.winnerAnnouncedAt));
});
