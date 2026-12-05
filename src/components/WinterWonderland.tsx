import christmasScene from "@/assets/winter-christmas-scene.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import presentsPhoto from "@/assets/winter-presents.jpg";
import bestDressedPhoto from "@/assets/winter-best-dressed.jpg";
import familyPhoto from "@/assets/winter-family-adults.jpg";
import hotFoodAsset from "@/assets/winter-child-meal.asset.json";
import treasureAsset from "@/assets/winter-treasure-hunt.asset.json";
import photoSpotPhoto from "@/assets/winter-photo-spot.jpg";
import { winterWonderlandDeal as deal } from "@/lib/winterWonderland";
import { winterFamilyPackages, winterFamilyEvent, winterGiveaway, winterMoney } from "@/lib/winterFamilyPackages";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import WinterBooking from "./WinterBooking";
import WinterCountdown from "./WinterCountdown";
import "./WinterWonderland.css";
import "./WinterGiveawayTeaser.css";

const quickWins = [
  { icon: "🕹️", big: "Unlimited", label: "arcade games", photo: arcadeFestive },
  { icon: "🛝", big: "Unlimited", label: "soft play", photo: softPlayFestive },
  { icon: "🎁", big: "Free gift", label: "for every child", photo: presentsPhoto },
  { icon: "👨‍👩‍👧", big: "2 adults", label: "FREE per booking", photo: familyPhoto },
  { icon: "🏆", big: "Best dressed", label: "winner at 6pm daily!", photo: bestDressedPhoto },
  { icon: "🍽️", big: "Hot meal", label: "+ fruit drink included", photo: hotFoodAsset.url },
  { icon: "🗺️", big: "Treasure hunt", label: "Christmas adventure", photo: treasureAsset.url },
  { icon: "📸", big: "Photo spot", label: "festive memories", photo: photoSpotPhoto },
];

