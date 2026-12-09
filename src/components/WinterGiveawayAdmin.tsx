import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import BookingQr from "./BookingQr";
interface Status { entries: number; state: { prize_date: string; drawn_at: string | null; friend_code: string | null; friend_used_at: string | null }; winner: { parent_name: string; email: string } | null; bookings: { booking_code: string }[] }
export default function WinterGiveawayAdmin({ password }: { password: string }) {
  const [status,setStatus] = useState<Status | null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const call = async (action: string, extra: Record<string,unknown> = {}) => {
    setBusy(true); setMessage("");
    try {
      const {data,error} = await supabase.functions.invoke("winter-giveaway-admin",{body:{action,...extra},headers:{"x-admin-password":password}});
      if (error) { let msg="Giveaway action failed"; try { msg=(await error.context?.json())?.error ?? msg; } catch { /* default */ } throw new Error(msg); }
      if (action==="export") {
        const cell = (s: string) => `"${s.replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;
        const csv = ["Name,Email",...(data.contacts ?? []).map((c: {parent_name:string;email:string})=>`${cell(c.parent_name)},${cell(c.email)}`)].join("\r\n");
        const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})); const a=document.createElement("a"); a.href=url;a.download="luxplay-consented-giveaway-contacts.csv";a.click();URL.revokeObjectURL(url);
        setMessage(`Downloaded ${data.contacts?.length ?? 0} consented contacts; unsubscribed addresses excluded.`);
      } else if (action==="notify") setMessage("Winner’s QR tickets and friend code queued for email.");
      else setStatus(data);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Please try again."); }
    setBusy(false);
  };
  return <section className="mt-6 border-t border-border pt-6 text-foreground" aria-label="Christmas giveaway management">
    <h2 className="text-xl font-bold">Christmas giveaway</h2>
    <div className="mt-3 flex flex-wrap gap-2"><Button disabled={busy} onClick={()=>call("status")}>View giveaway</Button><Button variant="outline" disabled={busy} onClick={()=>call("export")}>Download consented mailing list</Button></div>
    {status && <div className="mt-4 space-y-3">
      <p>{status.entries} entries · Four prize places on {status.state.prize_date}</p>
      {!status.winner && <><Button disabled={busy || Date.now()<Date.parse(winterGiveaway.winnerAnnouncedAt) || status.entries===0} onClick={()=>{if(window.confirm("Randomly draw the one winning family and issue their four prize tickets? This cannot be undone.")) void call("draw");}}>Draw one random winner</Button><p className="text-sm">Draw opens 16 December at 3pm UK time.</p></>}
      {status.winner && <><p className="font-bold">Winner: {status.winner.parent_name} · {status.winner.email}</p><p>Friend code: {status.state.friend_code} · {status.state.friend_used_at ? "Used" : "Not used"}</p><Button disabled={busy} onClick={()=>call("notify")}>Notify winner with QR tickets & friend code</Button><div className="grid grid-cols-2 gap-3">{status.bookings.map(b=><BookingQr key={b.booking_code} value={b.booking_code} label="Prize ticket" />)}</div></>}
    </div>}
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}
  </section>;
}
