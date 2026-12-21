/* Each release is activated only after a complete, verified offline snapshot. */
const RELEASE='022';
const VERSION='0.2.2 DEV';
const CACHE='monedero-v0.2.2-dev-022';
const ROOT=self.registration.scope;
const ASSETS=['./index.html','./styles.css?v='+RELEASE,'./app.mjs?v='+RELEASE,'./core.mjs?v='+RELEASE,'./db.mjs?v='+RELEASE,'./mobile.mjs?v='+RELEASE,'./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png','./assets/hero.webp'];
const abs=f=>new URL(f,ROOT).href;
const urls=new Set(ASSETS.map(abs));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  await cache.addAll(ASSETS.map(f=>new Request(abs(f),{cache:'reload'})));
  const get=async f=>(await cache.match(abs(f))).text();
  const [html,app,core,css,db,mobile]=await Promise.all([get('./index.html'),get('./app.mjs?v='+RELEASE),get('./core.mjs?v='+RELEASE),get('./styles.css?v='+RELEASE),get('./db.mjs?v='+RELEASE),get('./mobile.mjs?v='+RELEASE)]);
  if(!html.includes('data-release="'+RELEASE+'"')||!html.includes('app.mjs?v='+RELEASE)||!html.includes('styles.css?v='+RELEASE)||!app.includes("EXPECTED_RELEASE='"+VERSION+"'")||!['core','db','mobile'].every(f=>app.includes(f+'.mjs?v='+RELEASE))||!core.includes("VERSION='"+VERSION+"'")||!core.includes('function moneyText(')||![css,db,mobile].every(v=>v.includes('RELEASE:'+RELEASE)))throw Error('Archivos de distintas versiones; reintentar instalación.');
  await self.skipWaiting();
 }catch(err){await caches.delete(CACHE);throw err}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('monedero-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='MONEDERO_RELEASE'&&event.source?.postMessage)event.source.postMessage({type:'MONEDERO_RELEASE',release:RELEASE,version:VERSION});
});
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(ROOT))return;
 if(request.mode==='navigate'&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL(abs('./index.html')).pathname)){
  // Always start from the complete active snapshot. Updates are installed by a
  // separate worker and announced to clients; an unstable connection cannot mix releases.
  event.respondWith((async()=>{const cache=await caches.open(CACHE),cached=await cache.match(abs('./index.html'));if(cached)return cached;try{const response=await fetch(request,{cache:'no-store'});if(response.ok)return response}catch{}return Response.error()})());
  return;
 }
 if(urls.has(u.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(request)||await fetch(request,{cache:'no-store'})})());
 }
 // Never serve another release's cache through a guessed URL.
});
