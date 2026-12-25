const {chromium,devices}=require('playwright'),fs=require('fs');const pw=fs.readFileSync('/home/user/BABA-Infection/mot-de-passe.txt','utf8').trim();
(async()=>{const b=await chromium.launch(),c=await b.newContext(devices['iPhone 13']),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('ERR',e.message));
const U='http://localhost:8123/';await p.goto(U);await p.fill('#p','faux');await p.click('#b');await p.waitForFunction(()=>document.getElementById('m').textContent);console.log(await p.innerText('#m'));
await p.fill('#p',pw);await p.click('#b');await p.waitForSelector('.reg-mark',{state:'attached'});console.log('ouvert',await p.evaluate(()=>SITUATIONS.length));
await p.evaluate(()=>document.querySelector('.reg-mark').click());await p.waitForTimeout(1500);
await c.setOffline(true);await p.reload();await p.waitForSelector('.reg-mark',{state:'attached'});
console.log('hors ligne',await p.evaluate(()=>[SITUATIONS.length,Object.keys(itemsSeen).length,!!document.querySelector('link[rel=manifest]')]));
await p.locator('#cardS').click();console.log(await p.locator('#cardS').getAttribute('class'));
await c.setOffline(false);const {execFileSync}=require('child_process');execFileSync('node',['tools/pwa.js','/home/user/BABA-Infection/site']);
const iv=JSON.parse(fs.readFileSync('/home/user/BABA-Infection/site/data.json')).iv;await p.reload();await p.waitForSelector('.reg-mark',{state:'attached'});
console.log('mise a jour recue sans mot de passe',await p.evaluate(async iv=>{const c=await caches.open('baba-v1');return (await(await c.match('data.json')).json()).iv===iv},iv));
await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
