import { CHRISTMAS_HOURS_NOTICE } from "@/lib/openingHours";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import WinterGiveawayTeaser from "@/components/WinterGiveawayTeaser";
import { WINTER_WONDERLAND_VISIBLE } from "@/lib/publicPromotions";
import { MAIN_SOFT_PLAY_HIDDEN } from "@/lib/bookingPause";
import { winterFamilyEvent } from "@/lib/winterFamilyPackages";
import "@/components/WinterWonderland.css";
import christmasScene from "@/assets/winter-christmas-scene.jpg";
import softPlayFestive from "@/assets/winter-softplay-festive.jpg";
import arcadeFestive from "@/assets/winter-arcade-festive.jpg";
import bestDressedPhoto from "@/assets/winter-best-dressed.jpg";
import presentsPhoto from "@/assets/winter-presents.jpg";
import familyPhoto from "@/assets/winter-family-adults.jpg";
import hotFoodAsset from "@/assets/winter-child-meal.asset.json";
import treasureAsset from "@/assets/winter-treasure-hunt.asset.json";
import photoSpotPhoto from "@/assets/winter-photo-spot.jpg";

const xmasShowcase = [
  [softPlayFestive, "🏰", "UNLIMITED", "Soft play"],
  [arcadeFestive, "🕹️", "UNLIMITED", "Arcade games"],
  [presentsPhoto, "🎁", "FREE GIFT", "For every child"],
  [bestDressedPhoto, "🏆", "BEST DRESSED", "Prize every night"],
  [familyPhoto, "👨‍👩‍👧", "2 ADULTS", "Free per booking"],
  [hotFoodAsset.url, "🍽️", "HOT MEAL", "+ fruit drink included"],
  [treasureAsset.url, "🗺️", "TREASURE HUNT", "Christmas adventure"],
  [photoSpotPhoto, "📸", "PHOTO SPOT", "Festive memories"],
];
import logoAsset from "@/assets/logo-luxplay.png";
import santaHat from "@/assets/christmas-soft-hat.png";
import "@/pages/ArcadeHire.css";

const tiles = [
  MAIN_SOFT_PLAY_HIDDEN
    ? { href: "/softplay", emoji: "🍼", title: "BOOK BABY SOFT PLAY", detail: "For under 3s", cls: "bg-neon-cyan hover:bg-neon-cyan/90" }
    : { href: "/softplay", emoji: "🛝", title: "BOOK SOFT PLAY", detail: "Big kids & little ones", cls: "bg-neon-cyan hover:bg-neon-cyan/90" },
  { href: "/arcade-credits", emoji: "🕹️", title: "ARCADE CREDITS", detail: "Let the games begin!", cls: "bg-neon-green hover:bg-neon-green/90" },
  { href: "/memberships", emoji: "⭐", title: "SOFT PLAY MEMBERSHIPS", detail: "Unlimited soft play · from 70p a day", cls: "bg-neon-purple hover:bg-neon-purple/90" },
  { href: "/parties", emoji: "🎂", title: "PARTY PACKAGES", detail: "Their biggest day. Our biggest fun.", cls: "bg-neon-pink hover:bg-neon-pink/90" },
];
const letters = ["text-neon-pink", "text-neon-cyan", "text-neon-green", "text-neon-purple", "text-neon-pink", "text-neon-cyan", "text-neon-green"];

