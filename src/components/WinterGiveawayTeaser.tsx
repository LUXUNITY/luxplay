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

export default function WinterGiveawayTeaser() {
  const closingDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(winterGiveaway.closesAt));
  return <section className="home-giveaway" aria-labelledby="home-giveaway-title">
    <div className="home-giveaway-inner">
      <div className="home-giveaway-prize">
      <div className="home-giveaway-sparkles" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span><span>🎁</span><span>✧</span><span>🎄</span></div>
      <div className="home-giveaway-reveal">
        <img className="home-giveaway-reveal-image" src={presents} alt="" aria-hidden="true" loading="lazy" />
        <p className="home-giveaway-kicker">🎁 STOP SCROLLING! 🎁</p>
        <h2 id="home-giveaway-title"><span className="home-giveaway-win">WIN THE ULTIMATE</span><span className="home-giveaway-christmas">CHRISTMAS</span><span className="home-giveaway-experience">EXPERIENCE!</span></h2>
        <p className="home-giveaway-worth"><span className="home-giveaway-value-stamp">WORTH<strong>£119.96</strong></span><span className="home-giveaway-free-ribbon"><small>YOURS FOR</small><b className="home-giveaway-free">FREE!</b></span></p>
      </div>
      <div className="home-giveaway-photos">
        <figure className="home-giveaway-photo">
          <img src={softPlay.url} alt="Colourful soft-play slides and climbing frame at LuxPlay" loading="lazy" />
          <figcaption><span>🎄 4 CHILDREN</span>+ 2 ADULTS</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={arcade.url} alt="Brightly lit arcade machines inside LuxPlay" loading="lazy" />
          <figcaption><span>🎮 4 UNLIMITED</span>ARCADE CARDS<small>Selected machines</small></figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={presents} alt="Illustration of Christmas gifts wrapped for children" loading="lazy" />
          <figcaption><span>🎁 4 CHRISTMAS</span>GIFTS!</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={meal.url} alt="Illustrative children's hot meal with a fruit drink" loading="lazy" />
          <figcaption><span>🍟 4 MEALS</span>+ 4 DRINKS</figcaption>
        </figure>
      </div>
      <p className="home-giveaway-perks">✨ PLUS ALL THE WINTER<br />WONDERLAND MAGIC! ✨</p>
      <WinterCountdown target={winterGiveaway.closesAt} label="GIVEAWAY DEADLINE IN" />
      <Button disabled className="home-giveaway-link home-giveaway-entry"><Gift aria-hidden="true" /> ENTER NOW — IT’S FREE! <ArrowRight aria-hidden="true" /></Button>
      <p className="home-giveaway-status">Entries not open yet · One lucky family wins.</p>
      <Link className="home-giveaway-details" to="/christmas#winter-giveaway">Prize details & competition terms <ArrowRight aria-hidden="true" /></Link>
      <p className="home-giveaway-deadline">Closes {closingDate}, 3pm · No purchase necessary</p>
      <p className="home-giveaway-photo-note">LuxPlay venue photos · Gifts & meals illustrative.</p>
      </div>
      <div className="home-giveaway-referral" aria-labelledby="home-referral-title">
        <p className="home-referral-kicker">💝 MORE FRIENDS. MORE CHRISTMAS MAGIC.</p>
        <h3 id="home-referral-title">REFER A FRIEND<span>HALF PRICE!</span></h3>
        <p className="home-referral-price"><del>£29.99</del><strong>£15</strong><span>FOR THEIR CHILD’S TICKET</span></p>
        <p className="home-referral-copy">Book your family’s festive adventure, then give a friend a special-price child ticket!</p>
        <Button asChild className="home-giveaway-link home-referral-link"><Link to="/christmas#winter-referral">SEE THE FRIEND OFFER <ArrowRight aria-hidden="true" /></Link></Button>
        <p className="home-giveaway-status">Coming soon · Referral discounts are not active yet.</p>
        <p className="home-referral-terms">One successful friend discount per paid booking. Individual child tickets only. Not combined with packages or other offers. No self-referrals.</p>
      </div>
    </div>
  </section>;
}