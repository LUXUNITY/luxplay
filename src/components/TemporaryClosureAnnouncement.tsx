import "./TemporaryClosure.css";
import { BOOKINGS_PAUSED, LUXPLAY_FACEBOOK_URL, LUXPLAY_INSTAGRAM_URL } from "@/lib/bookingPause";

export default function TemporaryClosureAnnouncement() {
  if (!BOOKINGS_PAUSED) return null;
  return (
    <section className="lux-closure" aria-labelledby="lux-closure-title">
      <div className="lux-closure-card">
        <div className="lux-closure-emojis lux-closure-sad" aria-hidden="true"><span>💔</span><span>🧸</span><span>🤦‍♂️</span><span>🔨</span><span>😤</span></div>
        <p className="lux-closure-kicker">❤️ An update from the LuxPlay family</p>
        <h1 id="lux-closure-title" className="lux-closure-title">Temporarily closed, <span>but never defeated!</span> ❤️</h1>
        <p className="lux-closure-notice">Closed for the coming week – reopening updates coming soon.</p>
        <div className="lux-closure-body">
          <p>Unfortunately, a few grown men decided to have a tantrum at LuxPlay. Perhaps we should introduce an adults-only naughty corner! 😂</p>
          <p className="lux-closure-naughty" aria-hidden="true">🚸 ADULTS’ NAUGHTY CORNER 🪑👶🍼</p>
          <p>Sadly, they’ve caused significant damage, meaning we’ll be closed for the coming week while investigations take place.</p>
          <p>If they thought we’d be scared, they’ve clearly booked the wrong venue. All they’ve done is brought forward our renovation plans!</p>
          <p>We will rebuild, improve and come back stronger than ever.</p>
          <p className="lux-closure-unity">We are Lux Unity, and we stand united.</p>
          <p>Built by the community, for the community. Now, more than ever, we need your love and support behind us.</p>
          <p>We’re hoping to reopen next week and will keep everyone updated.</p>
          <p>Our doors may be temporarily closed, but our spirit certainly isn’t. ❤️</p>
          <p className="lux-closure-sign">Love,<br />The LuxPlay Team</p>
        </div>
        <p className="lux-closure-follow">Follow us for reopening updates</p>
        <div className="lux-closure-buttons">
          <a href={LUXPLAY_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-fb">Facebook</a>
          <a href={LUXPLAY_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-ig">Instagram</a>
        </div>
        <div className="lux-closure-emojis lux-closure-happy" aria-hidden="true"><span>🛠️</span><span>💪</span><span>🥳</span><span>🎉</span><span>❤️</span></div>
        <p className="lux-closure-final">A little setback.<br /><span>A stronger comeback.</span> ❤️</p>
      </div>
    </section>
  );
}
