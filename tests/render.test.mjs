import test from 'node:test';
import assert from 'node:assert/strict';
test('las ocho pantallas generan contenido con datos ficticios y sin errores de ejecución',async()=>{
 const handlers={};const app={innerHTML:''};const meta={content:'',style:{}};const toast={textContent:'',classList:{add(){},remove(){}}};
 const dialogEvents={};const dialog={innerHTML:'',className:'',open:false,showModal(){this.open=true},close(){this.open=false},addEventListener(type,fn){dialogEvents[type]=fn}};
 const inputs={type:{value:'expense'},card:{value:''},account:{value:'bank'},mode:{value:'manual'},template:{value:''},limit:{disabled:false},debt:{disabled:false},pdf:{files:[]},amount:{dataset:{},closest(){return null},setCustomValidity(){},removeAttribute(){}}};
 const fieldMock={style:{},querySelector(){return {disabled:false}}};
 const modalEvents={},submitButton={disabled:false},salaryRows=[];
 const modalForm={elements:inputs,dataset:{},submission:{},querySelector(q){return q==='[type=submit]'?submitButton:fieldMock},querySelectorAll(q){return q==='#earnings .salary-row'?salaryRows:[]},addEventListener(type,fn){modalEvents[type]=fn}};
 const NativeFormData=globalThis.FormData;globalThis.FormData=class{constructor(f){this.data=Object.entries(f.submission||{})}[Symbol.iterator](){return this.data[Symbol.iterator]()}};
 const submit=async data=>{modalForm.submission=data;meta.textContent='';await modalForm.onsubmit({preventDefault(){}});assert.equal(dialog.open,false,meta.textContent||'El formulario debe cerrarse al guardar')};
 const classes=new Set(),styles=new Map(),restored=[];const root={dataset:{release:'050'},classList:{add(x){classes.add(x)},remove(x){classes.delete(x)}}};
 const body={style:{setProperty(k,v){styles.set(k,v)},removeProperty(k){styles.delete(k)}}};
 globalThis.document={querySelector(q){return q==='#app'?app:q==='#toast'?toast:q==='#modal'?dialog:q==='#modal-form'?modalForm:meta},querySelectorAll(){return[]},documentElement:root,body,addEventListener(type,fn){(handlers[type]??=[]).push(fn)}};
 globalThis.window={scrollY:240,addEventListener(){},scrollTo(o){restored.push(o.top)},confirm:()=>true};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.indexedDB={open(){const req={};queueMicrotask(()=>{req.result={transaction(){const tx={objectStore(){return {get(){const r={};queueMicrotask(()=>{r.result=undefined;r.onsuccess();tx.oncomplete()});return r}}}};return tx}};req.onsuccess()});return req}};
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
 assert.match(app.innerHTML,/Patrimonio neto/);
 assert.match(app.innerHTML,/data-home-card="wealth"/);assert.match(app.innerHTML,/header-settings mobile-settings/);assert.doesNotMatch(app.innerHTML,/class="home-widget-tools"/);assert.doesNotMatch(app.innerHTML,/home-custom-toolbar/);assert.match(app.innerHTML,/data-action="home-custom"/);
 await ui.handle('home-custom');assert.match(dialog.innerHTML,/Personalizar pantalla de inicio/);assert.match(dialog.innerHTML,/home-credit/);
 await submit({'home-wealth':'on','home-expense':'on','home-payroll':'on'});
 assert.match(app.innerHTML,/data-home-card="payroll"/);assert.doesNotMatch(app.innerHTML,/data-home-card="income"/);
 // Long press with a simulated touch surface; a scroll-like movement cancels a pending drag.
 const cls=()=>({add(){},remove(){}});
 const grid={id:'home-layout',children:[],isConnected:true,classList:cls(),appendChild(el){this.children=this.children.filter(x=>x!==el);this.children.push(el)},insertBefore(el,before){this.children=this.children.filter(x=>x!==el);const i=this.children.indexOf(before);this.children.splice(i<0?this.children.length:i,0,el)}};
 const nodes=['wealth','expense','payroll'].map(id=>{const el={dataset:{homeCard:id},parentElement:grid,isConnected:true,classList:cls(),closest(q){return q==='[data-home-card]'?this:null},getBoundingClientRect(){const i=grid.children.indexOf(this);return {left:0,top:100+i*100,width:300,height:95}},cloneNode(){return {classList:cls(),style:{},removeAttribute(){},setAttribute(){},remove(){}}}};Object.defineProperty(el,'nextSibling',{get:()=>grid.children[grid.children.indexOf(el)+1]||null});return el});
 grid.children=[...nodes];document.body.appendChild=()=>{};document.elementFromPoint=()=>nodes[1];globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
 const press=(x,y,target=nodes[0])=>event({target,changedTouches:[{clientX:x,clientY:y,identifier:1}],touches:[{clientX:x,clientY:y,identifier:1}],stopImmediatePropagation(){}});
 const lastHandler=type=>handlers[type].at(-1);
 lastHandler('touchstart')(press(30,120));lastHandler('touchmove')(press(30,145));await new Promise(r=>setTimeout(r,470));assert.deepEqual(grid.children.map(el=>el.dataset.homeCard),['wealth','expense','payroll']);
 lastHandler('touchstart')(press(30,120));await new Promise(r=>setTimeout(r,470));lastHandler('touchmove')(press(30,230));lastHandler('touchend')(press(30,230));await new Promise(r=>setTimeout(r,30));
 assert.ok(app.innerHTML.indexOf('data-home-card="expense"')<app.innerHTML.indexOf('data-home-card="wealth"'));
 await ui.handle('home-arrange:expense');assert.match(dialog.innerHTML,/Orden de tarjeta/);
 await ui.handle('home-step:expense:1');assert.ok(app.innerHTML.indexOf('data-home-card="wealth"')<app.innerHTML.indexOf('data-home-card="expense"'));
 await ui.handle('home-custom');await submit(Object.fromEntries(['wealth','income','expense','saving','rate','scheduled','templates','flow','distribution','accounts','goals','recent','pending'].map(id=>['home-'+id,'on'])));
 assert.match(app.innerHTML,/Modo demostración/);
 for(const [page,text] of [['transactions','Historial de movimientos'],['accounts','Tarjeta crédito'],['budgets','Presupuestos de'],['goals','Entrada de vivienda'],['payroll','Historial de nóminas'],['analytics','Resumen mensual'],['settings','Copias de seguridad']]){
  await ui.handle('nav:'+page);assert.ok(app.innerHTML.includes(text),page);
 }
 await ui.handle('move-tab:recurring');assert.match(app.innerHTML,/Movimientos programados/);assert.match(app.innerHTML,/Aportación mensual a vivienda/);
 assert.equal((app.innerHTML.match(/class="schedule-actions rule-card-actions"/g)||[]).length,2);
 assert.match(app.innerHTML,/data-action="rec-history:r1"[^>]*>.*?Historial<\/button>/);
 assert.match(app.innerHTML,/data-action="rec-edit:r1"[^>]*>.*?Editar<\/button>/);
 await ui.handle('rec-edit:r1');assert.equal(classes.has('overlay-locked'),true);assert.equal(styles.get('--locked-scroll-y'),'-240px');assert.match(dialog.innerHTML,/class="modal-scroll"/);assert.equal(dialog.className,'rule-dialog rule-edit-dialog');assert.match(dialog.innerHTML,/Fecha final/);assert.match(dialog.innerHTML,/Guardar regla/);
 modalEvents.input();window.confirm=()=>false;await ui.handle('modal-close');assert.equal(dialog.open,true);assert.equal(classes.has('overlay-locked'),true);
 dialogEvents.cancel({preventDefault(){}});assert.equal(dialog.open,true);
 window.confirm=()=>true;await ui.handle('modal-close');assert.equal(dialog.open,false);assert.equal(classes.has('overlay-locked'),false);
 
 await ui.handle('rec-history:r1');assert.equal(dialog.className,'rule-dialog rule-history-dialog');assert.match(dialog.innerHTML,/Historial · Aportación mensual a vivienda/);assert.doesNotMatch(dialog.innerHTML,/Cancelar<\/button>/);
 await ui.handle('rec-review:r1');assert.equal(dialog.className,'rule-dialog rule-review-dialog');assert.match(dialog.innerHTML,/No hay vencimientos pendientes/);
 await ui.handle('rec-toggle:r1');assert.equal(dialog.className,'rule-dialog rule-confirm-dialog');assert.match(dialog.innerHTML,/Pausar regla/);
 await ui.handle('modal-close');assert.equal(classes.has('overlay-locked'),false);assert.equal(restored.at(-1),240);
 await ui.handle('drawer');assert.equal(classes.has('overlay-locked'),true);await ui.handle('drawer-close');assert.equal(classes.has('overlay-locked'),false);
 
 await ui.handle('move-tab:templates');assert.match(app.innerHTML,/Plantillas de movimientos/);assert.match(app.innerHTML,/Compra semanal/);
 await ui.handle('move-tab:history');assert.match(app.innerHTML,/Historial de movimientos/);assert.match(app.innerHTML,/mobile-transactions/);
 await ui.handle('nav:payroll');assert.match(app.innerHTML,/mobile-payroll/);assert.match(app.innerHTML,/Ingresar líquido/);await ui.handle('pay-link:p1');assert.match(dialog.innerHTML,/Ingresar líquido de nómina/);await submit({account:'bank',date:(await import('../core.mjs')).today()});assert.match(app.innerHTML,/Cambiar cuenta/);await ui.handle('pay-link:p1');assert.match(dialog.innerHTML,/Cambiar cuenta de ingreso/);await submit({account:'save',date:(await import('../core.mjs')).today()});await ui.handle('pay-tab:pending');assert.match(app.innerHTML,/Juicios/);await ui.handle('pay-tab:year');assert.match(app.innerHTML,/Desglose de conceptos/);assert.match(app.innerHTML,/Retenciones y cotizaciones/);assert.match(app.innerHTML,/Observatorio salarial/);assert.equal((app.innerHTML.match(/data-action="pay-month:/g)||[]).length,12);
 // Exercise actual form submit handlers against the isolated fictitious ledger.
 const C=await import('../core.mjs');const date=C.today();
 await ui.handle('nav:accounts');assert.match(app.innerHTML,/v0\.5\.0/);assert.match(app.innerHTML,/Previsión de cargo/);assert.match(app.innerHTML,/account-favorite:bank/);await ui.handle('account-favorite:save');assert.match(app.innerHTML,/account-favorite:save[^>]*aria-pressed="true"/);await ui.handle('account-new');await submit({name:'Cuenta auditada',type:'bank',institution:'Prueba',opening:'100,00',color:'#58677b'});assert.match(app.innerHTML,/Cuenta auditada/);
 await ui.handle('card-new');assert.match(dialog.innerHTML,/Día estimado de cargo/);await submit({name:'Tarjeta auditada',type:'credit',account:'bank',last4:'1111',color:'#58677b',limit:'500',debt:'0'});assert.match(app.innerHTML,/Tarjeta auditada/);
 await ui.handle('move-tab:history');await ui.handle('tx-new');await submit({description:'Gasto auditado',type:'expense',date,amount:'12,34',account:'bank',category:'Otros',card:'',notes:''});assert.match(app.innerHTML,/Gasto auditado/);
 await ui.handle('move-tab:recurring');await ui.handle('rec-new');await submit({description:'Traspaso auditado',type:'transfer',date,amount:'7,89',account:'bank',to:'save',category:'',card:'',notes:'',frequency:'monthly',end:'',mode:'auto',active:'true'});assert.match(app.innerHTML,/Traspaso auditado/);
 await ui.handle('move-tab:history');assert.match(app.innerHTML,/Traspaso auditado/);
 await ui.handle('move-tab:templates');await ui.handle('tpl-new');await submit({description:'Plantilla auditada',type:'expense',amount:'0',account:'bank',category:'Otros',card:'',notes:''});assert.match(app.innerHTML,/Plantilla auditada/);
 await ui.handle('nav:budgets');await ui.handle('budget-new');await submit({month:C.monthNow(),category:'Otros',amount:'321,00'});assert.match(app.innerHTML,/321,00/);
 await ui.handle('nav:goals');await ui.handle('goal-new');await submit({name:'Objetivo auditado',target:'5000',saved:'1200',account:'',monthly:'100',deadline:'',color:'#58677b'});assert.match(app.innerHTML,/Objetivo auditado/);
 await ui.handle('nav:payroll');await ui.handle('pay-tab:salary');await ui.handle('pay-new');assert.match(dialog.innerHTML,/Leer PDF en el dispositivo/);assert.match(dialog.innerHTML,/Turno \(opcional\)/);assert.match(dialog.innerHTML,/deduction-irpf/);assert.match(dialog.innerHTML,/deduction-social/);assert.match(dialog.innerHTML,/deduction-unknown/);salaryRows.push({dataset:{suggested:''},querySelector(q){return {value:q==='.line-name'?'Sueldo auditado':'1000,00'}}});
 await submit({period:C.monthNow(),date,kind:'extra',account:'bank',notes:'Prueba'});assert.match(app.innerHTML,/extra/);
 await ui.handle('pay-tab:pending');await ui.handle('pending-new');await submit({description:'Pendiente auditado',date,amount:'100,00',notes:''});assert.match(app.innerHTML,/Pendiente auditado/);
 await ui.handle('pending-pay:pe1');await submit({amount:'12,00',date,account:'bank'});assert.match(app.innerHTML,/Cobro parcial/);
 await ui.handle('nav:settings');await ui.handle('category-new');await submit({name:'Categoría auditada'});assert.match(app.innerHTML,/Categoría auditada/);
 await ui.handle('demo-exit');assert.match(app.innerHTML,/Empieza por tus cuentas/);globalThis.FormData=NativeFormData;
});