const WinterWonderland = () => {
  const [selectedChildren, setSelectedChildren] = useState(1);
  const choosePackage = (children: number) => {
    setSelectedChildren(children);
    document.getElementById("winter-night-picker")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  return (
  <article id="winter-wonderland" aria-labelledby="winter-title" className="winter-deal">
    <header className="winter-deal-hero">
      <img src={christmasScene} alt="" aria-hidden="true" width={1024} height={1536} className="winter-deal-backdrop" />
      <p className="winter-deal-brand font-logo" aria-label="LUXPLAY"><span aria-hidden="true">{"LUXPLAY".split("").map((letter, i) => <span key={i} className="winter-brand-letter">{letter}</span>)}</span> <span className="winter-brand-tree" aria-hidden="true">🎄</span></p>
      <h1 id="winter-title" className="winter-magic-title" aria-label="Winter Wonderland at LuxPlay">
        <span className="winter-magic-sparkles" aria-hidden="true"><i>✨</i><i>⭐</i><i>✨</i><i>❄️</i><i>⭐</i><i>✨</i></span>
        <span className="winter-magic-line winter-magic-winter" aria-hidden="true">{"WINTER".split("").map((l, i) => <span key={i}>{l}</span>)}</span>
        <span className="winter-magic-line winter-magic-wonder" aria-hidden="true">{"WONDERLAND".split("").map((l, i) => <span key={i}>{l}</span>)}</span>
      </h1>
      <p className="winter-magic-ribbon"><span>One ticket. Eight magical experiences. ✨</span></p>
      <WinterCountdown />
      <div className="winter-urgency">
        <strong>ONLY 75 CHILDREN’S TICKETS AVAILABLE EACH DAY!</strong>
        <p>FIVE MAGICAL DAYS ONLY!</p>
        <span>Once they’re gone, they’re gone!</span>
      </div>
      <ul className="winter-deal-chips" aria-label="Your Winter Wonderland evening">
        {quickWins.map((item) => <li key={item.label}><img src={item.photo} alt="" aria-hidden="true" width={1024} height={768} /><span className="winter-chip-icon" aria-hidden="true">{item.icon}</span><strong>{item.big}</strong><span className="winter-chip-label">{item.label}</span></li>)}
      </ul>
      <p className="winter-deal-when"><span>📅 {winterFamilyEvent.datesLabel}</span><span>⏰ {winterFamilyEvent.timesLabel} · Four hours of Christmas entertainment!</span></p>
      <p className="winter-event-exclusive">Exclusive ticket-only event · Book now to avoid disappointment.</p>
      <p className="winter-every-child">Every paying child gets their own <strong>gift, arcade card, hot meal & fruit drink</strong> — whichever family package you choose! 🎁</p>
      <Button asChild className="winter-deal-jump h-auto whitespace-normal"><a href="#winter-book"><span className="winter-deal-jump-main">🎟️ BOOK NOW!</span><span className="winter-deal-jump-sub">Choose your family package ⬇️</span></a></Button>
    </header>

    <section id="winter-book" className="winter-deal-book" aria-labelledby="winter-price">
      <img src={christmasScene} alt="" aria-hidden="true" width={1024} height={1536} className="winter-deal-backdrop" loading="lazy" />
      <h2 id="winter-price" className="winter-deal-allthis">Choose your family package</h2>
      <p className="winter-package-intro">The bigger the family, the bigger the savings! 🎄</p>
      <div className="winter-packages">
        {winterFamilyPackages.map(pack => <article key={pack.children} className={`winter-package${selectedChildren === pack.children ? " is-selected" : ""}`} aria-label={`${pack.children} ${pack.children === 1 ? "child" : "children"} package`}>
          <p className="winter-package-saving">{pack.savingPence ? `SAVE ${winterMoney(pack.savingPence)}` : "ALL EIGHT EXPERIENCES"}</p>
          <h3>{pack.children} {pack.children === 1 ? "child" : "children"}</h3>
          <p className="winter-package-adults">+ 2 adults FREE</p>
          <p className="winter-package-original">{pack.savingPence > 0 ? <span>Was <del>{winterMoney(pack.originalPricePence)}</del></span> : "One magical family afternoon"}</p>
          <strong className="winter-package-price">{winterMoney(pack.pricePence)}</strong>
          <p className="winter-package-includes">{pack.children === 1 ? "A gift, arcade card, meal & drink" : `${pack.children} gifts, ${pack.children} arcade cards, ${pack.children} meals & ${pack.children} drinks`}</p>
          <Button className="winter-package-button" onClick={() => choosePackage(pack.children)} aria-label={`Book Now — ${pack.children} ${pack.children === 1 ? "child" : "children"}`} aria-pressed={selectedChildren === pack.children}>Book Now 🎟️</Button>
        </article>)}
      </div>
      <div id="winter-night-picker" className="winter-night-intro">
        <h2>Limited availability 🎟️</h2>
        <p>Only {deal.capacityPerNight} children’s tickets each day. Book early for your favourite date!</p>
      </div>
      <WinterBooking familyChildren={selectedChildren} />
    </section>

    <section id="winter-giveaway" className="home-giveaway gl-section scroll-mt-20" aria-labelledby="winter-giveaway-title">
      <div className="home-giveaway-inner"><div className="gl">
        <div className="gl-hero" style={{ backgroundImage: `url(${christmasScene})` }}>
          <p className="gl-kicker">🎄 CHRISTMAS GIVEAWAY 🎄</p>
          <h2 id="winter-giveaway-title" className="gl-title">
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
            { src: hotFoodAsset.url, alt: "Hot children's meal", label: "4 Hot Meals + 4 Drinks" },
            { src: presentsPhoto, alt: "Wrapped Christmas presents", label: "4 Christmas Gifts" },
          ].map((item) => <li key={item.label} className="gl-card"><img src={item.src} alt={item.alt} loading="lazy" /><p>{item.label}</p></li>)}
        </ul>
        <Button disabled className="gl-enter">ENTER FOR FREE!</Button>
        <p className="gl-status">Entries open soon · No purchase necessary</p>
        <WinterCountdown target={winterGiveaway.closesAt} label="Closes in" />
        <p className="gl-status">Entries close {winterGiveaway.closingLabel}. Winner announced {winterGiveaway.winnerAnnouncementLabel}.</p>
        <p className="gl-status">One entry per person. Email verification required. Future offers are optional. Gift and meal photos illustrative.</p>
      </div></div>
    </section>

    <section id="winter-referral" className="winter-referral winter-deal-section" aria-labelledby="winter-referral-title">
      <p className="winter-giveaway-kicker">🏆 WINNER’S BONUS</p>
      <h2 id="winter-referral-title">WIN… THEN REFER A FRIEND FOR 50% OFF!</h2>
      <p className="winter-giveaway-value">Your friend gets 50% OFF at checkout!</p>
      <p>Win our Christmas giveaway and we’ll send you a winner’s friend code to share.</p>
      <p className="winter-giveaway-terms">For the giveaway winner only. One friend discount. Not combined with other offers. No self-referrals or repeat use.</p>
      <p className="winter-deal-cta-note">Referral offer coming soon — not yet available with bookings.</p>
    </section>

    <aside className="winter-members" aria-labelledby="winter-members-title">
      <p className="winter-members-kicker">👑 LuxPlay members save more!</p>
      <h2 id="winter-members-title" className="winter-members-title">Up to <span>20% OFF</span> food & drinks</h2>
      <p className="winter-members-tiers"><strong>Lux Plus</strong> 10% off · <strong>Lux VIP</strong> 20% off</p>
      <p className="winter-members-text">Members keep their usual discount at Winter Wonderland: hot chocolates, snacks and treats all evening. 🍫</p>
      <Link to="/memberships" className="winter-members-link">Not a member yet? Join from 70p a day 💖</Link>
    </aside>

    <div className="winter-deal-smallprint">
      <p>Christmas pictures are illustrative; meals, gifts and decorations may vary.</p>
      <p>Each family package includes two accompanying adults free per booking. Every paying child receives all eight experiences, including their own gift, arcade card, hot children’s meal and fruit drink.</p>
      <p>Tickets cover one chosen date, {winterFamilyEvent.timesLabel}. Unlimited arcade play is on selected machines only; prize-winning and ticket-dispensing machines are excluded. Best-dressed competition winner announced at {winterFamilyEvent.bestDressedWinnerTime} each day; a prize is awarded to the winner, not every child.</p>
    </div>
  </article>
  );
};

export default WinterWonderland;
