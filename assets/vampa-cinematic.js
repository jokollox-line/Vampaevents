/* Native multi-page transitions and event atmospheres. */
(() => {
 'use strict';
 const root=document.documentElement,body=document.body;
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
 window.addEventListener('pageswap',e=>transition(e,e.activation?.entry?.url));
 window.addEventListener('pagereveal',e=>transition(e,window.navigation?.activation?.from?.url));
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
 let frame=0,point=null;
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
 if(motion.addEventListener)motion.addEventListener('change',sync);else motion.addListener(sync);
 document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(e.key===key)sync()});
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});
 hero.addEventListener('pointermove',e=>{if(paused()||!fine.matches||e.pointerType!=='mouse')return;point={x:e.clientX/Math.max(1,innerWidth)*100,y:e.clientY/Math.max(1,innerHeight)*100};queue()},{passive:true});
 hero.addEventListener('pointerleave',()=>{point=null;body.style.removeProperty('--vx-px');body.style.removeProperty('--vx-py')});
 sync();
})();

/* Phase 05–06: connect public archive pages to artist files and FM. */
(() => {
 'use strict';
 const artistSlugs={'billy hills':'billy-hills','dicentra':'dicentra','frekwenza':'frekwenza','guy j':'guy-j','mari mars':'mari-mars','morris':'morris','n00m1':'n00m1','naomi baldacchino':'naomi-baldacchino','nettta':'nettta','thibo':'thibo','two girls one mom':'two-girls-one-mom','velveteen':'velveteen'};
 const main=document.querySelector('main.zine,article[data-event-group]');
 if(!main)return;
 const link=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=label;return a};
 const artistLink=name=>{const slug=artistSlugs[name.trim().toLowerCase()];return slug?link('/artists/?artist='+slug,name):document.createTextNode(name)};
 const styles=document.createElement('style');styles.textContent='.vx-discovery{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.vx-discovery a{display:inline-flex;align-items:center;min-height:44px;padding:8px 12px;border:1px solid #fa2962;font:700 11px/1.3 monospace;color:#f9ddc8;background:#10090d;text-decoration:none}.vx-discovery a:hover,.vx-discovery a:focus-visible{background:#fa2962;color:#10090d}.vx-artist-link{text-decoration:underline;text-underline-offset:3px}.vx-artist-link:hover,.vx-artist-link:focus-visible{color:#ff829d}.vx-event .lineup a{color:inherit}.vx-event .lineup a:focus-visible{outline:2px solid #fa2962;outline-offset:3px}';document.head.append(styles);
 const discover=document.createElement('nav');discover.className='vx-discovery';discover.setAttribute('aria-label','Explore VAMPA culture');discover.append(link('/artists/','EXPLORE ARTISTS ↗'),link('/fm/','VAMPA FM ↗'));
 const home=main.querySelector('.artisttext');
 if(home){home.append(discover);main.querySelectorAll('.artistrow b').forEach(b=>{const a=artistLink(b.textContent);if(a.nodeType===1){a.className='vx-artist-link';b.replaceChildren(a)}})}
 else {const lineup=main.querySelector('.lineup');if(lineup){lineup.after(discover);lineup.querySelectorAll('li').forEach(li=>{const parts=li.textContent.split(/(\s+×\s+)/);li.replaceChildren(...parts.map(p=>{const a=artistLink(p);if(a.nodeType===1)a.className='vx-artist-link';return a}))})}else main.append(discover)}
 const nav=document.querySelector('header nav');if(nav&&!nav.querySelector('a[href="/fm/"]')){const a=link('/fm/','FM');nav.append(a)}
})();

/* Phase 07–08: connect the broadcast and print archive to the public site. */
(() => {
 const links=[['/tv/','TV','VAMPA TV ↗'],['/posters/','POSTERS','POSTER ARCHIVE ↗']];
 const make=(path,label)=>{const a=document.createElement('a');a.href=path;a.textContent=label;return a};
 const discovery=document.querySelector('.vx-discovery');
 const nav=document.querySelector('header nav');
 for(const [path,label,full] of links){if(discovery&&!discovery.querySelector('a[href="'+path+'"]'))discovery.append(make(path,full));if(nav&&!nav.querySelector('a[href="'+path+'"]'))nav.append(make(path,label))}
})();

