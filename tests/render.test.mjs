import test from 'node:test';
import assert from 'node:assert/strict';
test('las ocho pantallas generan contenido con datos ficticios y sin errores de ejecución',async()=>{
 const handlers={};const app={innerHTML:''};const meta={content:''};const toast={textContent:'',classList:{add(){},remove(){}}};
 globalThis.document={querySelector(q){return q==='#app'?app:q==='#toast'?toast:meta},querySelectorAll(){return[]},documentElement:{dataset:{}},addEventListener(type,fn){(handlers[type]??=[]).push(fn)}};
 globalThis.window={addEventListener(){},scrollTo(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.indexedDB={open(){const req={};queueMicrotask(()=>{req.result={transaction(){return {objectStore(){return {get(){const r={};queueMicrotask(()=>{r.result=undefined;r.onsuccess()});return r}}}}}};req.onsuccess()});return req}};
 const ui=await import('../app.mjs');
 await new Promise(resolve=>setTimeout(resolve,10));
 assert.match(app.innerHTML,/Empieza por tus cuentas/);
 assert.equal(document.documentElement.dataset.theme,'dark');
 let cancelled=0;
 const event=(extra={})=>({cancelable:true,preventDefault(){cancelled++},...extra});
 handlers.gesturestart[0](event());assert.equal(cancelled,1);
 handlers.touchmove[0](event({touches:[{},{}]}));assert.equal(cancelled,2);
 handlers.touchmove[0](event({touches:[{}]}));assert.equal(cancelled,2);
 handlers.wheel[0](event({ctrlKey:true}));assert.equal(cancelled,3);
 handlers.wheel[0](event({ctrlKey:false}));assert.equal(cancelled,3);
 const touch={clientX:40,clientY:50};
 for(let i=0;i<2;i++){handlers.touchstart[0](event({touches:[touch]}));handlers.touchend[0](event({touches:[],changedTouches:[touch],target:{closest:()=>null}}))}
 assert.equal(cancelled,4);
 // Application controls keep their normal taps (no artificial second-tap suppression).
 for(let i=0;i<2;i++){handlers.touchstart[0](event({touches:[touch]}));handlers.touchend[0](event({touches:[],changedTouches:[touch],target:{closest:()=>({})}}))}
 assert.equal(cancelled,4);
 await ui.handle('demo-start');
 assert.match(app.innerHTML,/Patrimonio neto/);assert.match(app.innerHTML,/Modo demostración/);
 for(const [page,text] of [['transactions','Historial de movimientos'],['accounts','Tarjeta crédito'],['budgets','Presupuestos de'],['goals','Entrada de vivienda'],['payroll','Historial de nóminas'],['analytics','Resumen mensual'],['settings','Copias de seguridad']]){
  await ui.handle('nav:'+page);assert.ok(app.innerHTML.includes(text),page);
 }
 await ui.handle('nav:payroll');await ui.handle('pay-tab:pending');assert.match(app.innerHTML,/Juicios/);await ui.handle('pay-tab:year');assert.match(app.innerHTML,/Desglose de conceptos/);
 await ui.handle('demo-exit');assert.match(app.innerHTML,/Empieza por tus cuentas/);
});
