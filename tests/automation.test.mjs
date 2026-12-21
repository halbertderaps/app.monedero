import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
function state(){const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:500000},{id:'save',name:'Ahorro',type:'savings',opening:100000}];return s}
const rule=(extra={})=>({id:'r',description:'Traspaso',type:'transfer',account:'bank',to:'save',category:'',amount:130000,start:'2026-01-31',end:'',frequency:'monthly',active:true,mode:'auto',skipped:[],...extra});
test('frecuencias diarias, semanales, trimestrales, semestrales y anuales sin deriva',()=>{
 assert.deepEqual(C.dueDates(rule({frequency:'daily',start:'2026-02-27',end:'2026-03-02'}),'2026-03-10'),['2026-02-27','2026-02-28','2026-03-01','2026-03-02']);
 assert.deepEqual(C.dueDates(rule({frequency:'weekly',start:'2026-01-29'}),'2026-02-15'),['2026-01-29','2026-02-05','2026-02-12']);
 assert.deepEqual(C.dueDates(rule({frequency:'quarterly'}),'2026-10-31'),['2026-01-31','2026-04-30','2026-07-31','2026-10-31']);
 assert.deepEqual(C.dueDates(rule({frequency:'semiannual'}),'2027-01-31'),['2026-01-31','2026-07-31','2027-01-31']);
 assert.deepEqual(C.dueDates(rule({frequency:'annual',start:'2024-02-29'}),'2028-02-29'),['2024-02-29','2025-02-28','2026-02-28','2027-02-28','2028-02-29']);
 assert.equal(C.nextRecurring(rule(),'2026-01-31'),'2026-02-28');
 assert.equal(C.nextRecurring(rule({start:'2028-01-31'}),'2026-12-01'),'2028-01-31');
 assert.equal(C.nextRecurring(rule({end:'2026-01-31'}),'2026-01-31'),null);
});
test('auto registra solo reglas activas y conserva patrimonio; reapertura idempotente',()=>{
 const s=state();s.recurring=[rule(),rule({id:'manual',mode:'manual'}),rule({id:'paused',active:false})];
 const before=C.wealth(s,'2026-03-31').net;
 assert.equal(C.applyAutomatic(s,'2026-03-31').count,3);
 assert.equal(C.applyAutomatic(s,'2026-03-31').count,0);
 assert.equal(C.wealth(s,'2026-03-31').net,before);
 assert.equal(C.metrics(s,'2026-03').saving,0);
 assert.equal(C.balance(s,'save','2026-03-31'),490000);
 assert.equal(C.recurringPending(s,s.recurring[1],'2026-03-31').length,3);
});
test('coincidencias manuales se reservan para revisión y no se duplican',()=>{
 const s=state();s.recurring=[rule()];
 const d='2026-01-31';
 s.transactions=[{id:'m',type:'transfer',account:'bank',to:'save',date:d,amount:130000,description:'Ya realizada',category:''}];
 assert.equal(C.applyAutomatic(s,d).count,0);
 assert.deepEqual(C.recurringPending(s,s.recurring[0],d),[{date:d,duplicate:true}]);
 assert.throws(()=>C.applyRecurringDate(s,'r',d,false,d),/coincidente/);
 assert.equal(C.applyRecurringDate(s,'r',d,true,d),true);
 assert.equal(C.applyRecurringDate(s,'r',d,true,d),false);
 assert.equal(s.transactions.length,2);
});
test('omitir fecha conserva la marca incluso tras aplicar la regla otra vez',()=>{
 const s=state();s.recurring=[rule()];
 C.skipRecurring(s,'r','2026-01-31','2026-02-28');
 assert.equal(C.applyAutomatic(s,'2026-02-28').count,1);
 assert.equal(s.transactions[0].date,'2026-02-28');
 C.removeTx(s,s.transactions[0].id);
 assert.equal(C.applyAutomatic(s,'2026-02-28').count,0);
 assert.throws(()=>C.skipRecurring(s,'r','2026-03-31','2026-02-28'));
});
test('editar programación e importe no modifica histórico ni reconstruye vencimientos pasados',()=>{
 const s=state();const r=rule();C.saveRule(s,r);
 C.applyAutomatic(s,'2026-02-28');
 const old=s.recurring[0];C.saveRule(s,{...old,frequency:'weekly',amount:10000},old,'2026-03-10');
 assert.equal(s.recurring[0].effectiveFrom,'2026-03-10');
 assert.equal(C.applyAutomatic(s,'2026-03-10').count,0);
 assert.equal(s.transactions.length,2);assert.equal(s.transactions[0].amount,130000);
 assert.deepEqual(C.dueDates(s.recurring[0],'2026-03-31'),['2026-03-14','2026-03-21','2026-03-28']);
});
test('pausar y reanudar no rellena el periodo pausado',()=>{
 const s=state(),r=rule({start:'2026-01-01',frequency:'daily'});C.saveRule(s,r);C.applyAutomatic(s,'2026-01-02');
 s.recurring[0].active=false;
 assert.equal(C.applyAutomatic(s,'2026-01-05').count,0);
 const old=s.recurring[0];C.saveRule(s,{...old,active:true},old,'2026-01-06');
 assert.equal(C.applyAutomatic(s,'2026-01-07').count,2);
 assert.deepEqual(s.transactions.map(t=>t.date),['2026-01-01','2026-01-02','2026-01-06','2026-01-07']);
});
test('las plantillas permiten importe libre y no contabilizan hasta confirmar',()=>{
 const s=state(),t={id:'tpl',description:'Compra habitual',type:'expense',account:'bank',to:'',category:'Alimentación',amount:0,card:'',notes:'editable'};
 C.saveTemplate(s,t);assert.equal(s.transactions.length,0);assert.equal(C.balance(s,'bank'),500000);
 const draft=C.templateDraft(t,'2026-12-01');assert.equal(draft.id,undefined);
 assert.throws(()=>C.validateTx(s,draft));draft.amount=1250;C.validateTx(s,draft);
 assert.equal(C.references(s,'bank'),true);
 assert.throws(()=>C.saveTemplate(s,{...t,id:'bad',account:'missing'}));
 assert.doesNotThrow(()=>C.validateBackup(s));
});
test('copia anterior: plantillas vacías y reglas existentes en modo manual',()=>{
 const s=state();delete s.templates;s.recurring=[rule()];delete s.recurring[0].mode;delete s.recurring[0].effectiveFrom;
 const migrated=C.validateBackup(s);assert.deepEqual(migrated.templates,[]);assert.equal(migrated.recurring[0].mode,'manual');assert.equal(migrated.recurring[0].effectiveFrom,'2026-01-31');
 assert.equal(C.applyAutomatic(migrated,'2026-03-31').count,0);
 migrated.templates=[{id:'err',type:'expense',description:'a',account:'missing',amount:0,category:'Otros'}];assert.throws(()=>C.validateBackup(migrated));
});
