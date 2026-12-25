const fs=require('fs'),c=require('crypto'),{chromium}=require('playwright');const P=process.argv[2]+'/';const DIR=process.env.BABA_DIR||'/home/user/BABA-Infection',pwf=DIR+'/mot-de-passe.txt';
const APP={baba:{nom:'BABA',html:'BABA-Infection.html',lettre:'B',fond:'#b5577e',cle:'baba_cle',cache:'baba-v1'},flashcards:{nom:'Sensei',html:'Flashcards.html',lettre:'S',fond:'#3f78b8',svg:'<rect width="512" height="512" fill="#ece4f8"/><path d="M250 120 q-60 -20 -92 30 q-52 14 -44 70 q-30 40 0 80 q-4 60 56 70 q36 40 80 14z" fill="#7a5fa0"/><path d="M262 120 q60 -20 92 30 q52 14 44 70 q30 40 0 80 q4 60 -56 70 q-36 40 -80 14z" fill="#9c84c2"/><path d="M300 190 l-38 62 h40 l-34 70" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>',cle:'flashcards_cle',cache:'flashcards-v1'}}[process.argv[3]||'baba'];
const abc='abcdefghjkmnpqrstuvwxyz23456789';
const deja=fs.existsSync(P+'data.json')&&JSON.parse(fs.readFileSync(P+'data.json'));
if(deja&&!fs.existsSync(pwf)){console.error('Mot de passe manquant : rien n’est modifié.');process.exit(1)}
if(!fs.existsSync(pwf))fs.writeFileSync(pwf,Array.from({length:4},()=>Array.from({length:4},()=>abc[c.randomInt(abc.length)]).join('')).join('-')+'\n',{mode:0o600});
const pw=fs.readFileSync(pwf,'utf8').trim();
// ne jamais changer de mot de passe par erreur : il doit ouvrir la version actuelle
if(deja)try{const b=Buffer.from(deja.ct,'base64'),d=c.createDecipheriv('aes-256-gcm',c.pbkdf2Sync(pw,Buffer.from(deja.salt,'base64'),deja.n,32,'sha256'),Buffer.from(deja.iv,'base64'));d.setAuthTag(b.subarray(-16));d.update(b.subarray(0,-16));d.final()}catch(e){console.error('Mot de passe différent de la version en ligne : rien n’est modifié.');process.exit(1)}
// même sel d'une version à l'autre : l'appareil déjà déverrouillé le reste
const salt=fs.existsSync(P+'data.json')?Buffer.from(JSON.parse(fs.readFileSync(P+'data.json')).salt,'base64'):c.randomBytes(16);
const N=600000,key=c.pbkdf2Sync(pw,salt,N,32,'sha256'),iv=c.randomBytes(12);
const tags=`<meta name="robots" content="noindex,nofollow"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${APP.nom}"><meta name="apple-mobile-web-app-status-bar-style" content="default"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png">`;
const html=fs.readFileSync(DIR+'/'+APP.html,'utf8').replace('<head>','<head>'+tags);
/* iconographie : chaque image citée par la page ("img":"img/<empreinte>.jpg") devient <site>/img/<empreinte>.bin
   (iv de 12 octets, puis AES-256-GCM avec la clé de la page ; le nom du fichier est lié au contenu comme donnée associée,
   donc un .bin renommé ou échangé est refusé). Une image déjà chiffrée avec cette clé n'est pas refaite, sauf si le JPEG
   fourni sous le même nom est différent ;
   les .bin qui ne servent plus sont retirés. Jamais d'image en clair dans le dossier publié. */
{const SRC=process.argv[4],DI=P+'img/',need=[...new Set([...html.matchAll(/"img":"img\/([0-9a-f]{8,64})\.jpg"/g)].map(m=>m[1]))];
const jpg=h=>SRC&&fs.existsSync(SRC+'/'+h+'.jpg')?fs.readFileSync(SRC+'/'+h+'.jpg'):null;
const bon=h=>{try{const b=fs.readFileSync(DI+h+'.bin'),d=c.createDecipheriv('aes-256-gcm',key,b.subarray(0,12));d.setAAD(Buffer.from(h));d.setAuthTag(b.subarray(-16));const p=Buffer.concat([d.update(b.subarray(12,-16)),d.final()]),j=jpg(h);return p[0]===0xff&&p[1]===0xd8&&(!j||j.equals(p))}catch(e){return false}};
const faire=need.filter(h=>!(fs.existsSync(DI+h+'.bin')&&bon(h))),manque=faire.filter(h=>!jpg(h));
if(manque.length){console.error('Images manquantes ('+manque.length+') : '+manque.slice(0,8).map(h=>h+'.jpg').join(', ')+(manque.length>8?'…':'')+'. Donner le dossier d’images en dernier argument : rien n’est modifié.');process.exit(1)}
for(const h of faire){const j=fs.readFileSync(SRC+'/'+h+'.jpg');if(!(j[0]===0xff&&j[1]===0xd8)){console.error('Pas un JPEG : '+h+'.jpg ; rien n’est modifié.');process.exit(1)}}
if(need.length)fs.mkdirSync(DI,{recursive:true});
for(const h of faire){const v=c.randomBytes(12),x=c.createCipheriv('aes-256-gcm',key,v);x.setAAD(Buffer.from(h));fs.writeFileSync(DI+h+'.bin',Buffer.concat([v,x.update(fs.readFileSync(SRC+'/'+h+'.jpg')),x.final(),x.getAuthTag()]))}
let ote=0;if(fs.existsSync(DI)){for(const f of fs.readdirSync(DI))if(!need.includes(f.replace(/\.bin$/,''))||!f.endsWith('.bin')){fs.rmSync(DI+f,{recursive:true,force:true});ote++}if(!need.length)fs.rmSync(DI,{recursive:true,force:true})}
if(need.length||ote)console.log('images : '+need.length+' dans la page, '+faire.length+' chiffrées, '+(need.length-faire.length)+' inchangées, '+ote+' retirées')}
const e=c.createCipheriv('aes-256-gcm',key,iv);const ct=Buffer.concat([e.update(html,'utf8'),e.final(),e.getAuthTag()]);
fs.writeFileSync(P+'data.json',JSON.stringify({salt:salt.toString('base64'),n:N,iv:iv.toString('base64'),ct:ct.toString('base64')}));
fs.writeFileSync(P+'manifest.webmanifest',JSON.stringify({name:APP.nom,short_name:APP.nom,lang:'fr',start_url:'./',scope:'./',display:'standalone',background_color:'#ffffff',theme_color:'#ffffff',icons:[180,512].map(s=>({src:`icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png'}))}));
if(APP.nom==='BABA')fs.writeFileSync(P+'.nojekyll','');
fs.writeFileSync(P+'sw.js',`const C='${APP.cache}',F=['./','data.json','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
/* images chiffrées : leur nom est l'empreinte du contenu, donc le cache d'abord. Une mise en cache qui échoue
   (stockage plein) ne doit jamais faire échouer la réponse. */
if(/\\/img\\/[0-9a-f]+\\.bin$/.test(new URL(r.url).pathname)){e.respondWith(caches.open(C).then(k=>k.match(r).then(o=>o||fetch(r).then(x=>{if(x.ok)k.put(r,x.clone()).catch(()=>{});return x}))));return}
const net=fetch(r,{cache:'no-cache'}).then(async x=>{if(x.ok){const k=x.clone();try{await(await caches.open(C)).put(r,k)}catch(e){}}return x});
e.waitUntil(net.catch(()=>{}));
e.respondWith((async()=>{const old=await(await caches.open(C)).match(r,{ignoreSearch:true});if(!old)return net;
return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),new Promise(k=>setTimeout(()=>k(old),3000))])})())});
`);
fs.writeFileSync(P+'index.html',`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${tags}<title>${APP.nom}</title>
<style>[hidden]{display:none!important}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;font:17px -apple-system,system-ui,sans-serif;color:#1d2731;background:#fff}form{width:min(320px,86vw);display:grid;gap:14px}h1{margin:0;font-size:28px}input,button{font:inherit;padding:13px 14px;border-radius:12px;border:1px solid #cfd6de;box-sizing:border-box;width:100%}button{background:${APP.fond};color:#fff;border:0;font-weight:600}p{margin:0;color:#7a2142;min-height:1.4em}</style></head>
<body><form id="f" hidden><h1>${APP.nom}</h1><label for="p">Mot de passe</label><input id="p" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" required><button id="b">Ouvrir</button><p id="m" role="alert"></p></form>
<script>(async()=>{
const K='${APP.cle}',f=document.getElementById('f'),m=document.getElementById('m'),b=document.getElementById('b');
const un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
f.onsubmit=e=>e.preventDefault();
let d;try{d=await(await fetch('data.json')).json()}catch(e){f.hidden=false;b.disabled=true;m.textContent='Connexion nécessaire pour la première ouverture.';return}
async function open(raw){const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
const h=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(d.iv)},k,un(d.ct)));
try{localStorage.setItem(K,btoa(String.fromCharCode(...raw)))}catch(e){}
document.open();document.write(h);document.close()}
let s=null;try{s=localStorage.getItem(K)}catch(e){}
if(s){try{return await open(un(s))}catch(e){}}
f.hidden=false;
f.onsubmit=async e=>{e.preventDefault();b.disabled=true;m.textContent='';try{
const q=await crypto.subtle.importKey('raw',new TextEncoder().encode(document.getElementById('p').value.trim().toLowerCase()),'PBKDF2',false,['deriveBits']);
const raw=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:un(d.salt),iterations:d.n},q,256));await open(raw)}catch(x){m.textContent='Mot de passe incorrect.';b.disabled=false}}
})()</script></body></html>`);
(async()=>{const b=await chromium.launch();for(const s of [180,512]){const p=await b.newPage({viewport:{width:s,height:s}});await p.setContent(APP.svg?`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 512 512" style="display:block">${APP.svg}</svg>`:`<body style="margin:0;background:${APP.fond};display:grid;place-items:center;height:100vh;font:700 ${s*.62}px Georgia,serif;color:#fff">${APP.lettre}`);await p.screenshot({path:P+`icon-${s}.png`})}await b.close()})()
