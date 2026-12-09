import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import WinterCountdown from "@/components/WinterCountdown";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import presentsPhoto from "@/assets/winter-presents.jpg";
import familyPhoto from "@/assets/winter-family-adults.jpg";
import hotFoodAsset from "@/assets/winter-child-meal.asset.json";
import treasureAsset from "@/assets/winter-treasure-hunt.asset.json";
import "@/components/WinterGiveawayAd.css";
import "./GiveawayEntry.css";

const prizes = [
  [familyPhoto, "4 KIDS + 2 ADULTS", "A whole Winter Wonderland family visit"],
  [softPlayFestive, "UNLIMITED SOFT PLAY", "All four hours on our 3-level frame"],
  [arcadeFestive, "4 UNLIMITED ARCADE CARDS", "Selected machines, all night"],
  [presentsPhoto, "4 CHRISTMAS GIFTS", "One for every child"],
  [hotFoodAsset.url, "4 HOT MEALS + 4 DRINKS", "Nuggets, chips & fruit drinks"],
  [treasureAsset.url, "ALL THE MAGIC", "Treasure hunt, best dressed & photo spot"],
];

export default function GiveawayEntry() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "", marketingConsent: false });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "already">("idle");
  const [error, setError] = useState("");
  const closed = Date.now() >= Date.parse(winterGiveaway.closesAt);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setStatus("sending");
    try {
    const { data, error: fnError } = await supabase.functions.invoke("giveaway-enter", { body: form });
    if (fnError || !data?.ok) {
      let msg = "Something went wrong. Please try again.";
      try { msg = (await (fnError as { context?: Response })?.context?.json())?.error ?? msg; } catch { /* keep default */ }
      setError(msg); setStatus("idle"); return;
    }
    setStatus(data.alreadyEntered ? "already" : "done");
    } catch { setError("We couldn’t submit your entry. Please try again."); setStatus("idle"); }
  };

  return <main className="gwe">
    <Link to="/christmas" className="gwe-back">← Winter Wonderland</Link>
    <header className="gwe-head">
      <p className="gwe-kicker">🎁 LUXPLAY CHRISTMAS GIVEAWAY 🎁</p>
      <h1><span className="gwe-win">WIN</span><span className="gxc-price">£119.96</span><span className="gwe-sub">IN WINTER WONDERLAND TICKETS!</span><span className="gxc-free">ABSOLUTELY FREE!</span></h1>
    </header>

    <section aria-labelledby="gwe-prize-title">
      <h2 id="gwe-prize-title" className="gwe-h2">Everything your family wins ✨</h2>
      <ul className="gwe-prizes">{prizes.map(([src, t, d]) => <li key={t}><img src={src} alt="" loading="lazy" /><strong>{t}</strong><span>{d}</span></li>)}</ul>
    </section>

    <section id="enter" className="gwe-form-wrap" aria-labelledby="gwe-form-title">
      <h2 id="gwe-form-title" className="gwe-h2">Enter in 10 seconds 🎄</h2>
      <WinterCountdown target={winterGiveaway.closesAt} label="Entries close in" />
      {status === "done" || status === "already" ? <div className="gwe-done" role="status">
        <p className="gwe-done-big">{status === "done" ? "🎉 YOU'RE IN!" : "✅ YOU'RE ALREADY ENTERED!"}</p>
        <p>Good luck! We announce the winner {winterGiveaway.winnerAnnouncementLabel}.</p>
        <Button asChild className="gwe-submit"><Link to="/christmas#winter-book">Book your tickets now 🎟️</Link></Button>
      </div> : closed ? <p className="gwe-done">The giveaway has closed. Thanks to everyone who entered!</p> :
      <form onSubmit={submit} className="gwe-form">
        <label className="sr-only" aria-hidden="true">Website<Input tabIndex={-1} autoComplete="off" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></label>
        <label>Your name<Input required maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
        <label>Email<Input required type="email" maxLength={255} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
        <label>Phone (optional)<Input type="tel" maxLength={30} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} autoComplete="tel" /></label>
        <label className="gwe-consent"><Checkbox checked={form.marketingConsent} onCheckedChange={v => setForm({ ...form, marketingConsent: v === true })} />Yes, send me LuxPlay offers and news by email. You can unsubscribe any time.</label>
        {error && <p className="gwe-error" role="alert">{error}</p>}
        <Button type="submit" disabled={status === "sending"} className="gxc-enter gwe-submit"><span>{status === "sending" ? "Entering…" : "🎁 ENTER FOR FREE 🎁"}</span></Button>
        <p className="gwe-small">No purchase necessary. One entry per email. Closes {winterGiveaway.closingLabel}; winner announced {winterGiveaway.winnerAnnouncementLabel} and contacted by email. One randomly selected winning family receives four child tickets plus two adults for {winterGiveaway.prizeDateLabel}, worth £119.96 at individual-ticket prices. No cash alternative. The winner receives one code to refer one friend for 50% off their entire individual-ticket total (1–4 children), not combined with packages or other offers; no self-referrals. Winner tickets and code are sent by email. Marketing consent is optional and never affects your chance of winning; arcade on selected machines. Gift and meal pictures are illustrative.</p>
      </form>}
    </section>
  </main>;
}
