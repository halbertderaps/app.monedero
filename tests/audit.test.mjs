import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
test('cálculo optimizado del patrimonio coincide con cada saldo de cuenta en periodos históricos',()=>{
 const s=C.demo();
 for(const date of ['2024-01-01',C.today(),C.monthEnd(C.monthNow())]){
  const n=C.accountList(s).map(a=>C.balance(s,a.id,date));
  const result=C.wealth(s,date);
  assert.equal(result.net,C.sum(n));assert.equal(result.assets,C.sum(n.filter(x=>x>0)));assert.equal(result.debts,-C.sum(n.filter(x=>x<0))||0);
 }
});
test('meses y años bisiestos sin corrección implícita de año ni desbordamiento de fechas',()=>{
 assert.equal(C.shiftMonth('0099-12',1),'0100-01');assert.equal(C.shiftMonth('0001-01',-1),'0001-01');assert.equal(C.shiftMonth('9999-12',1),'9999-12');
 assert.equal(C.lastDay('1900-02'),28);assert.equal(C.lastDay('2000-02'),29);
 const rule={start:'9999-10-31',frequency:'monthly',active:true};
 assert.deepEqual(C.dueDates(rule,'9999-12-31'),['9999-10-31','9999-11-30','9999-12-31']);assert.equal(C.nextRecurring(rule,'9999-12-31'),null);
});
test('validar una mutación evita guardar estados imposibles y mantiene intacta la copia original',()=>{
 const initial=C.demo(),copy=structuredClone(initial);
 assert.equal(C.validateState(copy),copy);copy.transactions[0].account='no-existe';assert.throws(()=>C.validateState(copy),/incoherentes/);
 assert.doesNotThrow(()=>C.validateBackup(initial));assert.notEqual(initial.transactions[0].account,'no-existe');
 const legacy=C.empty();delete legacy.templates;assert.deepEqual(C.validateBackup(legacy).templates,[]);assert.equal(legacy.templates,undefined);
});
test('rechaza cantidades cuyo agregado perdería precisión en céntimos',()=>{
 const state=C.empty();state.accounts=[{id:'one',name:'A',type:'bank',opening:Number.MAX_SAFE_INTEGER},{id:'two',name:'B',type:'bank',opening:1}];
 assert.throws(()=>C.validateState(state),/incoherentes/);
});
test('un escenario con transferencias, gastos de crédito, liquidación, nómina, ajuste y cobros reconcilia cada saldo',()=>{
 const s=C.empty();s.accounts=[{id:'b',name:'Banco',type:'bank',opening:100000},{id:'a',name:'Ahorro',type:'savings',opening:10000}];s.cards=[{id:'c',name:'Crédito',type:'credit',account:'b',limit:200000,debt:0}];const date='2026-03-05';
 const add=(id,type,account,amount,extra={})=>{const t={id,type,account,amount,date,description:id,category:type==='expense'?'Otros':'',...extra};C.validateTx(s,t);s.transactions.push(t)};
 add('g','expense','c',12500,{card:'c'});add('l','transfer','b',5000,{to:'c'});add('t','transfer','b',20000,{to:'a'});add('v','adjustment','a',3000);
 C.savePayroll(s,{id:'p',period:'2026-03',date,earnings:[{name:'Bruto',amount:200000}],deductions:[{name:'IRPF',amount:40000}],account:'b'});
 s.pending=[{id:'q',description:'Retribución',date,amount:30000,payments:[]}];C.settlePending(s,'q',10000,date,'b');C.settlePending(s,'q',10000,date,'');
 assert.equal(C.balance(s,'b',date),245000);assert.equal(C.balance(s,'a',date),33000);assert.equal(C.balance(s,'c',date),-7500);
 assert.equal(C.wealth(s,date).net,270500);const m=C.metrics(s,'2026-03');assert.equal(m.income,170000);assert.equal(m.expense,12500);assert.equal(m.saving,157500);
 assert.doesNotThrow(()=>C.validateBackup(s));const restored=C.validateBackup(JSON.parse(JSON.stringify(s)));assert.deepEqual(C.wealth(restored,date),C.wealth(s,date));
});
