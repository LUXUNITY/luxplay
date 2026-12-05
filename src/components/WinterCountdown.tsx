import { useEffect, useState } from "react";
import { winterCountdown, winterFamilyEvent } from "@/lib/winterFamilyPackages";

export default function WinterCountdown({ target, label, finishedLabel = "Entries have closed" }: { target?: string; label?: string; finishedLabel?: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const started = now >= Date.parse(winterFamilyEvent.startsAt);
  const deadline = target ?? (started ? winterFamilyEvent.endsAt : winterFamilyEvent.startsAt);
  const finished = now >= Date.parse(target ?? winterFamilyEvent.endsAt);
  const remaining = winterCountdown(deadline, now);
  return <div className="winter-countdown" aria-label={target ? "Christmas giveaway countdown" : "Winter Wonderland event countdown"}>
    <p>{finished ? target ? finishedLabel : "Thank you for the Christmas magic!" : label ?? (started ? "Christmas magic ends in" : "The Christmas magic begins in")}</p>
    {!finished && <div className="winter-countdown-units" role="timer" aria-live="off">
      {Object.entries(remaining).map(([unit, value]) => <span key={unit}><strong>{String(value).padStart(2, "0")}</strong><small>{unit}</small></span>)}
    </div>}
  </div>;
}