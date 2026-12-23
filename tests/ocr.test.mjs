import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {ocrRows} from '../pdf-reader.mjs';
import {dissect} from '../universal.mjs';

// Exercise the bundled browser worker with local-only fetch and an invented receipt.
test('OCR español offline y conciliación de una imagen sintética', async()=>{
const root=fileURLToPath(new URL('../vendor/ocr/',import.meta.url));
const url='https://example.test/monedero/vendor/ocr/';
let dispatch;
const calls=[];
let resolve,reject;
const ctx={console,setTimeout,clearTimeout,URL,TextEncoder,TextDecoder,WebAssembly,Response,Request,Headers,performance,crypto:globalThis.crypto,Blob,location:{href:url+'worker.min.js'},WorkerGlobalScope:class{},navigator:{userAgent:'test'},fetch:async u=>{u=String(u);
assert(u.startsWith(url));
calls.push(u);
return new Response(fs.readFileSync(path.join(root,path.basename(u))),{headers:{'Content-Type':u.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})},addEventListener:(type,fn)=>{if(type==='message')dispatch=fn},postMessage:r=>{if(r.status==='resolve')resolve(r.data);
if(r.status==='reject')reject(r.data)}};
ctx.self=ctx;
vm.createContext(ctx);
ctx.importScripts=u=>{assert(u.startsWith(url));
vm.runInContext(fs.readFileSync(path.join(root,path.basename(u)),'utf8'),ctx)};
ctx.importScripts(url+'worker.min.js');
function job(action,payload){return new Promise((ok,fail)=>{resolve=ok;
reject=fail;
dispatch({data:{workerId:'1',jobId:'1',action,payload}})})}
await job('load',{options:{lstmOnly:true,corePath:url+'tesseract-core-lstm.js'}});
await job('loadLanguage',{langs:'spa',options:{langPath:url.slice(0,-1),gzip:false,cacheMethod:'none'}});
await job('initialize',{langs:'spa',oem:1,config:{}});
await job('setParameters',{params:{tessedit_pageseg_mode:'6',preserve_interword_spaces:'1',user_defined_dpi:'220'}});
const img=fs.readFileSync(new URL('./fixtures/nomina-sintetica.png',import.meta.url));
ctx.img=[...img];
const image=vm.runInContext('new Uint8Array(img)',ctx);
const data=await job('recognize',{image,options:{},output:{text:true,blocks:true}});
const r=dissect([ocrRows(data,1400)],true);
assert.equal(r.net,130000);
assert.equal(r.gross,150000);
assert.equal(r.deductions,20000);
assert.deepEqual(r.candidates.map(c=>c.role),['earn','earn','irpf']);
assert.equal(r.canApply,false);
assert.ok(calls.includes(url+'spa.traineddata'));
});
