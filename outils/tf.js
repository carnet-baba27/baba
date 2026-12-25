/* une boîte de dialogue fermée pendant l'arrêt du navigateur n'est pas un échec du test */
process.on('unhandledRejection',e=>{if(!/handleJavaScriptDialog/.test(String(e&&e.message))){console.error(e);process.exit(1)}});
const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch(),dv=process.argv[2];
const c=await b.newContext({...devices[dv],offline:true,timezoneId:'Europe/Paris'}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{window.__pads=[];navigator.getGamepads=()=>window.__pads});
const J0=new Date('2026-12-22T10:00:00+01:00').getTime();await p.clock.install({time:J0});const T=Math.round(Date.UTC(2026,11,22)/864e5);
const N=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('flashcards_notes_v1')||'{}')),k=x=>p.keyboard.press(x),bk=()=>p.evaluate(()=>back),cur=()=>p.evaluate(()=>deck[i]&&deck[i].id),len=()=>p.evaluate(()=>deck.length),rv=()=>p.innerText('#review');
const H=()=>p.evaluate(()=>!document.getElementById('fs').hidden);
/* copie de test : la matière qui a le plus d'items est mise en premier */
const fs=require('fs'),dir=process.env.BABA_DIR||'/home/user/BABA-Infection',tmp=dir+'/tf-'+process.pid+'.html';{const h=fs.readFileSync(dir+'/Flashcards.html','utf8'),m=h.match(/id="data">(.*?)<\/script>/s),D=JSON.parse(m[1]),n=t=>D.items.filter(x=>x.theme===t.id).length;D.themes.sort((x,y)=>n(y)-n(x));fs.writeFileSync(tmp,h.replace(m[1],()=>JSON.stringify(D).replace(/</g,'\\u003c')))}process.on('exit',()=>fs.rmSync(tmp,{force:true}));
await p.goto('file://'+tmp);const [TOT,I1,N1,I2]=await p.evaluate(()=>{const t=D.items.filter(x=>x.theme===f.th),a=t.find(x=>x.cards.length>3),b=t.find(x=>x!==a);return[scope().length,a.n,a.cards.length,b.n]});A.match(await rv(),/erreurs \(0\)/);A(await p.isDisabled('#review'));A.equal(await len(),TOT);
await p.click('.mnt summary');const L={show:'b',hide:'r',next:'d',prev:'u',ok:'y',mid:'x',ko:'a',exit:'l'};for(const a in L){await p.click(`[data-act=${a}]`);await k(L[a])}
// item choisi, serie libre : 1 faux, 1 a revoir, 1 juste
await p.reload();await p.click(`[data-k=it][data-x="${I1}"]`);await p.click('#openfs');A.equal(await len(),N1);
const ids=[];for(const g of ['a','x','y']){ids.push(await cur());await k(g);A.equal(await cur(),ids.at(-1),'pas de note au recto');await k('b');if(g==='a')await p.screenshot({path:(process.env.BABA_DIR||'.')+'/fc-'+dv.slice(0,4)+'.png'});await k(g)}
A.deepEqual(await N(),{[ids[0]]:{g:'ko'},[ids[1]]:{g:'mid'},[ids[2]]:{g:'ok'}});
await k('r');A(!(await N())[ids[2]]);A.equal(await cur(),ids[2]);A(await bk());await k('y');await k('l');A.match(await rv(),/\(2\)/);
// des jours plus tard : rien ne revient tout seul
await p.clock.setSystemTime(J0+40*864e5);await p.reload();A.match(await rv(),/\(2\)/);
await p.click('[data-k=it][data-x=""]');await p.click(`[data-k=it][data-x="${I2}"]`);A.match(await rv(),/\(0\)/);await p.click('[data-k=it][data-x=""]');A.match(await rv(),/\(2\)/);
// reprise : faux d'abord, faux revient, a revoir reste pour plus tard, juste sort
await p.click('#review');A.equal(await len(),2);A.equal(await cur(),ids[0]);await k('b');await k('a');A.equal(await len(),2);A.equal(await cur(),ids[1]);await k('b');await k('x');A.equal(await cur(),ids[0]);await k('b');await k('y');A.match(await p.innerText('#fsin'),/plus d’erreur/);await k('r');A.equal(await cur(),ids[0]);A(await bk());await k('y');await k('l');A(!await H());A.match(await rv(),/\(1\)/);A.equal(await len(),TOT);
await p.click('#review');await k('b');await k('y');await p.click('#fsx');A.match(await rv(),/\(0\)/);
// mode libre, tactile, filtre item, recherche
await p.click('#one');await k('a');A.equal(await p.evaluate(()=>i),1);A.equal(await p.locator('#mk .nt').count(),0);await k('r');A.equal(await p.evaluate(()=>i),0);A(await bk());await k('r');
await p.click(`[data-k=it][data-x="${I1}"]`);await p.click('#one');await k('x');A.equal(await len(),N1);await p.click('#review');A.equal(await len(),1);A(await p.evaluate(n=>deck.every(c=>c.it.n===n),I1));await p.click('#fsx');A.equal(await len(),N1);
await p.locator('#search').pressSequentially('bray');A.equal(await p.inputValue('#search'),'bray');await p.fill('#search','');
if(await p.locator('[data-v=grid]').count()){await p.click('[data-v=grid]');await k('y');await p.click('[data-v=one]')}
// manette de jeu
await p.evaluate(()=>{document.activeElement.blur();window.press=async n=>{const mk=on=>[{index:0,axes:[0,0],buttons:Array.from({length:17},(_,j)=>({pressed:on&&j===n,value:+(on&&j===n)}))}];const w=()=>new Promise(r=>setTimeout(r,60));__pads=mk(false);dispatchEvent(new Event('gamepadconnected'));await w();__pads=mk(true);await w();await w();__pads=mk(false);await w()}});
await p.click('.mnt summary');await p.click('[data-act=show]');await p.evaluate(()=>press(7));await p.click('#openfs');await p.evaluate(()=>press(7));A(await bk());await k('l');
// longues reponses
await p.click('[data-k=it][data-x=""]').catch(()=>{});await p.click('#openfs');
const long=await p.evaluate(()=>{let n=0,f=-1;for(let q=0;q<deck.length;q++){i=q;back=true;drawfs();const b=document.getElementById('fsbody');if(b.scrollHeight>b.clientHeight+4){n++;if(f<0)f=q}}if(f>=0){i=f;back=true;drawfs()}return [n,f]});
if(long[1]>=0){await p.evaluate(()=>press(7));A(await p.evaluate(()=>document.getElementById('fsbody').scrollTop>0));await k('b')}
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);A.deepEqual(err,[]);console.log('FC',dv,'OK, reponses longues:',long[0]);await b.close()})().catch(e=>{console.log('FC',process.argv[2],e.message,'\n',e.stack.split('\n').filter(x=>/tf.js/.test(x)).slice(0,2).join('\n'));process.exit(1)})
