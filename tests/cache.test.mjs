import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const root='https://example.test/app.monedero/';
function harness(stale=false){
 const handlers={},store=new Map(),assets=new Map(),requests=[];let offline=false,skipped=false,claimed=false;
 for(const f of ['index.html','styles.css','app.mjs','core.mjs','db.mjs','manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/hero.webp']){
  const path=['styles.css','app.mjs','core.mjs','db.mjs'].includes(f)?f+'?v=020':f;
  assets.set(root+path,stale&&f==='core.mjs'?"export const VERSION='0.1.1 DEV';":f.endsWith('.png')||f.endsWith('.webp')?'image':read(f));
 }
 const fetcher=async(req,opts)=>{requests.push([req.url||req,req.cache||opts?.cache]);if(offline)throw Error('offline');const data=assets.get(req.url||req);return data===undefined?new Response('not found',{status:404}):new Response(data)};
 const caches={async open(name){if(!store.has(name))store.set(name,new Map());const m=store.get(name);return{async addAll(rs){const pairs=await Promise.all(rs.map(async r=>{let response=await fetcher(r);if(!response.ok)throw Error('asset missing');return[r.url,response]}));for(const [k,v]of pairs)m.set(k,v)},async match(r){return m.get(r.url||r)?.clone()}}},async keys(){return [...store.keys()]},async delete(n){return store.delete(n)}};
 const self={registration:{scope:root},addEventListener(n,f){handlers[n]=f},async skipWaiting(){skipped=true},clients:{async claim(){claimed=true}}};
 vm.runInNewContext(read('sw.js'),{self,caches,fetch:fetcher,URL,Request,Response,location:{origin:'https://example.test'},Error,Set,Promise});
 return{handlers,store,assets,requests,caches,offline(){offline=true},get skipped(){return skipped},get claimed(){return claimed},async fire(n){let out;handlers[n]({waitUntil(p){out=p}});return out},async get(request){let p;handlers.fetch({request,respondWith(o){p=o}});return p}};
}
test('snapshots de caché versionados: se instala la versión correcta y resiste desconexión',async()=>{
 const h=harness();await h.caches.open('monedero-v0.1.2-dev-1');await h.fire('install');assert.equal(h.skipped,true);assert.ok(h.requests.every(x=>x[1]==='reload'));
 await h.fire('activate');assert.equal(h.claimed,true);assert.equal(h.store.has('monedero-v0.1.2-dev-1'),false);
 h.offline();
 const core=await h.get(new Request(root+'core.mjs?v=020'));assert.match(await core.text(),/function moneyText/);
 const html=await h.get({method:'GET',url:root,mode:'navigate'});assert.match(await html.text(),/data-release="020"/);
 const old=await h.get(new Request(root+'core.mjs'));assert.equal(old,undefined);
});
test('no se activa una instalación con módulo contable de una versión anterior',async()=>{
 const h=harness(true);await h.caches.open('monedero-v0.1.2-dev-1');await assert.rejects(h.fire('install'),/distintas versiones/);assert.equal(h.skipped,false);assert.equal(h.store.has('monedero-v0.2.0-dev-020'),false);assert.equal(h.store.has('monedero-v0.1.2-dev-1'),true);
});
test('HTML y módulos ES comparten la etiqueta de versión; protección ante un core obsoleto',()=>{
 assert.match(read('index.html'),/app\.mjs\?v=020/);assert.match(read('index.html'),/styles\.css\?v=020/);
 assert.match(read('app.mjs'),/core\.mjs\?v=020/);assert.match(read('app.mjs'),/db\.mjs\?v=020/);
 assert.match(read('app.mjs'),/C\.VERSION!==EXPECTED_RELEASE\|\|typeof C\.moneyText/);
});
