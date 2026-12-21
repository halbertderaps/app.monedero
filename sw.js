const CACHE='monedero-v0.1.2-dev-1';
const FILES=['./','./index.html','./styles.css','./app.mjs','./core.mjs','./db.mjs','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/hero.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('monedero-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok&&FILES.some(f=>new URL(f,self.registration.scope).href===e.request.url)){const clone=r.clone();caches.open(CACHE).then(c=>c.put(e.request,clone));}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error())))});
