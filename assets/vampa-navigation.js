/* Persistent public-page navigation: never detach the opted-in music iframe. */
(() => {
 'use strict';
 if(window.VampaNavigation)return;
 const allowed=u=>u.origin===location.origin&&/^\/(?:artists\/?|events\/(?:vampa-launch|nettta|n00m1|two-girls-one-mom)\/?)?$/.test(u.pathname);
 if(!allowed(new URL(location.href)))return;
 const pageKey=u=>u.pathname.replace(/\/$/,'')+u.search;
 const motion=()=>{try{return !matchMedia('(prefers-reduced-motion: reduce)').matches&&localStorage.getItem('vampa.motion.paused')!=='true'}catch{return !matchMedia('(prefers-reduced-motion: reduce)').matches}};
 const masks=[
  ['polygon(0 0,100% 0,100% 15%,100% 34%,100% 54%,100% 75%,100% 100%,0 100%)','polygon(0 0,0 0,8% 15%,1% 34%,7% 54%,0 75%,5% 100%,0 100%)','translateX(-105%) rotate(-3deg)'],
  ['polygon(0 0,100% 0,100% 100%,0 100%,0 80%,0 58%,0 37%,0 16%)','polygon(96% 0,100% 0,100% 100%,98% 100%,92% 80%,99% 58%,93% 37%,98% 16%)','translateX(105%) rotate(3deg)'],
  ['polygon(0 0,100% 0,100% 100%,84% 100%,63% 100%,41% 100%,19% 100%,0 100%)','polygon(0 0,100% 0,100% 5%,84% 1%,63% 8%,41% 2%,19% 7%,0 0)','translateY(-105%) rotate(2deg)'],
  ['polygon(0 0,20% 0,41% 0,63% 0,82% 0,100% 0,100% 100%,0 100%)','polygon(0 94%,20% 99%,41% 92%,63% 98%,82% 93%,100% 100%,100% 100%,0 100%)','translateY(105%) rotate(-2deg)'],
  ['polygon(0 0,100% 0,100% 25%,100% 50%,100% 75%,100% 100%,0 100%,0 70%,0 40%)','polygon(0 0,5% 0,15% 25%,45% 50%,64% 75%,100% 100%,92% 100%,59% 70%,23% 40%)','translate(110%, -110%) rotate(9deg)']
 ];
 /* A sheet travels through the viewport rather than retreating to its entry edge.
    The diagonal uses a half-turn of the original tear, including its clip path. */
 function exitMask(mask){
  const i=masks.indexOf(mask);
  if(i>=0&&i<4)return masks[i^1];
  return ['polygon(100% 100%,0 100%,0 75%,0 50%,0 25%,0 0,100% 0,100% 30%,100% 60%)','polygon(100% 100%,95% 100%,85% 75%,55% 50%,36% 25%,0 0,8% 0,41% 30%,77% 60%)','translate(-110%, 110%) rotate(-9deg)'];
 }
 let last=-1,active=null,busy=false,current=new URL(location.href),scrollPositions=new Map();
 function variant(){const list=[0,1,2,3,4].filter(i=>i!==last);last=list[Math.floor(Math.random()*list.length)];return masks[last]}
 const css=document.createElement('style');css.dataset.vampaPersistent='true';css.textContent=`
 #vampa-rip-loader{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#10090d;pointer-events:none;isolation:isolate}
 #vampa-rip-loader[hidden]{display:none!important}
 #vampa-rip-loader .vr-sheet{position:absolute;inset:0;background:#ead6c5;overflow:hidden;will-change:clip-path,transform}
 #vampa-rip-loader .vr-sheet:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(3deg,#11090d1a 0 1px,transparent 1px 5px),repeating-linear-gradient(90deg,transparent 0 3px,#11090d0b 3px 4px);pointer-events:none;z-index:2}
 #vampa-rip-loader .vr-art{position:absolute;inset:8px;background:#10090d center/cover no-repeat;opacity:.85}
 #vampa-rip-loader .vr-title{position:absolute;left:6%;bottom:9%;font:italic 900 clamp(42px,12vw,160px)/.8 Montserrat,Impact,Arial,sans-serif;letter-spacing:-.08em;color:#fa2962;text-shadow:2px 3px #10090d;z-index:3;max-width:85%}
 #vampa-rip-loader .vr-label{position:absolute;top:7%;left:6%;font:700 12px monospace;letter-spacing:.15em;background:#10090d;color:#f9ddc8;padding:9px;z-index:3}
 #vampa-rip-loader .vr-sheet:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,#10090d80,transparent 60%);pointer-events:none}
 `;document.head.append(css);
 const overlay=document.createElement('div');overlay.id='vampa-rip-loader';overlay.hidden=true;overlay.setAttribute('aria-hidden','true');
 const sheet=document.createElement('div');sheet.className='vr-sheet';const art=document.createElement('div');art.className='vr-art';const title=document.createElement('div');title.className='vr-title';title.textContent='VAMPA.';const label=document.createElement('div');label.className='vr-label';label.textContent='TURNING THE PAGE / VAMPA';sheet.append(art,title,label);overlay.append(sheet);document.body.append(overlay);
 const persistent=n=>n===overlay||['vampa-music-control','vampa-music-panel','vampa-music-dialog'].includes(n.id);
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 function animate(el,frames,options){if(!el.animate)return Promise.resolve();const a=el.animate(frames,options);return a.finished.catch(()=>{}).finally(()=>a.cancel())}
 function artwork(link){const i=link?.querySelector('img')||document.querySelector('.heroart,.event img,.portrait .person');return i?.currentSrc||i?.src||''}
 async function cover(link,mask){if(!motion())return;const src=artwork(link);art.style.backgroundImage=src?'url('+JSON.stringify(src)+')':'none';overlay.hidden=false;overlay.style.background='transparent';await animate(sheet,[{clipPath:mask[1],transform:mask[2]},{clipPath:mask[0],transform:'none'}],{duration:270,easing:'cubic-bezier(.2,.8,.25,1)',fill:'both'});overlay.style.background='#10090d'}
 async function reveal(mask){if(overlay.hidden)return;if(!motion()){overlay.hidden=true;art.style.backgroundImage='none';return}overlay.style.background='transparent';const out=exitMask(mask);await animate(sheet,[{clipPath:out[0],transform:'none'},{clipPath:out[1],transform:out[2]}],{duration:430,easing:'cubic-bezier(.3,.05,.6,1)',fill:'both'});overlay.hidden=true;art.style.backgroundImage='none'}
 function remember(){scrollPositions.set(current.href,scrollY)}
 function goScroll(url,back){const hash=url.hash;let target=null;if(hash){try{target=document.getElementById(decodeURIComponent(hash.slice(1)))}catch{}}if(target){target.scrollIntoView({behavior:'instant'});return}window.scrollTo({top:back?(scrollPositions.get(url.href)||0):0,behavior:'instant'})}
 function cleanup(){for(const f of window.VampaPageCleanup||[]){try{f()}catch{}}window.VampaPageCleanup=[];for(const key of ['--vx-x','--vx-y','--vx-accent','--vx-intensity','--vx-progress'])document.documentElement.style.removeProperty(key)}
 function copyHead(doc){for(const node of [...document.head.querySelectorAll('style,link[rel="stylesheet"],meta[name="description"],link[rel="canonical"]')])if(!node.dataset.vampaPersistent)node.remove();for(const n of doc.head.querySelectorAll('style,link[rel="stylesheet"],meta[name="description"],link[rel="canonical"]'))document.head.append(document.importNode(n,true));document.title=doc.title}
 const allowedScripts=new Set(['/backend-config.js','/backend-client.js','/public-backend.js','/assets/vampa-experience.js','/assets/vampa-cinematic.js']);
 async function runScripts(doc){for(const old of doc.body.querySelectorAll('script')){const src=old.getAttribute('src');const s=document.createElement('script');if(src){const u=new URL(src,location.href);if(u.origin!==location.origin||!allowedScripts.has(u.pathname))continue;s.src=u.href;s.async=false;await new Promise((resolve,reject)=>{s.onload=()=>{s.remove();resolve()};s.onerror=()=>{s.remove();reject(Error('Page script unavailable'))};document.head.append(s)})}else{s.textContent=old.textContent;document.head.append(s);s.remove()}}}
 function installBody(doc){cleanup();for(const n of [...document.body.childNodes])if(!persistent(n))n.remove();for(const attr of [...document.body.attributes])document.body.removeAttribute(attr.name);for(const attr of doc.body.attributes)document.body.setAttribute(attr.name,attr.value);for(const n of [...doc.body.childNodes])if(n.nodeName!=='SCRIPT')document.body.insertBefore(document.importNode(n,true),overlay)}
 async function navigate(url,{back=false,link=null}={}){
  if(busy){if(back){active?.abort();location.replace(url.href)}return}
  if(pageKey(url)===pageKey(current)){current=url;goScroll(url,back);return}
  busy=true;remember();const controller=new AbortController();active=controller;const mask=variant();let timeout;
  try{
   const request=fetch(url.href.split('#')[0],{signal:controller.signal,credentials:'same-origin',headers:{Accept:'text/html'}});timeout=setTimeout(()=>controller.abort(),9000);
   const [res]=await Promise.all([request,cover(link,mask)]);if(!res.ok||!res.headers.get('content-type')?.includes('text/html')||!allowed(new URL(res.url||url.href)))throw Error('Page unavailable');
   const doc=new DOMParser().parseFromString(await res.text(),'text/html');if(!doc.querySelector('main')||!doc.body.querySelector('script[src="/assets/vampa-cinematic.js"]'))throw Error('Unsupported page');
   if(!back)history.pushState({vampa:true},'',url.href);
   current=new URL(location.href);copyHead(doc);installBody(doc);await runScripts(doc);goScroll(current,back);
   await reveal(mask);const heading=document.querySelector('main h1');if(heading&&!current.hash){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}
  }catch{overlay.hidden=true;if(!controller.signal.aborted||location.href!==url.href)location.assign(url.href);else location.reload()}
  finally{clearTimeout(timeout);active=null;busy=false}
 }
 document.addEventListener('click',e=>{if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self')return;let u;try{u=new URL(a.href)}catch{return}if(!allowed(u)||pageKey(u)===pageKey(new URL(location.href)))return;e.preventDefault();navigate(u,{link:a})});
 window.addEventListener('popstate',()=>{const u=new URL(location.href);if(allowed(u))navigate(u,{back:true});else location.reload()});
 window.addEventListener('hashchange',()=>{if(pageKey(new URL(location.href))===pageKey(current))current=new URL(location.href)});
 window.addEventListener('scroll',()=>{if(!busy)remember()},{passive:true});
 try{history.scrollRestoration='manual'}catch{}
 window.VampaNavigation={navigate};
 /* Image changes use the same five paper tears without leaving the dialog. */
 window.VampaRipImage=(img,src,alt)=>{const previous=img.src;img.src=src;img.alt=alt;if(!previous||previous===img.src||!motion()||!img.animate)return;const mask=variant();img.getAnimations().forEach(a=>a.cancel());img.animate([{clipPath:mask[1],opacity:.55},{clipPath:mask[0],opacity:1}],{duration:380,easing:'cubic-bezier(.2,.8,.25,1)'})};
})();
