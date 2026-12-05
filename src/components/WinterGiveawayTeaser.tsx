import { Link } from "react-router-dom";
import { ArrowRight, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import christmasScene from "@/assets/winter-christmas-scene.jpg";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import "./WinterGiveawayTeaser.css";

export default function WinterGiveawayTeaser() {
  const closingDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(winterGiveaway.closesAt));
  return <section className="home-giveaway" aria-labelledby="home-giveaway-title">
    <img src={christmasScene} alt="" aria-hidden="true" className="home-giveaway-backdrop" loading="lazy" />
    <div className="home-giveaway-inner">
      <p className="home-giveaway-kicker">🎁 LUXPLAY CHRISTMAS GIVEAWAY 🎁</p>
      <h2 id="home-giveaway-title">WIN CHRISTMAS MAGIC <span>FOR YOUR FAMILY!</span></h2>
      <p className="home-giveaway-party">4 children + 2 adults. All FREE! ✨</p>
      <p className="home-giveaway-perks">Winter Wonderland play, arcade fun, gifts, meals & festive adventures!</p>
      <p className="home-giveaway-worth">A £119.96 family experience — on us.</p>
      <Button asChild className="home-giveaway-link"><Link to="/christmas#winter-giveaway"><Gift aria-hidden="true" /> VIEW FREE GIVEAWAY <ArrowRight aria-hidden="true" /></Link></Button>
      <p className="home-giveaway-deadline">Closes {closingDate}, 3pm · No purchase necessary</p>
      <p className="home-giveaway-status">Entries not open yet.</p>
    </div>
  </section>;
}