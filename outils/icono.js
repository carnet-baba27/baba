/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* iconographie : réglage Images (Avec / Sans / Seules), sens des cartes-images, image déchiffrée et affichée dans l'application,
   notation au clavier, à la manette et au toucher (iPhone), mémorisation, hors-connexion, et aucune image en clair dans le dossier publié.
   usage : node icono.js <dossier du site chiffré>   (BABA_DIR : dossier de Flashcards.html et du mot de passe ; SHOTS : dossier de captures, facultatif)
   Sans aucune carte-image dans la page, vérifie seulement que rien ne change. */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs'),path=require('path'),http=require('http'),U=require('./ui.js');
/* toute la matière ouverte, sans l'Essentiel : « Tous les items », ou le seul sous-thème quand cette ligne n'existe pas */
const tousItems=async(p,u)=>{await u.reglages(false);await p.click(await p.locator('#filters [data-k=tous]').count()?'#filters [data-k=tous]':'#filters [data-k=sub]')};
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
// chaque image, pas seulement celles qu'on affiche plus bas, s'ouvre avec le mot de passe et est bien une image
if(bins.length){const cr=require('crypto'),d=JSON.parse(fs.readFileSync(site+'/data.json')),cle=cr.pbkdf2Sync(fs.readFileSync(dir+'/mot-de-passe.txt','utf8').trim(),Buffer.from(d.salt,'base64'),d.n,32,'sha256'),ko=noms.filter(n=>{try{const b=fs.readFileSync(site+'/img/'+n+'.bin'),x=cr.createDecipheriv('aes-256-gcm',cle,b.subarray(0,12));x.setAAD(Buffer.from(n));x.setAuthTag(b.subarray(-16));return Buffer.concat([x.update(b.subarray(12,-16)),x.final()]).subarray(0,3).toString('hex')!=='ffd8ff'}catch(e){return true}});A.deepEqual(ko,[],'images illisibles')}
const b=await chromium.launch();
try{
const err=[],suivre=p=>p.on('pageerror',e=>err.push(e.message));
if(!IM.length){ // aucune image : le réglage n'apparaît pas, un ancien réglage est ignoré
  const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);suivre(p);const u=U(p);
  await p.goto('file://'+dir+'/Flashcards.html');const T=await p.evaluate(()=>D.items.find(x=>!x.nm&&!x.e).theme),n=Dn.items.filter(x=>x.theme===T&&!x.e).reduce((s,x)=>s+x.cards.length,0);A(n>0);
  await p.evaluate(()=>localStorage.setItem('flashcards-edn',JSON.stringify({its:[],ic:'seules',sens:'ti'})));await p.reload();
  await u.matiere(T);await tousItems(p,u);A.equal(await u.len(),n,'un ancien réglage Images est ignoré');A.equal(await p.locator('#chips .chip').count(),0);
  await u.reglages(true);A(await p.isVisible('#reg [data-k=st]'),'feuille des réglages ouverte');A.equal(await p.locator('#reg [data-k=ic],#reg [data-k=sens]').count(),0);A.doesNotMatch(await p.innerText('#reg'),/images/i);
  await u.reviser();A.equal(await p.locator('.ph').count(),0);await p.keyboard.press('ArrowDown');A(await p.evaluate(()=>back));A.equal(await p.locator('.ph').count(),0);A.deepEqual(err,[]);console.log('iconographie OK (aucune image dans la page)');return}
