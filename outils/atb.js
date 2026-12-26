/* réglage « Antibiothérapie : Avec / Seule » : nombres de cartes, matière sans antibiothérapie, recherche, mémorisation.
   usage : node atb.js   (BABA_DIR : dossier de Flashcards.html). Sans carte d'antibiothérapie, ne vérifie rien. */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs');const F=process.env.BABA_DIR+'/Flashcards.html';
(async()=>{const D=JSON.parse(fs.readFileSync(F,'utf8').match(/id="data">(.*?)<\/script>/s)[1]);
const at=c=>c.sec.startsWith('Antibiothérapie')||c.sec==='Effets indésirables des antibiotiques',X=D.items.filter(x=>x.cards.some(at));
if(!X.length){console.log('antibiothérapie : aucune carte');return}
const T=X.find(x=>/^\d/.test(x.n)&&x.cards.some(c=>!at(c)))||X[0],th=T.theme,its=D.items.filter(x=>x.theme===th&&!x.e),nb=(a,k)=>a.reduce((n,x)=>n+x.cards.filter(c=>k?at(c):true).length,0),sans=D.themes.find(t=>D.items.some(x=>x.theme===t.id&&!x.e)&&!X.some(x=>x.theme===t.id));
const b=await chromium.launch();try{for(const dv of ['iPad (gen 7)','iPhone 13']){const c=await b.newContext({...devices[dv],offline:true}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(5000);
const u=require('./ui.js')(p),len=u.len,puce=()=>p.locator('#chips [data-chip=ab]:visible');
/* tous les items de la matière affichée (sans l'Essentiel) */
const tous=async t=>{await u.rien();if(await p.locator('#filters [data-k=tous]').count())await u.ligne('tous','');else for(const x of D.items.filter(x=>x.theme===t&&!x.e))await u.ligne('it',x.n)};
const large=async m=>A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'pas de débordement : '+m);
await p.goto('file://'+F);A.equal(await p.locator('#filters [data-k=th]').count(),D.themes.length+((D.notions||{}).themes||[]).length,'pas de matière en plus');
await u.matiere(th);await tous(th);A.equal(await len(),nb(its));A.equal(await puce().count(),0);await u.regle('ab','seule');A.equal(await len(),nb(its,1),'toute la matière');await large('réglages');await u.reglages(false);A.match(await puce().innerText(),/Antibiothérapie seule/);await large('choix');
if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/atb-'+dv.slice(0,4)+'.png'});
await u.seul(T.n);A.equal(await len(),nb([T],1),'un item');await p.reload();A.equal(await len(),nb([T],1),'réglage gardé');A.equal(await puce().count(),1,'réglage gardé, rappelé');
await u.reviser();A(await p.evaluate(n=>deck.length===n&&deck.every(isAtb),nb([T],1)),'plein écran : antibiothérapie seulement');await u.quitter();
if(sans){await u.matiere(sans.id);await tous(sans.id);A.equal(await len(),nb(D.items.filter(x=>x.theme===sans.id&&!x.e)),'matière sans antibiothérapie : tout reste');A.equal(await puce().count(),0);await u.reglages(true);A(await p.isVisible('#regsel [data-k=st]'));A.equal(await p.locator('[data-k=ab]').count(),0);await u.matiere(th)}
await tous(th);A.equal(await len(),nb(its,1),'réglage toujours là');await u.regle('ab','');A.equal(await len(),nb(its),'avec : tout revient');
A.deepEqual(err,[]);await c.close()}}finally{await b.close()}
console.log('antibiothérapie OK, situations dans la matière :',nb(its,1))})().catch(e=>{console.log(e.message);process.exit(1)});
