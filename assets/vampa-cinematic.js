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
