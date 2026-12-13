import "./TemporaryClosure.css";
import { BOOKINGS_PAUSED, LUXPLAY_FACEBOOK_URL, LUXPLAY_INSTAGRAM_URL } from "@/lib/bookingPause";

export default function TemporaryClosureAnnouncement() {
  if (!BOOKINGS_PAUSED) return null;
  return (
    <section className="lux-closure" aria-labelledby="lux-closure-title">
      <div className="lux-closure-card">
        <div className="lux-closure-emojis lux-closure-sad" aria-hidden="true"><span>💔</span><span>🧸</span><span>😭</span><span>🔨</span><span>🍼</span></div>
        <p className="lux-closure-kicker">🎄 An update from the LuxPlay family</p>
        <h1 id="lux-closure-title" className="lux-closure-title">Temporarily closed <span>– tantrums are getting out of hand!</span> 😂</h1>
        <p className="lux-closure-notice">Closed for the coming week – reopening updates coming soon.</p>
        <div className="lux-closure-body">
          <p>At LuxPlay, we’re used to tantrums, tears and the occasional child refusing to leave. 👶😤</p>
          <p>What we weren’t expecting was a group of grown men competing for <strong className="lux-closure-hl">Toddler of the Year!</strong></p>
          <div className="lux-closure-award" aria-hidden="true">
            <span className="lux-closure-award-icon">🏆</span>
            <span>TODDLER OF THE YEAR 2026</span>
            <small>Winners: a few grown men 🍼 · Prize: a very long time-out 🪑</small>
          </div>
          <p>Unfortunately, their little meltdown caused significant damage, so we’ll be closed for the coming week while investigations take place. 🚧</p>
          <p>Whilst we’re heartbroken, we’re certainly not intimidated. We were planning a refurbishment in the New Year anyway… although we wouldn’t recommend their services! 🛠️😅</p>
          <p className="lux-closure-naughty" aria-hidden="true">🚸 NEW: ADULTS’ NAUGHTY CORNER 🪑 (dummies provided 🍼)</p>
          <p>Santa’s been informed, and these grown men have officially been moved to the <strong className="lux-closure-hl">Naughty List</strong> for 2026. 🎅📜 No presents. Just coal. 🪨</p>
          <p>But here’s what really matters this Christmas: we have our own little LuxPlay family — a team who genuinely love working here, laugh together every day and fill this place with magic. ✨ No tantrum can break that. 🎄❤️</p>
          <p className="lux-closure-unity">We are Lux Unity, and we stand united. ❤️</p>
          <p>Built by the community, for the community. Your love, kindness and support mean more to us now than ever before — and our amazing team can’t wait to see your little ones again. 🎅✨</p>
          <p>We’re hoping to reopen next week and will keep everyone updated.</p>
          <p>We’ll rebuild, improve and come back stronger than ever. We’re a soft play centre, after all — <strong className="lux-closure-hl">bouncing back is literally our business!</strong> 🤸‍♀️</p>
          <p>They broke a few things, but they certainly didn’t break us. ❤️</p>
          <p className="lux-closure-sign">With love and laughter,<br />The LuxPlay Team 🎄</p>
        </div>
        <p className="lux-closure-follow">Follow us for reopening updates</p>
        <div className="lux-closure-buttons">
          <a href={LUXPLAY_FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-fb">Facebook</a>
          <a href={LUXPLAY_INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="lux-closure-btn lux-closure-ig">Instagram</a>
        </div>
        <div className="lux-closure-emojis lux-closure-happy" aria-hidden="true"><span>🛠️</span><span>🤸</span><span>🥳</span><span>🎅</span><span>❤️</span></div>
        <p className="lux-closure-final">They broke our stuff.<br /><span>Not our spirit!</span> ❤️</p>
      </div>
    </section>
  );
}
