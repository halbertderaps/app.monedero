import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const vendor=readdirSync(new URL('../vendor',import.meta.url),{recursive:true,withFileTypes:true}).filter(x=>x.isFile()&&x.name!=='LICENSE').map(x=>'vendor/'+x.parentPath.split('/vendor/').at(-1)+'/'+x.name);
const materials=readdirSync(new URL('../assets/cards/',import.meta.url)).map(f=>'assets/cards/'+f);
const banks=readdirSync(new URL('../assets/banks/',import.meta.url)).filter(f=>f.endsWith('.png')).map(f=>'assets/banks/'+f);
const artwork=readdirSync(new URL('../assets/headers/',import.meta.url)).map(f=>'assets/headers/'+f);
const root='https://example.test/app.monedero/';
function harness(stale=false){
 const handlers={},store=new Map(),assets=new Map(),requests=[];let offline=false,skipped=false,claimed=false;
 for(const f of ['index.html','styles.css','app.mjs','core.mjs','db.mjs','mobile.mjs','payroll.mjs','pdf-reader.mjs','statement-reader.mjs','statements.mjs','universal.mjs',...vendor,...banks,...materials,...artwork,'manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/hero.webp']){
  const path=['styles.css','app.mjs','core.mjs','db.mjs','mobile.mjs','payroll.mjs','pdf-reader.mjs','statement-reader.mjs','statements.mjs','universal.mjs'].includes(f)?f+'?v=090':f;
  assets.set(root+path,stale&&f==='core.mjs'?"export const VERSION='0.1.1 DEV';":f.startsWith('vendor/')||f.endsWith('.png')||f.endsWith('.webp')?'image':read(f));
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
 h.assets.set(root+'index.html','<html data-release="999">incomplete remote release</html>');
 const onlineShell=await h.get({method:'GET',url:root,mode:'navigate'});assert.match(await onlineShell.text(),/data-release="090"/);
 h.offline();
 assert.equal(artwork.length,8);
 assert.equal(materials.length,6);
 assert.equal(banks.length,15);
 for(const file of banks)assert.ok((await h.get(new Request(root+file))).ok,file);
 for(const file of [...artwork,...materials]){
  assert.ok((await h.get(new Request(root+file))).ok,file);
  const bytes=readFileSync(new URL('../'+file,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length>10000&&bytes.length<2000000);
 }
 for(const file of ['spa.traineddata','tesseract-core-lstm.wasm','tesseract-core-lstm.js','worker.min.js','tesseract.esm.min.js']){
  const res=await h.get(new Request(root+'vendor/ocr/'+file));assert.ok(res.ok,file);
 }
 const core=await h.get(new Request(root+'core.mjs?v=090'));assert.match(await core.text(),/function moneyText/);
 const html=await h.get({method:'GET',url:root,mode:'navigate'});assert.match(await html.text(),/data-release="090"/);
 const reader=await h.get(new Request(root+'pdf-reader.mjs?v=090'));assert.match(await reader.text(),/inspectPayrollPDF/);const worker=await h.get(new Request(root+'vendor/pdfjs-5.6.205/pdf.worker.min.mjs'));assert.ok(worker);
 const old=await h.get(new Request(root+'core.mjs'));assert.equal(old,undefined);
});
test('no se activa una instalación con módulo contable de una versión anterior',async()=>{
 const h=harness(true);await h.caches.open('monedero-v0.1.2-dev-1');await assert.rejects(h.fire('install'),/distintas versiones/);assert.equal(h.skipped,false);assert.equal(h.store.has('monedero-v0.8.10-dev-090'),false);assert.equal(h.store.has('monedero-v0.1.2-dev-1'),true);
});
test('HTML y módulos ES comparten la etiqueta de versión; protección ante un core obsoleto',()=>{
 assert.match(read('index.html'),/app\.mjs\?v=090/);assert.match(read('index.html'),/styles\.css\?v=090/);
 assert.match(read('app.mjs'),/core\.mjs\?v=090/);assert.match(read('app.mjs'),/db\.mjs\?v=090/);assert.match(read('app.mjs'),/mobile\.mjs\?v=090/);
 assert.match(read('app.mjs'),/C\.VERSION!==EXPECTED_RELEASE\|\|typeof C\.moneyText/);
});

test('un CSS o componente de gestos de una versión anterior impide la activación',async()=>{
 for(const file of ['styles.css','mobile.mjs','db.mjs','statement-reader.mjs','statements.mjs','universal.mjs']){
  const h=harness();await h.caches.open('monedero-v0.2.1-dev-021');h.assets.set(root+file+'?v=090','// RELEASE:021');
  await assert.rejects(h.fire('install'),/distintas versiones/);assert.equal(h.skipped,false);assert.equal(h.store.has('monedero-v0.2.1-dev-021'),true);
 }
});
test('el worker anuncia la versión verificada al cliente',async()=>{
 const h=harness();await h.fire('install');let response;h.handlers.message({data:{type:'MONEDERO_RELEASE'},source:{postMessage(m){response=m}}});
 assert.equal(response.version,'0.8.10 DEV');assert.equal(response.release,'090');
});

test('actualizar con una pestaña abierta conserva solo los módulos exactos de la versión inmediatamente anterior',async()=>{
 const h=harness();await h.caches.open('monedero-v0.8.9-dev-089');await h.caches.open('monedero-v0.6.0-dev-060');
 const previous=root+'pdf-reader.mjs?v=089';h.store.get('monedero-v0.8.9-dev-089').set(previous,new Response('old verified reader'));
 await h.fire('install');await h.fire('activate');h.offline();
 assert.equal(h.store.has('monedero-v0.6.0-dev-060'),false);
 assert.equal(await (await h.get(new Request(previous))).text(),'old verified reader');
 assert.match(await (await h.get(new Request(root+'pdf-reader.mjs?v=090'))).text(),/RELEASE:090/);
 assert.equal((await h.get(new Request(root+'core.mjs?v=089'))).type,'error');
 assert.equal(await h.get(new Request(root+'private.json?v=089')),undefined);
});
