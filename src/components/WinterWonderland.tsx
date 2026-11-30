import christmasScene from "@/assets/winter-christmas-scene.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import presentsPhoto from "@/assets/winter-presents.jpg";
import outfitsPhoto from "@/assets/winter-outfits.jpg";
import { winterDatesLabel, winterTimesLabel, winterTicketPrice, winterWonderlandDeal as deal } from "@/lib/winterWonderland";
import { Link } from "react-router-dom";
import WinterBooking from "./WinterBooking";
import "./WinterWonderland.css";

const quickWins = [
  { icon: "🕹️", big: "Unlimited", label: "arcade games", photo: arcadeFestive },
  { icon: "🛝", big: "Unlimited", label: "soft play", photo: softPlayFestive },
  { icon: "🎁", big: "Free gift", label: "for every child", photo: presentsPhoto },
  { icon: "👨‍👩‍👧", big: `${deal.freeAdultsPerChild} adults`, label: "go FREE!", photo: outfitsPhoto },
];

const WinterWonderland = () => (
  <article id="winter-wonderland" aria-labelledby="winter-title" className="winter-deal">
    <header className="winter-deal-hero">
      <img src={christmasScene} alt="" aria-hidden="true" width={1024} height={1536} className="winter-deal-backdrop" />
      <p className="winter-deal-brand font-logo" aria-label="LUXPLAY"><span aria-hidden="true">{"LUXPLAY".split("").map((letter, i) => <span key={i} className="winter-brand-letter">{letter}</span>)}</span> <span className="winter-brand-tree" aria-hidden="true">🎄</span></p>
      <h1 id="winter-title" aria-label="Winter Wonderland"><span className="winter-title-line winter-title-small" aria-hidden="true"><span className="winter-title-flake">❄️</span> <span className="winter-title-ice">Winter</span> <span className="winter-title-flake">❄️</span></span><span className="winter-title-line winter-title-candy" aria-hidden="true">Wonder</span><span className="winter-title-line winter-title-candy" aria-hidden="true">land!</span></h1>
      <p className="winter-deal-headline">The ultimate <span>Christmas adventure!</span></p>
      <ul className="winter-deal-chips" aria-label="Included with every ticket">
        {quickWins.map((item) => <li key={item.label}><img src={item.photo} alt="" aria-hidden="true" width={1024} height={768} /><span className="winter-chip-icon" aria-hidden="true">{item.icon}</span><strong>{item.big}</strong><span className="winter-chip-label">{item.label}</span></li>)}
      </ul>
      <p className="winter-deal-when"><span>📅 {winterDatesLabel()}</span><span>⏰ {winterTimesLabel()} · {deal.dates.length} nights only!</span></p>
      <a href="#winter-book" className="winter-deal-jump"><span className="winter-deal-jump-main">🎟️ BOOK NOW!</span><span className="winter-deal-jump-sub">Just {winterTicketPrice()} per child ⬇️</span></a>
    </header>

    <section id="winter-book" className="winter-deal-book" aria-labelledby="winter-price">
      <img src={christmasScene} alt="" aria-hidden="true" width={1024} height={1536} className="winter-deal-backdrop" loading="lazy" />
      <h2 id="winter-price" className="winter-deal-allthis">All this for just</h2>
      <strong className="winter-deal-bigprice">{winterTicketPrice()}</strong>
      <p className="winter-deal-perchild">per child · {deal.freeAdultsPerChild} adults go FREE 💚</p>
      <WinterBooking />
      <ul className="winter-deal-extras" aria-label="Also included">
        <li>🎨 Christmas arts & crafts</li>
        <li>🎄 Best dressed prize every night</li>
        <li>🎮 No arcade credits needed</li>
      </ul>
    </section>

    <aside className="winter-members" aria-labelledby="winter-members-title">
      <p className="winter-members-kicker">👑 LuxPlay members save more!</p>
      <h2 id="winter-members-title" className="winter-members-title">Up to <span>20% OFF</span> food & drinks</h2>
      <p className="winter-members-tiers"><strong>Lux Plus</strong> 10% off · <strong>Lux VIP</strong> 20% off</p>
      <p className="winter-members-text">Members keep their usual discount at Winter Wonderland: hot chocolates, snacks and treats all evening. 🍫</p>
      <Link to="/memberships" className="winter-members-link">Not a member yet? Join from 70p a day 💖</Link>
    </aside>

    <div className="winter-deal-smallprint">
      <p>Christmas decorations, presents, crafts and outfit photos are illustrative.</p>
      <p>One child ticket covers one chosen evening, {winterTimesLabel()}, with up to {deal.freeAdultsPerChild} accompanying adults free. Unlimited play applies during that evening only; prize-winning and ticket-dispensing arcade machines are excluded.</p>
      <p>Up to 8 child tickets per booking. Tickets are for your chosen evening only.</p>
    </div>
  </article>
);

export default WinterWonderland;
