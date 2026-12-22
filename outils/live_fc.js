/* contrôle de la page publiée : ouverture avec le mot de passe, puis hors connexion */
const {chromium,devices}=require('playwright'),fs=require('fs');const pw=fs.readFileSync(process.env.BABA_DIR+'/mot-de-passe.txt','utf8').trim();
(async()=>{const b=await chromium.launch(),c=await b.newContext(devices['iPad (gen 7)']),p=await c.newPage();p.setDefaultTimeout(9000);
await p.goto(process.argv[2]);await p.fill('#p',pw);await p.click('#b');await p.waitForSelector('#review',{state:'attached'});await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(1500);
await c.setOffline(true);await p.reload();await p.waitForSelector('#review',{state:'attached'});console.log('ouverte et hors ligne OK, cartes :',await p.evaluate(()=>ALL.length+', items : '+D.items.length));await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
