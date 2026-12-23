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
A.deepEqual(err,[]);console.log('mes notions OK')}finally{await b.close();fs.unlinkSync(f)}})().catch(e=>{console.log('NOTIONS',e.message,e.stack.split('\n').filter(x=>/notions.js/.test(x))[0]);process.exit(1)})