/* Phase 09–10: optional local-only night mode and signal discoveries. */
(() => {
 'use strict';
 const root=document.documentElement,body=document.body,modeKey='vampa.afterdark',signalKey='vampa.signals.v1';
 const path=location.pathname.replace(/\/+$/,'')||'/';
 const isPublic=path==='/'||/^\/(events\/[^/]+|artists|fm|tv|posters|after-dark|signal)$/.test(path);
 if(!isPublic)return;
 const ids=['eye','sound','screen','print'];
 const readMode=()=>{try{return localStorage.getItem(modeKey)==='true'}catch{return false}};
 const readSignals=()=>{try{const a=JSON.parse(localStorage.getItem(signalKey)||'[]');return Array.isArray(a)?ids.filter(id=>a.includes(id)):[]}catch{return []}};
 const css=document.createElement('style');css.textContent='.vampa-night-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0;padding:12px 0;border-top:1px solid #fa296266;position:relative;z-index:2}.vampa-night-tools a,.vampa-night-tools button{display:inline-flex;align-items:center;min-height:44px;background:#10090d;color:#f9ddc8;padding:8px 12px;border:1px solid #96717c;font:700 11px/1.3 monospace;text-decoration:none;cursor:pointer}.vampa-night-tools :is(a,button):hover,.vampa-night-tools :is(a,button):focus-visible{color:#10090d;background:#fa2962;border-color:#fa2962}.vampa-night-tools button:disabled{opacity:.7;cursor:default}.vampa-night-tools .signal-mark{letter-spacing:.13em;border-style:dashed}.vampa-night-tools .signal-status{font:12px/1.4 monospace;color:#f9ddc8;flex-basis:100%}html.vampa-afterdark body{background-color:#0b060d;background-blend-mode:multiply}html.vampa-afterdark .vampa-night-tools{border-color:#fa2962}html.vampa-afterdark .vampa-night-tools [aria-pressed=true]{background:#fa2962;color:#10090d}html.vampa-afterdark body.vx-ready{--vx-accent:#a91c4c;--vx-intensity:.18}';document.head.append(css);
 const tools=document.createElement('div');tools.className='vampa-night-tools';tools.setAttribute('role','group');tools.setAttribute('aria-label','After Dark and discoveries');
 const a=(href,text)=>{const x=document.createElement('a');x.href=href;x.textContent=text;return x};
 const b=text=>{const x=document.createElement('button');x.type='button';x.textContent=text;return x};
 const mode=b('AFTER DARK');const log=a('/signal/','SIGNALS');
 if(path!=='/after-dark')tools.append(a('/after-dark/','AFTER DARK ↗'),mode);
 if(path!=='/signal')tools.append(log);
 const signalByPath={'/':'eye','/fm':'sound','/tv':'screen','/posters':'print'};
 const signal=signalByPath[path];let marker=null;
 const status=document.createElement('span');status.className='signal-status';status.setAttribute('role','status');status.hidden=true;
 if(signal){marker=b('◉ / SIGNAL');marker.className='signal-mark';marker.setAttribute('aria-label','Collect hidden '+signal+' signal');tools.append(marker,status)}
 const mount=document.querySelector('footer')||document.querySelector('main');if(mount)mount.append(tools);
 function syncMode(enabled=readMode()){root.classList.toggle('vampa-afterdark',enabled);mode.textContent=enabled?'NIGHT MODE ON':'NIGHT MODE OFF';mode.setAttribute('aria-pressed',String(enabled))}
 function syncSignals(){const found=readSignals();log.textContent='SIGNALS '+found.length+'/4 ↗';if(marker){marker.disabled=found.includes(signal);marker.textContent=marker.disabled?'✓ / SIGNAL FOUND':'◉ / SIGNAL';marker.setAttribute('aria-label',marker.disabled?signal+' signal collected':'Collect hidden '+signal+' signal')}}
 mode.onclick=()=>{const next=!root.classList.contains('vampa-afterdark');try{localStorage.setItem(modeKey,String(next))}catch{}syncMode(next)};
 if(marker)marker.onclick=()=>{const found=readSignals();if(found.includes(signal))return;try{localStorage.setItem(signalKey,JSON.stringify([...found,signal]));status.textContent='Signal collected. Open the signal log to see your progress.';syncSignals()}catch{status.textContent='This browser is not allowing local progress storage.'}status.hidden=false};
 window.addEventListener('pageshow',()=>{syncMode();syncSignals()});window.addEventListener('storage',e=>{if(e.key===modeKey||e.key===null)syncMode();if(e.key===signalKey||e.key===null)syncSignals()});
 syncMode();syncSignals();
})();

