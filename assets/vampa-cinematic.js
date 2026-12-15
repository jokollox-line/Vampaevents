/* Native multi-page transitions and event atmospheres. */
(() => {
 'use strict';
 const root=document.documentElement,body=document.body;const scope=new AbortController();(window.VampaPageCleanup ||= []).push(()=>scope.abort());
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 const key='vampa.motion.paused';
 function paused(){try{return motion.matches||localStorage.getItem(key)==='true'}catch{return motion.matches}}
 function slug(url){try{return new URL(url,location.href).pathname.match(/^\/events\/([^/]+)\/?$/)?.[1]||''}catch{return ''}}
 const current=slug(location.href);
 function transition(event,url){
   const vt=event.viewTransition;if(!vt)return;
   if(paused()||document.hidden){vt.skipTransition();return}
   root.dataset.vxTransition=slug(url)==='two-girls-one-mom'||current==='two-girls-one-mom'?'crt':'paper';
   vt.finished.then(()=>delete root.dataset.vxTransition,()=>delete root.dataset.vxTransition);
 }
 window.addEventListener('pageswap',e=>transition(e,e.activation?.entry?.url),{signal:scope.signal});
 window.addEventListener('pagereveal',e=>transition(e,window.navigation?.activation?.from?.url),{signal:scope.signal});
 const article=document.querySelector('article[data-event-group]'),hero=article?.querySelector('.hero');
 if(!current||!hero)return;
 body.classList.add('vx-event');body.dataset.vxEvent=current;
 const atmosphere=document.createElement('div');atmosphere.className='vx-atmosphere';atmosphere.setAttribute('aria-hidden','true');
 body.querySelector('.event-backdrop')?.after(atmosphere);
 if(!atmosphere.isConnected)body.prepend(atmosphere);
 if(current==='vampa-launch'){
   for(let i=0;i<18;i++){
     const el=document.createElement('i');el.className='vx-ember';
     el.style.setProperty('--x',(12+(i*29)%83)+'%');el.style.setProperty('--s',(2+i%3)+'px');
     el.style.setProperty('--d',(8+i%7)+'s');el.style.setProperty('--delay',(-i*.79)+'s');el.style.setProperty('--drift',((i%5-2)*28)+'px');atmosphere.append(el);
   }
 }
 const progress=document.createElement('div');progress.className='vx-progress';progress.setAttribute('aria-hidden','true');body.append(progress);
 const controls=document.createElement('div');controls.className='vx-controls';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='vx-motion-toggle';controls.append(toggle);article.append(controls);
 let frame=0,point=null;(window.VampaPageCleanup ||= []).push(()=>{if(frame)cancelAnimationFrame(frame)});
 function paint(){
   frame=0;
   const max=Math.max(1,root.scrollHeight-innerHeight),y=Math.max(0,scrollY);
   root.style.setProperty('--vx-progress',String(Math.min(1,y/max)));
   if(paused()||document.hidden||!fine.matches)return;
   body.style.setProperty('--vx-scroll',Math.min(14,y*.035)+'px');
   if(point){body.style.setProperty('--vx-px',point.x+'%');body.style.setProperty('--vx-py',point.y+'%')}
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 function sync(){
   const off=paused();body.classList.toggle('vx-paused',off);body.classList.toggle('vx-hidden',document.hidden);
   toggle.textContent=motion.matches?'MOTION OFF · SYSTEM':off?'MOTION OFF · ENABLE':'MOTION ON · PAUSE';
   toggle.disabled=motion.matches;toggle.setAttribute('aria-pressed',String(!off));toggle.setAttribute('aria-label','Toggle ambient visual motion');
   if(off){point=null;body.style.removeProperty('--vx-scroll');body.style.removeProperty('--vx-px');body.style.removeProperty('--vx-py')}
   queue();
 }
 toggle.addEventListener('click',()=>{try{localStorage.setItem(key,String(!paused()))}catch{body.classList.toggle('vx-paused');return}sync()});
 if(motion.addEventListener)motion.addEventListener('change',sync,{signal:scope.signal});else {motion.addListener(sync);(window.VampaPageCleanup ||= []).push(()=>motion.removeListener(sync))}
 document.addEventListener('visibilitychange',sync,{signal:scope.signal});window.addEventListener('pageshow',sync,{signal:scope.signal});window.addEventListener('storage',e=>{if(e.key===key)sync()},{signal:scope.signal});
 window.addEventListener('scroll',queue,{passive:true,signal:scope.signal});window.addEventListener('resize',queue,{passive:true,signal:scope.signal});
 hero.addEventListener('pointermove',e=>{if(paused()||!fine.matches||e.pointerType!=='mouse')return;point={x:e.clientX/Math.max(1,innerWidth)*100,y:e.clientY/Math.max(1,innerHeight)*100};queue()},{passive:true});
 hero.addEventListener('pointerleave',()=>{point=null;body.style.removeProperty('--vx-px');body.style.removeProperty('--vx-py')});
 sync();
})();

/* Phase 05–06: connect public archive pages to artist files and FM. */
(() => {
 'use strict';
 const artistSlugs={'billy hills':'billy-hills','dicentra':'dicentra','frekwenza':'frekwenza','guy j':'guy-j','mari mars':'mari-mars','morris':'morris','n00m1':'n00m1','naomi baldacchino':'naomi-baldacchino','nettta':'nettta','thibo':'thibo','two girls one mom':'two-girls-one-mom','velveteen':'velveteen','jayofjay':'jayofjay','guy-jz':'guy-j'};
 const main=document.querySelector('main.zine,article[data-event-group]');
 if(!main)return;
 const link=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=label;return a};
 const artistInstagram={"n00m1":"n00m1.music","mari-mars":"mari_mars_dj","nettta":"nettta.wav","naomi-baldacchino":"naomibaldacchino","two-girls-one-mom":"twogirls.onemom","frekwenza":"frekwenza","velveteen":"velveteen"},artistRA={"billy-hills":"billyhills","thibo":"thiboverkebe","dicentra":"dicentra"};
 const artistLink=name=>{const slug=artistSlugs[name.trim().toLowerCase()];if(!slug)return document.createTextNode(name);const handle=artistInstagram[slug],ra=artistRA[slug],a=link(handle?'https://www.instagram.com/'+handle+'/':ra?'https://ra.co/dj/'+ra:'/artists/?artist='+slug,name);if(handle||ra){a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',name+' on '+(handle?'Instagram':'Resident Advisor')+' (new tab)')}return a};
 const styles=document.createElement('style');styles.textContent='.vx-discovery{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.vx-discovery a{display:inline-flex;align-items:center;min-height:44px;padding:8px 12px;border:1px solid #fa2962;font:700 11px/1.3 monospace;color:#f9ddc8;background:#10090d;text-decoration:none}.vx-discovery a:hover,.vx-discovery a:focus-visible{background:#fa2962;color:#10090d}.vx-artist-link{text-decoration:underline;text-underline-offset:3px}.vx-artist-link:hover,.vx-artist-link:focus-visible{color:#ff829d}.vx-event .lineup a{color:inherit}.vx-event .lineup a:focus-visible{outline:2px solid #fa2962;outline-offset:3px}';document.head.append(styles);
 const discover=document.createElement('nav');discover.className='vx-discovery';discover.setAttribute('aria-label','Explore VAMPA culture');discover.append(link('/artists/','EXPLORE ARTISTS ↗'));
 const home=main.querySelector('.artisttext');
 if(home){home.append(discover);main.querySelectorAll('.artistrow b').forEach(b=>{const a=artistLink(b.textContent);if(a.nodeType===1){a.className='vx-artist-link';b.replaceChildren(a)}})}
 else {const lineup=main.querySelector('.lineup');if(lineup){lineup.after(discover);lineup.querySelectorAll('li').forEach(li=>{const parts=li.textContent.split(/(\s+×\s+)/);li.replaceChildren(...parts.map(p=>{const a=artistLink(p);if(a.nodeType===1)a.className='vx-artist-link';return a}))})}else main.append(discover)}
})();

/* Phase 11: explicit local preview; never fetch or publish draft settings. */
(() => {
 'use strict';
 const path=location.pathname.replace(/\/+$/,'')||'/';
 if(!/^\/(?:events\/[^/]+|artists)?$/.test(path))return;
 let cfg;try{if(localStorage.getItem('vampa.backstage.preview.v1')!=='true')return;cfg=JSON.parse(localStorage.getItem('vampa.backstage.draft.v1')||'null')}catch{return}
 if(cfg?.version!==1)return;
 const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const str=(s,max)=>typeof s==='string'?s.slice(0,max):'';
 const main=document.querySelector('main');if(!main)return;
 const banner=document.createElement('aside');banner.style.cssText='position:relative;z-index:4;padding:12px 14px;border:1px solid #fa2962;background:#10090d;color:#f9ddc8;font:700 12px/1.5 monospace;margin:14px 0;overflow-wrap:anywhere';
 const label=document.createElement('span');const mode=['archive','upcoming','event-night','post-event'].includes(cfg.mode)?cfg.mode:'archive';label.textContent='LOCAL BACKSTAGE PREVIEW / '+mode.toUpperCase()+(cfg.announcement?' — '+str(cfg.announcement,240):'');
 const stop=document.createElement('button');stop.type='button';stop.textContent='STOP PREVIEW';stop.style.cssText='margin-left:12px;min-height:44px;background:#fa2962;color:#10090d;border:0;padding:8px;cursor:pointer';stop.onclick=()=>{try{localStorage.removeItem('vampa.backstage.preview.v1')}catch{}location.reload()};banner.append(label,stop);main.prepend(banner);
 const addLink=(mount,label,url)=>{const u=https(url);if(!u||!mount)return;const a=document.createElement('a');a.textContent=label;a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:inline-block;margin:8px 0;padding:10px;border:1px solid #fa2962;color:inherit';mount.append(a)};
 if(path==='/artists'){
  const slug=new URLSearchParams(location.search).get('artist');const profile=cfg.artists?.[slug];if(profile){const desc=document.querySelector('#profile-description');if(desc&&profile.bio)desc.textContent=str(profile.bio,1500);const mount=document.querySelector('#profile');addLink(mount,'ARTIST SOCIAL ↗',profile.social)}
  for(const a of document.querySelectorAll('.portrait-art')){const slug=a.dataset.artistSlug||new URL(a.href).searchParams.get('artist'),src=https(cfg.artists?.[slug]?.portrait);if(src){const img=document.createElement('img');img.src=src;img.alt='Artist portrait — draft';img.loading='lazy';img.referrerPolicy='no-referrer';a.append(img)}}
 }
 const slug=path.match(/^\/events\/([^/]+)$/)?.[1];const event=cfg.events?.[slug];if(event){const article=document.querySelector('article[data-event-group]');if(event.caption&&article){const p=document.createElement('p');p.textContent=str(event.caption,500);article.prepend(p)}const img=article?.querySelector('[data-poster] img'),src=https(event.artwork);if(img&&src){img.src=src;img.alt='Draft event artwork';img.referrerPolicy='no-referrer'}addLink(article,'APPROVED VIDEO ↗',event.video)}
})();

/* Load first-party music controls on public pages only. */
(() => {const p=location.pathname.replace(/\/+$/,'')||'/';if(!/^\/(?:events\/[^/]+|artists)?$/.test(p))return;if(!document.querySelector('script[src="/assets/vampa-music.js"]')&&!document.getElementById('vampa-music-control')){const s=document.createElement('script');s.src='/assets/vampa-music.js';document.head.append(s)}if(!window.VampaNavigation&&!document.querySelector('script[src="/assets/vampa-navigation.js"]')){const s=document.createElement('script');s.src='/assets/vampa-navigation.js';document.head.append(s)}})();
