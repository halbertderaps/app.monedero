/* Each release has its own immutable application modules and cache. */
const RELEASE='021';
const CACHE='monedero-v0.2.1-dev-021';
const ROOT=self.registration.scope;
const ASSETS=['./index.html','./styles.css?v='+RELEASE,'./app.mjs?v='+RELEASE,'./core.mjs?v='+RELEASE,'./db.mjs?v='+RELEASE,'./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/hero.webp'];
const abs=f=>new URL(f,ROOT).href;
const urls=new Set(ASSETS.map(abs));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  // Bypass HTTP caches; verify the shell and module release before activating.
  await cache.addAll(ASSETS.map(f=>new Request(abs(f),{cache:'reload'})));
  const html=await (await cache.match(abs('./index.html'))).text();
  const app=await (await cache.match(abs('./app.mjs?v='+RELEASE))).text();
  const core=await (await cache.match(abs('./core.mjs?v='+RELEASE))).text();
  if(!html.includes('data-release="'+RELEASE+'"')||!html.includes('app.mjs?v='+RELEASE)||!app.includes("EXPECTED_RELEASE='0.2.1 DEV'")||!app.includes('core.mjs?v='+RELEASE)||!core.includes("VERSION='0.2.1 DEV'")||!core.includes('function moneyText('))throw Error('Archivos de distintas versiones; reintentar instalación.');
  await self.skipWaiting();
 }catch(err){await caches.delete(CACHE);throw err}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('monedero-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(ROOT))return;
 if(request.mode==='navigate'){
  // Online navigation can discover a new release. Never contaminate the offline snapshot.
  event.respondWith((async()=>{try{const response=await fetch(request,{cache:'no-store'});if(response.ok)return response;throw Error('Navegación no disponible')}catch{const cache=await caches.open(CACHE);return await cache.match(abs('./index.html'))||Response.error()}})());
  return;
 }
 if(urls.has(u.href)){
  // Versioned URLs are immutable, and never fall back to another release's cache.
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(request)||await fetch(request,{cache:'no-store'})})());
 }
 // Unknown/new-release URLs go to network untouched; no stale unversioned fallback.
});
