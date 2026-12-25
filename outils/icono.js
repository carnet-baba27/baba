/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* iconographie : réglage Images (Avec / Sans / Seules), sens des cartes-images, image déchiffrée et affichée dans l'application,
   notation au clavier et à la manette, mémorisation, hors-connexion, et aucune image en clair dans le dossier publié.
   usage : node icono.js <dossier du site chiffré>   (BABA_DIR : dossier de Flashcards.html et du mot de passe ; SHOTS : dossier de captures, facultatif)
   Sans aucune carte-image dans la page, vérifie seulement que rien ne change. */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs'),path=require('path'),http=require('http');
const site=path.resolve(process.argv[2]),dir=process.env.BABA_DIR||'/home/user/BABA-Infection',SHOTS=process.env.SHOTS;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.bin':'application/octet-stream'};
(async()=>{
const h=fs.readFileSync(dir+'/Flashcards.html','utf8'),Dn=JSON.parse(h.match(/id="data">(.*?)<\/script>/s)[1]);
const IM=Dn.items.flatMap(x=>x.cards.filter(c=>c.img).map(c=>({...c,n:x.n,th:x.theme}))),noms=[...new Set(IM.map(c=>c.img.replace(/^img\//,'').replace(/\.jpg$/,'')))];
// 1. le dossier publié : aucune image en clair, un .bin par image de la page et rien d'autre
const tous=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?tous(d+'/'+e.name):[d+'/'+e.name]);
for(const f of tous(site)){const r=path.relative(site,f);if(r==='icon-180.png'||r==='icon-512.png')continue;
  const b=fs.readFileSync(f).subarray(0,12),x=b.toString('hex'),t=b.toString('latin1');
  A(!/\.(jpe?g|png|gif|webp|heic|avif|bmp|tiff?|svg)$/i.test(r),'image en clair : '+r);
  A(!(x.startsWith('ffd8ff')||x.startsWith('89504e47')||t.startsWith('GIF8')||(t.startsWith('RIFF')&&t.slice(8)==='WEBP')),'contenu d’image en clair : '+r)}
const bins=fs.existsSync(site+'/img')?fs.readdirSync(site+'/img').sort():[];A.deepEqual(bins,noms.map(n=>n+'.bin').sort(),'un fichier chiffré par image, sans reste');
const b=await chromium.launch();
try{
const err=[],suivre=p=>p.on('pageerror',e=>err.push(e.message));
if(!IM.length){ // aucune image : le réglage n'apparaît pas, un ancien réglage est ignoré
  const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);suivre(p);
  await p.goto('file://'+dir+'/Flashcards.html');const n=await p.evaluate(()=>deck.length);
  await p.evaluate(()=>localStorage.setItem('flashcards-edn',JSON.stringify({its:[],ic:'seules',sens:'ti'})));await p.reload();
  A.equal(await p.evaluate(()=>deck.length),n);A(n>0);await p.click('#chg');A(!await p.isVisible('#icono'));A.equal(await p.locator('.ph').count(),0);
  A.doesNotMatch(await p.innerText('#selt'),/images/i);A.deepEqual(err,[]);console.log('iconographie OK (aucune image dans la page)');return}
// un item avec images dans une matière qui a un Essentiel, si possible
const E=Dn.items.filter(x=>x.e).map(x=>x.theme),X=IM.find(c=>E.includes(c.th))||IM[0],TH=X.th,IT=X.n;
const its=Dn.items.filter(x=>x.theme===TH),I=its.filter(x=>!x.e),Es=its.find(x=>x.e),nb=(a,k)=>a.reduce((n,x)=>n+x.cards.filter(c=>k==='sans'?!c.img:k==='seules'?!!c.img:true).length,0),itX=its.find(x=>x.n===IT);
const outils=p=>{const Ev=(f,a)=>p.evaluate(f,a);return{Ev,len:()=>Ev(()=>deck.length),
  pan:async o=>{if((await p.getAttribute('#pan','data-open')==='1')!==o)await p.click('#chg')},
  async regle(k,v){await this.pan(true);await p.click(`[data-k=${k}][data-x="${v}"]`)},
  async choisir(k,v){await this.pan(true);await p.click(`[data-k=${k}][data-x="${v}"]`)},
  async partie(s){await this.pan(true);if(await p.getAttribute('[data-fold=secf]','aria-expanded')!=='true')await p.click('[data-fold=secf]');await p.click(`#secf [data-k=sec][data-x="${s}"]`)},
  large:()=>Ev(()=>document.documentElement.scrollWidth-innerWidth),
  img:s=>p.waitForFunction(s=>{const i=document.querySelector(s+' .ph img');return i&&i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>40},s),
  dedans:s=>Ev(s=>{const i=document.querySelector(s+' .ph img').getBoundingClientRect();return i.left>=-1&&i.right<=innerWidth+1&&i.top>=-1&&i.bottom<=innerHeight+1},s)}};
// 2. la page seule (comme les autres tests) : nombres de cartes, sens, mémorisation
{const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);suivre(p);const o=outils(p),{Ev,len}=o;
await p.goto('file://'+dir+'/Flashcards.html');await o.choisir('th',TH);await o.choisir('it',IT);
A.equal(await len(),nb([itX]),'avec images');A(await Ev(()=>deck.slice(-1)[0].img&&deck.findIndex(c=>c.img)===deck.filter(c=>!c.img).length),'les images à la fin de l’item');
A.equal(await Ev(()=>deck.slice(-1)[0].sec),'À regarder');A.match(await p.innerText('#selt'),/Avec images/);
await o.regle('ic','sans');A.equal(await len(),nb([itX],'sans'));A(await Ev(()=>deck.every(c=>!c.img)));A.match(await p.innerText('#selt'),/Sans images/);A(!await p.isVisible('[data-k=sens]'),'pas de sens sans images');
await o.regle('ic','seules');A.equal(await len(),nb([itX],'seules'));A(await Ev(()=>deck.every(c=>c.img)));A.match(await p.innerText('#selt'),/Images seules/);
A.equal(+await p.innerText(`[data-k=it][data-x="${IT}"] small`),nb([itX],'seules'),'le panneau compte les images');A.match(await p.innerText('#pann'),new RegExp('^'+nb([itX],'seules')+' carte'));
await p.reload();A.equal(await Ev(()=>f.ic),'seules','réglage gardé');A.equal(await len(),nb([itX],'seules'));A.equal(await p.getAttribute('[data-k=ic][data-x=seules]','aria-pressed'),'true');
// toute la matière, plusieurs items, Essentiel
await o.choisir('it','');for(const k of ['seules','sans','']){await o.regle('ic',k);A.equal(await len(),nb(I,k),'tous les items : '+(k||'avec'))}
const I2=I.find(x=>x.n!==IT);if(I2){await o.choisir('it',IT);await o.choisir('it',I2.n);for(const k of ['seules','sans','']){await o.regle('ic',k);A.equal(await len(),nb([itX,I2],k),'deux items : '+(k||'avec'))}await o.choisir('it','')}
if(Es){await o.choisir('it','*');for(const k of ['seules','sans','']){await o.regle('ic',k);A.equal(await len(),nb(its,k),'Essentiel puis tous : '+(k||'avec'))}A(await Ev(()=>!!deck[0].it.e));
  await o.choisir('it','*');await o.choisir('it',Es.n);await o.regle('ic','seules');A.equal(await len(),nb([Es],'seules'));if(!nb([Es],'seules'))A.match(await p.innerText('#stage'),/Aucune image dans cette sélection/);
  await o.regle('ic','');await o.choisir('it','')}
// recherche : le réglage s'applique aussi
await o.pan(false);await p.fill('#search','regarder');const q=await len();A(q>=IM.length);await o.regle('ic','sans');A(await Ev(()=>deck.every(c=>!c.img)));await o.regle('ic','');await p.fill('#search','');
// recherche avec « Images seules » : aucune carte sans image, même de « Mes notions » ; le mode Mes notions garde ses cartes
{const NM=((Dn.notions||{}).items||[]).flatMap(x=>x.cards),mot=NM.flatMap(c=>c.q.split(/[^\p{L}]+/u)).find(w=>w.length>=7);
 if(mot){await p.fill('#search',mot);A(await Ev(()=>deck.some(c=>c.it.nm)),'la recherche trouve Mes notions');await o.regle('ic','seules');A(await Ev(()=>deck.every(c=>c.img)),'recherche + Images seules : que des images');await o.regle('ic','');await p.fill('#search','');
  await o.pan(true);await p.click('[data-k=mode][data-x=notions]');const n0=await len();A(n0>0);await Ev(()=>{f.ic='seules';build()});A.equal(await len(),n0,'Mes notions : le réglage ne retire rien');await Ev(()=>{f.ic=''});await p.click('[data-k=mode][data-x=fiches]');await o.choisir('th',TH)}}
// changer le réglage quand une partie de la fiche est choisie : jamais une sélection vide par oubli
{await o.choisir('it','');await o.choisir('it',IT);const sc=(itX.cards.find(c=>!c.img)||{}).sec,ns=k=>itX.cards.filter(c=>c.sec===sc&&(k==='sans'?!c.img:true)).length;
 await o.partie('À regarder');A.equal(await len(),nb([itX],'seules'),'partie À regarder');await o.regle('ic','sans');A.equal(await Ev(()=>f.sec),'','Sans images : la partie À regarder est abandonnée');A.equal(await len(),nb([itX],'sans'));A.doesNotMatch(await p.innerText('#selt'),/À regarder/);
 if(sc&&sc!=='À regarder'){await o.regle('ic','');await o.partie(sc);A.equal(await len(),ns());await o.regle('ic','sans');A.equal(await Ev(()=>f.sec),sc,'la partie de cours est gardée sans images');A.equal(await len(),ns('sans'));
  await o.regle('ic','seules');A.equal(await Ev(()=>f.sec),'','Images seules : la partie de cours est abandonnée');A.equal(await len(),nb([itX],'seules'))}
 await o.regle('ic','');await o.choisir('it','')}
// les deux sens
await o.choisir('it',IT);await o.regle('ic','seules');await o.pan(false);const cnt=s=>p.locator(s).count();
A.equal(await Ev(()=>f.sens),'it');A.equal(await cnt('#one .ph'),1);A.equal(await cnt('#one .a'),0,'recto : l’image seule');await p.click('#one .q');A(await Ev(()=>back));A.equal(await cnt('#one .ph'),1);A.equal(await cnt('#one .a'),1);A.equal(await cnt('#one .src'),1);
await Ev(()=>go(1));const i1=await Ev(()=>i);await o.regle('sens','ti');A.equal(await Ev(()=>i),i1,'changer de sens ne change pas de carte');await o.pan(false);
A.equal(await cnt('#one .ph'),0,'recto : le texte seul');A.equal(await cnt('#one .a'),1);await p.click('#one .a');A.equal(await cnt('#one .ph'),1);A.equal(await cnt('#one .a'),1);
await p.reload();A.equal(await Ev(()=>f.sens),'ti','sens gardé');A.equal(await p.getAttribute('[data-k=sens][data-x=ti]','aria-pressed'),'true');A.equal(await cnt('#one .ph'),0);
await p.click('#openfs');A.equal(await cnt('#fsin .ph'),0);await p.keyboard.press('ArrowDown');A.equal(await cnt('#fsin .ph'),1);await p.keyboard.press('Escape');
// point par point : sans effet sur une carte-image
await o.regle('sens','it');await o.pan(false);await p.click('#points');const m=await Ev(()=>{i=deck.findIndex(c=>c.a.length>1);if(i<0)i=0;back=false;draw();return deck[i].a.length});await p.click('#openfs');await p.keyboard.press('ArrowDown');
A(await Ev(()=>back));A.equal(await Ev(()=>[...document.querySelectorAll('#fsin .a li')].filter(x=>getComputedStyle(x).visibility==='visible').length),m);A.equal(await cnt('#fs .encore'),0);await p.keyboard.press('Digit3');A(!await Ev(()=>back));await p.keyboard.press('Escape');await p.click('#points');
A.equal(await o.large(),0);await c.close()}
// 3. l'application chiffrée, servie comme en ligne : image déchiffrée, manette, hors connexion
let v2=false;const srv=http.createServer((q,r)=>{let f=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(site)){r.writeHead(403);return r.end()}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});if(v2&&/data\.json$/.test(f))return r.end(fs.readFileSync(f,'utf8')+' ');fs.createReadStream(f).pipe(r)});
await new Promise(k=>srv.listen(0,'127.0.0.1',k));const U='http://localhost:'+srv.address().port+'/';
const pw=fs.readFileSync(dir+'/mot-de-passe.txt','utf8').trim();
const DV=[['ipad-portrait','iPad (gen 7)'],['ipad-paysage','iPad (gen 7) landscape'],['iphone','iPhone 13'],['iphone-paysage','iPhone 13 landscape']];
try{for(const [nom,dv] of DV){const complet=nom==='ipad-portrait';
  const c=await b.newContext({...devices[dv]}),p=await c.newPage();p.setDefaultTimeout(8000);suivre(p);const o=outils(p),{Ev,len}=o,k=x=>p.keyboard.press(x);
  let ns=0;const shot=async t=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.waitForTimeout(120);await p.screenshot({path:`${SHOTS}/${nom}-${String(++ns).padStart(2,'0')}-${t}.png`})}};
  await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads;try{if(!localStorage.getItem('flashcards_manette_v1'))localStorage.setItem('flashcards_manette_v1',JSON.stringify({ok:{tok:'k:KeyY',label:'Y'},mid:{tok:'k:KeyX',label:'X'},ko:{tok:'k:KeyA',label:'A'}}))}catch(e){}});
  const ouvert=()=>p.waitForFunction(()=>!!document.getElementById('review')&&typeof deck!=='undefined');
  await p.goto(U);await p.fill('#p',pw);await p.click('#b');await ouvert();
  // pré-chargement en arrière-plan : toutes les images dans le cache, sans attendre de les afficher
  A.equal(await Ev(()=>window.icoPret),noms.length,'images pré-chargées');
  A.equal(await Ev(async()=>(await(await caches.open('flashcards-v1')).keys()).filter(r=>/\/img\/[0-9a-f]+\.bin$/.test(r.url)).length),noms.length);
  await o.choisir('th',TH);await o.choisir('it',IT);await o.regle('ic','seules');A.equal(await len(),nb([itX],'seules'));
  await o.pan(true);await Ev(()=>scrollTo(0,0));await o.img('#one');A.equal(await o.large(),0,nom+' : panneau sans débordement');await shot('panneau-reglage');
  A(await Ev(()=>[...document.querySelectorAll('#icono .pill')].every(e=>e.getBoundingClientRect().height>=40)),'zones tactiles');
  await o.pan(false);await o.img('#one');A.match(await p.getAttribute('#one .ph img','src'),/^blob:/,'image déchiffrée');A.equal(await o.large(),0);await shot('carte-recto-image');
  await p.click('#one .q');await o.img('#one');A.equal(await o.large(),0);await shot('carte-verso-image-texte');await p.click('#one .q');
  // plein écran, sens image → texte ; manette de jeu pour retourner, touche réglée pour noter
  await p.click('#openfs');await o.img('#fsin');A(await o.dedans('#fsin'),nom+' : l’image tient dans le plein écran');
  A(await p.waitForFunction(()=>{const e=document.getElementById('fsbody');return e.scrollHeight<=e.clientHeight+2},null,{timeout:3000}).then(()=>true,()=>false),nom+' : recto sans défilement');await shot('plein-ecran-recto-image');
  const id0=await Ev(()=>deck[i].id);
  await Ev(async()=>{const mk=on=>[{index:0,connected:true,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===0,value:+(on&&j===0)}))}],w=()=>new Promise(r=>setTimeout(r,70));__pads=mk(false);dispatchEvent(new Event('gamepadconnected'));await w();__pads=mk(true);await w();await w();__pads=mk(false);await w()});
  A(await Ev(()=>back),'la manette retourne la carte-image');await o.img('#fsin');A(await Ev(()=>!!document.querySelector('#fsin .a')));await shot('plein-ecran-verso-image-texte');
  if(complet){await k('y');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id0),{g:'ok'});A(await Ev(z=>!back&&(deck.length<2||deck[i].id!==z),id0),'carte suivante après la note');
    const id1=await Ev(()=>deck[i].id);await k('a');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id1),id1===id0?{g:'ok'}:undefined,'pas de note au recto');await k('ArrowDown');await k('a');await k('ArrowUp');A.equal(await Ev(()=>deck[i].id),id1,'annuler revient à la carte');await k('a');await k('Escape');
    // revoir mes erreurs
    A.match(await p.innerText('#review'),/\(1\)/);await p.click('#review');A.equal(await Ev(()=>deck[i].id),id1);await o.img('#fsin');await k('ArrowDown');await k('x');await k('Escape');A.match(await p.innerText('#review'),/\(1\)/);
    // agrandir : toucher l'image ; ailleurs = retourner, comme avant
    await p.click('#openfs');await o.img('#fsin');const w0=await Ev(()=>document.querySelector('#fsin .ph img').getBoundingClientRect().width);
    await p.click('#fsin .ph img');A(await Ev(()=>!back&&document.querySelector('#fsin .ph').classList.contains('z')),'toucher l’image agrandit sans retourner');
    A(await Ev(w=>document.querySelector('#fsin .ph img').getBoundingClientRect().width>w*1.5,w0));A.equal(await o.large(),0);await shot('plein-ecran-image-agrandie');
    await p.click('#fsin .ph');A(!await Ev(()=>document.querySelector('#fsin .ph').classList.contains('z')));await p.click('#fsin .q');A(await Ev(()=>back),'toucher ailleurs retourne');
    // signaler
    await p.click('#flagfs');A.match(await p.innerText('#flagfs'),/Signalée/);A(await Ev(()=>back));
    A(await Ev(()=>document.querySelector('#signalees .sg b').textContent.includes(deck[i].src)),'carte signalée : désignée par sa figure');await p.click('#flagfs');A.match(await p.innerText('#flagfs'),/Signaler/)}
  await k('Escape');
  // sens texte → image
  await o.regle('sens','ti');await o.pan(false);A.equal(await p.locator('#one .ph').count(),0);await shot('carte-recto-texte');await p.click('#one .a');await o.img('#one');A.equal(await o.large(),0);await shot('carte-verso-texte-image');
  await p.click('#openfs');A.equal(await p.locator('#fsin .ph').count(),0);A.equal(await p.locator('#fsin .a').count(),1);await shot('plein-ecran-recto-texte');await k('ArrowDown');await o.img('#fsin');A(await o.dedans('#fsin'));await shot('plein-ecran-verso-texte-image');await k('Escape');
  // réouverture : réglages gardés
  await p.reload();await ouvert();A.deepEqual(await Ev(()=>[f.ic,f.sens,deck.length]),['seules','ti',nb([itX],'seules')]);
  // hors connexion : l'application et les images viennent du cache
  await Ev(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(800);await c.setOffline(true);await p.reload();await ouvert();
  A.deepEqual(await Ev(()=>[f.ic,f.sens]),['seules','ti']);await p.click('#openfs');await k('ArrowDown');await o.img('#fsin');A.match(await p.getAttribute('#fsin .ph img','src'),/^blob:/);await k('ArrowRight');await k('ArrowDown');await o.img('#fsin');await k('Escape');
  // image absente : message clair, la carte reste utilisable
  await Ev(()=>{deck[0].img='img/00000000000000000000.jpg';i=0;back=false;draw()});await o.regle('sens','it');await o.pan(false);await p.waitForSelector('#one .ph.err');A.match(await p.innerText('#one .ph'),/Image indisponible/);A.equal(await o.large(),0);await shot('carte-image-manquante');
  await p.click('#openfs');await p.waitForSelector('#fsin .ph.err');await shot('plein-ecran-image-manquante');await p.click('#fsin .ph');A(await Ev(()=>back),'la carte se retourne quand même');await k('y');A(!await Ev(()=>back));await k('Escape');
  await c.close()}
