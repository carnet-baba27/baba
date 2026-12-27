/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch(),dv=process.argv[2];
const c=await b.newContext({...devices[dv],offline:true,timezoneId:'Europe/Paris'}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads});
const J0=new Date('2026-12-22T10:00:00+01:00').getTime();await p.clock.install({time:J0});
const N=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('flashcards_notes_v1')||'{}')),k=x=>p.keyboard.press(x),bk=()=>p.evaluate(()=>back),cur=()=>p.evaluate(()=>deck[i]&&deck[i].id),len=()=>p.evaluate(()=>deck.length);
const H=()=>p.evaluate(()=>!document.getElementById('fs').hidden);
/* copie de test : la matière qui a le plus d'items est mise en premier */
const fs=require('fs'),dir=process.env.BABA_DIR||'/home/user/BABA-Infection',tmp=dir+'/tf-'+process.pid+'.html';{const h=fs.readFileSync(dir+'/Flashcards.html','utf8'),m=h.match(/id="data">(.*?)<\/script>/s),D=JSON.parse(m[1]),n=t=>D.items.filter(x=>x.theme===t.id).length;D.themes.sort((x,y)=>n(y)-n(x));fs.writeFileSync(tmp,h.replace(m[1],()=>JSON.stringify(D).replace(/</g,'\\u003c')))}process.on('exit',()=>fs.rmSync(tmp,{force:true}));
const U=require('./ui.js')(p),TAB=!/iPhone/.test(dv);
/* « Revoir mes erreurs (n) » : le compte est juste ; le bouton n'est montré et utilisable que s'il y a des erreurs */
const rvn=async n=>{A.match(await p.textContent('#review'),new RegExp('erreurs \\('+n+'\\)'));A.equal(await p.isVisible('#review'),n>0);A.equal(await p.isDisabled('#review'),!n)};
/* toute la matière : l'Essentiel et tous les items */
const matiere=async()=>{await U.rien();if(await p.locator('#filters [data-k=tous]').count())await U.ligne('tous','');else for(const n of ITS)await U.ligne('it',n);for(const n of ESS)await U.ligne('it',n);A.equal(await len(),TOT)};
const toucher=()=>p.click('#fsin .q'),nts=()=>p.locator('#fsmk .nt:visible').count(),nav=()=>p.locator('#fsnav [data-go]:visible').count(),sel=()=>p.evaluate(()=>f.its.join());
await p.goto('file://'+tmp);const [TOT,I1,N1,I2,ITS,ESS,TH]=await p.evaluate(()=>{const t=D.items.filter(x=>x.theme===f.th),o=t.filter(x=>!x.e),a=o.find(x=>x.cards.length>3),b=o.find(x=>x!==a);return[t.reduce((n,x)=>n+x.cards.length,0),a.n,a.cards.length,b.n,o.map(x=>x.n),t.filter(x=>x.e).map(x=>x.n),f.th]});
// rien de coche : rien a reviser, pas d'erreur
await U.matiere(TH);A.equal(await len(),0);A(!await p.isVisible('#openfs'));await rvn(0);
// boutons a l'ecran, manette non reglee : iPhone au verso seulement, tablette jamais
await U.seul(I1);A.equal(await len(),N1);await rvn(0);await U.reviser();A(await H());A.equal(await nts(),0);A.equal(await nav(),TAB?0:2);await toucher();A(await bk());A.equal(await nts(),TAB?0:2);A.equal(await nav(),TAB?0:2);await U.quitter();A(!await H());
// reglage de la manette
const MN='.mnt:not(#signalees) ';await U.dansReglages(MN+'summary');const L={show:'b',hide:'r',next:'d',prev:'u',ok:'y',ko:'a',zoom:'x',exit:'l'};for(const a in L){await p.click(`[data-act=${a}]`);await k(L[a])}
// item choisi (retrouve a la reouverture), serie libre : 2 a revoir, 1 juste
await p.reload();A.equal(await sel(),I1);await U.reviser();A.equal(await len(),N1);
const ids=[];for(const g of ['a','a','y']){ids.push(await cur());await k(g);A.equal(await cur(),ids.at(-1),'pas de note au recto');await k('b');if(g==='a')await p.screenshot({path:(process.env.BABA_DIR||'.')+'/fc-'+dv.slice(0,4)+'.png'});await k(g)}
A.equal(new Set(ids).size,3);A.deepEqual(await N(),{[ids[0]]:{g:'ko'},[ids[1]]:{g:'ko'},[ids[2]]:{g:'ok'}});
await k('r');A(!(await N())[ids[2]]);A.equal(await cur(),ids[2]);A(await bk());await k('y');await k('l');A(!await H());await rvn(2);
// des jours plus tard : rien ne revient tout seul
await p.clock.setSystemTime(J0+40*864e5);await p.reload();A.equal(await len(),N1);await rvn(2);
await U.seul(I2);await rvn(0);await matiere();await rvn(2);
// reprise : a revoir revient, juste sort
await p.click('#review');A(await H());A.equal(await len(),2);A.equal(await cur(),ids[0]);await k('b');await k('a');A.equal(await len(),2);A.equal(await cur(),ids[1]);await k('b');await k('a');A.equal(await len(),2);A.equal(await cur(),ids[0]);await k('b');await k('y');A.equal(await cur(),ids[1]);await k('r');A.equal(await cur(),ids[0]);A(await bk());await k('y');await k('l');A(!await H());await rvn(1);A.equal(await len(),TOT);
await p.click('#review');await k('b');await k('y');A.match(await p.innerText('#fsin'),/plus d’erreur/);await p.click('#fsx');A(!await H());await rvn(0);A.equal(await len(),TOT);
// serie libre au toucher : note, annulation, retour au recto ; boutons de note au verso seulement (tablette : une fois remis dans Reglages)
if(TAB)await U.dansReglages('#btn');await U.reviser();const n0=await N(),c0=await cur();A.equal(await nts(),0);await toucher();A(await bk());A.equal(await nts(),TAB?2:0,'manette réglée : boutons seulement si demandés');
if(TAB)await p.click('#fsmk .nt-ko');else await k('a');A.equal(await p.evaluate(()=>i),1);A.equal((await N())[c0].g,'ko');A.equal(await nts(),0);await k('r');A.equal(await p.evaluate(()=>i),0);A(await bk());A.deepEqual(await N(),n0);await k('r');A(!await bk());await k('l');if(TAB)await U.dansReglages('#btn');
// erreurs limitees a l'item choisi
await U.seul(I1);await U.reviser();await toucher();await k('a');A.equal(await len(),N1);await p.click('#fsx');await rvn(1);await p.click('#review');A.equal(await len(),1);A(await p.evaluate(n=>deck.every(c=>c.it.n===n),I1));await p.click('#fsx');A.equal(await len(),N1);
// recherche : les lettres reglees sur la manette s'ecrivent, sans rien declencher ni perdre la selection
{const a=await N(),s=await sel();await p.locator('#search').pressSequentially('bray');A.equal(await p.inputValue('#search'),'bray');A(!await H());A.deepEqual(await N(),a);await p.fill('#search','');A.equal(await sel(),s);A.equal(await len(),N1);A(await p.isVisible('#openfs'))}
// manette de jeu
await p.evaluate(()=>{document.activeElement.blur();window.press=async n=>{const mk=on=>[{index:0,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===n,value:+(on&&j===n)}))}];const w=()=>new Promise(r=>setTimeout(r,60));__pads=mk(false);dispatchEvent(new Event('gamepadconnected'));await w();__pads=mk(true);await w();await w();__pads=mk(false);await w()}});
await U.dansReglages(MN+'summary');await p.click('[data-act=show]');await p.evaluate(()=>press(7));await U.reviser();A(!await bk());await p.evaluate(()=>press(7));A(await bk());await k('l');A(!await H());
// longues reponses
await matiere();await U.reviser();
const long=await p.evaluate(()=>{let n=0,f=-1;for(let q=0;q<deck.length;q++){i=q;back=true;drawfs();const b=document.getElementById('fsbody');if(b.scrollHeight>b.clientHeight+4){n++;if(f<0)f=q}}if(f>=0){i=f;back=true;drawfs()}return [n,f]});
if(long[1]>=0){await p.evaluate(()=>press(7));A(await p.evaluate(()=>document.getElementById('fsbody').scrollTop>0));await k('b')}
const large=async m=>A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,m);await large('plein écran');await k('l');A(!await H());await large('page de choix');await U.reglages(true);await large('réglages');A.deepEqual(err,[]);console.log('FC',dv,'OK, reponses longues:',long[0]);await b.close()})().catch(e=>{console.log('FC',process.argv[2],e.message,'\n',e.stack.split('\n').filter(x=>/tf.js/.test(x)).slice(0,2).join('\n'));process.exit(1)})
