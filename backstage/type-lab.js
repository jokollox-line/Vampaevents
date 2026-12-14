(()=>{
"use strict";
const $=id=>document.getElementById(id), canvas=$("labCanvas"), status=$("labStatus"), fontStatus=$("labFontStatus");
if(!canvas)return;
let face=null,loaded=false,started=false,raf=0,rendered=false,loadGeneration=0;
const family="VampaLabFont", presets={gold:["#a82704","#ffda61","#5a1605","#ff5514"],pink:["#830b58","#ffb5eb","#41072d","#ff267e"],blue:["#13237b","#b1eeff","#080d35","#398aff"],silver:["#38414f","#f4f8ff","#20232e","#a3b8ff"],red:["#640009","#ffb066","#24060a","#ff2c24"]};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const number=(id,lo,hi)=>{const v=Number($(id).value);return clamp(Number.isFinite(v)?v:lo,lo,hi)};
function db(){return new Promise((ok,fail)=>{const req=indexedDB.open("vampa-type-lab",1);req.onupgradeneeded=()=>req.result.createObjectStore("fonts");req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)})}
async function stored(mode,value){const d=await db();return new Promise((ok,fail)=>{const tx=d.transaction("fonts",mode==="get"?"readonly":"readwrite");const s=tx.objectStore("fonts");const req=mode==="get"?s.get("inferno"):mode==="put"?s.put(value,"inferno"):s.delete("inferno");tx.oncomplete=()=>{d.close();ok(req.result)};tx.onerror=()=>{d.close();fail(tx.error)};tx.onabort=()=>{d.close();fail(tx.error)}})}
function enable(v){rendered=v;$("labExport").disabled=!v;$("labCopy").disabled=!v}
async function loadFont(buffer,name,persist=false){const gen=++loadGeneration;enable(false);try{const next=new FontFace(family,buffer);await next.load();if(gen!==loadGeneration)return;if(face)document.fonts.delete(face);document.fonts.add(next);face=next;loaded=true;fontStatus.textContent="Loaded: "+name;status.textContent="Ready. Artwork is generated locally.";if(persist)try{await stored("put",{buffer,name})}catch{fontStatus.textContent+=" · browser storage unavailable; reload manually next time."}schedule()}catch{if(gen!==loadGeneration)return;fontStatus.textContent="Font could not be loaded. Select a valid TTF, OTF or WOFF file.";if(loaded)schedule()}}
$("labFont").addEventListener("change",async()=>{const f=$("labFont").files[0];if(!f)return;if(f.size>10*1024*1024){fontStatus.textContent="Choose a font under 10 MB.";return}try{await loadFont(await f.arrayBuffer(),f.name,true)}catch{fontStatus.textContent="Could not read the file."}});
$("labForget").onclick=async()=>{++loadGeneration;if(face)document.fonts.delete(face);face=null;loaded=false;enable(false);canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);$("labFont").value="";try{await stored("delete")}catch{}fontStatus.textContent="Choose your font file once; it is saved only in this browser.";status.textContent="Load your font to enable export."};
function makeCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
function render(){
 for(const [id,suffix] of [["labSize","px"],["labSpacing","px"],["labLine","%"],["labStroke","px"],["labGlow","px"],["labShadow","px"]])$(id+"Val").textContent=$(id).value+suffix;
 $("labCustom").hidden=$("labFormat").value!=="custom";
 if(!loaded)return;
 enable(false);
 const raw=$("labCaps").checked?$("labText").value.toUpperCase():$("labText").value;
 if(!raw.trim()){canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);status.textContent="Enter text.";return}
 try{
 const lines=raw.split(/\r?\n/).slice(0,12), size=number("labSize",40,600), spacing=number("labSpacing",-10,50), lineHeight=size*number("labLine",70,180)/100;
 const stroke=number("labStroke",0,16),glow=number("labGlow",0,60),shadow=number("labShadow",0,50);
 const measure=makeCanvas(1,1).getContext("2d");measure.font=size+"px "+family;measure.textBaseline="alphabetic";
 const info=lines.map((line,i)=>{let x=0,min=0,max=0,top=0,bottom=0;const glyphs=Array.from(line);const positions=glyphs.map((g,j)=>{const m=measure.measureText(g),p={g,x};min=Math.min(min,x-(m.actualBoundingBoxLeft||0));max=Math.max(max,x+(m.actualBoundingBoxRight||m.width));top=Math.max(top,m.actualBoundingBoxAscent||0);bottom=Math.max(bottom,m.actualBoundingBoxDescent||0);x+=m.width+(j<glyphs.length-1?spacing:0);return p});return {positions,min,max:Math.max(max,x),top,bottom,baseline:i*lineHeight}});
 const width=Math.max(1,...info.map(l=>l.max-l.min)),minY=Math.min(...info.map(l=>l.baseline-l.top)),maxY=Math.max(...info.map(l=>l.baseline+l.bottom)),height=Math.max(1,maxY-minY);
 const padding=Math.ceil(Math.max(24,stroke+glow*2+shadow+10)),tightW=Math.ceil(width+2*padding),tightH=Math.ceil(height+2*padding);
 let w=tightW,h=tightH,format=$("labFormat").value;
 if(format==="custom"){w=number("labW",128,4096);h=number("labH",128,4096)}else if(format!=="tight"){[w,h]=format.split("x").map(Number)}
 let scale=Math.min(1,w/tightW,h/tightH,4096/w,4096/h);
 if(format==="tight"){w=Math.max(1,Math.floor(w*scale));h=Math.max(1,Math.floor(h*scale))}
 w=Math.round(w);h=Math.round(h);canvas.width=w;canvas.height=h;
 const ink=makeCanvas(w,h),ic=ink.getContext("2d");ic.translate(w/2,h/2);ic.scale(scale,scale);ic.font=size+"px "+family;ic.textBaseline="alphabetic";ic.fillStyle="#fff";const y0=-(minY+maxY)/2;
 for(const l of info){const x0=-(l.min+l.max)/2;for(const p of l.positions)ic.fillText(p.g,x0+p.x,y0+l.baseline)}
 const tint=color=>{const c=makeCanvas(w,h),x=c.getContext("2d");x.drawImage(ink,0,0);x.globalCompositeOperation="source-in";x.fillStyle=color;x.fillRect(0,0,w,h);return c};
 const ctx=canvas.getContext("2d");if(!$("labTransparent").checked){ctx.fillStyle=$("labBgColor").value;ctx.fillRect(0,0,w,h)}
 if(shadow){ctx.globalAlpha=.72;ctx.drawImage(tint("#090308"),Math.round(shadow*scale*.65),Math.round(shadow*scale));ctx.globalAlpha=1}
 if(glow){ctx.save();ctx.shadowColor=$("labGlowColor").value;ctx.shadowBlur=glow*scale;ctx.drawImage(ink,0,0);ctx.restore()}
 if(stroke){const outline=tint($("labStrokeColor").value),radius=stroke*scale;for(let i=0;i<24;i++){let a=i*Math.PI/12;ctx.drawImage(outline,Math.cos(a)*radius,Math.sin(a)*radius)}}
 let style=$("labPreset").value;
 if(style==="native")ctx.drawImage(ink,0,0);else if(style==="solid")ctx.drawImage(tint($("labColor").value),0,0);else{
 const g=ctx.createLinearGradient(0,Math.max(0,(h-height*scale)/2),0,Math.min(h,(h+height*scale)/2));const a=$("labColor").value,b=$("labColor2").value;g.addColorStop(0,b);g.addColorStop(.28,a);if(style==="gradient"){g.addColorStop(1,a)}else{g.addColorStop(.47,a);g.addColorStop(.51,b);g.addColorStop(.7,a);g.addColorStop(1,b)}ctx.drawImage(tint(g),0,0)}
 $("labDimensions").textContent=w+" × "+h+" px";status.textContent=scale<.999?"Ready · scaled to fit the selected canvas.":"Ready · PNG export matches this preview.";enable(true)
 }catch(e){status.textContent="Could not render. Try shorter text or a smaller canvas.";enable(false)}
}
$("labPreset").onchange=()=>{const p=presets[$("labPreset").value];if(p){["labColor","labColor2","labStrokeColor","labGlowColor"].forEach((id,i)=>$(id).value=p[i])}schedule()};
document.querySelectorAll("#type-lab input:not([type=file]),#type-lab textarea,#type-lab select:not(#labPreset)").forEach(e=>{e.addEventListener("input",schedule);e.addEventListener("change",schedule)});
function png(){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("PNG export failed")),"image/png"))}
$("labExport").onclick=async()=>{if(!rendered)return;try{const b=await png(),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download=($("labText").value.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,70)||"vampa-type")+".png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status.textContent="PNG exported."}catch{status.textContent="Export failed. Try a smaller canvas."}};
$("labCopy").onclick=async()=>{if(!rendered)return;try{if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("unsupported");await navigator.clipboard.write([new ClipboardItem({"image/png":png()})]);status.textContent="Image copied. Paste into a compatible editor."}catch{status.textContent="Image clipboard is unavailable here. Download PNG instead."}};
window.openVampaTypeLab=async()=>{if(started){schedule();return}started=true;try{const item=await stored("get");if(item?.buffer){await loadFont(item.buffer,item.name);return}}catch{}try{const next=new FontFace(family,'local("Inferno Arcade Color Regular"), local("InfernoArcadeColor-Regular")');await next.load();if(!loaded){document.fonts.add(next);face=next;loaded=true;fontStatus.textContent="Using locally installed Inferno Arcade Color.";schedule()}}catch{schedule()}};
})();