const nb=(a,k)=>a.reduce((n,x)=>n+x.cards.filter(c=>k==='sans'?!c.img:k==='seules'?!!c.img:true).length,0);
// un item avec des images et du cours, plusieurs images si possible, dans une matière qui a un Essentiel si possible
const E=Dn.items.filter(x=>x.e).map(x=>x.theme),note=x=>(nb([x],'sans')?4:0)+(E.includes(x.theme)?2:0)+(nb([x],'seules')>1?1:0);
const itX=Dn.items.filter(x=>!x.e&&nb([x],'seules')).sort((x,y)=>note(y)-note(x))[0]||Dn.items.find(x=>nb([x],'seules')),TH=itX.theme,IT=itX.n;
const its=Dn.items.filter(x=>x.theme===TH),I=its.filter(x=>!x.e),Es=its.find(x=>x.e);
const outils=p=>{const Ev=(f,a)=>p.evaluate(f,a),u=U(p);return{Ev,u,len:u.len,
  /* règle Images : si toute la sélection est en images, « Sans » est grisé (rien ne resterait) et le reste */
  async ic(v,sel){if(v==='sans'&&!nb(sel,'sans')){await u.reglages(true);A(await p.isDisabled('#reg [data-k=ic][data-x=sans]'),'Sans images grisé quand tout est en images');return false}
    await u.regle('ic',v);A.equal(await p.getAttribute(`#reg [data-k=ic][data-x="${v}"]`,'aria-pressed'),'true');A.equal(await u.len(),nb(sel,v),(v||'avec')+' : nombre de cartes');
    A.equal(+(await p.innerText('#nb span')).match(/^\d+/)[0],nb(sel,v),'la barre compte les cartes montrées');return true},
  puces:()=>p.locator('#chips .chip').allInnerTexts(),
  fs:async()=>{await u.reviser();await p.waitForSelector('#fs:not([hidden])')},
  large:()=>Ev(()=>Math.max(document.documentElement.scrollWidth-innerWidth,...['fsbody','reg','bas'].map(x=>document.getElementById(x)).filter(e=>e.clientWidth).map(e=>e.scrollWidth-e.clientWidth))),
  img:()=>p.waitForFunction(()=>{const i=document.querySelector('#fsin .ph img');return i&&i.complete&&i.naturalWidth>0&&i.getBoundingClientRect().width>40}),
  dedans:()=>p.waitForFunction(()=>{const i=document.querySelector('#fsin .ph img').getBoundingClientRect(),z=document.getElementById('fsbody').getBoundingClientRect();return i.left>=-1&&i.right<=innerWidth+1&&i.top>=z.top-1&&i.bottom<=z.bottom+1},null,{timeout:3000}).then(()=>true,()=>false)}};
// 2. la page seule (comme les autres tests) : nombres de cartes, sens, mémorisation
{const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);suivre(p);const o=outils(p),{Ev,len,u}=o,k=x=>p.keyboard.press(x),mixte=nb([itX],'sans')>0;
await p.goto('file://'+dir+'/Flashcards.html');await u.matiere(TH);A.equal(await len(),0,'rien de coché : rien à réviser');await u.seul(IT);
A.equal(await len(),nb([itX]),'avec images');A(await Ev(()=>deck.slice(-1)[0].img&&deck.findIndex(c=>c.img)===deck.filter(c=>!c.img).length),'les images à la fin de l’item');
A.equal(await Ev(()=>deck.slice(-1)[0].sec),'À regarder');A.deepEqual(await o.puces(),[],'Avec images : réglage habituel, aucune puce');
await u.reglages(true);A.equal(await p.getAttribute('#reg [data-k=ic][data-x=""]','aria-pressed'),'true');A(await p.isVisible('#reg [data-k=sens]'),'sens proposé avec des images');
if(await o.ic('sans',[itX])){A(await Ev(()=>deck.every(c=>!c.img)));A(!await p.isVisible('#reg [data-k=sens]'),'pas de sens sans images');await u.reglages(false);A.deepEqual(await o.puces(),['Sans images'])}
await o.ic('seules',[itX]);A(await Ev(()=>deck.every(c=>c.img)));await u.reglages(false);A.deepEqual(await o.puces(),['Images seules']);
await p.reload();A.equal(await Ev(()=>f.ic),'seules','réglage gardé');A.equal(await len(),nb([itX],'seules'));A.deepEqual(await o.puces(),['Images seules']);await u.reglages(true);A.equal(await p.getAttribute('#reg [data-k=ic][data-x=seules]','aria-pressed'),'true');
// la puce enlève le réglage
await u.reglages(false);await p.click('#chips [data-chip=ic]');A.equal(await len(),nb([itX]),'puce enlevée : toutes les cartes');A.deepEqual(await o.puces(),[]);
// toute la matière, plusieurs items, Essentiel
await u.rien();await tousItems(p,u);for(const v of ['seules','sans',''])await o.ic(v,I);
const I2=I.find(x=>x.n!==IT);if(I2){await u.seul(IT,I2.n);for(const v of ['seules','sans',''])await o.ic(v,[itX,I2])}
if(Es){await u.rien();await u.ligne('it',Es.n);await tousItems(p,u);for(const v of ['seules','sans',''])await o.ic(v,its);A(await Ev(()=>!!deck[0].it.e),'l’Essentiel d’abord');
  /* Images seules choisi ailleurs, puis une sélection sans image : le réglage ne joue pas, et revient avec les images */
  await u.regle('ic','seules');await u.seul(Es.n);const e=nb([Es],'seules');A.equal(await len(),e||nb([Es]),'Essentiel seul');A.deepEqual(await o.puces(),e?['Images seules']:[]);
  if(!e){await u.reglages(true);A.equal(await p.locator('#reg [data-k=ic]').count(),0,'pas de réglage Images sans image')}
  await u.seul(IT);A.equal(await len(),nb([itX],'seules'),'le réglage revient avec les images');await u.regle('ic','')}