/* Phase 11: explicit local preview; never fetch or publish draft settings. */
(() => {
 'use strict';
 const path=location.pathname.replace(/\/+$/,'')||'/';
 if(!/^\/(?:events\/[^/]+|artists|fm|tv|posters|after-dark|signal)?$/.test(path))return;
 let cfg;try{if(localStorage.getItem('vampa.backstage.preview.v1')!=='true')return;cfg=JSON.parse(localStorage.getItem('vampa.backstage.draft.v1')||'null')}catch{return}
 if(cfg?.version!==1)return;
 const https=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 const str=(s,max)=>typeof s==='string'?s.slice(0,max):'';
 const main=document.querySelector('main');if(!main)return;
 const banner=document.createElement('aside');banner.style.cssText='position:relative;z-index:4;padding:12px 14px;border:1px solid #fa2962;background:#10090d;color:#f9ddc8;font:700 12px/1.5 monospace;margin:14px 0;overflow-wrap:anywhere';
 const label=document.createElement('span');const mode=['archive','upcoming','event-night','post-event'].includes(cfg.mode)?cfg.mode:'archive';label.textContent='LOCAL BACKSTAGE PREVIEW / '+mode.toUpperCase()+(cfg.announcement?' — '+str(cfg.announcement,240):'');
 const stop=document.createElement('button');stop.type='button';stop.textContent='STOP PREVIEW';stop.style.cssText='margin-left:12px;min-height:44px;background:#fa2962;color:#10090d;border:0;padding:8px;cursor:pointer';stop.onclick=()=>{try{localStorage.removeItem('vampa.backstage.preview.v1')}catch{}location.reload()};banner.append(label,stop);main.prepend(banner);
 const links={'fm':'/fm/','tv':'/tv/','posters':'/posters/','afterDark':'/after-dark/','signals':'/signal/'};
 for(const [k,p] of Object.entries(links)){if(cfg.features?.[k]===false)for(const a of document.querySelectorAll('a[href]')){try{if(new URL(a.href).origin===location.origin&&new URL(a.href).pathname===p)a.hidden=true}catch{}}}
 if(cfg.features?.signals===false)document.querySelectorAll('.signal-mark').forEach(x=>x.hidden=true);
 const addLink=(mount,label,url)=>{const u=https(url);if(!u||!mount)return;const a=document.createElement('a');a.textContent=label;a.href=u;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:inline-block;margin:8px 0;padding:10px;border:1px solid #fa2962;color:inherit';mount.append(a)};
 if(path==='/artists'){
  const slug=new URLSearchParams(location.search).get('artist');const profile=cfg.artists?.[slug];if(profile){const desc=document.querySelector('#profile-description');if(desc&&profile.bio)desc.textContent=str(profile.bio,1500);const mount=document.querySelector('#profile');addLink(mount,'ARTIST SOCIAL ↗',profile.social)}
  for(const a of document.querySelectorAll('.portrait-art')){const slug=new URL(a.href).searchParams.get('artist'),src=https(cfg.artists?.[slug]?.portrait);if(src){const img=document.createElement('img');img.src=src;img.alt='Artist portrait — draft';img.loading='lazy';img.referrerPolicy='no-referrer';a.append(img)}}
 }
 if(path==='/fm'&&cfg.fm?.title){const p=document.createElement('p');p.textContent='FEATURED MIX / '+str(cfg.fm.title,180);main.append(p);addLink(main,'LISTEN TO FEATURED MIX ↗',cfg.fm.url)}
 const slug=path.match(/^\/events\/([^/]+)$/)?.[1];const event=cfg.events?.[slug];if(event){const article=document.querySelector('article[data-event-group]');if(event.caption&&article){const p=document.createElement('p');p.textContent=str(event.caption,500);article.prepend(p)}const img=article?.querySelector('[data-poster] img'),src=https(event.artwork);if(img&&src){img.src=src;img.alt='Draft event artwork';img.referrerPolicy='no-referrer'}addLink(article,'APPROVED VIDEO ↗',event.video)}
})();
