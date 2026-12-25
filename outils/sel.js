/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* sélection de plusieurs items et de sous-thèmes entiers */
const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch();
const c=await b.newContext({...devices[process.argv[2]||'iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html');
const D=await p.evaluate(()=>D.items.filter(x=>!x.nm).map(i=>({n:i.n,t:i.theme,s:i.sub,e:!!i.e,k:i.cards.length}))),S=()=>p.evaluate(()=>[deck.length,[...new Set(deck.map(c=>c.it.n))].sort().join()]);
const q=(k,x)=>p.click(`[data-k=${k}][data-x="${x}"]`),sum=a=>a.reduce((n,x)=>n+x.k,0),ns=a=>a.map(x=>x.n).sort().join(),chk=async(a,m)=>A.deepEqual(await S(),[sum(a),ns(a)],m);
for(const t of [...new Set(D.map(x=>x.t))]){const all=D.filter(x=>x.t===t),I=all.filter(x=>!x.e),E=all.find(x=>x.e);await q('th',t);await chk(I,t+' tous');
 const subs=[...new Set(I.map(x=>x.s))];
 for(const s of subs){const g=I.filter(x=>x.s===s);if(g.length<2||subs.length<2)continue;
  await q('sub',s);await chk(g,s);A.equal(await p.locator('[data-k=sec]').count(),0);
  await q('it',g[0].n);await chk(g.slice(1),s+' moins un');await q('sub',s);await chk(g,s+' complet');
  const o=I.find(x=>x.s!==s);await q('it',o.n);await chk([...g,o],s+' plus un');await p.reload();await chk([...g,o],'apres reouverture');await q('sub',s);await chk([o]);A(await p.locator('[data-k=sec]').count()>1);await q('it','');await chk(I)}
 if(E){const ord=()=>p.evaluate(()=>{const k=deck.findIndex(c=>!c.it.e);return deck[0].it.e&&deck.slice(k).every(c=>!c.it.e)&&deck.slice(k).map(c=>c.it.n).filter((n,j,a)=>n!==a[j-1]).join()});
  // l'Essentiel se combine avec des items et passe en premier ; seul, il se révise seul
  await q('it',I[0].n);await q('it',E.n);await chk([I[0],E],'essentiel + un item');A.equal(await ord(),I[0].n);
  await q('it',I[0].n);await chk([E],'essentiel seul');await q('it',E.n);await chk(I,'retour à tous les items');
  await q('it','*');await chk(all,'essentiel puis tous les items');A.equal(await ord(),I.map(x=>x.n).join(),'ordre du cours après l essentiel');
  await p.reload();await chk(all,'gardé à la réouverture');A.equal(await ord(),I.map(x=>x.n).join());
  A.match(await p.innerText('#selt'),/Essentiel \+ tous les items/);await p.click('#openfs');A(await p.evaluate(()=>!!deck[i].it.e),'le plein écran commence par l essentiel');await p.keyboard.press('Escape');
  await q('it','*');await chk(I,'second appui : retour à tous les items');await q('it','');await chk(I)}}
// ancien reglage enregistre (un seul item)
await p.evaluate(n=>localStorage.setItem('flashcards-edn',JSON.stringify({it:n})),D.at(-1).n);await p.reload();await chk([D.at(-1)]);
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);A.deepEqual(err,[]);
const g=D.filter(x=>x.s===D[0].s&&x.t===D[0].t);await q('th',D[0].t);await q('sub',D[0].s);await p.evaluate(()=>scrollTo(0,0));if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
if(await p.locator('#review').count()){await p.click('#openfs');A.match(await p.innerText('#fsn'),new RegExp('/ '+sum(g)));await p.click('#fsx')}
console.log('sélection multiple OK',process.argv[2]||'');await b.close()})().catch(e=>{console.log(e.message,e.stack.split('\n').filter(x=>/sel.js/.test(x))[0]);process.exit(1)})
