import { Link } from "react-router-dom";
import "./WinterWonderland.css";

const msg = "🎄 WINTER WONDERLAND IS HERE ❄️ 19–23 DECEMBER ⭐ TAP TO BOOK YOUR NIGHT 🎅 ONLY 75 TICKETS A NIGHT 🎁 ";

export default function WinterStrip() {
  return (
    <Link to="/christmas" className="winter-strip" aria-label="Winter Wonderland 19–23 December – book now">
      <span className="winter-strip-track" aria-hidden="true"><span>{msg}{msg}</span><span>{msg}{msg}</span></span>
      <span className="winter-strip-cta" aria-hidden="true">BOOK NOW 🎟️</span>
    </Link>
  );
}
