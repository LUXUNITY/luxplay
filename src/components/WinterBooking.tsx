import { useEffect, useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { winterSpacesLeft, winterTimesLabel, winterWonderlandDeal as deal, WINTER_SESSION, WINTER_MAX_PER_BOOKING } from "@/lib/winterWonderland";

const ukToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
const label = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return {
    day: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(d),
    num: d.getUTCDate(),
  };
};

const WinterBooking = () => {
  const [booked, setBooked] = useState<Record<string, number> | null>(null);
  const [night, setNight] = useState<string | null>(null);
  const [count, setCount] = useState(1);
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const today = ukToday();

  useEffect(() => {
    let cancelled = false;
    const load = async (attempt = 0) => {
      const { data, error } = await supabase.from("soft_play_availability")
        .select("session_date, booked_count").eq("session_time", WINTER_SESSION).in("session_date", [...deal.dates]);
      if (cancelled) return;
      if (error && attempt < 4) { setTimeout(() => load(attempt + 1), 1500 * (attempt + 1)); return; }
      const c: Record<string, number> = {};
      data?.forEach((r) => (c[r.session_date] = Number(r.booked_count) || 0));
      setBooked(c);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const left = (iso: string) => winterSpacesLeft(booked?.[iso] ?? 0);
  const maxForNight = night ? Math.min(WINTER_MAX_PER_BOOKING, left(night)) : WINTER_MAX_PER_BOOKING;
  const total = ((count * deal.childPricePence) / 100).toFixed(2);

  const book = async () => {
    if (!night) { toast({ title: "Pick your night 🎄", description: "Tap the evening you'd like to come.", variant: "destructive" }); return; }
    if (!parentName.trim()) { toast({ title: "Nearly there 🎄", description: "Add a parent or guardian name.", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-winter-checkout", {
        body: { sessionDate: night, ticketCount: count, parentName: parentName.trim(), parentPhone: parentPhone.trim() },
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
      <p className="winter-book-step">1 · Tap your night</p>
      <div className="winter-book-nights" role="radiogroup" aria-label="Choose your night">
        {deal.dates.map((iso) => {
          const l = left(iso);
          const gone = iso < today;
          const sold = !gone && booked !== null && l <= 0;
          const n = label(iso);
          return (
            <button key={iso} type="button" role="radio" aria-checked={night === iso} disabled={gone || sold}
              onClick={() => { setNight(iso); setCount((c) => Math.max(1, Math.min(c, l, WINTER_MAX_PER_BOOKING))); }}
              className={`winter-book-night${night === iso ? " is-selected" : ""}`}>
              <span className="winter-book-night-day">{n.day}</span>
              <span className="winter-book-night-num">{n.num}</span>
              <span className="winter-book-night-left">
                {gone ? "Finished" : booked === null ? "…" : sold ? "SOLD OUT" : l <= 15 ? `🔥 Only ${l} left!` : `${l} of ${deal.capacityPerNight} left`}
              </span>
              {!gone && booked !== null && (
                <span className="winter-book-bar" aria-hidden="true"><span style={{ width: `${Math.max(4, Math.round((l / deal.capacityPerNight) * 100))}%` }} /></span>
              )}
            </button>
          );
        })}
      </div>
      <p className="winter-book-hint">Dec · {winterTimesLabel()} · only {deal.capacityPerNight} tickets a night</p>

      {night && (
        <div className="winter-book-details">
          <p className="winter-book-step">2 · How many children?</p>
          <div className="winter-book-count">
            <button type="button" aria-label="Fewer children" onClick={() => setCount((c) => Math.max(1, c - 1))} disabled={count <= 1}><Minus /></button>
            <span><strong>{count}</strong>{count === 1 ? "child" : "children"}</span>
            <button type="button" aria-label="More children" onClick={() => setCount((c) => Math.min(maxForNight, c + 1))} disabled={count >= maxForNight}><Plus /></button>
          </div>
          <p className="winter-book-adults">+ up to {count * deal.freeAdultsPerChild} adults FREE 💚</p>
          <label className="winter-book-label">3 · Parent / guardian name
            <input value={parentName} onChange={(e) => setParentName(e.target.value)} placeholder="e.g. Sarah Johnson" autoComplete="name" maxLength={250} />
          </label>
          <label className="winter-book-label">Phone (optional)
            <input type="tel" value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} placeholder="e.g. 07700 900000" autoComplete="tel" maxLength={40} />
          </label>
          <button type="button" className="winter-deal-cta" onClick={book} disabled={loading}>
            {loading ? <Loader2 className="winter-book-spin" /> : <>🎄 Book now — £{total}</>}
          </button>
          <p className="winter-deal-cta-note">Secure card payment by Square. Your QR tickets arrive by email.</p>
        </div>
      )}
    </div>
  );
};

export default WinterBooking;
