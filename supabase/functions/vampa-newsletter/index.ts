// VAMPA-only server-side Resend broadcast worker. No provider secrets in frontend.
// Enable only with a VAMPA-specific Resend account/key, verified sender and tested opt-outs.
const origin="https://vampaevents.com";
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
const url=Deno.env.get("SUPABASE_URL")||"",service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"",key=Deno.env.get("VAMPA_RESEND_API_KEY")||"";
const enabled=()=>!!key&&Deno.env.get("VAMPA_NEWSLETTER_ENABLED")==="true";
const sender="VAMPA Events <noreply@vampaevents.com>";
const enc=encodeURIComponent;
const esc=(x:unknown)=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]||c));
function safeUrl(x:string){if(!x)return "";const u=new URL(x);if(u.protocol!=="https:"||u.username||u.password)throw Error("Invalid HTTPS link");return u.href}
function html(c:any){const img=safeUrl(c.artwork_url),buttons=c.ctas.map((x:any)=>'<p style="margin:22px 0"><a href="'+esc(safeUrl(x.url))+'" style="display:inline-block;background:#ff367b;color:#10090d;padding:15px 25px;text-decoration:none;font-weight:bold;text-transform:uppercase">'+esc(x.label)+' ↗</a></p>').join("");return '<!doctype html><html><body style="margin:0;background:#10090d;color:#f5e1da;font-family:Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden">'+esc(c.preview_text)+'</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#10090d"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#1a0b14;color:#f5e1da"><tr><td style="padding:28px 30px;border-top:4px solid #ff367b"><p style="font-size:12px;letter-spacing:3px;color:#ff96b9">VAMPA EVENTS / MALTA</p><h1 style="font-family:Arial Black,Arial,sans-serif;font-style:italic;line-height:1;font-size:42px;text-transform:uppercase;color:#ff367b;margin:30px 0">'+esc(c.headline)+'</h1>'+(img?'<img src="'+esc(img)+'" alt="VAMPA event artwork" width="540" style="display:block;width:100%;max-width:540px;height:auto">':"")+'<div style="font-size:16px;line-height:1.6;margin:22px 0">'+esc(c.body).replace(/\r?\n/g,"<br>")+'</div>'+buttons+'<hr style="border:0;border-top:1px solid #73334b;margin:32px 0"><p style="font-size:12px;color:#e0afc2">You are receiving VAMPA updates because you opted in. <a style="color:#ff96b9" href="{{{RESEND_UNSUBSCRIBE_URL}}}">Unsubscribe</a> · <a style="color:#ff96b9" href="https://vampaevents.com/">Vampaevents.com</a></p></td></tr></table></td></tr></table></body></html>'}
function validate(c:any){if(!c.subject||!c.headline||!c.body||!Array.isArray(c.ctas)||c.ctas.length>4)throw Error("Invalid campaign");if(c.artwork_url)safeUrl(c.artwork_url);for(const x of c.ctas)if(typeof x.label!=="string"||!x.label||x.label.length>80||typeof x.url!=="string"||!safeUrl(x.url))throw Error("Invalid CTA");for(const v of [c.subject,c.headline,c.body,c.preview_text,...c.ctas.flatMap((x:any)=>[x.label,x.url]),c.artwork_url])if(String(v).includes("{{{"))throw Error("Template variables are reserved.")}
async function db(path:string,method="GET",body?:unknown,prefer="return=representation"){const resp=await fetch(url+"/rest/v1/"+path,{method,headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json",Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body)});if(!resp.ok)throw Error("Database request failed ("+resp.status+")");const t=await resp.text();return t?JSON.parse(t):null}
async function all(path:string){const out:any[]=[];for(let off=0;;off+=500){const batch=await db(path+"&limit=500&offset="+off);out.push(...batch);if(batch.length<500)return out;if(out.length>20000)throw Error("Audience exceeds current safe preparation limit")}}
async function isAdmin(req:Request){const token=req.headers.get("Authorization");if(!token?.startsWith("Bearer "))return false;const resp=await fetch(url+"/auth/v1/user",{headers:{apikey:service,Authorization:token}});if(!resp.ok)return false;const user=await resp.json();if(!user.id)return false;const rows=await db("vampa_admins?select=user_id&user_id=eq."+enc(user.id));return rows.length===1}
let lastCall=0;
async function resend(path:string,method="GET",body?:unknown,allow404=false){const delay=Math.max(0,600-(Date.now()-lastCall));if(delay)await new Promise(r=>setTimeout(r,delay));lastCall=Date.now();const resp=await fetch("https://api.resend.com"+path,{method,headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});if(resp.status===404&&allow404)return null;if(!resp.ok)throw Error("Email provider request failed ("+resp.status+")");return await resp.json()}
async function domainReady(){if(!enabled())return false;const domainId=Deno.env.get("VAMPA_RESEND_DOMAIN_ID");if(!domainId)return false;const domain=await resend("/domains/"+enc(domainId));return domain.name==="vampaevents.com"&&domain.status==="verified"}
const campaigns="vampa_newsletter_campaigns",recipients="vampa_newsletter_recipients",subs="vampa_newsletter_subscribers";
async function lock(id:string,from:string,to:string){const a=await db(campaigns+"?id=eq."+id+"&status=eq."+from,"PATCH",{status:to,last_error:null});return a[0]||null}
async function update(id:string,patch:Record<string,unknown>){await db(campaigns+"?id=eq."+id,"PATCH",patch)}
async function syncOne(c:any,row:any){const current=await db(subs+"?email=eq."+enc(row.email)+"&select=subscribed");let state="suppressed";if(current[0]?.subscribed){let contact=await resend("/contacts/"+enc(row.email),"GET",undefined,true);if(contact?.unsubscribed===true){await db(subs+"?email=eq."+enc(row.email),"PATCH",{subscribed:false,unsubscribed_at:new Date().toISOString()})}else if(contact){await resend("/contacts/"+enc(row.email)+"/segments/"+enc(c.provider_segment_id),"POST");state="synced"}else{await resend("/contacts","POST",{email:row.email,unsubscribed:false,segments:[{id:c.provider_segment_id}]});state="synced"}}await db(recipients+"?campaign_id=eq."+c.id+"&email=eq."+enc(row.email),"PATCH",{state})}
async function providerMembers(id:string){const out:any[]=[];let after="";for(let i=0;i<200;i++){const res=await resend("/segments/"+enc(id)+"/contacts?limit=100"+(after?"&after="+enc(after):""));if(!Array.isArray(res.data))throw Error("Cannot verify audience");out.push(...res.data);if(!res.has_more)return out;after=res.data.at(-1)?.id;if(!after)throw Error("Cannot paginate audience")}throw Error("Audience too large to verify")}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({message:"Method not allowed"},405);
 if(req.headers.get("Origin")&&req.headers.get("Origin")!==origin)return reply({message:"Forbidden"},403);
 let locked:string|null=null;
 try{
  if(!await isAdmin(req))return reply({message:"Not authorised"},403);
  const input=await req.json(),action=input.action;
  if(action==="status"){let ready=false;try{ready=await domainReady()}catch{}return reply({ready,message:ready?"Verified sender configured":"Sending locked · VAMPA Resend sender or server configuration pending"})}
  if(!await domainReady())return reply({message:"Sender is not configured and verified"},503);
  const id=String(input.campaign_id||"");if(!/^[a-f0-9-]{36}$/i.test(id))return reply({message:"Invalid campaign"},400);
  if(action==="prepare"){
   const c=await lock(id,"draft","preparing");if(!c)return reply({message:"Campaign not available"},409);locked=id;validate(c);
   const contacts=await all(subs+"?select=email&subscribed=eq.true&order=email.asc");if(!contacts.length){await update(id,{status:"draft"});locked=null;return reply({message:"No opted-in subscribers."})}
   for(let i=0;i<contacts.length;i+=200)await db(recipients,"POST",contacts.slice(i,i+200).map(x=>({campaign_id:id,email:x.email})),"return=minimal");
   const seg=await resend("/segments","POST",{name:"VAMPA campaign "+id});await update(id,{provider_segment_id:seg.id,recipient_count:contacts.length});locked=null;return reply({message:"Audience snapshot created. Continue preparing to sync the opted-in recipients."})
  }
  if(action==="sync"){
   const c=await lock(id,"preparing","syncing");if(!c||!c.provider_segment_id)return reply({message:"Campaign not ready to sync"},409);locked=id;
   const pending=await db(recipients+"?select=email&campaign_id=eq."+id+"&state=eq.pending&order=email.asc&limit=8");
   for(const row of pending)await syncOne(c,row);
   const left=await db(recipients+"?select=email&campaign_id=eq."+id+"&state=eq.pending&limit=1");
   if(left.length){await update(id,{status:"preparing"});locked=null;return reply({message:"Batch prepared. Continue preparing the next batch."})}
   const synced=await all(recipients+"?select=email&campaign_id=eq."+id+"&state=eq.synced&order=email.asc");if(!synced.length)throw Error("No eligible recipients");
   const broadcast=await resend("/broadcasts","POST",{segment_id:c.provider_segment_id,from:sender,subject:c.subject,html:html(c),preview_text:c.preview_text,name:"VAMPA · "+c.subject,send:false});
   await update(id,{status:"ready",provider_id:broadcast.id,recipient_count:synced.length});locked=null;return reply({message:"Broadcast ready for review. No emails sent yet."})
  }
  if(action==="send"){
   const c=await lock(id,"ready","sending");if(!c)return reply({message:"Campaign is not ready or already sent"},409);locked=id;
   if(!c.provider_id||!c.provider_segment_id||input.confirmed_count!==c.recipient_count)throw Error("Recipient count changed or missing confirmation");
   const intended=await all(recipients+"?select=email&campaign_id=eq."+id+"&state=eq.synced&order=email.asc");const current=await all(subs+"?select=email&subscribed=eq.true&order=email.asc");const eligible=new Set(current.map(x=>x.email));if(intended.some(x=>!eligible.has(x.email)))throw Error("A recipient unsubscribed after preparation; create a fresh draft");
   const members=await providerMembers(c.provider_segment_id);const expected=new Set(intended.map(x=>x.email));if(members.length!==expected.size||members.some(x=>!expected.has(String(x.email).toLowerCase())))throw Error("Provider audience differs from confirmed list");
   await resend("/broadcasts/"+enc(c.provider_id)+"/send","POST",{});await update(id,{status:"queued",sent_at:new Date().toISOString()});locked=null;return reply({message:"Broadcast queued by Resend. Delivery can be checked in the provider dashboard."})
  }
  return reply({message:"Unknown action"},400);
 }catch(e){if(locked)try{await update(locked,{status:"review_required",last_error:"Preparation or send could not be verified. Do not retry until reviewed."})}catch{};return reply({message:"Action not completed. Review the campaign and provider dashboard before retrying."},500)}
});