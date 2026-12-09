import { useState } from "react";
import { Link } from "react-router-dom";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import campaignScene from "@/assets/giveaway-campaign-kids.jpg";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import WinterCountdown from "@/components/WinterCountdown";
import "./WinterGiveawayAd.css";

const SHARE_URL = "https://luxplay.uk/christmas#winter-giveaway";

/** One cinematic Christmas campaign: giveaway + winner's friend offer. Giveaway entry and the winner-only friend offer share this campaign. */
export default function WinterGiveawayTeaser() {
  const [shared, setShared] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "LuxPlay Christmas Giveaway", url: SHARE_URL });
      else { await navigator.clipboard.writeText(SHARE_URL); setShared(true); }
    } catch { /* share cancelled */ }
  };
  return <section id="winter-giveaway" className="gxc scroll-mt-20" aria-labelledby="gxc-title">
    <div className="gxc-lights" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <span key={i} />)}</div>
    <div className="gxc-art">
      <div className="gxc-snow" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i} />)}</div>
      <div className="gxc-burst" aria-hidden="true"><b>100%</b>FREE</div>
      <img className="gxc-scene" src={campaignScene} alt="LuxPlay at Christmas: arcade machines, soft play, presents full of toys, nuggets, chips and fruit drinks" width={1024} height={1536} loading="lazy" />
      <h2 id="gxc-title" className="gxc-title">
        <span className="gxc-win">WIN</span>
        <span className="gxc-price">£119.96</span>
        <span className="gxc-worth">IN WINTER WONDERLAND TICKETS AT LUXPLAY!</span>
        <span className="gxc-free">ABSOLUTELY FREE!</span>
      </h2>
    </div>
    <div className="gxc-foot">
      <Button asChild className="gxc-enter"><Link to="/christmas/giveaway"><span>🎁 ENTER FOR FREE 🎁</span></Link></Button>
      <WinterCountdown target={winterGiveaway.closesAt} label="Closes in" />
      <div id="winter-referral" className="gxc-refer scroll-mt-20">
        <p><span className="gxc-refer-tag">🏆 WINNER’S BONUS 🏆</span><span className="gxc-refer-big">REFER A FRIEND!</span><span className="gxc-refer-half"><b>50%</b> OFF</span><span className="gxc-refer-line">Win the giveaway, then treat your bestie to <strong>HALF-PRICE</strong> Winter Wonderland tickets! 🎁</span><small>Winner only · refer one friend · code supplied to the winner</small></p>
        <Button type="button" variant="ghost" className="gxc-share" onClick={share}><Share2 aria-hidden="true" />{shared ? "Copied" : "Share"}</Button>
      </div>
      <details className="gxc-tcs">
        <summary>T&amp;Cs</summary>
        <p>No purchase necessary. One entry per email. Closes {winterGiveaway.closingLabel}; winner announced {winterGiveaway.winnerAnnouncementLabel}. Arcade on selected machines. Friend 50% discount: giveaway winner only, one friend, not combined with other offers, no self-referrals. 50% off the friend’s entire original individual-ticket total for 1–4 children; family-package savings cannot be combined. Prize: four children + two adults on {winterGiveaway.prizeDateLabel}; not cash. The winner is drawn randomly by LuxPlay and contacted by email. Artwork based on real LuxPlay photos; children, presents and food added for illustration.</p>
      </details>
    </div>
  </section>;
}
