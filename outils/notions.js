/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
/* « Mes notions » : vide, puis avec les cartes présentes (ou des cartes factices), et réouverture */
const {chromium,devices}=require('playwright'),A=require('assert'),fs=require('fs');(async()=>{const dir=process.env.BABA_DIR||'/home/user/BABA-Infection';
let h=fs.readFileSync(dir+'/Flashcards.html','utf8');if(!h.includes('NOTIONS-MODE')){console.log('pas de mode notions');return}
const m=h.match(/id="data">(.*?)<\/script>/s),D=JSON.parse(m[1]);
if(!(D.notions&&D.notions.items.length)){D.notions={themes:[{...D.themes[0],id:'nm-test',name:'Test'}],items:['a','b'].map(x=>({...D.items[0],n:'nm-'+x,name:'Sujet '+x,theme:'nm-test',cards:D.items[0].cards.slice(0,3).map(c=>({...c,id:'nm-'+x+c.id}))}))}}
const f=dir+'/notions-test.html';fs.writeFileSync(f,h.replace(m[1],()=>JSON.stringify(D).replace(/</g,'\\u003c')));
const b=await chromium.launch();try{const c=await b.newContext({...devices['iPad (gen 7)'],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+dir+'/Flashcards.html');await p.click('[data-k=mode][data-x=notions]');await p.reload();A(await p.locator('#review').count());await p.click('[data-k=mode][data-x=fiches]');A(await p.evaluate(()=>deck.length)>0);
await p.goto('file://'+f);await p.click('[data-k=mode][data-x=notions]');await p.reload();const id=await p.evaluate(()=>[deck.length,deck.every(c=>c.it.nm),deck[0].id]);A(id[0]>0&&id[1]);
await p.click('#openfs');await p.keyboard.press('ArrowDown');await p.keyboard.press('Digit1');await p.keyboard.press('Escape');A.match(await p.innerText('#review'),/\(1\)/);await p.click('#review');A.equal(await p.evaluate(()=>deck[0].id),id[2]);await p.keyboard.press('Escape');
const E=(f,a)=>p.evaluate(f,a),k=x=>p.keyboard.press(x);await E(()=>localStorage.removeItem('flashcards_notes_v1'));await p.reload();
// pause : la carte sort, R annule, puis « En pause » et reprise ; exclue des erreurs
const n0=await E(()=>deck.length),pz=await E(()=>deck[0].id);await p.click('#openfs');await k('ArrowDown');await k('Digit1');await k('ArrowLeft');A.equal(await E(()=>deck[i].id),pz);await p.click('#pausefs');A.equal(await E(()=>deck.length),n0-1);await k('ArrowUp');A.equal(await E(()=>deck[i].id),pz);await k('ArrowUp');await p.click('#pausefs');await k('Escape');
await p.reload();A(!await E(z=>deck.some(c=>c.id===z),pz));A(await E(()=>+document.getElementById('review').textContent.match(/\d+/)[0]===Object.values(marks).filter(x=>x==='rev').length));await p.click('[data-k=st][data-x=pause]');A.equal(await E(()=>deck.length),1);await p.click('#openfs');A.match(await p.innerText('#pausefs'),/Reprendre/);await p.click('#pausefs');A(await E(()=>document.getElementById('fs').hidden));await p.click('[data-k=st][data-x=""]');A.equal(await E(()=>deck.length),n0);A.equal(await E(z=>marks[z],pz),'rev');
// pause de tout un sujet : gardée à la réouverture, puis réactivée avec ses notes
if(await p.locator('[data-k=bulk]').count()){await p.locator('[data-k=it]:not([data-x=""])').first().click();const l=await E(()=>deck.map(c=>c.id)),nt=await E(()=>localStorage.flashcards_notes_v1);
await p.click('[data-k=bulk]');A.equal(await E(()=>deck.length),l.length);await p.click('[data-k=bulk]');A.equal(await E(()=>deck.length),0);A(!await p.isVisible('#warn'));
await p.reload();A(!await E(l=>deck.some(c=>l.includes(c.id)),l));A.equal(await E(()=>Object.keys(JSON.parse(localStorage.flashcards_pause_v1)).length),l.length);
await p.locator('[data-k=it]:not([data-x=""])').first().click();await p.click('[data-k=st][data-x=pause]');A.equal(await E(()=>deck.length),l.length);await p.click('[data-k=bulk]');await p.click('[data-k=bulk]');await p.reload();A(await E(l=>l.every(x=>deck.some(c=>c.id===x)),l));A.equal(await E(()=>localStorage.flashcards_notes_v1),nt);if(process.env.SHOTN)await p.screenshot({path:process.env.SHOTN})}
A.deepEqual(err,[]);console.log('mes notions OK')}finally{await b.close();fs.unlinkSync(f)}})().catch(e=>{console.log('NOTIONS',e.message,e.stack.split('\n').filter(x=>/notions.js/.test(x))[0]);process.exit(1)})
