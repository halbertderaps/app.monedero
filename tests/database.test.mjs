import test from 'node:test';
import assert from 'node:assert/strict';
// Small IndexedDB transaction simulator: commits are atomic, failures are explicit.
// This tests the adapter's decision logic, not the browser's actual IndexedDB implementation.
function fakeDB({initial,failOpen=false,failWrite=false}={}){
 let state=initial===undefined?undefined:structuredClone(initial),opens=0,dbInstance;
 const defer=fn=>queueMicrotask(fn);
 const api={open(name,version){
  assert.equal(name,'monedero-local-v1');assert.equal(version,1);opens++;
  const r={};
  defer(()=>{
   if(failOpen){failOpen=false;r.error=Error('No disponible');r.onerror();return}
   const db={close(){},transaction(_store,mode){
    let aborted=false,pending,putCalled=false;
    const tx={error:null,abort(){aborted=true;defer(()=>tx.onabort?.())},objectStore(){return {
     get(key){assert.equal(key,'main');const req={};defer(()=>{req.result=state===undefined?undefined:structuredClone(state);req.onsuccess?.();
      if(aborted)return;if(mode==='readonly'){defer(()=>tx.oncomplete?.());return}
      defer(()=>{
       if(aborted)return;if(failWrite){failWrite=false;tx.error=Error('Cuota agotada');tx.onabort?.();return}
       if(putCalled)state=structuredClone(pending);tx.oncomplete?.()
      })
     });return req},
     put(value,key){assert.equal(key,'main');putCalled=true;pending=structuredClone(value)}
    }}};
    return tx;
   }};
   dbInstance=db;r.result=db;r.onsuccess();
  });
  return r;
 }};
 return {api,get state(){return structuredClone(state)},get opens(){return opens},get instance(){return dbInstance}};
}
test('lectura y escritura atómicas con versión optimista, rechazo de pestaña obsoleta',async()=>{
 const h=fakeDB();globalThis.indexedDB=h.api;const db=await import('../db.mjs?atomic');
 assert.equal(await db.read(),undefined);
 const a={revision:0,accounts:['A']};await db.write(a,0);assert.equal(a.revision,1);assert.deepEqual(await db.read(),{revision:1,accounts:['A']});
 const b={revision:0,accounts:['B']};await assert.rejects(db.write(b,0),/otra pestaña/);assert.equal(b.revision,0);assert.deepEqual(h.state.accounts,['A']);
 await db.write({revision:1,accounts:['C']},1);assert.equal(h.state.revision,2);
});
test('un fallo de escritura no muta la revisión en memoria ni reemplaza el registro persistido',async()=>{
 const h=fakeDB({initial:{revision:7,accounts:['A']},failWrite:true});globalThis.indexedDB=h.api;const db=await import('../db.mjs?rollback');
 const next={revision:7,accounts:['B']};await assert.rejects(db.write(next,7),/Cuota agotada/);
 assert.equal(next.revision,7);assert.deepEqual(h.state,{revision:7,accounts:['A']});
 await db.write(next,7);assert.equal(h.state.revision,8);assert.equal(next.revision,8);
});
test('el adaptador puede reabrir una conexión fallida o invalidada',async()=>{
 const h=fakeDB({initial:{revision:2},failOpen:true});globalThis.indexedDB=h.api;const db=await import('../db.mjs?retry');
 await assert.rejects(db.read(),/No disponible/);assert.deepEqual(await db.read(),{revision:2});assert.equal(h.opens,2);
 h.instance.onversionchange();assert.deepEqual(await db.read(),{revision:2});assert.equal(h.opens,3);
});
test('PIN derivado con sal, estable para validar y distinto para otra clave o sal',async()=>{
 const {pinHash,salt}=await import('../db.mjs?pin');
 const a=salt(),b=salt();assert.match(a,/^[a-f0-9]{32}$/);assert.notEqual(a,b);
 const result=await pinHash('1234',a);assert.match(result,/^[a-f0-9]{64}$/);assert.equal(await pinHash('1234',a),result);
 assert.notEqual(await pinHash('4321',a),result);assert.notEqual(await pinHash('1234',b),result);
});
