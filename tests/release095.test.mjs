import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
function state(){const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:500000},{id:'save',name:'Ahorro',type:'savings',opening:100000}];return s}
const rule=(extra={})=>({id:'r',description:'Traspaso',type:'transfer',account:'bank',to:'save',category:'',amount:130000,start:'2026-01-31',end:'',frequency:'monthly',active:true,mode:'auto',skipped:[],...extra});
test('Al editar y pausar se conservan tres vencimientos, sin duplicar ni registrar automáticamente',()=>{
 const s=state(),today='2026-04-04';
 const r=C.saveRule(s,rule());
 const edited=C.saveRule(s,{...r,amount:9000,account:'save',to:'bank'},r,today);
 assert.equal(edited.held.length,3);
 C.applyAutomatic(s,today);assert.equal(s.transactions.length,0);
 const paused=C.saveRule(s,{...edited,active:false},edited,today);
 assert.deepEqual(C.recurringPending(s,paused,today),[]);
 const active=C.saveRule(s,{...paused,active:true},paused,'2026-05-04');
 assert.equal(C.recurringPending(s,active,'2026-05-04').length,3);
 const a=C.previewRecurringDate(s,'r','2026-02-28',{},today).transaction;
 assert.equal(a.amount,130000);assert.equal(a.account,'bank');assert.equal(a.id,'rec-r-2026-02-28');
 C.skipRecurring(s,'r','2026-01-31',today);
 C.applyRecurringDate(s,'r','2026-02-28',false,today);
 assert.equal(C.recurringPending(s,active,today).length,1);
 assert.equal(C.validateBackup(s).recurring[0].held[0].originId,'r');
});
test('Desde el próximo vencimiento mantiene hoy y permite cambiar la frecuencia',()=>{
 const s=state(),r=C.saveRule(s,rule()),date='2026-02-28';
 const v=C.saveRule(s,{...r,amount:4200,frequency:'weekly'},r,date,'next');
 assert.equal(C.previewRecurringDate(s,'r',date,{},date).transaction.amount,r.amount);
 assert.equal(C.nextRecurring(v,date),'2026-03-07');
 const w=C.saveRule(s,{...v,amount:800},v,date,'pending');
 assert.ok(w.held.every(t=>t.amount===800));
});
test('Reparto de objetivos limitado por el saldo y el 100 %',()=>{
 const s=state();s.goals=['a','b','c'].map(id=>({account:'bank',id,name:id,saved:0,target:500000,monthly:0}));
 const [a,b,c]=s.goals;a.share=2500;
 assert.equal(C.goalProgress(s,b),187500);
 assert.equal(C.goalProgress(s,c),187500);
 assert.equal(C.goalProgress(s,a),125000);
 C.validateBackup(s);
 b.share=8000;assert.throws(()=>C.validateBackup(s),/100/);
});
test('Teclado de gasto con porcentajes y redondeo final',()=>{
 assert.equal(C.calculate('50+25'),7500);assert.equal(C.calculate('200×15%'),3000);
 assert.equal(C.calculate('120,50−120,50×10%'),10845);assert.equal(C.calculate('1÷3×3'),100);
 assert.throws(()=>C.calculate('1÷0'));assert.throws(()=>C.calculate('30+'));
});