// recherche : toutes les cartes qui contiennent le mot, images comprises, quels que soient les réglages de la sélection ; ceux-ci sont intacts après
const NMi=(Dn.notions||{}).items||[],chercher=async m=>{await u.reglages(false);await p.fill('#search',m);const n=+(await p.innerText('#qres .qb p')).match(/^\d+/)[0];await p.click('#qres [data-q="1"]');A.equal(await len(),n,'recherche : autant de cartes qu’annoncé');
  const r=await Ev(()=>({img:deck.filter(c=>c.img).length,sans:deck.filter(c=>!c.img).length,nm:deck.some(c=>c.it.nm)}));await k('Escape');await p.click('#eff');return r};
for(const v of mixte?['','sans','seules']:['','seules']){await u.seul(IT);await o.ic(v,[itX]);const r=await chercher('regarder');A.equal(r.img,Dn.items.concat(NMi).reduce((n,x)=>n+x.cards.filter(c=>c.img).length,0),'recherche : toutes les cartes « À regarder » ('+(v||'avec')+')');A.equal(await len(),nb([itX],v),'le réglage est intact après la recherche')}
{const mot=NMi.flatMap(x=>x.cards).flatMap(c=>c.q.split(/[^\p{L}]+/u)).find(w=>w.length>=7);if(mot)A((await chercher(mot)).nm,'la recherche trouve Mes notions, même avec Images seules');
 // Mes notions sans image : le réglage Images ne retire rien
 A.equal(await Ev(()=>f.ic),'seules');const x=NMi.find(x=>!nb(NMi.filter(y=>y.theme===x.theme),'seules'));
 if(x){await u.matiere(x.theme);await u.rien();await tousItems(p,u);A.equal(await len(),nb(NMi.filter(y=>y.theme===x.theme)),'Mes notions : le réglage ne retire rien');A.deepEqual(await o.puces(),[]);await u.matiere(TH)}
 await u.seul(IT);await u.regle('ic','')}
// changer le réglage quand une partie de la fiche est choisie : jamais une sélection vide par oubli
if(mixte){const sc=itX.cards.find(c=>!c.img&&c.sec!=='À regarder'),ns=(s,v)=>itX.cards.filter(c=>c.sec===s&&(v==='sans'?!c.img:true)).length;
 await u.regle('sec','À regarder');A.equal(await len(),ns('À regarder'),'partie À regarder');await u.reglages(false);A.deepEqual(await o.puces(),['À regarder']);
 if(!ns('À regarder','sans')){await o.ic('sans',[itX]);A.equal(await Ev(()=>f.sec),'','Sans images : la partie À regarder est abandonnée');await u.reglages(false);A.deepEqual(await o.puces(),['Sans images'])}
 if(sc){const s=sc.sec;await u.regle('ic','');await u.regle('sec',s);A.equal(await len(),ns(s));await u.regle('ic','sans');A.equal(await Ev(()=>f.sec),s,'la partie de cours est gardée sans images');A.equal(await len(),ns(s,'sans'));
  if(!itX.cards.some(c=>c.img&&c.sec===s)){await o.ic('seules',[itX]);A.equal(await Ev(()=>f.sec),'','Images seules : la partie de cours est abandonnée')}}
 await u.seul(IT);await u.regle('ic','')}
