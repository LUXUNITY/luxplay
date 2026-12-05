import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import gifts from "@/assets/winter-presents.jpg";
import festiveFrame from "@/assets/winter-christmas-scene.jpg";
import cafe from "@/assets/gallery-cafe-hot-chocolate.jpg.asset.json";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import WinterCountdown from "@/components/WinterCountdown";
import "./WinterGiveawayTeaser.css";

/** Bouncing, colour-flashing letters; screen readers hear the plain word once. */
function Bouncy({ text, className }: { text: string; className?: string }) {
  return <span className={`gx-bouncy ${className ?? ""}`}>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true">{[...text].map((char, i) => <span key={i} className="gx-letter" style={{ "--i": i } as CSSProperties}>{char === " " ? "\u00a0" : char}</span>)}</span>
  </span>;
}

function Bulbs() {
  return <div className="gx-bulbs" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i} />)}</div>;
}

export default function WinterGiveawayTeaser() {
  const closingDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(winterGiveaway.closesAt));
  return <section className="home-giveaway gl-section" aria-labelledby="home-giveaway-title">
    <Bulbs />
    <div className="home-giveaway-inner">
      <div className="gl">
        <div className="gl-snow" aria-hidden="true">{["❄","✨","❄","🎁","❄","✨","❄","⭐","❄","✨"].map((c, i) => <span key={i}>{c}</span>)}</div>
        <div className="gl-hero" style={{ backgroundImage: `url(${festiveFrame})` }}>
        <p className="gl-kicker">🎄 CHRISTMAS GIVEAWAY 🎄</p>
        <h2 id="home-giveaway-title" className="gl-title">
          <span className="gl-win">WIN A <em className="gl-free-burst">FREE</em></span>
          <span className="gl-value">FAMILY CHRISTMAS</span>
          <span className="gl-free">AT LUXPLAY!</span>
        </h2>
        <p className="gl-family">4 KIDS + 2 ADULTS</p>
        </div>
        <p className="gl-sub">Soft play · Arcade · Café · Gifts — prize worth £119.96</p>
        <ul className="gl-grid" aria-label="What the winning family gets">
          {[
            { src: softPlayFestive, alt: "LuxPlay soft play decorated for Christmas", label: "Unlimited Soft Play" },
            { src: arcadeFestive, alt: "LuxPlay arcade decorated for Christmas", label: "4 Unlimited Arcade Cards" },
            { src: cafe.url, alt: "Hot chocolate at the LuxPlay café", label: "4 Hot Meals + 4 Drinks" },
            { src: gifts, alt: "Wrapped Christmas presents", label: "4 Christmas Gifts" },
          ].map((item) => <li key={item.label} className="gl-card">
            <img src={item.src} alt={item.alt} loading="lazy" />
            <p>{item.label}</p>
          </li>)}
        </ul>
        <Button disabled className="gl-enter">ENTER FOR FREE!</Button>
        <p className="gl-status">Entries open soon · No purchase necessary</p>
        <WinterCountdown target={winterGiveaway.closesAt} label="Closes in" />
        <Link className="gl-terms" to="/christmas#winter-giveaway">Terms · Closes {closingDate}, 3pm · Gift photo illustrative</Link>
      </div>
      <div className="home-giveaway-referral" aria-labelledby="home-referral-title">
        <p className="home-referral-kicker">🏆 WINNER’S BONUS</p>
        <h3 id="home-referral-title"><span className="gx-refer">WIN… THEN REFER A FRIEND</span><Bouncy text="THEY GET" className="gx-half" /></h3>
        <p className="gx-mega-wrap gx-mega-wrap-off"><Bouncy text="50%" className="gx-mega gx-mega-off" /><Bouncy text="OFF!" className="gx-mega gx-mega-off" /></p>
        <ol className="home-referral-steps">
          <li><b>1</b>Win our Christmas giveaway.</li>
          <li><b>2</b>We send you a winner’s friend code.</li>
          <li><b>3</b>Your friend uses it and gets 50% OFF at checkout!</li>
        </ol>
        <Button asChild className="home-giveaway-link home-referral-link"><Link to="/christmas#winter-referral">SEE THE FRIEND OFFER <ArrowRight aria-hidden="true" /></Link></Button>
        <p className="home-giveaway-status">Coming soon · Friend discounts are not active yet.</p>
        <p className="home-referral-terms">For the giveaway winner only. One friend discount. Not combined with other offers. No self-referrals.</p>
      </div>
    </div>
    <Bulbs />
  </section>;
}
