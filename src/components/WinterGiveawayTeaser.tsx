import { Link } from "react-router-dom";
import { ArrowRight, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlay from "@/assets/real-softplay-v2.png.asset.json";
import arcade from "@/assets/gallery-arcade-games.jpg.asset.json";
import presents from "@/assets/winter-presents.jpg";
import meal from "@/assets/winter-child-meal.asset.json";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import "./WinterGiveawayTeaser.css";

export default function WinterGiveawayTeaser() {
  const closingDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(winterGiveaway.closesAt));
  return <section className="home-giveaway" aria-labelledby="home-giveaway-title">
    <div className="home-giveaway-inner">
      <p className="home-giveaway-kicker">🎁 LUXPLAY CHRISTMAS GIVEAWAY 🎁</p>
      <h2 id="home-giveaway-title"><span className="home-giveaway-win">WIN IT</span><span className="home-giveaway-free">FREE!</span></h2>
      <p className="home-giveaway-worth"><span>A FAMILY PRIZE WORTH</span><strong>£119.96</strong><span>OF CHRISTMAS MAGIC! ✨</span></p>
      <p className="home-giveaway-party">4 CHILDREN + 2 ADULTS<br /><span>One lucky family. Everything below FREE!</span></p>
      <div className="home-giveaway-photos">
        <figure className="home-giveaway-photo">
          <img src={softPlay.url} alt="Colourful soft-play slides and climbing frame at LuxPlay" loading="lazy" />
          <figcaption><span>🛝 UNLIMITED</span>SOFT PLAY</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={arcade.url} alt="Brightly lit arcade machines inside LuxPlay" loading="lazy" />
          <figcaption><span>🕹️ FOUR CARDS</span>ARCADE FUN!<small>Selected machines</small></figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={presents} alt="Illustration of Christmas gifts wrapped for children" loading="lazy" />
          <figcaption><span>🎁 ONE EACH!</span>CHRISTMAS GIFTS</figcaption>
        </figure>
        <figure className="home-giveaway-photo">
          <img src={meal.url} alt="Illustrative children's hot meal with a fruit drink" loading="lazy" />
          <figcaption><span>🍽️ FOUR MEALS</span>+ FRUIT DRINKS</figcaption>
        </figure>
      </div>
      <p className="home-giveaway-photo-note">Our LuxPlay play & arcade photos · Gifts & meals pictured are illustrative.</p>
      <p className="home-giveaway-perks">✨ Plus a Christmas treasure hunt, best-dressed competition & festive photo spot!</p>
      <Button asChild className="home-giveaway-link"><Link to="/christmas#winter-giveaway"><Gift aria-hidden="true" /> SEE WHAT YOU COULD WIN <ArrowRight aria-hidden="true" /></Link></Button>
      <p className="home-giveaway-deadline">Closes {closingDate}, 3pm · No purchase necessary</p>
      <p className="home-giveaway-status">Entries not open yet.</p>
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