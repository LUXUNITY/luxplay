import { useEffect, useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { winterSpacesLeft, winterTimesLabel, winterWonderlandDeal as deal, WINTER_SESSION, WINTER_MAX_PER_BOOKING } from "@/lib/winterWonderland";
import { Button } from "@/components/ui/button";
import { winterFamilyPackages, winterFamilyEvent, winterMoney, winterFamilyPaymentsEnabled } from "@/lib/winterFamilyPackages";

const ukToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
const label = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return {
    day: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(d),
    num: d.getUTCDate(),
  };
};

const WinterBooking = ({ familyChildren }: { familyChildren?: number }) => {
  const [booked, setBooked] = useState<Record<string, number> | null>(null);
  const [availabilityError, setAvailabilityError] = useState(false);
  const [night, setNight] = useState<string | null>(null);
  const [count, setCount] = useState(1);
  const [parentName, setParentName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [friendCode, setFriendCode] = useState(() => new URLSearchParams(window.location.search).get("friend") ?? "");
  const [parentPhone, setParentPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const today = ukToday();
  const familyPackage = winterFamilyPackages.find(p => p.children === familyChildren);
  const ticketCount = familyPackage?.children ?? count;

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      const { data, error } = await supabase.rpc("winter_availability");
      if (cancelled) return;
      if (error && attempt < 4) { setTimeout(() => load(attempt + 1), 1500 * (attempt + 1)); return; }
      if (error) { setBooked(null); setAvailabilityError(true); return; }
      setAvailabilityError(false);
      const c: Record<string, number> = {};
      data?.forEach((r) => (c[r.session_date] = deal.capacityPerNight - Number(r.remaining)));
      setBooked(c);
    };
    load();
    const interval = window.setInterval(() => load(), 30000);
    return () => { cancelled = true; window.clearInterval(interval); };
  }, []);

  const left = (iso: string) => winterSpacesLeft(booked?.[iso] ?? 0);
  const maxForNight = night ? Math.min(WINTER_MAX_PER_BOOKING, left(night)) : WINTER_MAX_PER_BOOKING;
  const total = familyPackage && friendCode.trim() ? winterMoney(Math.round(ticketCount * deal.childPricePence / 2)) : familyPackage ? winterMoney(familyPackage.pricePence) : winterMoney(count * deal.childPricePence);

  const book = async () => {
    if (familyPackage && !winterFamilyPaymentsEnabled) return;
    if (booked === null || !night || left(night) < ticketCount) { toast({ title: "Please check availability", description: "Choose a night with enough spaces for your family.", variant: "destructive" }); return; }
    if (!night) { toast({ title: "Pick your night 🎄", description: "Tap the evening you'd like to come.", variant: "destructive" }); return; }
    if (!parentName.trim()) { toast({ title: "Nearly there 🎄", description: "Add a parent or guardian name.", variant: "destructive" }); return; }
    if (familyPackage && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(parentEmail.trim())) { toast({ title: "Please enter your email", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-winter-checkout", {
        body: { sessionDate: night, ticketCount, parentName: parentName.trim(), parentPhone: parentPhone.trim(), parentEmail, familyPackage: !!familyPackage, friendCode: familyPackage ? friendCode.trim() : "", secureReturn: true },
      });
      if (error) {
        let msg = error.message;
        try { const b = await (error as any).context?.json?.(); msg = b?.message || b?.error || msg; } catch { /* ignore */ }
        throw new Error(msg);
      }
      if (data?.url) window.location.href = data.url;
      else throw new Error("Checkout could not start. Please try again.");
    } catch (e: any) {
      toast({ title: "Booking didn't go through", description: e?.message || "Please try again.", variant: "destructive" });
      setLoading(false);
    }
  };

  return (
    <div className="winter-book-box">
      <p className="winter-book-step">👇 Step 1 · Tap your day</p>
      <div className="winter-book-nights" role="radiogroup" aria-label="Choose your date">
        {deal.dates.map((iso) => {
          const l = left(iso);
          const gone = iso < today;
          const sold = !gone && booked !== null && l <= 0;
          const n = label(iso);
          return (
            <Button key={iso} variant="ghost" type="button" role="radio" aria-checked={night === iso} disabled={gone || sold || booked === null || l < ticketCount}
              onClick={() => { setNight(iso); setCount((c) => Math.max(1, Math.min(c, l, WINTER_MAX_PER_BOOKING))); }}
              className={`winter-book-night h-auto whitespace-normal${night === iso ? " is-selected" : ""}`}>
              <span className="winter-book-night-day">{n.day}</span>
              <span className="winter-book-night-num">{n.num}</span>
              <span className="winter-book-night-left">
                {gone ? "Finished" : booked === null ? availabilityError ? "Unavailable" : "…" : sold ? "SOLD OUT" : l <= 15 ? `🔥 Only ${l} left!` : `${l} of ${deal.capacityPerNight} left`}
              </span>
              {!gone && booked !== null && (
                <span className="winter-book-bar" aria-hidden="true"><span style={{ width: `${Math.max(4, Math.round((l / deal.capacityPerNight) * 100))}%` }} /></span>
              )}
            </Button>
          );
        })}
      </div>
      <p className="winter-book-hint">Dec · {familyPackage ? winterFamilyEvent.timesLabel : winterTimesLabel()} · only {deal.capacityPerNight} child tickets a day</p>
      {availabilityError && <p role="status" className="winter-book-hint">We couldn’t check remaining spaces. Please try again shortly.</p>}

      {night && (
        <div className="winter-book-details">
          {familyPackage ? <p className="winter-book-step">{ticketCount} {ticketCount === 1 ? "child" : "children"} · {total}</p> : <><p className="winter-book-step">2 · How many children?</p>
          <div className="winter-book-count">
            <Button type="button" aria-label="Fewer children" onClick={() => setCount((c) => Math.max(1, c - 1))} disabled={count <= 1}><Minus /></Button>
            <span><strong>{count}</strong>{count === 1 ? "child" : "children"}</span>
            <Button type="button" aria-label="More children" onClick={() => setCount((c) => Math.min(maxForNight, c + 1))} disabled={count >= maxForNight}><Plus /></Button>
          </div></>}
          <p className="winter-book-adults">+ up to {familyPackage ? 2 : count * deal.freeAdultsPerChild} adults FREE 💚</p>
          <label className="winter-book-label">3 · Parent / guardian name
            <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="e.g. Sarah Johnson" autoComplete="name" maxLength={250} />
          </label>
          {familyPackage && <><label className="winter-book-label">Email for your tickets
            <input type="email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} autoComplete="email" maxLength={255} />
          </label><label className="winter-book-label">Winner’s friend code (optional)
            <input value={friendCode} onChange={e => setFriendCode(e.target.value)} maxLength={34} autoComplete="off" />
          </label>{friendCode.trim() && <p className="winter-book-hint">Valid winner’s friend code: 50% off your total individual-ticket price. Not combined with family-package savings. Confirmed at checkout.</p>}</>}
          <label className="winter-book-label">Phone (optional)
            <input type="tel" value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} placeholder="e.g. 07700 900000" autoComplete="tel" maxLength={40} />
          </label>
          <Button type="button" className="winter-deal-cta h-auto whitespace-normal" onClick={book} disabled={loading || booked === null || left(night) < ticketCount || (!!familyPackage && !winterFamilyPaymentsEnabled)}>
            {loading ? <Loader2 className="winter-book-spin" /> : <>🎄 Book now — {total}</>}
          </Button>
          <p className="winter-deal-cta-note">{familyPackage && !winterFamilyPaymentsEnabled ? "Family-package bookings are not open yet." : "Secure card payment by Square. Your QR tickets arrive by email."}</p>
        </div>
      )}
    </div>
  );
};

export default WinterBooking;
