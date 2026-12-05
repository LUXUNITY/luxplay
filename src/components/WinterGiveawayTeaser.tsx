import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlay from "@/assets/real-softplay-v2.png.asset.json";
import arcade from "@/assets/gallery-arcade-games.jpg.asset.json";
import presents from "@/assets/winter-presents.jpg";
import meal from "@/assets/winter-child-meal.asset.json";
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
      <div className="home-giveaway-prize">
      <div className="home-giveaway-sparkles" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>🎁</span><span>✧</span><span>🎄</span><span>⭐</span><span>❄️</span></div>
      <div className="home-giveaway-reveal">
        <img className="home-giveaway-reveal-image" src={presents} alt="" aria-hidden="true" loading="lazy" />
        <p className="home-giveaway-kicker">🎁 STOP SCROLLING! 🎁</p>
        <h2 id="home-giveaway-title">
          <span className="home-giveaway-win">WIN</span>
          <span className="gx-the">THE ULTIMATE</span>
          <Bouncy text="CHRISTMAS" className="home-giveaway-christmas" />
          <span className="home-giveaway-experience">EXPERIENCE!</span>
        </h2>
        <div className="gx-prize">
          <p className="home-giveaway-value-stamp">WORTH<strong>£119.96</strong></p>
          <p className="gx-mega-wrap"><small>YOURS FOR</small><Bouncy text="FREE!" className="gx-mega gx-mega-free" /></p>
        </div>
      </div>
      <p className="gx-shout" aria-hidden="true">🎉 ALL OF THIS — <Bouncy text="FREE!" className="gx-shout-free" /> 🎉</p>
      <div className="home-giveaway-photos">
        <figure className="home-giveaway-photo">
          <img src={softPlay.url} alt="Colourful soft-play slides and climbing frame at LuxPlay" loading="lazy" />
          <b className="gx-free-tag">FREE!</b>
          <figcaption><span>🎄 ENTRY</span>4 KIDS + 2 ADULTS</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={arcade.url} alt="Brightly lit arcade machines inside LuxPlay" loading="lazy" />
          <b className="gx-free-tag">FREE!</b>
          <figcaption><span>🎮 ARCADE</span>4 UNLIMITED CARDS<small>Selected machines</small></figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={presents} alt="Illustration of Christmas gifts wrapped for children" loading="lazy" />
          <b className="gx-free-tag">FREE!</b>
          <figcaption><span>🎁 GIFTS</span>ONE FOR EVERY CHILD</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={meal.url} alt="Illustrative children's hot meal with a fruit drink" loading="lazy" />
          <b className="gx-free-tag">FREE!</b>
          <figcaption><span>🍟 FOOD</span>4 MEALS + 4 DRINKS</figcaption>
        </figure>
      </div>
      <p className="home-giveaway-perks">✨ PLUS ALL THE WINTER<br />WONDERLAND MAGIC! ✨</p>
      <WinterCountdown target={winterGiveaway.closesAt} label="⏰ HURRY! GIVEAWAY CLOSES IN" />
      <Button disabled className="home-giveaway-link home-giveaway-entry"><Gift aria-hidden="true" /> ENTER NOW — IT’S FREE! <ArrowRight aria-hidden="true" /></Button>
      <p className="home-giveaway-status">Entries not open yet · One lucky family wins.</p>
      <Link className="home-giveaway-details" to="/christmas#winter-giveaway">Prize details & competition terms <ArrowRight aria-hidden="true" /></Link>
      <p className="home-giveaway-deadline">Closes {closingDate}, 3pm · No purchase necessary</p>
      <p className="home-giveaway-photo-note">LuxPlay venue photos · Gifts & meals illustrative.</p>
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
