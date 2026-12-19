const C='fahmny-v3',A=['./','index.html','css/style.css','js/data.js','js/app.js','js/extra.js','js/config.js','js/ai.js','library.html','css/library.css','js/library.js','js/db-seed.js','js/firebase-config.js','assets/img/hero.svg','assets/img/logo.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request))));
