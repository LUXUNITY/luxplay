// Mirror of src/lib/bookingPause.ts — keep both in step. Existing bookings are never touched.
// Full venue closure: pauses every new booking.
export const BOOKINGS_PAUSED = false;
export const BOOKINGS_PAUSED_MESSAGE = "LuxPlay is temporarily closed, so new bookings are paused. Follow us on Facebook or Instagram for reopening updates.";
// Main soft play only (paid, deal, Rewards and member bookings); baby soft play stays open. Set to false to bring it back.
export const MAIN_SOFT_PLAY_PAUSED = true;
export const MAIN_SOFT_PLAY_PAUSED_MESSAGE = "Main soft play bookings are paused for now. Baby soft play is still open to book.";
// Winter Wonderland is off the site: no new ticket sales or giveaway entries. Issued tickets stay valid for staff.
export const WINTER_SALES_PAUSED = true;
export const WINTER_SALES_PAUSED_MESSAGE = "Winter Wonderland tickets are not on sale right now.";

// Dated Christmas closure; preserve existing paid tickets. Mirror public openingHours.ts.
export const CHRISTMAS_CLOSED_DATES = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];
