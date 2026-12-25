/* réglage « Antibiothérapie : Avec / Seule » : nombres de cartes, matière sans antibiothérapie, recherche, mémorisation.
   usage : node atb.js   (BABA_DIR : dossier de Flashcards.html). Sans carte d'antibiothérapie, ne vérifie rien. */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs');const F=process.env.BABA_DIR+'/Flashcards.html';
(async()=>{const D=JSON.parse(fs.readFileSync(F,'utf8').match(/id="data">(.*?)<\/script>/s)[1]);
const at=c=>c.sec.startsWith('Antibiothérapie')||c.sec==='Effets indésirables des antibiotiques',X=D.items.filter(x=>x.cards.some(at));
if(!X.length){console.log('antibiothérapie : aucune carte');return}
const T=X.find(x=>/^\d/.test(x.n)&&x.cards.some(c=>!at(c)))||X[0],th=T.theme,its=D.items.filter(x=>x.theme===th&&!x.e),nb=(a,k)=>a.reduce((n,x)=>n+x.cards.filter(c=>k?at(c):true).length,0),sans=D.themes.find(t=>D.items.some(x=>x.theme===t.id&&!x.e)&&!X.some(x=>x.theme===t.id));
const b=await chromium.launch();try{for(const dv of ['iPad (gen 7)','iPhone 13']){const c=await b.newContext({...devices[dv],offline:true}),p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));p.setDefaultTimeout(5000);
const len=()=>p.evaluate(()=>deck.length),pan=async()=>{if(await p.getAttribute('#pan','data-open')!=='1')await p.click('#chg')},cl=async(k,v)=>{await pan();if(k==='th')await p.click('[data-fold=thf]');await p.click(`[data-k=${k}][data-x="${v}"]`)};
await p.goto('file://'+F);A.equal(await p.locator('[data-k=mode]').count(),2,'pas d’onglet en plus');
await cl('th',th);A.equal(await len(),nb(its));await cl('ab','seule');A.equal(await len(),nb(its,1),'toute la matière');A.match(await p.innerText('#selt'),/Antibiothérapie seule/);
if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/atb-'+dv.slice(0,4)+'.png'});
await cl('it',T.n);A.equal(await len(),nb([T],1),'un item');await p.reload();A.equal(await len(),nb([T],1),'réglage gardé');
if(sans){await cl('th',sans.id);A.equal(await len(),nb(D.items.filter(x=>x.theme===sans.id&&!x.e)),'matière sans antibiothérapie : tout reste');A.equal(await p.locator('[data-k=ab]').count(),0);await cl('th',th)}
await pan();await cl('ab','');A.equal(await len(),nb(its),'avec : tout revient');
A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'pas de débordement');A.deepEqual(err,[]);await c.close()}}finally{await b.close()}
console.log('antibiothérapie OK, situations dans la matière :',nb(its,1))})().catch(e=>{console.log(e.message);process.exit(1)});
