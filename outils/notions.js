/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* « Mes notions » : vide, puis avec les cartes présentes (ou des cartes factices), et réouverture */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs');(async()=>{const dir=process.env.BABA_DIR||'/home/user/BABA-Infection';
let h=fs.readFileSync(dir+'/Flashcards.html','utf8');if(!h.includes('NOTIONS-MODE')){console.log('pas de mode notions');return}
const m=h.match(/id="data">(.*?)<\/script>/s),D=JSON.parse(m[1]),ecrire=(n,d)=>{const f=dir+'/notions-test-'+process.pid+n+'.html';fs.writeFileSync(f,h.replace(m[1],()=>JSON.stringify(d).replace(/</g,'\\u003c')));return f};
/* pages d'essai toujours effacées, même après une erreur */
process.on('exit',()=>{for(const n of['v',''])fs.rmSync(dir+'/notions-test-'+process.pid+n+'.html',{force:true})});
const src=D.items.reduce((a,x)=>x.cards.length>a.cards.length?x:a),faux=()=>({themes:[{...D.themes[0],id:'nm-test',name:'Test'}],items:['a','b'].map(x=>({...src,e:undefined,n:'nm-'+x,name:'Sujet '+x,theme:'nm-test',sub:'',cards:src.cards.slice(0,3).map(c=>({...c,img:undefined,id:'nm-'+x+c.id}))}))});
const fv=ecrire('v',{...D,notions:undefined});
/* il faut une matière de « Mes notions » avec 2 sujets et assez de cartes ; sinon, des cartes factices */
const N=D.notions||{themes:[],items:[]},bon=t=>(D.notions||N).items.filter(x=>x.theme===t.id).length>1;if(!N.themes.some(bon)){const x=faux();D.notions={themes:[...N.themes,...x.themes],items:[...N.items,...x.items]}}
const TH=D.notions.themes.find(bon).id,SU=D.notions.items.filter(x=>x.theme===TH),tot=SU.reduce((n,x)=>n+x.cards.length,0),f=ecrire('',D);
let b;try{b=await chromium.launch();const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage(),u=require('./ui.js')(p);p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
const E=(f,a)=>p.evaluate(f,a),k=x=>p.keyboard.press(x),tous=async()=>{if(await p.locator('#filters [data-k=tous]').count())await u.tous();else{await u.rien();await p.click('#filters [data-k=sub]')}};
// vide : la page explique d'où viendront les cartes, et les matières marchent
await p.goto('file://'+fv);A.match(await p.innerText('#filters'),/Pas encore de cartes « Mes notions »/);await p.reload();A.match(await p.innerText('#filters'),/Pas encore de cartes/);
await u.matiere(D.themes[0].id);await tous();A(await u.len()>0);A.equal(await p.locator('#review').count(),1);A(await p.isHidden('#review'),'aucune erreur : pas de bouton');
A.equal(await E(()=>ALL.some(c=>c.it.nm)),false);await u.reglages(true);A.equal(await p.locator('[data-k=bulk]').count(),0,'pas de pause de masse hors de « Mes notions »');await u.reviser();A(await p.isHidden('#pausefs'),'pas de pause hors de « Mes notions »');await u.quitter();
// avec cartes, gardé à la réouverture
await p.goto('file://'+f);await E(()=>localStorage.clear());await p.reload();A(!/Pas encore de cartes/.test(await p.innerText('#filters')));A.equal(await p.locator('#filters [data-k=th]').count(),D.themes.length+D.notions.themes.length);
await u.matiere(TH);A.equal(await u.len(),0);await tous();await p.reload();const id=await E(()=>[deck.length,deck.every(c=>c.it.nm),deck[0].id,deck[1].id]);A.equal(id[0],tot);A(id[1]);A.match(await p.innerText('#band'),/Mes notions/);
// une faute : « Revoir mes erreurs » la reprend
await u.reviser();await k('ArrowDown');await k('Digit1');await k('Escape');A.match(await p.innerText('#review'),/\(1\)/);await p.click('#review');A.equal(await E(()=>deck[0].id),id[2]);A.equal(await u.len(),1);await k('Escape');
await E(()=>localStorage.removeItem('flashcards_notes_v1'));await p.reload();
// pause : la carte sort, R annule, puis « En pause » et reprise ; exclue des erreurs
await E(()=>localStorage.removeItem('flashcards_place_v1'));await p.reload();
const n0=await u.len(),pz=await E(()=>deck[0].id);A.equal(n0,tot);await u.reviser();await k('ArrowDown');await k('Digit1');await k('ArrowLeft');A.equal(await E(()=>deck[i].id),pz);await p.click('#pausefs');A.equal(await u.len(),n0-1);await k('ArrowUp');A.equal(await E(()=>deck[i].id),pz);A.equal(await u.len(),n0,'annulé');await k('ArrowUp');await p.click('#pausefs');await k('Escape');
await p.reload();A(!await E(z=>deck.some(c=>c.id===z),pz));A.equal(await u.len(),n0-1);
// la carte en pause était la seule erreur : plus rien à revoir ; une autre erreur, elle, compte
A.equal(await E(()=>Object.values(marks).filter(x=>x==='rev').length),0);A(await p.isHidden('#review'));
if(n0>2){await u.reviser();const z=await E(()=>deck[i].id);await k('ArrowDown');await k('Digit1');await u.quitter();A.match(await p.innerText('#review'),/\(1\)/);await p.click('#review');A.equal(await E(()=>deck.map(c=>c.id).join()),z);await k('ArrowDown');await k('Digit3');await u.quitter();A(await p.isHidden('#review'))}
await u.regle('st','pause');A.equal(await u.len(),1);await u.reviser();A.match(await p.innerText('#pausefs'),/Reprendre/);await p.click('#pausefs');A(await p.isHidden('#fs'));await u.regle('st','');A.equal(await u.len(),n0);A.equal(await E(z=>marks[z],pz),'rev');
// pause de tout un sujet : gardée à la réouverture, puis réactivée avec ses notes
const bulk=()=>p.locator('#reg [data-k=bulk]'),s0=await E(()=>deck[0].it.n);await u.seul(s0);const l=await E(()=>deck.map(c=>c.id)),nt=await E(()=>localStorage.flashcards_notes_v1);A(nt.includes(pz));
await u.reglages(true);A.match(await bulk().innerText(),/Mettre en pause le sujet/);await bulk().click();A.equal(await u.len(),l.length,'un appui ne fait que demander confirmation');A.match(await bulk().innerText(),/Confirmer/);await bulk().click();A.equal(await u.len(),0);A(!await p.isVisible('#warn'));
await p.reload();await tous();A.equal(await u.len(),n0-l.length);A(!await E(l=>deck.some(c=>l.includes(c.id)),l));A.equal(await E(()=>Object.keys(JSON.parse(localStorage.flashcards_pause_v1)).length),l.length);
await u.seul(s0);A(await p.isDisabled('#openfs'),'tout en pause : rien à réviser');await u.regle('st','pause');A.equal(await u.len(),l.length);A.match(await bulk().innerText(),/Réactiver/);await bulk().click();await bulk().click();await p.reload();await tous();A.equal(await u.len(),n0);A(await E(l=>l.every(x=>deck.some(c=>c.id===x)),l));A.equal(await E(()=>localStorage.flashcards_notes_v1),nt);
if(process.env.SHOTN)await p.screenshot({path:process.env.SHOTN});
A.deepEqual(err,[]);console.log('mes notions OK')}finally{if(b)await b.close()}})().catch(e=>{console.log('NOTIONS',e.message,e.stack.split('\n').filter(x=>/(notions|ui).js/.test(x)).slice(0,3).join(' '));process.exit(1)})
