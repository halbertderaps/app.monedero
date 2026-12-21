import test from 'node:test';
import assert from 'node:assert/strict';
test('las ocho pantallas generan contenido con datos ficticios y sin errores de ejecución',async()=>{
 const handlers={};const app={innerHTML:''};const meta={content:''};const toast={textContent:'',classList:{add(){},remove(){}}};
 const dialog={innerHTML:'',className:'',open:false,showModal(){this.open=true},close(){this.open=false}};
 const inputs={type:{value:'expense'},card:{value:''},account:{value:'bank'},mode:{value:'manual'},amount:{dataset:{},closest(){return null},setCustomValidity(){},removeAttribute(){}}};
 const fieldMock={style:{},querySelector(){return {disabled:false}}};
 const modalForm={elements:inputs,dataset:{},querySelector(){return fieldMock}};
 globalThis.document={querySelector(q){return q==='#app'?app:q==='#toast'?toast:q==='#modal'?dialog:q==='#modal-form'?modalForm:meta},querySelectorAll(){return[]},documentElement:{dataset:{}},addEventListener(type,fn){(handlers[type]??=[]).push(fn)}};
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
 assert.match(app.innerHTML,/shader-header/);assert.match(app.innerHTML,/Activar modo claro/);
 await ui.handle('toggle-theme');assert.equal(document.documentElement.dataset.theme,'light');assert.match(app.innerHTML,/Activar modo oscuro/);
 await ui.handle('toggle-theme');assert.equal(document.documentElement.dataset.theme,'dark');
 const field=ui.moneyControl('opening',130050,'required');assert.match(field,/type="text" inputmode="decimal"/);assert.match(field,/1\.300,50/);assert.match(field,/data-money-sign/);
 const el={value:'1.234,56',dataset:{min:'0.01',max:'2000'},required:true,disabled:false,setCustomValidity(v){this.error=v},setAttribute(n,v){this[n]=v}};
 assert.equal(ui.validateMoneyField(el,true),true);assert.equal(el.value,'1.234,56');
 el.value='1,234';assert.equal(ui.validateMoneyField(el,true),false);assert.match(el.error,/no válido/);
 el.value='-5,00';assert.equal(ui.validateMoneyField(el),false);assert.match(el.error,/mínimo/);
 el.value='2.001,00';assert.equal(ui.validateMoneyField(el),false);assert.match(el.error,/máximo/);
 el.value='1234.56';assert.equal(ui.validateMoneyField(el,true),true);assert.equal(el.value,'1.234,56');
 const positive=ui.moneyControl('amount',100,'required min="0.01"');assert.match(positive,/data-money-sign[^>]*hidden/);
 assert.match(app.innerHTML,/Patrimonio neto/);assert.match(app.innerHTML,/Modo demostración/);
 for(const [page,text] of [['transactions','Historial de movimientos'],['accounts','Tarjeta crédito'],['budgets','Presupuestos de'],['goals','Entrada de vivienda'],['payroll','Historial de nóminas'],['analytics','Resumen mensual'],['settings','Copias de seguridad']]){
  await ui.handle('nav:'+page);assert.ok(app.innerHTML.includes(text),page);
 }
 await ui.handle('move-tab:recurring');assert.match(app.innerHTML,/Movimientos programados/);assert.match(app.innerHTML,/Aportación mensual a vivienda/);
 assert.equal((app.innerHTML.match(/class="schedule-actions rule-card-actions"/g)||[]).length,2);
 assert.match(app.innerHTML,/data-action="rec-history:r1"[^>]*>.*?Historial<\/button>/);
 assert.match(app.innerHTML,/data-action="rec-edit:r1"[^>]*>.*?Editar<\/button>/);
 await ui.handle('rec-edit:r1');assert.equal(dialog.className,'rule-dialog rule-edit-dialog');assert.match(dialog.innerHTML,/Fecha final/);assert.match(dialog.innerHTML,/Guardar regla/);
 await ui.handle('rec-history:r1');assert.equal(dialog.className,'rule-dialog rule-history-dialog');assert.match(dialog.innerHTML,/Historial · Aportación mensual a vivienda/);assert.doesNotMatch(dialog.innerHTML,/Cancelar<\/button>/);
 await ui.handle('rec-review:r1');assert.equal(dialog.className,'rule-dialog rule-review-dialog');assert.match(dialog.innerHTML,/No hay vencimientos pendientes/);
 await ui.handle('rec-toggle:r1');assert.equal(dialog.className,'rule-dialog rule-confirm-dialog');assert.match(dialog.innerHTML,/Pausar regla/);
 await ui.handle('modal-close');
 
 await ui.handle('move-tab:templates');assert.match(app.innerHTML,/Plantillas de movimientos/);assert.match(app.innerHTML,/Compra semanal/);
 await ui.handle('move-tab:history');assert.match(app.innerHTML,/Historial de movimientos/);assert.match(app.innerHTML,/mobile-transactions/);
 await ui.handle('nav:payroll');assert.match(app.innerHTML,/mobile-payroll/);await ui.handle('pay-tab:pending');assert.match(app.innerHTML,/Juicios/);await ui.handle('pay-tab:year');assert.match(app.innerHTML,/Desglose de conceptos/);
 await ui.handle('demo-exit');assert.match(app.innerHTML,/Empieza por tus cuentas/);
});
