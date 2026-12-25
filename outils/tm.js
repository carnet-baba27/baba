const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch();
for(const dev of ['iPad (gen 7)','iPhone 13']){const c=await b.newContext({...devices[dev],offline:true}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads});
await p.goto('file:///home/user/BABA-Infection/BABA-Infection.html');
const go=n=>p.click(`.pagenav [data-page=${n}]`),k=x=>p.keyboard.press(x),st=()=>p.evaluate(()=>[idxS,fsFlipped,fsS.classList.contains('open')].join());
// par defaut, plein ecran
await p.click('#openFsS');await k('ArrowRight');A.equal(await st(),'1,false,true');await k('ArrowDown');A.equal(await st(),'1,true,true');await k('ArrowDown');A.equal(await st(),'1,true,true');await k('ArrowUp');A.equal(await st(),'1,false,true');await k('ArrowLeft');A.equal(await st(),'0,false,true');await k('Escape');A.equal(await st(),'0,false,false');
// apprentissage clavier (lettres)
await go('reglages');await p.click('.mnt summary');const L={show:'g',hide:'h',next:'f',prev:'e',exit:'o'};
for(const a in L){await p.click(`[data-act=${a}]`);await k(L[a])}
if(dev.startsWith('iPad'))await p.screenshot({path:'mnt.png'});
await p.reload();await go('situations');await p.click('#openFsS');
for(const [x,e] of [['f','1,false,true'],['g','1,true,true'],['g','1,true,true'],['h','1,false,true'],['h','1,false,true'],['g','1,true,true'],['f','2,false,true'],['e','1,false,true'],['o','1,false,false']]){await k(x);A.equal(await st(),e,x)}
// hors plein ecran et autres onglets
for(const [pg,cd,pr] of [['situations','cardS','progressS'],['gram','cardG','progressG'],['vect','cardV','progressV'],['abx','card','progress']]){await go(pg);const f=()=>p.evaluate(i=>document.getElementById(i).classList.contains('flipped'),cd),t=()=>p.evaluate(i=>document.getElementById(i).textContent,pr);
const t0=await t();await k('g');A(await f(),pg);await k('g');A(await f());await k('h');A(!await f());await k('f');A.notEqual(await t(),t0);await k('e');A.equal(await t(),t0)}
// recherche : on peut taper les lettres
await go('situations');await p.fill('#searchS','');await p.locator('#searchS').pressSequentially('gef');A.equal(await p.inputValue('#searchS'),'gef');await p.fill('#searchS','');
// manette de jeu
await p.evaluate(()=>{document.activeElement.blur();window.press=async i=>{const mk=on=>[{index:0,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===i,value:on&&j===i?1:0}))}];__pads=mk(false);dispatchEvent(new Event('gamepadconnected'));const w=()=>new Promise(r=>setTimeout(r,60));await w();__pads=mk(true);await w();await w();__pads=mk(false);await w()}});
await go('reglages');await p.click('.mnt summary');await p.click('[data-act=reset]');await p.click('[data-act=next]');await p.evaluate(()=>press(5));await go('situations');await p.click('#openFsS');const i0=+(await st()).split(',')[0];
const g=async i=>{await p.evaluate(i=>press(i),i);return st()};
A.equal(await g(5),`${i0+1},false,true`);A.equal(await g(0),`${i0+1},true,true`);A.equal(await g(1),`${i0+1},false,true`);A.equal(await g(14),`${i0},false,true`);A.equal(await g(9),`${i0},false,false`);
A.deepEqual(err,[]);console.log(dev,'OK');await c.close()}await b.close()})().catch(e=>{console.log(e.message,e.stack.split('\n').slice(0,6).join('\n'));process.exit(1)})
