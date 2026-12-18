import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import babyWide from "@/assets/baby-play-focused.jpg.asset.json";
import babyBallpit from "@/assets/baby-play-ballpit.jpg.asset.json";
import babyVideo from "@/assets/baby-look-focused.mp4.asset.json";

export default function BabyPlayShowcase({ bookingLink = true }: { bookingLink?: boolean }) {
  return (
    <section aria-label="Discover baby soft play" className="mx-auto w-full max-w-3xl px-5 py-6 text-center">
      <div className="rounded-3xl border-2 border-neon-green bg-card p-4 sm:p-6">
        <span className="inline-block rounded-full bg-neon-green px-4 py-2 font-body text-sm text-ink">🍼 UNDER 3S · BIG LITTLE ADVENTURES</span>
        <h2 className="my-4 font-display text-4xl leading-tight text-neon-cyan sm:text-5xl">Baby soft play!</h2>
        <p className="mb-5 font-body text-base text-foreground">Tiny explorers, colourful climbs & ball-pit giggles. With space for grown-ups to sit nearby. 💚</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <img src={babyWide.url} alt="Baby soft play with colourful soft shapes and seating nearby" className="aspect-[4/3] w-full rounded-2xl object-cover sm:col-span-2" loading="lazy" />
          <img src={babyBallpit.url} alt="A closer view of the colourful baby soft-play ball pit" className="aspect-[4/3] w-full rounded-2xl object-cover object-center" loading="lazy" />
          <figure>
            <video aria-label="Watch our baby soft-play area" controls playsInline preload="none" poster={babyBallpit.url} className="aspect-[4/3] w-full rounded-2xl bg-background object-cover object-center">
              <source src={babyVideo.url} type="video/mp4" />
            </video>
            <figcaption className="mt-2 font-body text-sm text-neon-green">A little peek inside 🎥</figcaption>
          </figure>
        </div>
        <p className="my-4 font-body text-base text-neon-pink">2 adults free per baby ✨</p>
        {bookingLink && <Button asChild variant="secondary" className="h-auto w-full whitespace-normal rounded-2xl bg-neon-cyan py-4 font-display text-xl text-ink hover:bg-neon-cyan/90"><Link to="/softplay#baby-softplay">BOOK BABY SOFT PLAY <ArrowUpRight aria-hidden="true" /></Link></Button>}
      </div>
    </section>
  );
}