// les deux sens, en plein écran
await o.ic('seules',[itX]);const cnt=s=>p.locator('#fsin '+s).count();A.equal(await Ev(()=>f.sens),'it');await o.fs();
A.equal(await cnt('.ph'),1);A.equal(await cnt('.a'),0,'recto : l’image seule');await p.click('#fsin .q');A(await Ev(()=>back));A.equal(await cnt('.ph'),1);A.equal(await cnt('.a'),1);A.equal(await cnt('.src'),1);
await k('ArrowRight');const i1=await Ev(()=>[i,deck[i].id]);await k('Escape');await u.regle('sens','ti');A.equal(await len(),nb([itX],'seules'));await o.fs();A.deepEqual(await Ev(()=>[i,deck[i].id]),i1,'changer de sens ne change pas de carte');
A.equal(await cnt('.ph'),0,'recto : le texte seul');A.equal(await cnt('.a'),1);await p.click('#fsin .a');A.equal(await cnt('.ph'),1);A.equal(await cnt('.a'),1);await k('Escape');A.deepEqual(await o.puces(),['Images seules','Texte → image']);
await p.reload();A.equal(await Ev(()=>f.sens),'ti','sens gardé');await u.reglages(true);A.equal(await p.getAttribute('#reg [data-k=sens][data-x=ti]','aria-pressed'),'true');
await o.fs();A.equal(await cnt('.ph'),0);await k('ArrowDown');A.equal(await cnt('.ph'),1);await k('Escape');
// point par point : sans effet sur une carte-image, même à plusieurs points (un second point est ajouté en mémoire si aucune n'en a)
await u.regle('sens','it');await u.dansReglages('#points');A.equal(await p.getAttribute('#points','aria-pressed'),'true');
await Ev(()=>{if(!deck.some(c=>c.a.filter(x=>x[0]===0).length>1))deck[0].a.push([0,'Second point'])});await o.fs();
{const v=await Ev(()=>deck.findIndex(c=>c.a.filter(x=>x[0]===0).length>1));for(let n=await len();n--&&await Ev(()=>i)!==v;)await k('ArrowRight');A.equal(await Ev(()=>i),v)}
const m=await Ev(()=>deck[i].a.length);await k('ArrowDown');
A(await Ev(()=>back));A.equal(await Ev(()=>[...document.querySelectorAll('#fsin .a li')].filter(x=>getComputedStyle(x).visibility==='visible').length),m);A.equal(await p.locator('#fs .encore').count(),0);await k('Digit3');A(!await Ev(()=>back),'notée sans autre appui');await k('Escape');await u.dansReglages('#points');
A.equal(await o.large(),0);await c.close()}
// 3. l'application chiffrée, servie comme en ligne : image déchiffrée, manette, hors connexion
let v2=false;const srv=http.createServer((q,r)=>{let f=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(site)){r.writeHead(403);return r.end()}
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-cache'});if(v2&&/data\.json$/.test(f))return r.end(fs.readFileSync(f,'utf8')+' ');fs.createReadStream(f).pipe(r)});
await new Promise(k=>srv.listen(0,'127.0.0.1',k));const ADR='http://localhost:'+srv.address().port+'/';
const pw=fs.readFileSync(dir+'/mot-de-passe.txt','utf8').trim();
const DV=[['ipad-portrait','iPad (gen 7)'],['ipad-paysage','iPad (gen 7) landscape'],['iphone','iPhone 13'],['iphone-paysage','iPhone 13 landscape']];
/* les 4 écrans en même temps (chacun a son propre stockage) : plus court, même contrôle */
const ecran=async([nom,dv])=>{const complet=nom==='ipad-portrait',tel=/^iphone/.test(nom);
  const c=await b.newContext({...devices[dv]}),p=await c.newPage();p.setDefaultTimeout(8000);suivre(p);const o=outils(p),{Ev,len,u}=o,k=x=>p.keyboard.press(x);
  let ns=0;const shot=async t=>{if(SHOTS){fs.mkdirSync(SHOTS,{recursive:true});await p.waitForTimeout(120);await p.screenshot({path:`${SHOTS}/${nom}-${String(++ns).padStart(2,'0')}-${t}.png`})}};
  /* iPad : manette réglée ; iPhone : au toucher, sans manette, donc avec les boutons à l'écran */
  await p.addInitScript(tel=>{window.__pads=[];navigator.getGamepads=()=>window.__pads;try{if(!tel&&!localStorage.getItem('flashcards_manette_v1'))localStorage.setItem('flashcards_manette_v1',JSON.stringify({ok:{tok:'k:KeyY',label:'Y'},ko:{tok:'k:KeyA',label:'A'},zoom:{tok:'k:KeyX',label:'X'}}))}catch(e){}},tel);
  const ouvert=()=>p.waitForFunction(()=>!!document.getElementById('review')&&typeof deck!=='undefined');
  await p.goto(ADR);await p.fill('#p',pw);await p.click('#b');await ouvert();
  // pré-chargement en arrière-plan : toutes les images dans le cache, sans attendre de les afficher
  A.equal(await Ev(()=>window.icoPret),noms.length,'images pré-chargées');
  A.equal(await Ev(async()=>(await(await caches.open('flashcards-v1')).keys()).filter(r=>/\/img\/[0-9a-f]+\.bin$/.test(r.url)).length),noms.length);
  await u.matiere(TH);await u.seul(IT);await u.regle('ic','seules');A.equal(await len(),nb([itX],'seules'));
  await p.waitForTimeout(50);A.equal(await o.large(),0,nom+' : réglages sans débordement');await shot('reglages');
  A(await Ev(()=>{const e=[...document.querySelectorAll('#reg [data-k=ic],#reg [data-k=sens]')];return e.length===5&&e.every(e=>e.getBoundingClientRect().height>=40)}),'zones tactiles');
  await u.reglages(false);A.equal(await o.large(),0,nom+' : page de choix sans débordement');await shot('choix');
  // plein écran, sens image → texte ; manette de jeu pour retourner, touche réglée (iPad) ou bouton (iPhone) pour noter
  await o.fs();await o.img();A.match(await p.getAttribute('#fsin .ph img','src'),/^blob:/,'image déchiffrée');A(await o.dedans(),nom+' : l’image tient dans le plein écran');A.equal(await o.large(),0);
  A(await p.waitForFunction(()=>{const e=document.getElementById('fsbody');return e.scrollHeight<=e.clientHeight+2},null,{timeout:3000}).then(()=>true,()=>false),nom+' : recto sans défilement');await shot('plein-ecran-recto-image');
  A.equal(await p.locator('#fsnav').isVisible(),tel,'Précédent / Suivant : seulement sur iPhone');
  const id0=await Ev(()=>deck[i].id);
  await Ev(async()=>{const mk=on=>[{index:0,connected:true,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===0,value:+(on&&j===0)}))}],w=()=>new Promise(r=>setTimeout(r,70));__pads=mk(false);dispatchEvent(new Event('gamepadconnected'));await w();__pads=mk(true);await w();await w();__pads=mk(false);await w()});
  A(await Ev(()=>back),'la manette retourne la carte-image');await o.img();A(await Ev(()=>!!document.querySelector('#fsin .a')));A.equal(await o.large(),0);await shot('plein-ecran-verso-image-texte');
  A.equal(await p.locator('#fsmk button:visible').count(),tel?2:0,'boutons de note : seulement sur iPhone');
  if(tel){await p.tap('#fsmk [data-m=ok]');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id0),{g:'ok'},'notée au toucher');A(await Ev(z=>!back&&(deck.length<2||deck[i].id!==z),id0),'carte suivante après la note')}
  if(complet){await k('y');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id0),{g:'ok'});A(await Ev(z=>!back&&(deck.length<2||deck[i].id!==z),id0),'carte suivante après la note');
    const id1=await Ev(()=>deck[i].id);await k('a');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id1),id1===id0?{g:'ok'}:undefined,'pas de note au recto');await k('ArrowDown');await k('a');await k('ArrowUp');A.equal(await Ev(()=>deck[i].id),id1,'annuler revient à la carte');await k('a');A.deepEqual(await Ev(z=>JSON.parse(localStorage.flashcards_notes_v1)[z],id1),{g:'ko'});await k('Escape');
    // revoir mes erreurs
    A.match(await p.innerText('#review'),/\(1\)/);await p.click('#review');A.equal(await Ev(()=>deck[i].id),id1);await o.img();await k('ArrowDown');await k('a');await k('Escape');A.match(await p.innerText('#review'),/\(1\)/);
    // agrandir : toucher l'image ; ailleurs = retourner, comme avant
    await o.fs();await o.img();const w0=await Ev(()=>document.querySelector('#fsin .ph img').getBoundingClientRect().width);
    await p.click('#fsin .ph img');A(await Ev(()=>!back&&document.querySelector('#fsin .ph').classList.contains('z')),'toucher l’image agrandit sans retourner');
    A(await Ev(w=>document.querySelector('#fsin .ph img').getBoundingClientRect().width>w*1.5,w0));A.equal(await o.large(),0);await shot('plein-ecran-image-agrandie');
    await p.click('#fsin .ph');A(!await Ev(()=>document.querySelector('#fsin .ph').classList.contains('z')));await p.click('#fsin .q');A(await Ev(()=>back),'toucher ailleurs retourne');
    // agrandir à la manette : le bouton agrandit et réduit, les directions déplacent l'image sans changer de carte ni la retourner
    await k('ArrowUp');A(!await Ev(()=>back));{const S=()=>Ev(()=>{const e=document.querySelector('#fsin .ph'),b=document.getElementById('fsbody');return{z:e.classList.contains('z'),x:e.scrollLeft,y:b.scrollTop,my:b.scrollHeight-b.clientHeight,mx:e.scrollWidth-e.clientWidth,i,back}}),a=await S();
    await k('x');const g=await S();A(g.z&&!g.back&&g.mx>0,'agrandie');A.equal(await o.large(),0);await k('ArrowRight');const d=await S();A(d.x>g.x&&d.i===a.i,'droite');await k('ArrowLeft');A((await S()).x<d.x,'gauche');
    await k('ArrowDown');const v=await S();A(!v.back&&v.i===a.i);if(g.my>g.y+5)A(v.y>g.y,'bas');await k('ArrowUp');if(v.y>5)A((await S()).y<v.y,'haut');A(!(await S()).back);
    await k('x');const r=await S();A(!r.z&&r.i===a.i);await k('ArrowDown');A(await Ev(()=>back),'image réduite : la manette retourne la carte');await k('x');A((await S()).z,'au verso aussi');await k('y');A(!await Ev(()=>back||!!document.querySelector('#fsin .ph.z')),'noter image agrandie : carte suivante, taille normale');await k('ArrowUp');A(await Ev(()=>back))}
    // signaler
    await p.click('#flagfs');A.match(await p.innerText('#flagfs'),/Signalée/);A(await Ev(()=>back));
    A(await Ev(()=>document.querySelector('#signalees .sg b').textContent.includes(deck[i].src)),'carte signalée : désignée par sa figure');await p.click('#flagfs');A.match(await p.innerText('#flagfs'),/Signaler/)}
  await k('Escape');
  // sens texte → image
  await u.regle('sens','ti');await o.fs();A.equal(await p.locator('#fsin .ph').count(),0);A.equal(await p.locator('#fsin .a').count(),1);A.equal(await o.large(),0);await shot('plein-ecran-recto-texte');
  await p.click('#fsin .a');await o.img();A(await o.dedans(),nom+' : l’image tient au verso');A.equal(await o.large(),0);await shot('plein-ecran-verso-texte-image');await k('Escape');
  // réouverture : réglages gardés
  await p.reload();await ouvert();A.deepEqual(await Ev(()=>[f.ic,f.sens,deck.length]),['seules','ti',nb([itX],'seules')]);
  // hors connexion : l'application et les images viennent du cache
  await Ev(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(800);await c.setOffline(true);await p.reload();await ouvert();
  A.deepEqual(await Ev(()=>[f.ic,f.sens]),['seules','ti']);await o.fs();await k('ArrowDown');await o.img();A.match(await p.getAttribute('#fsin .ph img','src'),/^blob:/);await k('ArrowRight');await k('ArrowDown');await o.img();await k('Escape');
  // image absente : message clair, la carte reste utilisable
  await u.regle('sens','it');await Ev(()=>{deck[want].img='img/00000000000000000000.jpg'});await o.fs();await p.waitForSelector('#fsin .ph.err');A.match(await p.innerText('#fsin .ph'),/Image indisponible/);A.equal(await o.large(),0);await shot('plein-ecran-image-manquante');
  await p.click('#fsin .ph');A(await Ev(()=>back),'la carte se retourne quand même');if(tel)await p.tap('#fsmk [data-m=ok]');else await k('y');A(!await Ev(()=>back));await k('Escape');
  await c.close()};
