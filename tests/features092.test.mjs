import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import * as S from '../statements.mjs';
const date='2026-03-10';
function setup(receiver=''){
 const s=C.empty();
 s.accounts=[{id:'alt',name:'Otra',type:'savings',opening:0,favorite:true},{id:'bank',name:'Banco',type:'bank',opening:200000}];
 s.cards=[{id:'credit',name:'Tarjeta',type:'credit',limit:250000,debt:0,account:'bank'}];
 const g=C.saveSharedExpense(s,{receiver,transaction:{description:'Cena',date,account:'credit',card:'credit',amount:12000,category:'Restaurantes'},parts:['Ana','Luis','Pedro'].map(name=>({id:name,name,amount:3000}))});
 return {s,id:g.id};
}
const pay=(s,id,person='Ana')=>C.quickBizum(s,id,person,'21:15',date);
const report={format:'CSV',kind:'unknown',rows:[{date,valueDate:'',description:'Bizum Ana',amount:3000,balance:null}],start:date,end:date,opening:null,closing:null,balanceState:'unavailable',skipped:0};
test('tres Bizum idénticos en la cuenta de cargo, deuda intacta hasta liquidar',()=>{
 const {s,id}=setup();
 for(const name of ['Ana','Luis','Pedro']){
  assert.equal(pay(s,id,name).payment.account,'bank');assert.equal(C.wealth(s,date).net,197000);
 }
 assert.throws(()=>pay(s,id),/liquidada/);
 assert.equal(C.balance(s,'bank',date),209000);assert.equal(C.balance(s,'credit',date),-12000);
 assert.equal(C.creditForecast(s,'bank',date).projected,197000);
 s.transactions.push({id:'pay',description:'Liquidación',type:'transfer',account:'bank',to:'credit',date,amount:12000,category:''});
 assert.equal(C.balance(s,'bank',date),197000);assert.equal(C.balance(s,'credit',date),0);
 const m=C.metrics(s,'2026-03');assert.equal(m.income,0);assert.equal(m.expense,3000);assert.equal(C.sharedOutstanding(s,date),0);C.validateState(s);
});
test('cuenta alternativa, pago parcial, cobro del resto y deshacer',()=>{
 const {s,id}=setup('alt');
 C.recordSharedPayment(s,id,'Ana',{date,account:'bank',amount:1000});
 const restored=C.validateBackup(s),p=pay(restored,id).payment;
 assert.equal(p.amount,2000);assert.equal(p.account,'alt');assert.equal(C.balance(restored,'alt',date),2000);
 C.undoSharedReceipt(restored,id,p.id);assert.equal(C.balance(restored,'alt',date),0);assert.equal(C.sharedOutstanding(restored,date),8000);C.validateState(restored);
});
test('un ingreso previo requiere revisión sin crear otro abono',()=>{
 const {s,id}=setup();s.transactions.push({id:'existing',date,account:'bank',description:'Bizum',type:'income',amount:3000,category:'Otros ingresos'});
 const before=structuredClone(s);assert.equal(pay(s,id).review,true);assert.deepEqual(s,before);
 C.recordSharedPayment(s,id,'Ana',{},{existingTxId:'existing'});assert.equal(C.metrics(s,'2026-03').income,0);
});
test('la importación propone revisar un Bizum registrado y permite vincular sin duplicar',()=>{
 const {s,id}=setup(),p=pay(s,id).payment;
 const entry=S.previewStatement(s,'bank',report).entries[0];
 assert.equal(entry.choice,'skip');assert.match(entry.reason,/Bizum ya registrado/);
 S.commitStatement(s,'bank',report,{'0':{action:'link:'+p.txId}});
 assert.equal(C.balance(s,'bank',date),203000);C.undoSharedReceipt(s,id,p.id);
 assert.equal(C.balance(s,'bank',date),203000);assert.equal(C.sharedOutstanding(s,date),9000);C.validateState(s);
});
test('los repartos antiguos deducen la cuenta y las tarjetas no reciben Bizum',()=>{
 const {s,id}=setup();delete s.sharedExpenses[0].receiver;
 assert.equal(pay(s,id).payment.account,'bank');assert.throws(()=>setup('credit'),/Bizum/);
});