export default function HeroSection() {
  return (
    <section className="home-hub w-full overflow-hidden bg-background pb-8 text-center">
      <header className="relative mx-auto max-w-3xl">
        <PhotoSlideshow />
        <div className="relative mx-auto -mt-12 flex h-24 w-24 items-center justify-center rounded-full border-4 border-background bg-background">
          <img src={logoAsset} alt="LuxPlay logo" className="h-full w-full object-contain" />
          <img src={santaHat} alt="" aria-hidden="true" width={992} height={672} className="christmas-logo-hat" />
        </div>
        <div className="home-logo-wrap relative mx-auto mt-3 inline-block"><span className="home-sparkle home-sparkle-a" aria-hidden="true">✨</span><span className="home-sparkle home-sparkle-b" aria-hidden="true">⭐</span><span className="home-sparkle home-sparkle-c" aria-hidden="true">💖</span>
        <h1 className="home-cute-logo font-logo" aria-label="LUXPLAY">{"LUXPLAY".split("").map((letter, i) => <span key={i} aria-hidden="true" className={letters[i]} style={{ animationDelay: `${i * 0.12}s` }}>{letter}</span>)}</h1></div>
        <ul className="home-fun-list mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2.5 px-4 font-body text-sm" aria-label="What's inside LuxPlay">
          <li className="bg-neon-cyan text-ink" style={{ animationDelay: "0.0s" }}><span className="home-fun-emoji" aria-hidden="true">🕹️</span> 60+ arcade games</li>
          {!MAIN_SOFT_PLAY_HIDDEN && <li className="bg-neon-pink text-ink" style={{ animationDelay: "0.3s" }}><span className="home-fun-emoji" aria-hidden="true">🏰</span> 3-level soft play</li>}
          <li className="bg-neon-green text-ink" style={{ animationDelay: "0.6s" }}><span className="home-fun-emoji" aria-hidden="true">🍼</span> Baby soft play</li>
          <li className="bg-neon-purple text-ink" style={{ animationDelay: "0.8999999999999999s" }}><span className="home-fun-emoji" aria-hidden="true">🎁</span> Prizes to win</li>
          <li className="bg-neon-cyan text-ink" style={{ animationDelay: "1.2s" }}><span className="home-fun-emoji" aria-hidden="true">🍔</span> Delicious hot food</li>
        </ul>
        <p className="mt-3 inline-flex items-center gap-1 font-body text-xs text-muted-foreground"><MapPin size={14} /> Sovereign Centre · Boscombe, Bournemouth</p>
      </header>
      <aside aria-label="Christmas opening hours" className="mx-auto mt-4 max-w-3xl px-5">
        <p className="rounded-2xl border-2 border-neon-green bg-neon-green/10 px-4 py-3 font-body text-sm text-foreground">🎄 {CHRISTMAS_HOURS_NOTICE}</p>
      </aside>
      {MAIN_SOFT_PLAY_HIDDEN && <aside aria-label="Soft play refurbishment update" className="mx-auto mt-5 max-w-3xl px-5">
        <div className="rounded-2xl border-2 border-neon-purple bg-gradient-to-r from-neon-purple/20 via-neon-pink/10 to-neon-cyan/20 px-4 py-4">
          <p className="font-body text-lg font-black text-neon-cyan">Exciting changes are coming! 🎉</p>
          <p className="mt-2 font-body text-sm leading-relaxed text-foreground">Our main soft play is taking a little break ahead of an exciting refurbishment. <span className="text-neon-green">All other attractions remain open for endless fun!</span></p>
        </div>
      </aside>}
      {WINTER_WONDERLAND_VISIBLE && <WinterGiveawayTeaser />}
      <nav aria-label="Plan your LuxPlay visit" className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-4 px-5">
        {WINTER_WONDERLAND_VISIBLE && <Link id="home-winter" to="/christmas" className="home-xmas-feature scroll-mt-20 winter-deal col-span-2" aria-label="Winter Wonderland – book tickets">
          <img src={christmasScene} alt="" aria-hidden="true" className="home-xmas-bg" />
          <span className="home-xmas-tag">🎟️ TICKETS ON SALE NOW</span>
          <span className="winter-magic-title" aria-hidden="true">
            <span className="winter-magic-sparkles"><i>✨</i><i>⭐</i><i>✨</i><i>❄️</i><i>⭐</i><i>✨</i></span>
            <span className="winter-magic-line winter-magic-winter">{"WINTER".split("").map((l, i) => <span key={i}>{l}</span>)}</span>
            <span className="winter-magic-line winter-magic-wonder">{"WONDERLAND".split("").map((l, i) => <span key={i}>{l}</span>)}</span>
          </span>
          <span className="home-xmas-intro">One ticket. A whole night of Christmas fun.</span>
          <span className="home-xmas-photos" aria-hidden="true">
            {xmasShowcase.map(([src, icon, big, t]) => <span key={t}><img src={src} alt="" /><i>{icon}</i><b><strong>{big}</strong>{t}</b></span>)}
          </span>
          <span className="home-xmas-when">🎄 19–23 December · {winterFamilyEvent.timesLabel}</span>
          <span className="home-xmas-cta"><span>BOOK YOUR NIGHT 🎟️</span><small>Only 75 tickets a night</small></span>
        </Link>}
        {tiles.map(t => <Button key={t.href} asChild variant="secondary" className={`home-offer-button relative flex h-auto min-h-40 flex-col justify-center gap-2 whitespace-normal rounded-lg p-4 text-ink ${t.cls}`}>
          <Link to={t.href}>
            <ArrowUpRight className="absolute right-3 top-3" aria-hidden="true" />
            <span className="home-tile-emoji text-4xl" aria-hidden="true">{t.emoji}</span>
            <span className="font-display text-2xl leading-none">{t.title}</span>
            <span className="font-body text-[11px] font-bold leading-relaxed">{t.detail}</span>
          </Link>
        </Button>)}
        <Button asChild variant="secondary" className="home-offer-button home-arcade-hire col-span-2 flex h-auto min-h-32 flex-col gap-2 whitespace-normal border-2 border-neon-green bg-neon-cyan px-5 py-5 text-ink hover:bg-neon-cyan/90"><Link to="/arcade-hire"><span aria-hidden="true" className="home-hire-symbols text-3xl">🕹️ 🎮 👾</span><span className="font-display">ARCADE MACHINE HIRE <ArrowUpRight className="inline-block" size={20} /></span><span className="font-body text-xs">Build Your Party Arcade · Host a Machine</span></Link></Button>
        <Button asChild variant="outline" className="col-span-2 min-h-12 whitespace-normal border-neon-purple font-body font-bold text-foreground"><Link to="/about">Explore LuxPlay & meet the team <ArrowUpRight /></Link></Button>
      </nav>
    </section>
  );
}
