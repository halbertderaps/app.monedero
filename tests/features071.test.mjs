import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import * as S from '../statements.mjs';
const date='2026-01-19',next='2026-01-20',m='2026-01';
const setup=()=>{const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:100000},{id:'save',name:'Ahorro',type:'savings',opening:20000}];s.cards=[{id:'credit',name:'Visa',type:'credit',account:'bank',limit:200000,debt:0},{id:'debit',name:'Diaria',type:'debit',account:'bank'}];return s};
const tx=(id,account,amount,extra={})=>({id,account,amount,type:'expense',date,description:id,category:'Otros',...extra});
const rows=(rs,extra={})=>({format:'CSV',kind:'unknown',rows:rs.map(r=>({valueDate:'',balance:null,...r})),start:rs.map(r=>r.date).sort()[0],end:rs.map(r=>r.date).sort().at(-1),opening:null,closing:null,balanceState:'unavailable',skipped:0,...extra});
const add=(s,id,r)=>S.commitStatement(s,id,r,Object.fromEntries(S.previewStatement(s,id,r).entries.map(x=>[x.rowId,{action:'new',category:'Otros'}])));
test('últimos movimientos: fecha descendente y desempate determinista sin perder compras de crédito o débito',()=>{
 const s=setup();s.transactions=[tx('compra banco','bank',100),tx('compra crédito','credit',200,{card:'credit'}),tx('compra débito','bank',300,{card:'debit'}),tx('nueva compra','bank',400,{date:next}),tx('mes anterior','bank',500,{date:'2025-12-10'})];
 const original=structuredClone(s.transactions);assert.deepEqual(S.historyRows(s,{month:m}).map(x=>x.id),['nueva compra','compra débito','compra crédito','compra banco']);
 assert.deepEqual(S.historyRows(s,{month:m,account:'credit'}).map(x=>x.id),['compra crédito']);
 assert.deepEqual(S.historyRows(s,{month:m,account:'debit'}).map(x=>x.id),['compra débito']);
 assert.deepEqual(S.historyRows(s,{month:m,account:'bank'}).map(x=>x.id),['nueva compra','compra débito','compra banco']);
 assert.equal(S.historyRows(s,{month:m,q:'CREDITO'}).length,1);assert.equal(S.historyRows(s,{month:m,q:'diaria'}).length,1);
 assert.equal(S.historyRows(s,{month:m,period:'all'}).length,5);assert.deepEqual(s.transactions,original);
 assert.equal(S.movementRoute(s,s.transactions[1]),'Visa · Crédito');assert.equal(S.movementRoute(s,s.transactions[2]),'Banco · Diaria · Débito');
});
test('compra, edición, liquidación y abono recalculan patrimonio, saldos y gastos sin duplicar movimientos',()=>{
 const s=setup(),r=rows([{date,amount:-12000,description:'Compra'}],{kind:'credit'});
 const b=add(s,'credit',r),id=b.entries[0].txId;assert.equal(C.balance(s,'credit'),-12000);assert.equal(C.balance(s,'bank'),100000);assert.equal(C.wealth(s).net,108000);assert.equal(C.metrics(s,m).expense,12000);
 s.transactions.find(t=>t.id===id).amount=15000;C.validateState(s);assert.equal(C.balance(s,'credit'),-15000);assert.equal(C.metrics(s,m).expense,15000);assert.equal(C.creditForecast(s,'bank').projected,85000);
 s.transactions.push(tx('liquidación','bank',15000,{type:'transfer',to:'credit',category:'',date:next}));
 assert.equal(C.balance(s,'credit'),0);assert.equal(C.balance(s,'bank'),85000);assert.equal(C.metrics(s,m).expense,15000);assert.equal(C.metrics(s,m).income,0);
 assert.equal(S.historyRows(s,{account:'credit',month:m}).length,2);assert.equal(S.historyRows(s,{account:'bank',month:m}).length,1);
 s.transactions.push(tx('abono','credit',100,{type:'adjustment',date:next,category:''}));
 assert.equal(C.balance(s,'credit'),100);assert.equal(C.metrics(s,m).income,0);assert.equal(C.wealth(s).net,105100);C.validateBackup(s);
 assert.equal(S.reverseStatement(s,b.id).retained,1);assert.ok(s.transactions.some(t=>t.id===id));
});
test('extracto no verificable o con fechas/fechas valor inválidas no genera una propuesta contable',()=>{
 const s=setup();const r=rows([{date,description:'Compra',amount:-1000,balance:99000}],{balanceState:'verified',opening:100000,closing:99000});
 assert.equal(S.previewStatement(s,'bank',r).entries.length,1);
 for(const invalid of [{...r,closing:100000},{...r,start:next},{...r,balanceState:'unavailable'},{...r,format:'PDF'},{...r,rows:[{...r.rows[0],valueDate:'2026-02-31'}]}]){
  assert.throws(()=>S.previewStatement(s,'bank',invalid),/extracto|movimientos/i);
 }
 assert.equal(s.transactions.length,0);
});
test('reversión conserva una contraparte si ya no se puede restaurar su antigua categoría',()=>{
 const s=setup();s.categories.push('Antigua');s.transactions.push(tx('contraparte','save',9000,{type:'income',category:'Antigua',description:'Traspaso'}));
 const r=rows([{date,description:'Traspaso',amount:-9000},{date,description:'Compra',amount:-200}]);const b=S.commitStatement(s,'bank',r,{'0':{action:'pair:contraparte'},'1':{action:'new',category:'Otros'}});
 s.categories=s.categories.filter(c=>c!=='Antigua');C.validateState(s);
 assert.deepEqual(S.reverseStatement(s,b.id),{removed:1,retained:1,restored:0});assert.equal(s.transactions.length,1);assert.equal(s.transactions[0].type,'transfer');
});
test('una copia no admite movimientos huérfanos de nóminas o retribuciones',()=>{
 for(const origin of ['payroll','pending']){const s=setup();s.transactions.push(tx('orphan','bank',100,{type:'income',origin,originId:'missing',category:'Nómina'}));assert.throws(()=>C.validateBackup(s),/incompatible|incoherentes/)}
});
test('extracto voluminoso conserva las coincidencias, orden y duplicados sin mutar el historial',()=>{
 const s=setup();s.transactions=Array.from({length:3500},(_,i)=>tx('operación '+i,'bank',i+100,{description:'Comercio '+i}));
 const r=rows(Array.from({length:1500},(_,i)=>({date,description:'Comercio '+i,amount:-(i+100)})));
 const plan=S.previewStatement(s,'bank',r);assert.equal(plan.counts.match,1500);assert.equal(plan.entries[1499].choice,'link:operación 1499');assert.equal(s.transactions.length,3500);assert.equal(s.statementImports.length,0);
});
