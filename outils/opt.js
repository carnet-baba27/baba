/* point par point, signalement, manette restée longtemps sans appui */
const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch(),dv=process.argv[2]||'iPad (gen 7)';
const c=await b.newContext({...devices[dv],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads});
const k=x=>p.keyboard.press(x),E=(f,a)=>p.evaluate(f,a),vis=s=>E(s=>[...document.querySelectorAll(s+' .a>ul>li')].filter(x=>getComputedStyle(x).visibility==='visible').length,s);
await p.goto('file://'+(process.env.BABA_DIR||'/home/user/BABA-Infection')+'/Flashcards.html');
const go=n=>E(n=>{i=deck.findIndex(c=>c.a.filter(x=>x[0]===0).length===n);back=false;draw();return i},n);
// option eteinte : tout s'affiche
await go(4);await p.click('#openfs');await k('ArrowDown');A.equal(await vis('#fs'),4);await k('Escape');
// allumee, et retenue
await p.click('#points');await p.reload();A.equal(await p.getAttribute('#points','aria-pressed'),'true');const at=await go(4);await p.click('#openfs');
for(const n of [1,2]){await k('ArrowDown');A.equal(await vis('#fs'),n)}if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await p.locator('#fsbody').click();A.equal(await vis('#fs'),3);await k('ArrowDown');A.equal(await vis('#fs'),4);A.equal(await p.locator('#fs .encore').count(),0);await k('ArrowDown');A(await E(()=>back));A.equal(await vis('#fs'),4);
await k('ArrowUp');A(!await E(()=>back));await k('ArrowDown');A.equal(await vis('#fs'),1);await k('Digit3');A.equal(await E(()=>i),at+1);A(!await E(()=>back));await k('ArrowUp');A.equal(await vis('#fs'),4,'annuler montre tout');await k('ArrowUp');
await go(1);await k('ArrowDown');A.equal(await p.locator('#fs .encore').count(),0);await k('Escape');
// boutons tactiles sans manette, masques si la manette note ; erreurs dans l'ordre du cours
A(!await p.isVisible('#shuffle'));await E(()=>{i=0;back=false;draw()});await p.click('#openfs');const o=await E(()=>deck.slice(0,3).map(c=>c.id));
for(const g of ['mid','ko','mid']){await k('ArrowDown');A.equal(await p.locator('#fsmk .nt').count(),3);await p.click('#fsmk .nt-'+g)}await k('Escape');
await p.click('#review');A.deepEqual(await E(()=>deck.map(c=>c.id)),o);await k('Escape');
await E(()=>localStorage.setItem('flashcards_manette_v1',JSON.stringify({ok:{tok:'k:KeyY',label:'Y'},mid:{tok:'k:KeyX',label:'X'},ko:{tok:'k:KeyA',label:'A'}})));await p.reload();await p.click('#openfs');await k('ArrowDown');A(await E(()=>back));A.equal(await p.locator('.nt').count(),0);if(process.env.SHOT2)await p.screenshot({path:process.env.SHOT2});await k('y');A.equal(await E(()=>JSON.parse(localStorage.flashcards_notes_v1)[deck[0].id].g),'ok');await k('Escape');
await E(()=>localStorage.removeItem('flashcards_manette_v1'));await p.reload();
// pause : la carte sort, R annule, puis « En pause » et reprise ; exclue des erreurs
const n0=await E(()=>deck.length),pz=await E(()=>deck[0].id);await p.click('#openfs');await k('ArrowDown');await p.click('#fsmk .nt-ko');await k('ArrowLeft');A.equal(await E(()=>deck[i].id),pz);await p.click('#pausefs');A.equal(await E(()=>deck.length),n0-1);await k('ArrowUp');A.equal(await E(()=>deck[i].id),pz);await k('ArrowUp');if(process.env.SHOT3)await p.screenshot({path:process.env.SHOT3});await p.click('#pausefs');await k('Escape');
await p.reload();A(!await E(z=>deck.some(c=>c.id===z),pz));A(await E(()=>+document.getElementById('review').textContent.match(/\d+/)[0]===Object.values(marks).filter(x=>x==='rev').length));await p.click('[data-k=st][data-x=pause]');A.equal(await E(()=>deck.length),1);await p.click('#openfs');A.match(await p.innerText('#pausefs'),/Reprendre/);await p.click('#pausefs');A(await E(()=>document.getElementById('fs').hidden));await p.click('[data-k=st][data-x=""]');A.equal(await E(()=>deck.length),n0);A.equal(await E(z=>marks[z],pz),'rev');
// signaler
await go(2);const id=await E(()=>deck[i].id);await p.click('#openfs');await p.click('#flagfs');A.equal(await p.innerText('#flagfs'),'⚑ Signalée');await k('Escape');await p.click('#signalees summary');await p.locator('#signalees input').pressSequentially('gef <b>"');await p.reload();
A.match(await p.innerText('#signalees summary'),/\(1\)/);await p.click('#signalees summary');A.equal(await p.inputValue('#signalees input'),'gef <b>"');
await E(()=>{navigator.clipboard.writeText=async t=>{window.__t=t}});await p.click('[data-copy]');A.match(await E(()=>__t),new RegExp('\\['+id+'\\].*→ gef'));await p.click('[data-rm]');A(!await p.isVisible('#signalees'));
// manette : focus perdu puis rattrape
await p.click('#points');await go(3);await p.click('#openfs');await E(()=>document.activeElement.blur());A.equal(await E(()=>document.activeElement.tagName),'BODY');await p.waitForTimeout(1200);A.equal(await E(()=>document.activeElement.id),'mntFocus');
await p.waitForTimeout(6000);await k('ArrowDown');A(await E(()=>back));
// relachement perdu : appui marque « repetition » apres une pause ; vraie repetition ignoree
const kd=(rep)=>E(r=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',repeat:r,bubbles:true,cancelable:true})),rep),pos=()=>E(()=>i),i0=await pos();
await kd(false);await kd(true);A.equal(await pos(),i0+1);await p.waitForTimeout(1100);await kd(true);A.equal(await pos(),i0+2);
await E(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true})));A.equal(await pos(),i0+2);
await E(()=>document.activeElement.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true})));A.equal(await pos(),i0+3,'appui manque');
// manette de jeu qui disparait sans evenement puis revient
const pad=(on)=>E(on=>{__pads=[{index:0,connected:true,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===15,value:+(on&&j===15)}))}]},on);
await pad(false);await p.waitForTimeout(400);await E(()=>{__pads=[null]});await p.waitForTimeout(700);await pad(true);await p.waitForTimeout(400);A.equal(await pos(),i0+4);await pad(false);
await k('Escape');await p.locator('.mnt summary').first().click();await p.click('[data-act=diag]').catch(()=>{});A.match(await E(()=>localStorage.getItem('flashcards_manette_v1_diag')),/rattrapé/);
A.equal(await E(()=>document.documentElement.scrollWidth-innerWidth),0);A.deepEqual(err,[]);console.log('options et veille OK',dv);await b.close()})().catch(e=>{console.log('OPT',e.message,e.stack.split('\n').filter(x=>/opt.js/.test(x))[0]);process.exit(1)})
