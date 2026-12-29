import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import * as S from '../statements.mjs';
import {inspectStatement} from '../statement-reader.mjs';
const date='2026-01-03';
const session=()=>{
 const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:20000}];
 const g=C.saveSharedExpense(s,{transaction:{date,time:'20:05',description:'Cena',amount:9000,category:'Otros',account:'bank'},parts:[{id:'a',name:'Ana',amount:3000},{id:'b',name:'Luis',amount:3000}]});
 return {s,g};
};
test('historial por fecha y hora, sin inventar horas para movimientos anteriores',()=>{
 const rows=[{id:1,date},{id:2,date,time:'23:01'},{id:3,date,time:'08:05'},{id:4,date},{id:5,date:'2026-01-04'},{id:6,date,time:'08:05'}];
 assert.deepEqual(C.sortTransactions(rows).map(t=>t.id),[5,2,6,3,4,1]);
 assert.equal(rows[0].id,1);assert.equal(C.validTime('24:00'),false);
 const {s}=session();s.transactions[0].time='09:67';assert.throws(()=>C.validateBackup(s));
});
test('borrar un reparto saldado conserva el ingreso vinculado y elimina el cobro manual solo si se indica',()=>{
 for(const refunds of ['keep','remove-manual']){
  const {s,g}=session();
  s.transactions.push({id:'bizum',date,time:'21:01',type:'income',description:'Bizum',account:'bank',category:'Otros ingresos',amount:3000});
  C.recordSharedPayment(s,g.id,'a',{},{existingTxId:'bizum'});
  C.recordSharedPayment(s,g.id,'b',{date,time:'22:19',amount:3000,account:'bank'},{allowDuplicate:true});
  assert.equal(C.sharedOverview(s).pending,0);
  assert.equal(S.historyRows(s,{period:'all'})[0].time,'22:19');
  C.deleteSharedExpense(s,g.id,{refunds});C.validateState(s);
  assert.equal(s.sharedExpenses.length,0);assert.equal(s.transactions.find(t=>t.id==='bizum').origin,undefined);
  assert.equal(C.balance(s,'bank'),refunds==='keep'?26000:23000);
 }
});
test('borrar un reparto abierto cancela sus pendientes y restaura el saldo',()=>{
 const {s,g}=session();C.deleteSharedExpense(s,g.id);C.validateState(s);
 assert.equal(C.balance(s,'bank'),20000);assert.equal(C.sharedOutstanding(s),0);
});
test('los extractos admiten hora separada o incluida en la fecha',async()=>{
 for(const [header,stamp] of [['Fecha;Hora','03/01/2026;9:30'],['Fecha y hora','03/01/2026 09:30']]){
  const r=await inspectStatement(new TextEncoder().encode(header+';Concepto;Importe\n'+stamp+';Pan;-1,20'),'banco.csv');
  assert.equal(r.rows[0].time,'09:30');
 }
});
test('el borrado mantiene un Bizum de extracto con su hora y sin vínculos huérfanos',()=>{
 const {s,g}=session();
 const report={format:'CSV',kind:'unknown',rows:[{date,time:'22:21',valueDate:'',description:'Bizum Ana',amount:3000,balance:null}],start:date,end:date,opening:null,closing:null,balanceState:'unavailable',skipped:0};
 S.commitStatement(s,'bank',report,{'0':{action:'shared:'+g.id+':a',category:'Otros'}});
 C.deleteSharedExpense(s,g.id,{refunds:'remove-manual'});
 C.validateState(s);assert.equal(s.transactions.length,1);assert.equal(s.transactions[0].time,'22:21');assert.equal(s.transactions[0].origin,undefined);
});
