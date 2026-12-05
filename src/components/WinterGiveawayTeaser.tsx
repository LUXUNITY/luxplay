import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import toyPresents from "@/assets/giveaway-toy-presents.png";
import nuggetsChips from "@/assets/giveaway-nuggets-chips.png";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import WinterCountdown from "@/components/WinterCountdown";
import "./WinterGiveawayAd.css";

const SHARE_URL = "https://luxplay.uk/christmas#winter-giveaway";

/** One compact toy-shop style Christmas advert: giveaway + winner's friend offer. Entries and codes stay inactive until go-live. */
export default function WinterGiveawayTeaser() {
  const [shared, setShared] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "LuxPlay Christmas Giveaway", url: SHARE_URL });
      else { await navigator.clipboard.writeText(SHARE_URL); setShared(true); }
    } catch { /* share cancelled */ }
  };
  return <section id="winter-giveaway" className="gxa scroll-mt-20" aria-labelledby="gxa-title">
    <div className="gxa-deco" aria-hidden="true">{["⭐","❄️","🎄","✨","❄️","⭐","🎁","✨","❄️","⭐"].map((c, i) => <span key={i}>{c}</span>)}</div>
    <h2 id="gxa-title" className="gxa-title">
      <span className="gxa-win">WIN!</span>
      <span className="gxa-worth"><b>£119.96</b> WORTH OF FUN</span>
      <span className="gxa-free">ABSOLUTELY FREE!</span>
    </h2>
    <p className="gxa-family">4 Kids + 2 Adults</p>
    <ul className="gxa-prizes" aria-label="The prize">
      <li className="gxa-blob gxa-b1"><img src={softPlayFestive} alt="LuxPlay soft play decorated for Christmas" loading="lazy" /><span>Unlimited Play</span></li>
      <li className="gxa-blob gxa-b2"><img src={arcadeFestive} alt="LuxPlay illuminated arcade machines" loading="lazy" /><span>Unlimited Arcade</span></li>
      <li className="gxa-blob gxa-b3 gxa-cut"><img src={toyPresents} alt="Four open presents full of toys" loading="lazy" /><span>4 Gifts</span></li>
      <li className="gxa-blob gxa-b4 gxa-cut"><img src={nuggetsChips} alt="Chicken nuggets, chips and fruit drinks" loading="lazy" /><span>4 Meals + Drinks</span></li>
    </ul>
    <Button disabled className="gxa-enter">ENTER FOR FREE!</Button>
    <WinterCountdown target={winterGiveaway.closesAt} label="⏰" />
    <div id="winter-referral" className="gxa-refer scroll-mt-20">
      <p><span>REFER A FRIEND!</span><strong>THEY GET 50% OFF!</strong></p>
      <button type="button" className="gxa-share" onClick={share}><Share2 aria-hidden="true" />{shared ? "Copied!" : "Share"}</button>
    </div>
    <details className="gxa-tcs">
      <summary>T&amp;Cs</summary>
      <p>Entries not open yet. No purchase necessary. One entry per person; email verification required. Closes {winterGiveaway.closingLabel}; winner announced {winterGiveaway.winnerAnnouncementLabel}. Arcade on selected machines. Friend 50% discount: winner only, one friend, not combined with other offers, no self-referrals — coming soon. Gift and meal pictures illustrative.</p>
    </details>
  </section>;
}
