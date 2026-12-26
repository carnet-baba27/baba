/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* rouvrir l'application après avoir choisi un item, dans chaque matière ; et avec un item disparu */
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;
const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);let err=[];p.on('pageerror',e=>err.push(e.message));
const U='file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html';
await p.goto(U);const G=require('./ui.js')(p);let L=await p.evaluate(()=>D.items.filter(x=>!x.nm).map(i=>[i.theme,i.n,i.cards.length]));const [PA,PN]=(process.argv[2]||'0/1').split('/').map(Number),L0=L.length;L.splice(0,L.length,...L.filter((_,j)=>j%PN===PA));
/* ce que montre la page rouverte : sélection, matière affichée, ligne cochée, bouton Réviser prêt */
const vu=()=>p.evaluate(()=>{const o=document.getElementById('openfs');return[deck.length,f.th,f.its.join(),[...document.querySelectorAll('#filters [data-k=it][aria-pressed=true]')].filter(x=>x.offsetParent).map(x=>x.dataset.x).join(),!!o.offsetParent&&!o.disabled,!!document.getElementById('review')]});
for(const [t,n,k] of L){await p.evaluate(()=>localStorage.removeItem('flashcards-edn'));await p.reload();
await G.matiere(t);await G.ligne('it',n);err=[];await p.reload();
const r=await vu();if(r[0]!==k||r[1]!==t||r[2]!==n||r[3]!==n||!r[4]||!r[5]||err.length){bad++;if(bad<3)console.log('ECHEC',t,n,JSON.stringify(r),err)}}
/* item disparu, ancien puis nouveau format de mémorisation : la page s'ouvre, et on peut choisir et réviser un item ; un item encore là reste coché */
const [t0,n0,k0]=L[0];let disp=0;
for(const [m,reste] of [[{it:'9999'},''],[{th:t0,its:['9999']},''],[{th:t0,its:['9999',n0]},n0]]){err=[];
await p.evaluate(m=>{localStorage.setItem('flashcards-edn',JSON.stringify(m));localStorage.setItem('flashcards_notes_v1','{"zz-disparue":{"g":"ko"}}')},m);await p.reload();
try{const a=await vu();if(a[2]!==reste||(reste&&(a[0]!==k0||!a[4])))throw Error('sélection '+JSON.stringify(a));
if(!reste){await G.matiere(t0);await G.ligne('it',n0)}
await G.reviser();if(!await p.isVisible('#fsin .q')||await G.len()!==k0)throw Error('révision impossible');await G.quitter();if(err.length)throw Error(err.join())}catch(e){disp=1;console.log('ECHEC item disparu',JSON.stringify(m),e.message)}}
bad+=disp;
console.log('réouverture '+(PA+1)+'/'+PN+' :',L.length+1-bad,'/',L.length+1,'(sur',L0,'items)');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log(e.message);process.exit(1)})
