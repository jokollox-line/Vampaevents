/* VAMPA 2.0 motion controller — no dependencies or audio autoplay. */
(() => {
  'use strict';
  const root=document.documentElement, body=document.body, main=document.querySelector('main.zine');
  if(!main || body.classList.contains('vx-ready')) return;
  const scope=new AbortController();(window.VampaPageCleanup ||= []).push(()=>scope.abort());
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const storageKey='vampa.motion.paused';
  let preference=false, frame=0, pointer=null;(window.VampaPageCleanup ||= []).push(()=>{if(frame)cancelAnimationFrame(frame)});
  try { preference=localStorage.getItem(storageKey)==='true'; } catch {}
  const active=()=>!preference&&!reduced.matches&&!document.hidden;
  const palettes={'two-girls-one-mom':'#f82d83','n00m1':'#d72536','nettta':'#f65a31','vampa-launch':'#ff652d'};
  const cards=[...main.querySelectorAll('.event')];
  const controls=document.createElement('div');controls.className='vx-controls';
  const toggle=document.createElement('button');toggle.type='button';toggle.className='vx-motion-toggle';
  controls.append(toggle);main.append(controls);
  const resetCard=card=>{card.style.removeProperty('--vx-rx');card.style.removeProperty('--vx-ry');card.style.removeProperty('--vx-card-x');card.style.removeProperty('--vx-card-y');};
  function reset(){
    root.style.removeProperty('--vx-x');root.style.removeProperty('--vx-y');
    root.style.removeProperty('--vx-accent');root.style.removeProperty('--vx-intensity');
    cards.forEach(resetCard);
  }
  function sync(){
    const paused=preference||reduced.matches;
    body.classList.toggle('vx-paused',paused);
    body.classList.toggle('vx-hidden',document.hidden);
    toggle.textContent=reduced.matches?'MOTION OFF · SYSTEM':paused?'MOTION OFF · ENABLE':'MOTION ON · PAUSE';
    toggle.setAttribute('aria-pressed',String(!paused));
    toggle.setAttribute('aria-label',reduced.matches?'Motion disabled by system preference':'Toggle ambient visual motion');
    toggle.disabled=reduced.matches;
    if(!active()){if(frame) cancelAnimationFrame(frame);frame=0;pointer=null;reset();}
  }
  toggle.addEventListener('click',()=>{preference=!preference;try{localStorage.setItem(storageKey,String(preference));}catch{}sync();});
  const listen=(query,handler)=>{if(query.addEventListener)query.addEventListener('change',handler,{signal:scope.signal});else {query.addListener(handler);(window.VampaPageCleanup ||= []).push(()=>query.removeListener(handler))}};
  listen(reduced,sync);listen(fine,reset);document.addEventListener('visibilitychange',sync,{signal:scope.signal});
  body.classList.add('vx-ready');sync();
  function paint(){
    frame=0;if(scope.signal.aborted||!active()||!fine.matches||!pointer)return;
    const {x,y,card}=pointer;
    root.style.setProperty('--vx-x',Math.round(x/Math.max(1,innerWidth)*100)+'%');
    root.style.setProperty('--vx-y',Math.round(y/Math.max(1,innerHeight)*100)+'%');
    if(card){
      const r=card.getBoundingClientRect();const nx=Math.max(0,Math.min(1,(x-r.left)/r.width)),ny=Math.max(0,Math.min(1,(y-r.top)/r.height));
      card.style.setProperty('--vx-rx',((.5-ny)*4).toFixed(2)+'deg');
      card.style.setProperty('--vx-ry',((nx-.5)*5).toFixed(2)+'deg');
      card.style.setProperty('--vx-card-x',(nx*100).toFixed(0)+'%');card.style.setProperty('--vx-card-y',(ny*100).toFixed(0)+'%');
    }
  }
  main.addEventListener('pointermove',e=>{if(!active()||!fine.matches||e.pointerType!=='mouse')return;pointer={x:e.clientX,y:e.clientY,card:e.target.closest('.event')};if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
  main.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;pointer=null;reset();});
  function preview(card){
    if(!active())return;
    const slug=new URL(card.href,location.href).pathname.split('/').filter(Boolean).pop();
    root.style.setProperty('--vx-accent',palettes[slug]||'#fa2962');
    root.style.setProperty('--vx-intensity','.23');
  }
  function clear(card){
    if(scope.signal.aborted)return;if(pointer?.card===card)pointer={...pointer,card:null};
    resetCard(card);
    if(!card.matches(':hover,:focus-within')){root.style.removeProperty('--vx-accent');root.style.removeProperty('--vx-intensity');}
  }
  cards.forEach(card=>{
    card.addEventListener('pointerenter',e=>{if(fine.matches&&e.pointerType==='mouse')preview(card);});
    card.addEventListener('pointerleave',()=>clear(card));
    card.addEventListener('focusin',()=>preview(card));
    card.addEventListener('focusout',()=>requestAnimationFrame(()=>clear(card)));
  });
})();
