import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
const date='2026-03-01',feb='2026-02-01',mar='2026-03-01';
const setup=(extra={})=>{
 const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:100000},{id:'save',name:'Ahorro',type:'savings',opening:5000}];
 s.recurring=[{id:'bill',description:'Electricidad',type:'expense',account:'bank',to:'',category:'Vivienda y suministros',amount:7500,start:'2026-01-01',end:'',frequency:'monthly',active:true,mode:'manual',skipped:[],...extra}];return s;
};
test('editar un único vencimiento conserva la regla, registra el coste real y evita duplicados',()=>{
 const s=setup();const rule=structuredClone(s.recurring[0]);
 assert.equal(C.applyRecurringDate(s,'bill',feb,false,date,{amount:8937,description:'Electricidad febrero',notes:'Factura real'}),true);
 assert.equal(s.transactions[0].id,'rec-bill-'+feb);assert.equal(s.transactions[0].amount,8937);
 assert.equal(s.transactions[0].description,'Electricidad febrero');assert.equal(s.transactions[0].notes,'Factura real');
 assert.deepEqual(s.recurring[0],rule);assert.equal(C.balance(s,'bank',date),91063);assert.equal(C.metrics(s,'2026-02').expense,8937);
 assert.equal(C.applyRecurringDate(s,'bill',feb,false,date,{amount:100}),false);
 assert.deepEqual(C.recurringPending(s,s.recurring[0],date).map(d=>d.date),['2026-01-01',mar]);
 assert.equal(C.applyRecurring(s,'bill',date),2);assert.equal(C.applyRecurring(s,'bill',date),0);assert.equal(s.transactions.find(t=>t.date===mar).amount,7500);
 C.validateState(s);
});
test('el aviso de coincidencia usa el importe editado, no el previsto',()=>{
 const s=setup();s.transactions=[{id:'manual',description:'Factura real',type:'expense',account:'bank',category:'Vivienda y suministros',amount:8000,date:feb}];
 assert.equal(C.recurringPending(s,s.recurring[0],date).find(d=>d.date===feb).duplicate,false);
 assert.equal(C.previewRecurringDate(s,'bill',feb,{amount:8000},date).duplicate,true);
 assert.throws(()=>C.applyRecurringDate(s,'bill',feb,false,date,{amount:8000}),/coincidente/);assert.equal(s.transactions.length,1);
 assert.equal(C.applyRecurringDate(s,'bill',feb,true,date,{amount:8000}),true);
});
test('un importe distinto evita una coincidencia antigua, sin requerir confirmación errónea',()=>{
 const s=setup();s.transactions=[{id:'manual',description:'Otra factura',type:'expense',account:'bank',category:'Vivienda y suministros',amount:7500,date:feb}];
 assert.equal(C.recurringPending(s,s.recurring[0],date).find(d=>d.date===feb).duplicate,true);
 assert.equal(C.previewRecurringDate(s,'bill',feb,{amount:9900},date).duplicate,false);
 assert.equal(C.applyRecurringDate(s,'bill',feb,false,date,{amount:9900}),true);
});
test('los traspasos editados conservan destino, origen, patrimonio y fecha; futuras fechas y datos incorrectos se rechazan',()=>{
 const s=setup({type:'transfer',to:'save',category:'',description:'Traspaso'}),before=C.wealth(s,date).net;
 assert.throws(()=>C.applyRecurringDate(s,'bill',feb,false,date,{amount:0}),/importe/);
 assert.throws(()=>C.applyRecurringDate(s,'bill','2026-04-01',false,date,{amount:1}),/no ha llegado/);
 assert.throws(()=>C.applyRecurringDate(s,'bill',feb,false,date,{description:'   '}),/concepto/);
 assert.equal(s.transactions.length,0);
 C.applyRecurringDate(s,'bill',feb,false,date,{amount:12345,account:'save',to:'bank',date:mar,type:'income',id:'bad'});
 assert.deepEqual([s.transactions[0].account,s.transactions[0].to,s.transactions[0].date,s.transactions[0].type,s.transactions[0].id],['bank','save',feb,'transfer','rec-bill-'+feb]);assert.equal(C.balance(s,'save',date),17345);assert.equal(C.wealth(s,date).net,before);
 C.removeTx(s,s.transactions[0].id);assert.ok(s.recurring[0].skipped.includes(feb));assert.equal(C.applyRecurringDate(s,'bill',feb,false,date,{amount:1}),false);
 C.validateState(s);
});
test('permite variaciones de ingreso y ajustes negativos, y respeta una omisión o pausa',()=>{
 const s=setup({type:'income',category:'Otros ingresos'});C.applyRecurringDate(s,'bill',feb,false,date,{amount:12000});
 assert.equal(C.metrics(s,'2026-02').income,12000);C.skipRecurring(s,'bill',mar,date);assert.equal(C.applyRecurringDate(s,'bill',mar,false,date,{amount:200}),false);
 s.recurring[0].active=false;assert.throws(()=>C.applyRecurringDate(s,'bill','2026-01-01',false,date,{amount:2}),/pausada/);
 const a=setup({type:'adjustment',category:''});assert.equal(C.applyRecurringDate(a,'bill',feb,false,date,{amount:-123}),true);assert.equal(C.metrics(a,'2026-02').adjustment,-123);
});
