import test from 'node:test';
import assert from 'node:assert/strict';
test('las ocho pantallas generan contenido con datos ficticios y sin errores de ejecución',async()=>{
 const app={innerHTML:''};const meta={content:''};const toast={textContent:'',classList:{add(){},remove(){}}};
 globalThis.document={querySelector(q){return q==='#app'?app:q==='#toast'?toast:meta},querySelectorAll(){return[]},documentElement:{dataset:{}},addEventListener(){}};
 globalThis.window={addEventListener(){},scrollTo(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.indexedDB={open(){const req={};queueMicrotask(()=>{req.result={transaction(){return {objectStore(){return {get(){const r={};queueMicrotask(()=>{r.result=undefined;r.onsuccess()});return r}}}}}};req.onsuccess()});return req}};
 const ui=await import('../app.mjs');
 await new Promise(resolve=>setTimeout(resolve,10));
 assert.match(app.innerHTML,/Empieza por tus cuentas/);
 await ui.handle('demo-start');
 assert.match(app.innerHTML,/Patrimonio neto/);assert.match(app.innerHTML,/Modo demostración/);
 for(const [page,text] of [['transactions','Historial de movimientos'],['accounts','Tarjeta crédito'],['budgets','Presupuestos de'],['goals','Entrada de vivienda'],['payroll','Historial de nóminas'],['analytics','Resumen mensual'],['settings','Copias de seguridad']]){
  await ui.handle('nav:'+page);assert.ok(app.innerHTML.includes(text),page);
 }
 await ui.handle('nav:payroll');await ui.handle('pay-tab:pending');assert.match(app.innerHTML,/Juicios/);await ui.handle('pay-tab:year');assert.match(app.innerHTML,/Desglose de conceptos/);
 await ui.handle('demo-exit');assert.match(app.innerHTML,/Empieza por tus cuentas/);
});
