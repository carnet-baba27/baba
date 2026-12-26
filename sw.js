/* BABA est retirée : ce fichier remplace l'ancien sur les appareils, vide son cache et se retire (Sensei a le sien) */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.delete('baba-v1').then(()=>self.registration.unregister())));
