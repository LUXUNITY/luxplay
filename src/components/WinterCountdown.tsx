import { useEffect, useState } from "react";
import { winterCountdown, winterFamilyEvent } from "@/lib/winterFamilyPackages";

export default function WinterCountdown() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const started = now >= Date.parse(winterFamilyEvent.startsAt);
  const finished = now >= Date.parse(winterFamilyEvent.endsAt);
  const remaining = winterCountdown(started ? winterFamilyEvent.endsAt : winterFamilyEvent.startsAt, now);
  return <div className="winter-countdown" aria-label="Winter Wonderland event countdown">
    <p>{finished ? "Thank you for the Christmas magic!" : started ? "Christmas magic ends in" : "The Christmas magic begins in"}</p>
    {!finished && <div className="winter-countdown-units" role="timer" aria-live="off">
      {Object.entries(remaining).map(([unit, value]) => <span key={unit}><strong>{String(value).padStart(2, "0")}</strong><small>{unit}</small></span>)}
    </div>}
  </div>;
}