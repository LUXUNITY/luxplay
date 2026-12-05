import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import campaignScene from "@/assets/giveaway-campaign-kids.jpg";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import WinterCountdown from "@/components/WinterCountdown";
import "./WinterGiveawayAd.css";

const SHARE_URL = "https://luxplay.uk/christmas#winter-giveaway";

/** One cinematic Christmas campaign: giveaway + winner's friend offer. Entries and friend codes stay inactive until go-live. */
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
        <span className="gxc-worth">WORTH OF CHRISTMAS FUN!</span>
        <span className="gxc-free">ABSOLUTELY FREE!</span>
      </h2>
    </div>
    <div className="gxc-foot">
      <ul className="gxc-prize" aria-label="The prize">
        <li><i aria-hidden="true">👨‍👩‍👧‍👦</i><span><b>4 KIDS</b> + 2 ADULTS</span></li>
        <li><i aria-hidden="true">🕹️</i><span><b>UNLIMITED</b> SOFT PLAY &amp; ARCADE</span></li>
        <li><i aria-hidden="true">🎁</i><span><b>4</b> CHRISTMAS GIFTS</span></li>
        <li><i aria-hidden="true">🍟</i><span><b>4 MEALS</b> + 4 DRINKS</span></li>
      </ul>
      <Button disabled className="gxc-enter"><span>🎁 ENTER FOR FREE 🎁</span></Button>
      <WinterCountdown target={winterGiveaway.closesAt} label="Closes in" />
      <div id="winter-referral" className="gxc-refer scroll-mt-20">
        <p>REFER A FRIEND — <strong>THEY GET 50% OFF!</strong></p>
        <button type="button" className="gxc-share" onClick={share}><Share2 aria-hidden="true" />{shared ? "Copied" : "Share"}</button>
      </div>
      <details className="gxc-tcs">
        <summary>T&amp;Cs</summary>
        <p>Entries not open yet. No purchase necessary. One entry per person; email verification required. Closes {winterGiveaway.closingLabel}; winner announced {winterGiveaway.winnerAnnouncementLabel}. Arcade on selected machines. Friend 50% discount: giveaway winner only, one friend, not combined with other offers, no self-referrals — coming soon. Artwork based on real LuxPlay photos; children, presents and food added for illustration.</p>
      </details>
    </div>
  </section>;
}