try{await Promise.all(DV.map(ecran));
// 4. retour du réseau : le pré-chargement reprend seul, la carte en erreur se recharge
{const c=await b.newContext({...devices['iPad (gen 7)']}),p=await c.newPage();p.setDefaultTimeout(8000);suivre(p);const o=outils(p),{Ev,u}=o;
 const ouvert=()=>p.waitForFunction(()=>!!document.getElementById('review')&&typeof deck!=='undefined');
 const enCache=()=>Ev(async()=>(await(await caches.open('flashcards-v1')).keys()).filter(r=>/\/img\/[0-9a-f]+\.bin$/.test(r.url)).length);
 const vider=()=>Ev(async()=>{const k=await caches.open('flashcards-v1');for(const r of await k.keys())if(/\/img\//.test(r.url))await k.delete(r)});
 await p.goto(ADR);await p.fill('#p',pw);await p.click('#b');await ouvert();A.equal(await Ev(()=>window.icoPret),noms.length);
 await Ev(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(500);await vider();await c.setOffline(true);await p.reload();await ouvert();
 A.equal(await Ev(()=>window.icoPret),0,'hors connexion : rien à pré-charger');await u.matiere(TH);await u.seul(IT);await u.regle('ic','seules');await u.regle('sens','it');await o.fs();await p.waitForSelector('#fsin .ph.err');
 await c.setOffline(false);await o.img();await p.waitForFunction(async n=>(await window.icoPret)===n,noms.length,{timeout:90000});A.equal(await enCache(),noms.length,'retour du réseau : toutes les images en cache');
 // 5. stockage plein : l'image s'affiche quand même en ligne et la page reçoit la nouvelle version des cartes
 const cdp=await c.newCDPSession(p);await vider();await p.reload();await ouvert();await cdp.send('Storage.overrideQuotaForOrigin',{origin:ADR.slice(0,-1),quotaSize:1000});
 A(await Ev(async()=>{try{await(await caches.open('flashcards-v1')).put('plein',new Response('x'.repeat(100000)));return false}catch(e){return true}}),'le quota réduit est bien en place');
 await u.matiere(TH);await u.seul(IT);await u.regle('ic','seules');await o.fs();await o.img();A.equal(await p.locator('#fsin .ph.err').count(),0,'stockage plein : image affichée en ligne');
 v2=true;A.equal(await Ev(()=>fetch('data.json').then(r=>r.text()).then(t=>t.endsWith(' '))),true,'stockage plein : la nouvelle version arrive en ligne');v2=false;
 await cdp.send('Storage.overrideQuotaForOrigin',{origin:ADR.slice(0,-1)});await c.close()}
}finally{srv.close()}
A.deepEqual(err,[]);console.log('iconographie OK :',IM.length,'cartes-images,',noms.length,'images chiffrées, 4 écrans, hors connexion, retour du réseau, stockage plein');
}finally{await b.close()}})().catch(e=>{console.log('ICONO',e.message,'\n',(e.stack||'').split('\n').filter(x=>/icono.js/.test(x)).slice(0,2).join('\n'));process.exit(1)})
