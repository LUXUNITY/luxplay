import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlay from "@/assets/real-softplay-v2.png.asset.json";
import arcade from "@/assets/gallery-arcade-games.jpg.asset.json";
import gifts from "@/assets/giveaway-gifts.jpg.asset.json";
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
  return <section className="home-giveaway" aria-labelledby="home-giveaway-title">
    <Bulbs />
    <div className="home-giveaway-inner">
      <div className="gv">
        <p className="gv-kicker">🎁 STOP SCROLLING! 🎁</p>
        <h2 id="home-giveaway-title" className="gv-title">
          <span className="gv-win gv-font">WIN</span>
          <span className="gv-value gv-font"><Bouncy text="£119.96" /></span>
          <span className="gv-worth gv-font">WORTH OF CHRISTMAS MAGIC</span>
          <span className="gv-free gv-font">COMPLETELY <Bouncy text="FREE!" /></span>
        </h2>
        <p className="gv-family gv-font"><span>👨‍👩‍👧‍👦</span> 4 CHILDREN + 2 ADULTS</p>
        <ul className="gv-grid" aria-label="What the winning family gets">
          {[
            { src: softPlay.url, alt: "Colourful soft-play slides and climbing frame at LuxPlay", big: "UNLIMITED", small: "SOFT PLAY" },
            { src: arcade.url, alt: "Brightly lit arcade machines inside LuxPlay", big: "4 UNLIMITED", small: "ARCADE CARDS" },
            { src: gifts.url, alt: "Four wrapped Christmas presents with satin bows", big: "4 CHRISTMAS", small: "GIFTS" },
            { src: meal.url, alt: "Children's hot meal of chicken nuggets and chips with a fruit drink", big: "4 HOT MEALS", small: "+ 4 DRINKS" },
          ].map((item) => <li key={item.small} className="gv-card">
            <div className="gv-photo"><img src={item.src} alt={item.alt} loading="lazy" /></div>
            <p className="gv-font"><strong>{item.big}</strong><span>{item.small}</span></p>
          </li>)}
        </ul>
        <p className="gv-lucky gv-font">ONE LUCKY FAMILY.<br /><em>COMPLETELY FREE!</em></p>
        <Button disabled className="gv-enter gv-font"><Gift aria-hidden="true" /> ENTER FREE NOW! <ArrowRight aria-hidden="true" /></Button>
        <p className="gv-status">Entries open soon · No purchase necessary</p>
        <WinterCountdown target={winterGiveaway.closesAt} label="⏰ GIVEAWAY CLOSES IN" />
        <Link className="gv-details" to="/christmas#winter-giveaway">Prize details & competition terms <ArrowRight aria-hidden="true" /></Link>
        <p className="gv-note">Closes {closingDate}, 3pm · Arcade cards for selected machines · Gift & meal photos illustrative.</p>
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
