import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlay from "@/assets/real-softplay-v2.png.asset.json";
import arcade from "@/assets/gallery-arcade-games.jpg.asset.json";
import gifts from "@/assets/giveaway-gifts.jpg.asset.json";
import family from "@/assets/giveaway-family.jpg.asset.json";
import drinks from "@/assets/giveaway-drinks.jpg.asset.json";
import meal from "@/assets/giveaway-meal-nopeas.jpg.asset.json";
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
        <h2 id="home-giveaway-title" className="gl-title gv-font">
          <span className="gl-win">WIN!</span>
          <span className="gl-value">£119.96</span>
          <span className="gl-free">COMPLETELY FREE!</span>
        </h2>
        <p className="gl-sub">The Ultimate Family Christmas Experience</p>
        <ul className="gl-grid" aria-label="What the winning family gets">
          {[
            { src: family.url, alt: "Happy family in Christmas jumpers at a play centre", label: "4 Children + 2 Adults" },
            { src: softPlay.url, alt: "Colourful soft-play frame at LuxPlay", label: "Unlimited Soft Play" },
            { src: arcade.url, alt: "Arcade machines inside LuxPlay", label: "4 Unlimited Arcade Cards" },
            { src: gifts.url, alt: "Wrapped Christmas presents", label: "4 Christmas Gifts" },
            { src: meal.url, alt: "Chicken nuggets and chips", label: "4 Hot Meals" },
            { src: drinks.url, alt: "Four children's fruit drinks", label: "4 Drinks" },
          ].map((item) => <li key={item.label} className="gl-card">
            <img src={item.src} alt={item.alt} loading="lazy" />
            <p className="gv-font">{item.label}</p>
          </li>)}
        </ul>
        <Button disabled className="gl-enter gv-font">ENTER FOR FREE!</Button>
        <p className="gl-status">Entries open soon · No purchase necessary</p>
        <WinterCountdown target={winterGiveaway.closesAt} label="Closes in" />
        <Link className="gl-terms" to="/christmas#winter-giveaway">Terms · Closes {closingDate}, 3pm · Photos illustrative</Link>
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
