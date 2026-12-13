import { LUXPLAY_FACEBOOK_URL, LUXPLAY_INSTAGRAM_URL } from "@/lib/bookingPause";

export default function BookingPausedNotice() {
  return (
    <div className="lux-closure-paused" role="status">
      <p className="lux-closure-paused-title">❤️ Bookings are paused while we’re temporarily closed</p>
      <p>We’re hoping to reopen next week. Existing bookings are safe — follow us for reopening updates.</p>
      <div className="lux-closure-buttons">
        <a href={LUXPLAY_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-fb">Facebook updates</a>
        <a href={LUXPLAY_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-ig">Instagram updates</a>
      </div>
    </div>
  );
}
