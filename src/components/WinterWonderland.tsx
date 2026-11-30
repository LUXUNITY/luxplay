import softPlayPhoto from "@/assets/gallery-softplay-slide.jpg.asset.json";
import arcadePhoto from "@/assets/gallery-arcade-floor.jpg.asset.json";
import christmasScene from "@/assets/winter-christmas-scene.jpg";
import { winterDatesLabel, winterTimesLabel, winterTicketPrice, winterWonderlandDeal as deal } from "@/lib/winterWonderland";
import "./WinterWonderland.css";

const WinterWonderland = () => (
  <article id="winter-wonderland" aria-labelledby="winter-title" className="winter-deal">
    <header className="winter-deal-hero">
      <img src={christmasScene} alt="" aria-hidden="true" width={1024} height={1536} className="winter-deal-backdrop" />
      <p className="winter-deal-brand font-logo" aria-label="LUXPLAY"><span aria-hidden="true">{"LUXPLAY".split("").map((letter, i) => <span key={i} className="winter-brand-letter">{letter}</span>)}</span> <span className="winter-brand-tree" aria-hidden="true">🎄</span></p>
      <h1 id="winter-title" aria-label="Winter Wonderland"><span className="winter-title-line winter-title-small" aria-hidden="true"><span className="winter-title-flake">❄️</span> <span className="winter-title-ice">Winter</span> <span className="winter-title-flake">❄️</span></span><span className="winter-title-line winter-title-candy" aria-hidden="true">Wonder</span><span className="winter-title-line winter-title-candy" aria-hidden="true">land!</span></h1>
      <p className="winter-deal-date">{winterDatesLabel()}</p>
      <p className="winter-deal-time"><strong>{winterTimesLabel()} every evening</strong><span>{deal.dates.length} nights. BIG Christmas smiles! ✨</span></p>
      <div className="winter-deal-price">
        <strong>{winterTicketPrice()}</strong>
        <span>per child · for one evening</span>
      </div>
      <div className="winter-deal-adults-tag"><p className="winter-deal-adults"><span className="winter-deal-adults-num">{deal.freeAdultsPerChild}</span> ADULTS<br />GO FREE! <span aria-hidden="true">💚</span></p>
      <p className="winter-deal-adults-note">With every child ticket 🎟️</p></div>
      {!deal.ticketSalesEnabled && <p className="winter-deal-status">Proposed Christmas offer · Tickets not yet on sale</p>}
    </header>

    <div className="winter-deal-ribbon" aria-hidden="true">🎁 PLAY · CREATE · CELEBRATE 🎄</div>
    <section className="winter-deal-included" aria-labelledby="winter-included">
      <h2 id="winter-included">One ticket. So much Christmas fun! ✨</h2>
      <div className="winter-deal-perks">
        <div><span className="winter-deal-perk-icon" aria-hidden="true">🧸</span><h3>Unlimited soft play</h3><p>Climb, slide & explore throughout your Christmas evening.</p></div>
        <div><span className="winter-deal-perk-icon" aria-hidden="true">🎮</span><h3>Unlimited arcade play</h3><p>Play selected games all evening. Prize-winning and ticket-dispensing machines excluded.</p></div>
        <div><span className="winter-deal-perk-icon" aria-hidden="true">🎨</span><h3>Christmas crafts</h3><p>A festive arts & crafts area for little Christmas creations.</p></div>
        <div><span className="winter-deal-perk-icon" aria-hidden="true">🎁</span><h3>A little present</h3><p>One small welcome gift for each ticketed child when they arrive.</p></div>
      </div>
    </section>

    <div className="winter-deal-photos">
      <figure><img src={softPlayPhoto.url} alt="LuxPlay’s colourful soft-play frame and red tube slide" loading="lazy" /><figcaption>Big slides. Little adventurers. 🧸</figcaption></figure>
      <figure><img src={arcadePhoto.url} alt="The arcade floor at LuxPlay" loading="lazy" /><figcaption>All the excitement of LuxPlay 🎮</figcaption></figure>
    </div>

    <section className="winter-deal-outfit" aria-labelledby="winter-outfit">
      <span aria-hidden="true">🏆🎄</span>
      <h2 id="winter-outfit">Best Christmas outfit!</h2>
      <p>Christmas jumpers, festive fancy dress & little elves—bring your Christmas sparkle for a chance to win each night!</p>
      <p className="mt-3 text-neon-cyan">Dressing up is optional. Everyone’s welcome 💚</p>
    </section>

    <div className="winter-deal-smallprint">
      <p><strong>Already a LuxPlay member?</strong><br />Keep your usual membership discounts on food & drinks.</p>
      <p>One child ticket covers one chosen evening, {winterTimesLabel()}, with up to {deal.freeAdultsPerChild} accompanying adults free. Unlimited play applies during that evening only; prize-winning and ticket-dispensing arcade machines are excluded.</p>
      <p className="text-muted-foreground">Extra adult pricing and the best-dressed prize will be confirmed before tickets go on sale.</p>
    </div>
  </article>
);

export default WinterWonderland;