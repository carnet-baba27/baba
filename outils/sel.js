/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* sélection de plusieurs items et de sous-thèmes entiers. Rien de coché = rien à réviser */
const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch();
const fait={sub:0,e:0,tous:0},LOTS=4; /* les matières sont partagées entre plusieurs pages, chacune avec son propre stockage */
await Promise.all(Array.from({length:LOTS},async(_,lot)=>{
const c=await b.newContext({...devices[process.argv[2]||'iPad (gen 7)'],offline:true}),p=await c.newPage(),u=require('./ui.js')(p);p.setDefaultTimeout(8000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html');
const D=await p.evaluate(()=>D.items.filter(x=>!x.nm).map(i=>({n:i.n,t:i.theme,s:i.sub,e:!!i.e,k:i.cards.length,sec:new Set(i.cards.map(c=>c.sec)).size})));A(D.length);
const S=()=>p.evaluate(()=>[deck.length,[...new Set(deck.map(c=>c.it.n))].sort().join()]),sum=a=>a.reduce((n,x)=>n+x.k,0),ns=a=>a.map(x=>x.n).sort().join();
/* a : items attendus. Les cartes à réviser, les coches affichées et la barre du bas disent la même chose */
const chk=async(a,m)=>{A.deepEqual(await S(),[sum(a),ns(a)],m);A.equal(await p.isVisible('#bas'),a.length>0,'barre du bas : '+m);
 A.deepEqual(await p.$$eval('#filters [data-k=it][aria-pressed=true]',x=>x.map(e=>e.dataset.x).sort()),a.map(x=>x.n).sort(),'coches : '+m);
 if(a.length)A.match(await p.innerText('#nb'),new RegExp('(^|\\D)'+sum(a)+' carte'),m)};
/* les parties (aspects) ne se choisissent que pour un seul item */
const parties=async(x,m)=>{await u.reglages(true);if(x&&x.sec>1){await p.click('#partie');A.equal(await p.locator('#reg [data-k=sec]').count(),x.sec+1,'parties : '+m)}else A.equal(await p.locator('#partie,#reg [data-k=sec]').count(),0,'pas de parties : '+m);await u.reglages(false)};
await p.waitForSelector('#band');await chk([],'première ouverture');const TH=[...new Set(D.map(x=>x.t))];
for(const t of TH.filter((_,j)=>j%LOTS===lot)){const all=D.filter(x=>x.t===t),I=all.filter(x=>!x.e),E=all.find(x=>x.e);await u.matiere(t);await chk([],t+' : rien de coché au départ');
 if(!I.length){await u.ligne('it',E.n);await chk([E],t+' : Essentiel seul');await u.rien();continue}
 const subs=[...new Set(I.map(x=>x.s))],T=await p.locator('#filters [data-k=tous]').count();
 // une matière d'un seul sous-thème peut n'avoir que la ligne du sous-thème pour tout cocher
 const tout=()=>T?u.ligne('tous',''):u.ligne('sub',subs[0]),et=()=>T?u.coche('tous',''):u.coche('sub',subs[0]);
 await tout();fait.tous++;await chk(I,t+' tous');A.equal(await et(),'true');
 if(I.length>1){await u.ligne('it',I[0].n);await chk(I.slice(1),t+' tous moins un');A.equal(await et(),'mixed');await tout();await chk(I,t+' complété')}
 await tout();await chk([],t+' : second appui, plus rien');
 for(const s of subs){const g=I.filter(x=>x.s===s);if(g.length<2||subs.length<2)continue;fait.sub++;
  await u.ligne('sub',s);await chk(g,s);A.equal(await u.coche('sub',s),'true');await parties(null,s);
  await u.ligne('it',g[0].n);await chk(g.slice(1),s+' moins un');A.equal(await u.coche('sub',s),'mixed');await u.ligne('sub',s);await chk(g,s+' complet');
  const o=I.find(x=>x.s!==s);await u.ligne('it',o.n);await chk([...g,o],s+' plus un');await p.reload();await chk([...g,o],'apres reouverture');
  await u.ligne('sub',s);await chk([o],s+' retiré');await parties(o,o.n);await tout();await chk(I,'retour à tous les items');await u.rien();await chk([],'Tout décocher')}
 if(E){fait.e++;const ord=()=>p.evaluate(()=>{const k=deck.findIndex(c=>!c.it.e);return deck[0].it.e&&deck.slice(k).every(c=>!c.it.e)&&deck.slice(k).map(c=>c.it.n).filter((n,j,a)=>n!==a[j-1]).join()}),nb=()=>p.innerText('#nb');
  // l'Essentiel se combine avec des items et passe en premier ; seul, il se révise seul
  await u.ligne('it',I[0].n);await u.ligne('it',E.n);await chk([I[0],E],'essentiel + un item');A.equal(await ord(),I[0].n);
  await u.ligne('it',I[0].n);await chk([E],'essentiel seul');A.match(await nb(),/^Essentiel(?!,)/);await u.ligne('it',E.n);await chk([],'essentiel décoché');
  await tout();await chk(I,'tous les items, sans l essentiel');await u.ligne('it',E.n);await chk(all,'essentiel puis tous les items');A.equal(await ord(),I.map(x=>x.n).join(),'ordre du cours après l essentiel');
  await p.reload();await chk(all,'gardé à la réouverture');A.equal(await ord(),I.map(x=>x.n).join());
  if(I.length>1)A.match(await nb(),/Essentiel, puis tous les items/);await u.reviser();A(await p.evaluate(()=>!document.getElementById('fs').hidden&&!!deck[i].it.e),'le plein écran commence par l essentiel');await p.keyboard.press('Escape');A(await p.isHidden('#fs'));
  await u.ligne('it',E.n);await chk(I,'essentiel retiré : restent tous les items');await tout();await chk([])}}
// ancien reglage enregistre (un seul item)
await p.evaluate(n=>localStorage.setItem('flashcards-edn',JSON.stringify({it:n})),D.at(-1).n);await p.reload();await chk([D.at(-1)],'ancien réglage');
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);A.deepEqual(err,[]);if(lot)return;
const d=D.find(x=>!x.e);if(!d)return;const g=D.filter(x=>x.s===d.s&&x.t===d.t&&!x.e);await u.matiere(d.t);await u.rien();if(await p.locator(`#filters [data-k=sub][data-x="${d.s}"]`).count())await u.ligne('sub',d.s);else await u.tous();
await chk(g,'dernier choix');await p.evaluate(()=>scrollTo(0,0));if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await u.reviser();A.match(await p.innerText('#fsn'),new RegExp('/ '+sum(g)+'$'));await u.quitter();await chk(g,'gardé en quittant')}));
A(fait.tous>0);console.log('sélection multiple OK',process.argv[2]||'',JSON.stringify(fait));await b.close()})().catch(e=>{console.log(e.message,e.stack.split('\n').filter(x=>/(sel|ui).js/.test(x)).slice(0,3).join(' '));process.exit(1)})
