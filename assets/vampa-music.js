/* VAMPA music: opt-in SoundCloud playback, one random cue per listening session. */
(() => {
 'use strict';
 const path=location.pathname.replace(/\/+$/,'')||'/';
 if(!/^\/(?:events\/[^/]+|artists)?$/.test(path)||document.getElementById('vampa-music-control'))return;
 const original='https://soundcloud.com/frekwenza-music/frekwenza-b2b-morris-vampa';
 let track=original,title='Frekwenza B2B Morris — VAMPA';
 try{if(localStorage.getItem('vampa.backstage.preview.v1')==='true'){const cfg=JSON.parse(localStorage.getItem('vampa.backstage.draft.v1')||'null');if(cfg?.features?.fm===false)return;const u=new URL(cfg?.fm?.url||original);if(u.protocol==='https:'&&u.hostname==='soundcloud.com'&&!u.username&&!u.password){track=u.href;title=cfg?.fm?.title||title}}}catch{}
 const key='vampa.music.session.v2';
 const cues=[.035,.075,.12,.16,.205,.25,.29,.335,.38,.425,.47,.515,.56,.605,.65,.695,.74,.785,.83,.88];
 let state={choice:null,cue:null,position:null,track,paused:false},widget=null,frame=null,generation=0,lastSaved=0,apiPromise=null,playing=false,ready=false;
 try{const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved?.track===track&&['yes','no'].includes(saved.choice))state={...state,...saved}}catch{}
 function persist(){try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}}
 function cue(){let pool=cues.filter(x=>x!==state.cue);return pool[Math.floor(Math.random()*pool.length)]}
 const css=document.createElement('style');css.dataset.vampaPersistent='true';css.textContent=`
 #vampa-music-dialog{width:min(92vw,450px);max-width:92vw;box-sizing:border-box;padding:28px;border:1px solid #fa2962;background:#10090d;color:#f9ddc8;font:15px/1.5 Arial,sans-serif;box-shadow:0 20px 70px #000b;z-index:10001}
 #vampa-music-dialog::backdrop{background:#080508bd;backdrop-filter:blur(4px)}
 #vampa-music-dialog h2{color:#fa2962;font:italic 900 clamp(32px,8vw,52px)/.95 Montserrat,Impact,Arial,sans-serif;letter-spacing:-.05em;margin:12px 0}
 #vampa-music-dialog p{margin:12px 0}
 #vampa-music-dialog .vm-kicker,#vampa-music-panel .vm-kicker{font:700 11px/1.5 monospace;letter-spacing:.12em;color:#ff829d}
 #vampa-music-dialog button,#vampa-music-panel button,#vampa-music-control{min-height:44px;border:1px solid #fa2962;border-radius:0;background:#10090d;color:#f9ddc8;font:700 12px monospace;padding:10px 14px;cursor:pointer}
 #vampa-music-dialog .vm-yes{background:#fa2962;color:#10090d}
 #vampa-music-dialog .vm-actions,#vampa-music-panel .vm-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
 #vampa-music-dialog .vm-actions button{flex:1}
 #vampa-music-control{position:fixed;right:14px;bottom:14px;z-index:1000;box-shadow:0 4px 16px #0008}
 #vampa-music-panel{position:fixed;bottom:68px;right:14px;width:min(365px,calc(100vw - 28px));max-height:calc(100dvh - 100px);overflow:auto;box-sizing:border-box;background:#10090d;color:#f9ddc8;border:1px solid #fa2962;padding:14px;z-index:1000;font:14px/1.4 Arial,sans-serif;box-shadow:0 12px 40px #0009}
 #vampa-music-panel iframe{display:block;width:100%;height:166px;border:0;margin-top:10px}
 #vampa-music-panel a{color:#ff829d;text-decoration:underline}
 #vampa-music-panel button:disabled{opacity:.5;cursor:default}
 #vampa-music-panel[hidden],#vampa-music-panel [hidden]{display:none!important}
 #vampa-music-dialog button:focus-visible,#vampa-music-panel button:focus-visible,#vampa-music-control:focus-visible{outline:2px solid #f9ddc8;outline-offset:3px}
 @media(max-width:520px){#vampa-music-control{right:10px;bottom:10px}#vampa-music-panel{right:10px;bottom:64px}}
 `;document.head.append(css);
 const button=(label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;return b};
 const control=button('♪ MUSIC OFF');control.id='vampa-music-control';control.setAttribute('aria-expanded','false');control.setAttribute('aria-controls','vampa-music-panel');
 const panel=document.createElement('section');panel.id='vampa-music-panel';panel.hidden=true;panel.setAttribute('aria-label','VAMPA music controls');
 const label=document.createElement('div');label.className='vm-kicker';label.textContent='VAMPA / THE SOUND';
 const name=document.createElement('p');name.textContent=title;
 const status=document.createElement('p');status.setAttribute('role','status');
 const mount=document.createElement('div');
 const actions=document.createElement('div');actions.className='vm-actions';
 const play=button('PLAY');const shuffle=button('NEW START');const off=button('MUSIC OFF');const close=button('CLOSE');
 actions.append(play,shuffle,off,close);
 const source=document.createElement('a');source.href=track;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Open on SoundCloud ↗';
 panel.append(label,name,status,mount,actions,source);document.body.append(control,panel);
 const dialog=document.createElement('dialog');dialog.id='vampa-music-dialog';dialog.setAttribute('aria-labelledby','vm-title');
 dialog.innerHTML='<div class="vm-kicker">VAMPA / SOUND ON?</div><h2 id="vm-title">FEEL THE<br>FREQUENCY.</h2><p>Would you like music while you explore VAMPA?</p><p style="font-size:12px">Music is streamed by SoundCloud. Choose No to browse silently without loading its player.</p>';
 const choices=document.createElement('div');choices.className='vm-actions';const yes=button('YES, MUSIC');yes.className='vm-yes';const no=button('NO, THANKS');choices.append(yes,no);dialog.append(choices);document.body.append(dialog);
 function showPanel(open){panel.hidden=!open;control.setAttribute('aria-expanded',String(open))}
 function sync(){control.textContent=playing?'♪ MUSIC ON':state.choice==='yes'?'♪ MUSIC PAUSED':'♪ MUSIC OFF';play.textContent=playing?'PAUSE':'PLAY';play.disabled=!ready;shuffle.disabled=!ready;off.disabled=state.choice!=='yes'}
 function loadApi(){if(window.SC?.Widget)return Promise.resolve(window.SC);if(apiPromise)return apiPromise;apiPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://w.soundcloud.com/player/api.js';s.async=true;s.onload=()=>window.SC?.Widget?resolve(window.SC):reject(Error('Player API unavailable'));s.onerror=()=>reject(Error('Player API unavailable'));document.head.append(s)}).catch(e=>{apiPromise=null;throw e});return apiPromise}
 function setStatus(s){status.textContent=s}
 function stop(){generation++;if(widget){try{widget.pause()}catch{}}widget=null;frame=null;mount.replaceChildren();playing=false;ready=false;sync()}
 function decline(){stop();state={choice:'no',cue:null,position:null,track,paused:false};persist();if(dialog.open)dialog.close();showPanel(false);sync()}
 function choose(){if(dialog.open)dialog.close();state={choice:'yes',cue:cue(),position:null,track,paused:false};persist();start(true)}
 function start(userInitiated=false){
   stop();const g=generation;setStatus('Connecting to SoundCloud…');sync();
   if(userInitiated)showPanel(true);
   loadApi().then(SC=>{
    if(g!==generation||state.choice!=='yes')return;
    frame=document.createElement('iframe');frame.title=title+' — SoundCloud player';frame.allow='autoplay';frame.referrerPolicy='strict-origin-when-cross-origin';frame.src='https://w.soundcloud.com/player/?url='+encodeURIComponent(track)+'&color=%23fa2962&auto_play=false&show_reposts=false&show_teaser=false&show_artwork=false';mount.append(frame);
    widget=SC.Widget(frame);const ev=SC.Widget.Events;let duration=0,target=null,pendingSeek=false;
    const valid=()=>g===generation&&state.choice==='yes';
    function seekRandom(resume){if(!valid()||!duration)return;target=resume&&Number.isFinite(state.position)&&state.position>0&&state.position<duration-1000?state.position:Math.floor(duration*(state.cue??cue()));pendingSeek=true;widget.seekTo(target);widget.setVolume(35);if(!state.paused)widget.play()}
    widget.bind(ev.READY,()=>{if(!valid())return;ready=true;sync();widget.getDuration(d=>{if(!valid())return;duration=Number(d)||0;if(!duration){setStatus('Duration unavailable. Use the SoundCloud player.');return}if(state.paused){target=Number.isFinite(state.position)?Math.min(state.position,duration-1000):Math.floor(duration*(state.cue??cue()));widget.seekTo(Math.max(0,target));setStatus('Music paused. Press Play to resume.')}else{seekRandom(true);setStatus('Starting at a random point. If playback is blocked, press Play.');setTimeout(()=>{if(valid()&&!playing&&!state.paused){showPanel(true);setStatus('Press Play if your browser blocks automatic playback.')}},1800)}})});
    widget.bind(ev.PLAY,()=>{if(!valid())return;playing=true;state.paused=false;persist();sync();setStatus('Playing '+title);if(pendingSeek&&target!==null){pendingSeek=false;widget.getPosition(p=>{if(valid()&&Math.abs(Number(p)-target)>2500)widget.seekTo(target)})}});
    widget.bind(ev.PAUSE,()=>{if(!valid())return;playing=false;state.paused=true;persist();sync();setStatus('Paused')});
    widget.bind(ev.PLAY_PROGRESS,e=>{if(!valid()||!Number.isFinite(e.currentPosition))return;state.position=e.currentPosition;if(Date.now()-lastSaved>1000){lastSaved=Date.now();persist()}});
    widget.bind(ev.SEEK,e=>{if(valid()&&Number.isFinite(e?.currentPosition)){state.position=e.currentPosition;persist()}});
    widget.bind(ev.FINISH,()=>{if(!valid())return;playing=false;state.paused=true;state.position=null;persist();sync();setStatus('Set finished. Choose New Start to listen again.')});
    widget.bind(ev.ERROR,()=>{if(valid()){setStatus('SoundCloud could not play this set. Open the original recording.');showPanel(true)}});
    shuffle.onclick=()=>{if(!valid()||!duration)return;state.cue=cue();state.position=null;state.paused=false;persist();seekRandom(false)};
   }).catch(()=>{if(g===generation){setStatus('SoundCloud player unavailable. Open the original recording.');showPanel(true)}});
 }
 yes.onclick=choose;no.onclick=decline;dialog.addEventListener('cancel',e=>{e.preventDefault();decline()});
 control.onclick=()=>{if(state.choice==='yes')showPanel(panel.hidden);else if(!dialog.open)dialog.showModal()};
 close.onclick=()=>showPanel(false);off.onclick=decline;
 play.onclick=()=>{if(!widget||!ready)return;if(playing)widget.pause();else{state.paused=false;persist();widget.play()}};
 document.addEventListener('click',e=>{if(!e.target.closest('[data-vampa-music]'))return;if(state.choice==='yes')showPanel(true);else if(!dialog.open)dialog.showModal()});
 window.addEventListener('pagehide',persist);
 if(state.choice==='yes')start();else if(state.choice===null&&typeof dialog.showModal==='function')dialog.showModal();
 sync();
})();
