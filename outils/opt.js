/* point par point, signalement et motifs, manette restée longtemps sans appui.
   usage : node opt.js [appareil Playwright]   (BABA_DIR : dossier de Flashcards.html ; iPad par défaut, à lancer aussi avec 'iPhone 13') */
const {chromium,devices}=require('playwright'),A=require('assert'),U=require('./ui.js');(async()=>{const b=await chromium.launch(),dv=process.argv[2]||'iPad (gen 7)';
const c=await b.newContext({...devices[dv],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads});
const u=U(p),k=x=>p.keyboard.press(x),E=(f,a)=>p.evaluate(f,a),vis=()=>E(()=>[...document.querySelectorAll('#fs .a>ul>li')].filter(x=>getComputedStyle(x).visibility==='visible').length);
const pos=()=>E(()=>i),id0=()=>E(()=>deck[i].id),flag=()=>p.innerText('#flagfs'),nt=()=>p.locator('#fsmk .nt:visible').count(),ferme=async()=>{await k('Escape');A(await E(()=>document.getElementById('fs').hidden),'Échap ferme le plein écran')};
const copie=()=>E(()=>{navigator.clipboard.writeText=async t=>{window.__t=t}});
await p.goto('file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html');const tab=await E(()=>TAB());
/* coche un item qui a une carte à n points principaux suivie d'au moins « apres » cartes, ouvre, et va dessus à la touche → */
const carte=async(n,apres=1)=>{const x=await E(([n,s])=>D.items.filter(x=>!x.nm).map(x=>({it:x.n,th:x.theme,j:x.cards.findIndex((c,j)=>!c.img&&j+s<x.cards.length&&c.a.filter(a=>a[0]===0).length===n)})).filter(x=>x.j>=0).sort((a,b)=>a.j-b.j)[0],[n,apres]);
  A(x,'aucune carte à '+n+' points dans les données');await u.matiere(x.th);await u.seul(x.it);await u.reviser();const d=x.j-await pos();for(let q=0;q<Math.abs(d);q++)await k(d>0?'ArrowRight':'ArrowLeft');
  A.equal(await pos(),x.j);A.equal(await E(()=>deck[i].a.filter(a=>a[0]===0).length),n);A(!await E(()=>back));return x.j};
/* toute la première matière */
const matiere=async()=>{await u.matiere(await E(()=>D.themes.find(t=>!t.nm).id));await u.rien();if(await p.locator('#filters [data-k=tous]').count())await u.ligne('tous','');else await p.click('#filters [data-k=sub]')};
// option eteinte : tout s'affiche
await carte(4);await k('ArrowDown');A.equal(await vis(),4);await ferme();
// allumee, rappelee dans la barre, et retenue
await u.dansReglages('#points');A.equal(await p.locator('#chips [data-chip=pp]').count(),1);await p.reload();A.equal(await p.getAttribute('#points','aria-pressed'),'true');const at=await carte(4);
for(const n of [1,2]){await k('ArrowDown');A.equal(await vis(),n)}A.match(await p.innerText('#fs .encore'),/2 points/);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await p.locator('#fsbody').click();A.equal(await vis(),3);await k('ArrowDown');A.equal(await vis(),4);A.equal(await p.locator('#fs .encore').count(),0);await k('ArrowDown');A(await E(()=>back));A.equal(await vis(),4);
await k('ArrowUp');A(!await E(()=>back));await k('ArrowDown');A.equal(await vis(),1);await k('Digit3');A.equal(await pos(),at+1);A(!await E(()=>back));await k('ArrowUp');A.equal(await pos(),at);A.equal(await vis(),4,'annuler montre tout');await k('ArrowUp');await ferme();
await carte(1);await k('ArrowDown');A(await E(()=>back));A.equal(await vis(),1);A.equal(await p.locator('#fs .encore').count(),0);await ferme();
// boutons tactiles : présents sur iPhone, au choix (réglage) sur tablette ; erreurs dans l'ordre du cours
A(!await p.isVisible('#shuffle'));await matiere();await E(()=>localStorage.removeItem('flashcards_notes_v1'));await p.reload();A(!await p.isVisible('#review'),'pas d’erreur, pas de bouton');
if(tab){await u.reviser();await k('ArrowDown');A.equal(await nt(),0,'tablette : pas de boutons d’office');await ferme();await u.dansReglages('#btn')}
const o=await E(()=>deck.slice(0,3).map(c=>c.id));A.equal(o.length,3);await u.reviser();A.equal(await pos(),0);
for(const g of ['ko','ko','ko']){await k('ArrowDown');A.equal(await nt(),2);await p.click('#fsmk .nt-'+g)}A.equal(await pos(),3);await ferme();
A.match(await p.innerText('#review'),/\(3\)/);await p.click('#review');A(await p.isVisible('#fs'));A.deepEqual(await E(()=>deck.map(c=>c.id)),o);await ferme();A.match(await p.innerText('#openfs'),/carte 4$/,'revoir ses erreurs ne déplace pas la place gardée');
// masqués si la manette note
if(tab)await p.click('#chips [data-chip=btn]');
await E(()=>localStorage.setItem('flashcards_manette_v1',JSON.stringify({ok:{tok:'k:KeyY',label:'Y'},mid:{tok:'k:KeyX',label:'X'},ko:{tok:'k:KeyA',label:'A'}})));await p.reload();await u.reviser();const y=await id0();await k('ArrowDown');A(await E(()=>back));A.equal(await p.locator('.nt').count(),0);if(process.env.SHOT2)await p.screenshot({path:process.env.SHOT2});await k('y');A.equal(await E(y=>JSON.parse(localStorage.flashcards_notes_v1)[y].g,y),'ok');
// l'ancien bouton « À revoir » est libéré, une ancienne note « à revoir » reste une erreur ; sans autre bouton, il devient « À revoir »
{const z=await id0();await k('ArrowDown');await k('x');A.equal(await id0(),z,'ancien bouton libre');A(await E(()=>back));await ferme();
const er=async()=>+((await p.innerText('#review')).match(/\d+/)||[0])[0],e0=await er();await E(z=>{const n=JSON.parse(localStorage.flashcards_notes_v1);n[z]={g:'mid'};localStorage.setItem('flashcards_notes_v1',JSON.stringify(n))},z);await p.reload();A.equal(await er(),e0+1);
await E(()=>localStorage.setItem('flashcards_manette_v1',JSON.stringify({ok:{tok:'k:KeyY',label:'Y'},mid:{tok:'k:KeyX',label:'X'}})));await p.reload();await u.reviser();await k('ArrowDown');await k('x');A.equal(await E(z=>JSON.parse(localStorage.flashcards_notes_v1)[z].g,z),'ko');await k('ArrowUp');}
await ferme();
// tout dévoiler, marque-page (à la manette et au toucher), liste sur la page de choix
await E(()=>localStorage.setItem('flashcards_manette_v1',JSON.stringify({all:{tok:'k:KeyD',label:'D'},book:{tok:'k:KeyM',label:'M'}})));await p.reload();
{const q=await E(()=>localStorage.getItem('flashcards_points_v1'));await E(()=>localStorage.setItem('flashcards_points_v1','1'));await p.reload();const n=await E(()=>deck.findIndex(c=>!c.img&&c.a.filter(x=>x[0]===0).length>2));A(n>=0);
await u.reviser();while(await pos()!==n)await k('ArrowRight');const z=await id0(),fd=()=>E(()=>['marq','situ'].map(x=>document.getElementById('fs').classList.contains(x))),later=()=>p.locator('#fsin .later').count(),M=()=>E(()=>Object.keys(JSON.parse(localStorage.flashcards_marque_v1||'{}'))),on=()=>p.getAttribute('#marquefs','aria-pressed');
await k('d');A(await E(()=>back));A.equal(await later(),0,'tout dévoilé depuis le recto');await k('ArrowUp');await k('ArrowDown');A(await later()>0);await k('d');A.equal(await later(),0);A.equal(await p.locator('.encore').count(),0);await k('d');A(await E(()=>back));A.equal(await id0(),z);
const nz=await E(()=>localStorage.flashcards_notes_v1);A.equal(await on(),'false');await k('m');A.equal(await on(),'true');A.deepEqual(await fd(),[false,false],'le fond ne change pas pendant qu’on marque');A.deepEqual(await M(),[z]);A(await E(()=>back));A.equal(await id0(),z);A.equal(await E(()=>localStorage.flashcards_notes_v1),nz,'la note ne change pas');
await k('ArrowRight');const z2=await id0();A.equal(await on(),'false');await p.click('#marquefs');A.equal(await on(),'true');A(!await E(()=>back));A.equal(await E(()=>document.activeElement.id),'mntFocus','la manette répond encore');await k('m');A.equal(await on(),'false');await k('m');A.deepEqual(await fd(),[false,false]);await k('ArrowLeft');A.equal(await id0(),z);A.deepEqual(await fd(),[true,false],'revue : rouge');await k('m');A.deepEqual(await fd(),[false,false],'marque-page retiré : fond normal tout de suite');await k('m');await k('ArrowRight');A.equal(await id0(),z2);A.deepEqual(await fd(),[true,false]);if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3+dv.slice(0,4)+'-fs.png'});await ferme();
await p.reload();await u.rien();A(await p.isVisible('#marques'),'liste visible sans rien de coché');A.match(await p.innerText('#marques summary'),/\(2\)/);await p.click('#marques summary');if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3+dv.slice(0,4)+'-liste.png',fullPage:true});
A((await E(()=>document.documentElement.scrollWidth-innerWidth))<=0);A((await p.$$eval('#marques button,#marques summary',a=>Math.min(...a.map(e=>e.getBoundingClientRect().height))))>=43.9);
const pl=await E(()=>localStorage.flashcards_place_v1);await p.click('#marques [data-relire]');A.deepEqual(await fd(),[true,false],'marquée : rouge dès l’ouverture suivante');await k('ArrowDown');A.deepEqual(await fd(),[true,false],'rouge au verso aussi');await k('ArrowUp');A.deepEqual((await E(()=>deck.map(c=>c.id))).sort(),[z,z2].sort());await k('ArrowRight');A.equal(await pos(),1);await ferme();A.equal(await E(()=>localStorage.flashcards_place_v1),pl,'la place gardée ne bouge pas');A.equal(await E(()=>deck.length),0);
await p.click('#marques [data-rq]');A.equal((await M()).length,1);await p.click('#marques [data-rq]');A(await p.isHidden('#marques'),'liste vide : cachée');
await E(q=>q===null?localStorage.removeItem('flashcards_points_v1'):localStorage.setItem('flashcards_points_v1',q),q);
// situations hors du cours : fond jaune, recto et verso ; le rouge passe devant ; carte du cours : fond normal
{const x=await E(()=>D.items.map(x=>({it:x.n,th:x.theme,j:x.cards.findIndex((c,j)=>j&&/^Pièges/.test(c.sec)&&!/^Pièges|^Spécial/.test(x.cards[j-1].sec))})).find(x=>x.j>0));A(x,'aucune situation dans les données');
await u.matiere(x.th);await u.seul(x.it);await u.reviser();while(await pos()!==x.j-1)await k('ArrowRight');A.deepEqual(await fd(),[false,false]);await k('ArrowRight');A.deepEqual(await fd(),[false,true]);
const cf=()=>E(()=>getComputedStyle(document.getElementById('fs')).backgroundColor),j=await cf();if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3+dv.slice(0,4)+'-situ.png'});await k('ArrowDown');A.equal(await cf(),j,'même fond au verso');if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3+dv.slice(0,4)+'-situ-verso.png'});
await k('m');A.deepEqual(await fd(),[false,true]);await k('ArrowLeft');await k('ArrowRight');A.deepEqual(await fd(),[true,false],'le rouge passe devant');A.notEqual(await cf(),j);await k('ArrowDown');if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3+dv.slice(0,4)+'-rouge-verso.png'});await k('m');A.deepEqual(await fd(),[false,true]);await ferme()}
await matiere()}
await E(()=>localStorage.removeItem('flashcards_manette_v1'));await p.reload();
// pas de pause sur les fiches, et une ancienne pause y est annulée
const pz=await E(()=>deck[0].id);await E(z=>localStorage.setItem('flashcards_pause_v1',JSON.stringify({[z]:1})),pz);await p.reload();A.equal(await E(()=>deck[0].id),pz);await u.reviser();A(!await p.isVisible('#pausefs'));A.equal(await p.locator('.flag:visible').count(),2,'signaler et marque-page');await ferme();
// signaler
await carte(2);const id=await id0();A(!await p.isVisible('#fsmot'));await p.click('#flagfs');A.equal(await flag(),'⚑ Signalée');
// motifs : au doigt (plusieurs possibles), visibles en plein écran, gardés à la réouverture
A.equal(await p.locator('#fsmot button:visible').count(),3);await p.click('#fsmot [data-mot=tc]');A.equal(await flag(),'⚑ Signalée · Trop chargée');A(await E(()=>!document.getElementById('fs').hidden&&!back),'un motif ne retourne pas la carte');
await p.click('#fsmot [data-mot=hs]');A.equal(await flag(),'⚑ Signalée · 2 motifs');await p.click('#fsmot [data-mot=hs]');if(process.env.SHOTM)await p.screenshot({path:process.env.SHOTM});await ferme();
await p.reload();await u.reviser();A.equal(await id0(),id,'rouvert sur la même carte');A.equal(await flag(),'⚑ Signalée · Trop chargée');A.deepEqual(await E(()=>[...document.querySelectorAll('#fsmot [aria-pressed=true]')].map(b=>b.dataset.mot)),['tc']);A(await p.isVisible('#fsmot [data-mot=mq]'));
// carte non signalée : pas de motifs
await k('ArrowRight');A(!await p.isVisible('#fsmot'));A.equal(await flag(),'⚐ Signaler');await k('ArrowLeft');A(await p.isVisible('#fsmot'));await ferme();
// liste dans les Réglages : commentaire gardé, copie, retrait
await u.dansReglages('#signalees summary');await p.locator('#signalees input').pressSequentially('gef <b>"');await p.reload();
await u.reglages(true);A.match(await p.innerText('#signalees summary'),/\(1\)/);await p.click('#signalees summary');A.equal(await p.inputValue('#signalees input'),'gef <b>"');
await copie();await p.click('[data-copy]');A.match(await E(()=>__t),new RegExp('\\['+id+'\\].*\\| .*\\(trop chargée\\) → gef'));A.match(await p.innerText('#signalees .sgm'),/Trop chargée/);A.equal(await E(()=>document.documentElement.scrollWidth-innerWidth),0);await p.click('[data-rm]');A(await p.isVisible('#reg'));A(!await p.isVisible('#signalees'));
// à la manette : un bouton fait défiler signalée, chaque motif, puis retirée
await E(()=>localStorage.setItem('flashcards_manette_v1',JSON.stringify({flag:{tok:'k:KeyF',label:'F'}})));await p.reload();await u.reviser();
for(const t of ['⚑ Signalée','⚑ Signalée · En trop','⚑ Signalée · Trop chargée','⚑ Signalée · Incomplète','⚐ Signaler']){await k('f');A.equal(await flag(),t)}
A.equal(await E(()=>localStorage.flashcards_signal_v1),'{}');
// un toucher sur un motif garde la manette à l'écoute ; plusieurs motifs ou un commentaire ne sont pas effacés d'un appui
await k('f');await p.click('#fsmot [data-mot=tc]');A.equal(await E(()=>document.activeElement.id),'mntFocus');await p.click('#fsmot [data-mot=hs]');await k('f');A.equal(await flag(),'⚑ Signalée');
await E(()=>{const s=JSON.parse(localStorage.flashcards_signal_v1);for(const z in s)s[z].m='à garder';localStorage.flashcards_signal_v1=JSON.stringify(s)});await p.reload();await u.reviser();A.equal(await flag(),'⚑ Signalée');for(let n=0;n<5;n++)await k('f');
A.equal(await E(()=>Object.values(JSON.parse(localStorage.flashcards_signal_v1))[0].m),'à garder');await ferme();await E(()=>localStorage.removeItem('flashcards_signal_v1'));
// ancien format (sans motifs ni source) : toujours lisible, la source est retrouvée à la copie
await E(()=>localStorage.setItem('flashcards_signal_v1',JSON.stringify({[deck[0].id]:{it:'x',q:'y',m:''}})));await p.reload();await copie();await u.dansReglages('#signalees summary');await p.click('[data-copy]');A.match(await E(()=>__t),/\| /);await p.click('[data-rm]');await E(()=>localStorage.removeItem('flashcards_manette_v1'));await p.reload();
// point par point enlevé depuis la barre
await p.click('#chips [data-chip=pp]');A.equal(await p.getAttribute('#points','aria-pressed'),'false');
// manette : focus perdu puis rattrape
await carte(3,6);A.equal(await E(()=>{document.activeElement.blur();return document.activeElement.tagName}),'BODY');await p.waitForTimeout(1200);A.equal(await E(()=>document.activeElement.id),'mntFocus');
await p.waitForTimeout(6000);await k('ArrowDown');A(await E(()=>back));A.equal(await vis(),3);
// relachement perdu : appui marque « repetition » apres une pause ; vraie repetition ignoree
const kd=r=>E(r=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',repeat:r,bubbles:true,cancelable:true})),r),ku=()=>E(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true}))),i0=await pos();
await kd(false);await kd(true);A.equal(await pos(),i0+1);await p.waitForTimeout(1100);await kd(true);A.equal(await pos(),i0+2);
await ku();A.equal(await pos(),i0+2);await ku();A.equal(await pos(),i0+3,'appui manque');
// manette de jeu qui disparait sans evenement puis revient ; meme chose quand elle disparait bouton enfonce
const pad=on=>E(on=>{__pads=[{index:0,connected:true,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===15,value:+(on&&j===15)}))}]},on);
await pad(false);await p.waitForTimeout(400);await E(()=>{__pads=[null]});await p.waitForTimeout(700);await pad(true);await p.waitForTimeout(500);A.equal(await pos(),i0+4,'manette revenue : un appui, une carte');
await E(()=>{__pads=[null]});await p.waitForTimeout(700);await pad(true);await p.waitForTimeout(500);A.equal(await pos(),i0+5,'disparue bouton enfoncé : le nouvel appui compte');await pad(false);
// diagnostic copié depuis les Réglages
await ferme();await copie();await u.dansReglages('.mnt:not(#signalees) summary');await p.click('[data-act=diag]');for(const t of [await E(()=>localStorage.getItem('flashcards_manette_v1_diag')),await E(()=>__t)]){A.match(t,/répétition, rattrapé/);A.match(t,/manqué, rattrapé/)}
await u.reglages(false);A.equal(await E(()=>document.documentElement.scrollWidth-innerWidth),0);A.deepEqual(err,[]);console.log('options et veille OK',dv);await b.close()})().catch(e=>{console.log('OPT',e.message,e.stack.split('\n').filter(x=>/opt.js/.test(x))[0]);process.exit(1)})
