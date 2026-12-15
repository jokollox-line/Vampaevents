(()=>{
const api=window.VampaAPI;if(!api?.ready)return;
const scope=new AbortController();(window.VampaPageCleanup ||= []).push(()=>scope.abort());
const sections=["home","latest","n00m1","nettta","launch","archive","artists"];
const mediaGroups=["main-logo","main-background","latest","n00m1","nettta","launch"];
const cssUrl=u=>'url("'+u.replace(/["\\\n\r]/g,"")+'")';
api.request("/rest/v1/vampa_media?select=id,group_name,kind,path,alt,sort_order&order=sort_order.asc,created_at.desc").then(rows=>{
 if(scope.signal.aborted||!Array.isArray(rows))return;
 const grouped=g=>rows.filter(r=>r.group_name===g);
 // Landing artwork follows each event's managed gallery, while preserving local originals as fallback.
 for(const card of document.querySelectorAll("[data-archive-cover]")){
  const items=grouped(card.dataset.archiveCover),cover=items.find(r=>r.kind!=="background"&&/archive cover|event cover|teaser/i.test(r.alt||""))||items.find(r=>r.kind!=="background"&&/poster|artwork|promotional portrait/i.test(r.alt||""))||items.find(r=>r.kind!=="background"&&/promotional/i.test(r.alt||""))||items.find(r=>r.kind!=="background")||items.find(r=>r.kind==="background");
  const image=card.querySelector(".poster-photo img");if(cover&&image){image.hidden=false;image.src=api.mediaUrl(cover.path);card.classList.add("managed-cover");if(card.dataset.archiveCover==="launch")image.style.cssText="object-fit:cover;padding:0;object-position:center"}
 }
 const artistCover=document.querySelector("[data-artist-cover]");const portrait=grouped("launch").find(r=>r.kind!=="background"&&/frekwenza|artist portrait/i.test(r.alt||""));
 if(artistCover&&portrait){artistCover.src=api.mediaUrl(portrait.path);artistCover.alt=portrait.alt||"VAMPA artist portrait";document.querySelector(".artist-edition")?.setAttribute("hidden","")}

 const logo=grouped("main-logo")[0],bg=grouped("main-background")[0];
 const emblem=document.querySelector(".hero-emblem");if(logo&&emblem)emblem.src=api.mediaUrl(logo.path);
 const heroBg=document.querySelector(".hero-bg");if(bg&&heroBg)heroBg.style.backgroundImage="linear-gradient(90deg,#09070c99,transparent 35%,transparent 65%,#09070caa),"+cssUrl(api.mediaUrl(bg.path));
 const modal=document.createElement("dialog");modal.className="modal";const close=document.createElement("button");close.textContent="Close ✕";close.className="outline";const img=document.createElement("img");modal.append(close,img);close.onclick=()=>modal.close();document.body.append(modal);
 for(const id of mediaGroups.slice(2)){
  const s=document.getElementById(id);if(!s)continue;
  const items=grouped(id),background=items.find(r=>r.kind==="background");if(background){const layer=s.querySelector(".event-bg");if(layer){layer.classList.remove("has-poster");layer.style.backgroundImage=cssUrl(api.mediaUrl(background.path));layer.style.backgroundPosition="center";layer.style.backgroundSize="cover"}}
  const images=items.filter(r=>r.kind!=="background");if(!images.length)continue;
  const wrap=s.querySelector(".event-media"),grid=document.createElement("div");grid.className="photo-grid managed-gallery";grid.setAttribute("aria-label","Event photography");
  images.forEach(r=>{const b=document.createElement("button"),i=document.createElement("img");i.src=api.mediaUrl(r.path);i.alt=r.alt||"VAMPA event photograph";i.loading="lazy";b.append(i);b.onclick=()=>{img.src=i.src;img.alt=i.alt;modal.showModal()};grid.append(b)});
  // Uploaded media replaces the previous promotional placeholder gallery.
  if(wrap){wrap.classList.remove("poster-media");wrap.replaceChildren(grid);const caption=document.createElement("div");caption.className="small";caption.textContent="VAMPA / Event archive · "+images.length+" images";wrap.append(caption);const originalAction=s.querySelector(".event-main > div:first-child > [data-gallery]");if(originalAction)originalAction.onclick=()=>grid.querySelector("button")?.click();}
 }
}).catch(()=>{});
if(!api.analyticsEnabled)return;
const choiceKey="vampa-analytics-consent",idKey="vampa-analytics-day";
const panel=document.createElement("aside");panel.className="analytics-consent";panel.setAttribute("aria-label","Analytics preferences");
const copy=document.createElement("p");copy.textContent="Optional analytics: allow VAMPA to measure anonymous daily browser visits, active viewing time and event sections. No names, email addresses or device fingerprinting. Decline without affecting the site.";
const accept=document.createElement("button");accept.textContent="Allow analytics";const reject=document.createElement("button");reject.textContent="Decline";panel.append(copy,accept,reject);document.body.append(panel);
const settings=document.createElement("button");settings.textContent="Analytics preferences";settings.className="privacy-control";document.querySelector("footer")?.append(settings);settings.onclick=()=>panel.hidden=false;
let choice=null;try{choice=localStorage.getItem(choiceKey)}catch{}panel.hidden=choice!==null;
let active=false,session=null,dayId=null,day=null,section=null,started=0,timer=null;
const localDay=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Malta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function identify(){const d=localDay();if(day===d&&dayId)return;day=d;try{const old=JSON.parse(localStorage.getItem(idKey)||"null");dayId=old?.day===d?old.id:crypto.randomUUID();localStorage.setItem(idKey,JSON.stringify({day:d,id:dayId}))}catch{dayId=crypto.randomUUID()}session=crypto.randomUUID()}
function visibleSection(){let best="home",score=0;for(const id of sections){const r=document.getElementById(id)?.getBoundingClientRect();if(!r)continue;const n=Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top));if(n>score){best=id;score=n}}return best}
function flush(){if(!active||!section||!started)return;const now=performance.now(),seconds=Math.min(60,Math.floor((now-started)/1000));if(seconds<1)return;started=now;api.request("/rest/v1/vampa_visits",{method:"POST",body:{daily_id:dayId,session_id:session,section,seconds},headers:{Prefer:"return=minimal"}}).catch(()=>{})}
function tick(){if(!active||document.hidden)return;const next=visibleSection();if(day!==localDay()){flush();identify();section=null}if(section!==next){flush();section=next;started=performance.now()}else if(!started){started=performance.now()}else if(performance.now()-started>=15000)flush()}
function start(){if(active)return;active=true;identify();section=null;tick();timer=setInterval(tick,1000)}
function stop(){active=false;clearInterval(timer);started=0;section=null;session=null;dayId=null;day=null;try{localStorage.removeItem(idKey)}catch{}}
function setChoice(value){choice=value;try{localStorage.setItem(choiceKey,value)}catch{}panel.hidden=true;value==="yes"?start():stop()}
accept.onclick=()=>setChoice("yes");reject.onclick=()=>setChoice("no");if(choice==="yes")start();
document.addEventListener("visibilitychange",()=>{if(document.hidden){flush();started=0}else tick()},{signal:scope.signal});
window.addEventListener("pagehide",()=>{flush();started=0},{signal:scope.signal});
(window.VampaPageCleanup ||= []).push(()=>{flush();active=false;clearInterval(timer);started=0});
})();