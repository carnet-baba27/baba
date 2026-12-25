/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* rouvrir l'application après avoir choisi un item, dans chaque matière ; et avec un item disparu */
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;
const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);let err=[];p.on('pageerror',e=>err.push(e.message));
const U='file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html';
await p.goto(U);let L=await p.evaluate(()=>D.items.filter(x=>!x.nm).map(i=>[i.theme,i.n,i.cards.length]));const [PA,PN]=(process.argv[2]||'0/1').split('/').map(Number),L0=L.length;L.splice(0,L.length,...L.filter((_,j)=>j%PN===PA));
for(const [t,n,k] of L){await p.evaluate(()=>localStorage.removeItem('flashcards-edn'));await p.reload();
await p.click(`[data-k=th][data-x="${t}"]`);await p.click(`[data-k=it][data-x="${n}"]`);err=[];await p.reload();
const r=await p.evaluate(()=>[deck.length,f.th,f.its.join(),document.querySelectorAll('#one').length,!!document.getElementById('review')]);
if(r[0]!==k||r[1]!==t||r[2]!==n||!r[3]||!r[4]||err.length){bad++;if(bad<3)console.log('ECHEC',t,n,JSON.stringify(r),err)}}
err=[];await p.evaluate(()=>{localStorage.setItem('flashcards-edn','{"it":"9999"}');localStorage.setItem('flashcards_notes_v1','{"zz-disparue":{"g":"ko"}}')});await p.reload();
if(!await p.locator('#one').count()||err.length){bad++;console.log('ECHEC item disparu',err)}
console.log('réouverture '+(PA+1)+'/'+PN+' :',L.length+1-bad,'/',L.length+1,'(sur',L0,'items)');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log(e.message);process.exit(1)})
