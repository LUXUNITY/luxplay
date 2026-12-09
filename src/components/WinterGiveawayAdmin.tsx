import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { winterGiveaway } from "@/lib/winterFamilyPackages";
import BookingQr from "./BookingQr";
interface Status { entries: number; state: { prize_date: string; drawn_at: string | null; friend_code: string | null; friend_used_at: string | null; friend_email: string | null; friend_date: string | null; friend_children: number | null }; winner: { parent_name: string; email: string } | null; bookings: { booking_code: string }[] }
export default function WinterGiveawayAdmin({ password }: { password: string }) {
  const [status,setStatus] = useState<Status | null>(null);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [entries,setEntries] = useState<{parent_name:string;email:string;marketing_consent:boolean}[] | null>(null);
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
      } else if (action==="entries") {
        const cell = (s: unknown) => `"${String(s ?? "").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;
        type E = {parent_name:string;email:string;phone:string|null;marketing_consent:boolean;created_at:string};
        const list: E[] = data.entries ?? [];
        const csv = ["Name,Email,Phone,Marketing consent,Entered",...list.map(e=>[e.parent_name,e.email,e.phone,e.marketing_consent?"Yes":"No",new Date(e.created_at).toLocaleString("en-GB",{timeZone:"Europe/London"})].map(cell).join(","))].join("\r\n");
        const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8;"})); const a=document.createElement("a"); a.href=url;a.download="luxplay-giveaway-all-entries.csv";a.click();URL.revokeObjectURL(url);
        setEntries(list); setMessage(`Downloaded all ${list.length} entries (for the draw only — email offers only to those who said yes).`);
      } else if (action==="notify") setMessage("Winner’s QR tickets and friend code queued for email.");
      else setStatus(data);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Please try again."); }
    setBusy(false);
  };
  return <section className="mt-6 border-t border-border pt-6 text-foreground" aria-label="Christmas giveaway management">
    <h2 className="text-xl font-bold">Christmas giveaway</h2>
    <div className="mt-3 flex flex-wrap gap-2"><Button disabled={busy} onClick={()=>call("status")}>View giveaway</Button><Button variant="outline" disabled={busy} onClick={()=>call("export")}>Download consented mailing list</Button><Button variant="outline" disabled={busy} onClick={()=>call("entries")}>See & download all entries</Button></div>
    {status && <div className="mt-4 space-y-3">
      <p>{status.entries} entries · Four prize places on {status.state.prize_date}</p>
      {!status.winner && <><Button disabled={busy || Date.now()<Date.parse(winterGiveaway.winnerAnnouncedAt) || status.entries===0} onClick={()=>{if(window.confirm("Randomly draw the one winning family and issue their four prize tickets? This cannot be undone.")) void call("draw");}}>Draw one random winner</Button><p className="text-sm">Draw opens 16 December at 3pm UK time.</p></>}
      {status.winner && <><p className="font-bold">Winner: {status.winner.parent_name} · {status.winner.email}</p><p>Friend code: {status.state.friend_code} · {status.state.friend_used_at ? "Used" : "Not used"}</p><p>Referred friend: {status.state.friend_email ? `${status.state.friend_email} · ${status.state.friend_children} child(ren) · ${status.state.friend_date}${status.state.friend_used_at ? " · paid" : " · not paid yet"}` : "No friend referred yet"}</p><Button disabled={busy} onClick={()=>call("notify")}>Notify winner with QR tickets & friend code</Button><div className="grid grid-cols-2 gap-3">{status.bookings.map(b=><BookingQr key={b.booking_code} value={b.booking_code} label="Prize ticket" />)}</div></>}
    </div>}
    {entries && <ul className="mt-4 max-h-80 overflow-auto rounded border border-border text-sm">{entries.map((e,i)=><li key={e.email} className="flex justify-between gap-2 border-b border-border px-3 py-1"><span>{i+1}. {e.parent_name} · {e.email}</span><span>{e.marketing_consent?"Offers ✓":""}</span></li>)}</ul>}
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}
  </section>;
}
