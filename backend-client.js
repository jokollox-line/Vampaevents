window.VampaAPI=(()=>{
const c=window.VAMPA_CONFIG||{}, base=String(c.url||"").replace(/\/$/,"");
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)&&!!c.key&&!String(c.key).startsWith("sb_secret_");
async function request(path,{method="GET",body,token,headers={}}={}){
 if(!ready)throw Error("VAMPA backend is not configured.");
 const h={apikey:c.key,...headers};if(token)h.Authorization="Bearer "+token;
 if(body!==undefined&&!(body instanceof Blob)){h["Content-Type"]="application/json";body=JSON.stringify(body)}
 if(body instanceof Blob)h["Content-Type"]=body.type;
 const r=await fetch(base+path,{method,headers:h,body,cache:"no-store"});
 if(!r.ok){const e=Error("Request failed ("+r.status+").");e.status=r.status;throw e}
 const t=await r.text();return t?JSON.parse(t):null;
}
return {ready,request,analyticsEnabled:c.analyticsEnabled===true,mediaUrl:p=>base+"/storage/v1/object/public/vampa-media/"+p.split("/").map(encodeURIComponent).join("/")};
})();