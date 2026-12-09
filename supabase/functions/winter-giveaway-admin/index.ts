import { createClient } from "npm:@supabase/supabase-js@2.100.1";
import { corsHeaders as sdkCors } from "npm:@supabase/supabase-js@2.100.1/cors";
import { winterBookingLabel } from "../_shared/winter-rules.ts";
const corsHeaders = { ...sdkCors, "Access-Control-Allow-Headers": `${sdkCors["Access-Control-Allow-Headers"]}, x-admin-password, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version` };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const equal = (a: string, b: string) => { if (a.length !== b.length) return false; let diff = 0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i); return diff===0; };
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" },405);
  const password = Deno.env.get("ADMIN_PASSWORD") ?? "";
  if (!password || !equal(password,req.headers.get("x-admin-password") ?? "")) return json({error:"Unauthorized"},401);
  try {
    const body = await req.json();
    if (!["status","draw","notify","export","entries"].includes(body.action)) return json({error:"Invalid action"},400);
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "",Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    if (body.action === "draw") { const {error} = await db.rpc("draw_winter_winner"); if (error) return json({error:error.message},400); }
    const {data:state,error} = await db.from("winter_giveaway_state").select("*").eq("id",1).single();
    if (error) throw error;
    const {count,error:countError} = await db.from("giveaway_entries").select("id",{count:"exact",head:true}).eq("giveaway","winter-2026");
    if (countError) throw countError;
    const {data:winner} = state.winner_entry_id ? await db.from("giveaway_entries").select("parent_name,email,phone").eq("id",state.winner_entry_id).single() : {data:null};
    const {data:bookings} = state.winner_entry_id ? await db.from("soft_play_bookings").select("*").eq("stripe_session_id",`winter-prize:${state.winner_entry_id}`) : {data:[]};
    if (body.action === "entries") {
      const rows: unknown[] = [];
      for (let offset=0;;offset+=1000) {
        const {data,error} = await db.from("giveaway_entries").select("id,parent_name,email,phone,marketing_consent,created_at").eq("giveaway","winter-2026").order("created_at").range(offset,offset+999);
        if (error) throw error; rows.push(...(data ?? [])); if ((data?.length ?? 0)<1000) break;
      }
      return json({entries:rows});
    }
    if (body.action === "export") {
      const contacts: {parent_name:string;email:string}[] = [];
      for (let offset=0;;offset+=1000) {
        const {data,error} = await db.from("giveaway_entries").select("parent_name,email").eq("giveaway","winter-2026").eq("marketing_consent",true).order("id").range(offset,offset+999);
        if (error) throw error; contacts.push(...(data ?? [])); if ((data?.length ?? 0)<1000) break;
      }
      const allowed = [];
      for (let i=0;i<contacts.length;i+=200) {
        const batch = contacts.slice(i,i+200);
        const {data:suppressed,error} = await db.from("suppressed_emails").select("email").in("email",batch.map(c=>c.email));
        if (error) throw error;
        const blocked = new Set((suppressed??[]).map(s=>s.email.toLowerCase()));
        allowed.push(...batch.filter(c=>!blocked.has(c.email.toLowerCase())));
      }
      return json({contacts:allowed});
    }
    if (body.action === "notify") {
      if (!winner || bookings?.length!==4) return json({error:"Draw a winner first"},400);
      const primary = bookings[0];
      const codes = bookings.map(b=>b.booking_code);
      const date = new Date(`${state.prize_date}T12:00:00Z`).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
      const tickets = await db.functions.invoke("send-transactional-email",{body:{templateName:"softplay-booking",recipientEmail:winner.email,idempotencyKey:`winter-prize-tickets-${state.winner_entry_id}`,templateData:{parentName:winner.parent_name,childCount:4,sessionDate:date,sessionTime:winterBookingLabel(primary),bookingCode:codes[0],bookingCodes:codes,totalAmount:"£0.00 — giveaway prize"}}});
      const bonus = await db.functions.invoke("send-transactional-email",{body:{templateName:"winter-winner",recipientEmail:winner.email,idempotencyKey:`winter-prize-bonus-${state.winner_entry_id}`,templateData:{parentName:winner.parent_name,sessionDate:date,friendCode:state.friend_code}}});
      if (tickets.error || bonus.error || !tickets.data?.success || !bonus.data?.success) return json({error:"Winner saved, but emails could not both be queued. Retry Notify winner."},503);
      return json({ok:true});
    }
    return json({state,winner,bookings,entries:count ?? 0});
  } catch { return json({error:"Could not complete the giveaway action. Please try again."},500); }
});
