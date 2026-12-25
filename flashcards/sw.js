const C='flashcards-v1',F=['./','data.json','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
/* images chiffrées : leur nom est l'empreinte du contenu, donc le cache d'abord. Une mise en cache qui échoue
   (stockage plein) ne doit jamais faire échouer la réponse. */
if(/\/img\/[0-9a-f]+\.bin$/.test(new URL(r.url).pathname)){e.respondWith(caches.open(C).then(k=>k.match(r).then(o=>o||fetch(r).then(x=>{if(x.ok)k.put(r,x.clone()).catch(()=>{});return x}))));return}
const net=fetch(r,{cache:'no-cache'}).then(async x=>{if(x.ok){const k=x.clone();try{await(await caches.open(C)).put(r,k)}catch(e){}}return x});
e.waitUntil(net.catch(()=>{}));
e.respondWith((async()=>{const old=await(await caches.open(C)).match(r,{ignoreSearch:true});if(!old)return net;
return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),new Promise(k=>setTimeout(()=>k(old),3000))])})())});
