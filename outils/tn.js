const {chromium,devices}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch();
const c=await b.newContext({...devices[process.argv[2]],offline:true,timezoneId:'Europe/Paris'}),p=await c.newPage();p.setDefaultTimeout(4000);const err=[];p.on('pageerror',e=>err.push(e.message));
const J0=new Date('2026-12-22T10:00:00+01:00').getTime();await p.clock.install({time:J0});const day=n=>p.clock.setSystemTime(J0+n*864e5);
const N=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('baba_notes_v1')||'{}')),k=x=>p.keyboard.press(x),fl=()=>p.evaluate(()=>fsFlipped);
const cur=()=>p.evaluate(()=>deckS[idxS]&&deckS[idxS].group+'|'+deckS[idxS].situation),len=()=>p.evaluate(()=>deckS.length);
const T=await(await p.goto('file:///home/user/BABA-Infection/BABA-Infection.html'),p.evaluate(()=>Math.round(Date.UTC(2026,11,22)/864e5)));
const open=async()=>p.click('#reviewS');
A.equal(await p.innerText('#reviewS'),"À réviser aujourd'hui (20)");
await open();A.equal(await len(),20);
const a=await cur();await k('Digit3');A.deepEqual(await N(),{},'pas de note au recto');
await k('ArrowDown');await p.waitForTimeout(50);await p.screenshot({path:'nt-'+process.argv[2].slice(0,4)+'.png'});
await k('Digit3');let n=await N();A.equal(n[a].due,T+3);A.equal(await len(),19);A.equal(await fl(),false);
// annuler : note effacee, verso de la meme carte ; encore : recto
await k('ArrowUp');A.deepEqual(await N(),{});A.equal(await cur(),a);A.equal(await fl(),true);A.equal(await len(),20);await k('ArrowUp');A.equal(await fl(),false);await k('ArrowUp');A.equal(await cur(),a);
// faux : revient dans la seance puis demain
await k('ArrowDown');await k('Digit1');A.equal((await N())[a].due,T);A.equal(await len(),20);A.equal(await p.evaluate(a=>deckS.findIndex(c=>c.group+'|'+c.situation===a),a),5);
const b1=await cur();await k('ArrowDown');await p.click('#fsS .nt-mid');A.equal((await N())[b1].due,T+1);
const c1=await cur();for(let i=0;i<40&&await len();i++){await k('ArrowDown');await k('Digit3')}
n=await N();A.equal(n[a].due,T+1,'faux puis juste = demain');A.equal(n[c1].due,T+3);A.equal(Object.keys(n).length,20);
A.match(await p.innerText('#fsFaceS'),/terminée/);await k('Digit3');await k('ArrowDown');await k('Escape');
A.equal(await len(),228);A.equal(await p.innerText('#reviewS'),"À réviser aujourd'hui (0)");
// rechargement + lendemain : 2 dues + 20 neuves
await day(1);await p.reload();A.equal(await p.innerText('#reviewS'),"À réviser aujourd'hui (22)");
// echelle 3,7,15,30,60,60 sur c1 ; en avance ne change rien
const grade=async(card,g)=>{await p.evaluate(card=>{idxS=deckS.findIndex(c=>c.group+'|'+c.situation===card);renderCardS();cardS.classList.add('flipped')},card);await p.evaluate(g=>babaNotes.grade(g),g);return (await N())[card].due-T};
A.equal(await grade(c1,'ok'),3);let d=3;for(const s of [7,15,30,60,60]){await day(d);A.equal(await grade(c1,'ok'),d+s);A.equal(await grade(c1,'ok'),d+s,'2 fois le meme jour');d+=s}
await day(d);A.equal(await grade(c1,'mid'),d+1);await day(d+1);A.equal(await grade(c1,'ok'),d+1+60);
// mode libre : barre sous la carte, tactile, annuler
await p.reload();await p.locator('#cardS').click();A(await p.locator('#flashViewS .nt').isVisible());const f=await cur();await p.click('#flashViewS .nt-ko');A.notEqual(await cur(),f);A(!await p.locator('#flashViewS .nt').isVisible());await p.evaluate(()=>babaNotes.undo());A.equal(await cur(),f);
// filtre respecte
await p.locator('#themeFilters button').nth(1).click();await open();A(await p.evaluate(()=>deckS.length&&deckS.every(c=>groupTheme(c.group)===selTheme)));await p.click('#fsCloseS');A.equal(await p.evaluate(()=>deckS.length),23);
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
A.deepEqual(err,[]);console.log(process.argv[2],'OK');await b.close()})().catch(e=>{console.log(e.message,'\n',e.stack.split('\n').filter(x=>/tn.js/.test(x)).slice(0,2).join('\n'));process.exit(1)})