// 4. retour du réseau : le pré-chargement reprend seul, la carte en erreur se recharge
{const c=await b.newContext({...devices['iPad (gen 7)']}),p=await c.newPage();p.setDefaultTimeout(8000);suivre(p);const o=outils(p),{Ev}=o;
 const ouvert=()=>p.waitForFunction(()=>!!document.getElementById('review')&&typeof deck!=='undefined');
 const enCache=()=>Ev(async()=>(await(await caches.open('flashcards-v1')).keys()).filter(r=>/\/img\/[0-9a-f]+\.bin$/.test(r.url)).length);
 const vider=()=>Ev(async()=>{const k=await caches.open('flashcards-v1');for(const r of await k.keys())if(/\/img\//.test(r.url))await k.delete(r)});
 await p.goto(U);await p.fill('#p',pw);await p.click('#b');await ouvert();A.equal(await Ev(()=>window.icoPret),noms.length);
 await Ev(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(500);await vider();await c.setOffline(true);await p.reload();await ouvert();
 A.equal(await Ev(()=>window.icoPret),0,'hors connexion : rien à pré-charger');await o.choisir('th',TH);await o.choisir('it',IT);await o.regle('ic','seules');await o.regle('sens','it');await o.pan(false);await p.waitForSelector('#one .ph.err');
 await c.setOffline(false);await o.img('#one');await p.waitForFunction(async n=>(await window.icoPret)===n,noms.length,{timeout:90000});A.equal(await enCache(),noms.length,'retour du réseau : toutes les images en cache');
 // 5. stockage plein : l'image s'affiche quand même en ligne et la page reçoit la nouvelle version des cartes
 const cdp=await c.newCDPSession(p);await vider();await p.reload();await ouvert();await cdp.send('Storage.overrideQuotaForOrigin',{origin:U.slice(0,-1),quotaSize:1000});
 A(await Ev(async()=>{try{await(await caches.open('flashcards-v1')).put('plein',new Response('x'.repeat(100000)));return false}catch(e){return true}}),'le quota réduit est bien en place');
 await o.choisir('th',TH);await o.choisir('it',IT);await o.regle('ic','seules');await o.pan(false);await o.img('#one');A.equal(await p.locator('#one .ph.err').count(),0,'stockage plein : image affichée en ligne');
 v2=true;A.equal(await Ev(()=>fetch('data.json').then(r=>r.text()).then(t=>t.endsWith(' '))),true,'stockage plein : la nouvelle version arrive en ligne');v2=false;
 await cdp.send('Storage.overrideQuotaForOrigin',{origin:U.slice(0,-1)});await c.close()}
}finally{srv.close()}
A.deepEqual(err,[]);console.log('iconographie OK :',IM.length,'cartes-images,',noms.length,'images chiffrées, 4 écrans, hors connexion, retour du réseau, stockage plein');
}finally{await b.close()}})().catch(e=>{console.log('ICONO',e.message,'\n',(e.stack||'').split('\n').filter(x=>/icono.js/.test(x)).slice(0,2).join('\n'));process.exit(1)})
