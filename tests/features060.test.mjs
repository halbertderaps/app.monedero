import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
const date='2026-01-20',feb='2026-02-02',now='2026-02-28';
const setup=()=>{const s=C.empty();s.accounts=[{id:'bank',name:'Banco',type:'bank',opening:100000},{id:'save',name:'Ahorro',type:'savings',opening:0}];return s};
const draft=(parts=[{id:'a',name:'Ana',amount:3000},{id:'b',name:'Luis',amount:3000},{id:'c',name:'Eva',amount:3000}],extra={})=>({transaction:{date,description:'Cena',account:'bank',amount:12000,category:'Otros',...extra},parts});
const make=s=>C.saveSharedExpense(s,draft(),{until:now});
const pay=(s,g,part,amount,date=feb,account='save',opts={})=>C.recordSharedPayment(s,g.id,part,{date,account,amount},{until:now,...opts});
test('reparto exacto hasta el céntimo, incluida cuota propia',()=>{
 assert.deepEqual(C.equalSharedParts(10000,3),[3334,3333,3333]);assert.equal(C.sum(C.equalSharedParts(10001,7)),10001);assert.throws(()=>C.equalSharedParts(0,3));assert.throws(()=>C.equalSharedParts(100,52));
});
test('cena compartida, saldos reales, patrimonio y estadísticas mensuales sin dobles ingresos',()=>{
 const s=setup(),g=make(s);assert.equal(C.balance(s,'bank',date),88000);assert.deepEqual(C.wealth(s,date),{assets:97000,debts:0,net:97000});assert.equal(C.metrics(s,'2026-01').expense,3000);assert.equal(C.metrics(s,'2026-01').categories.Otros,3000);
 pay(s,g,'a',1000);pay(s,g,'b',3000,feb,'bank');assert.equal(C.balance(s,'bank',now),91000);assert.equal(C.balance(s,'save',now),1000);assert.equal(C.sharedOutstanding(s,now),5000);assert.equal(C.wealth(s,now).net,97000);assert.equal(C.metrics(s,'2026-02').income,0);assert.equal(C.metrics(s,'2026-02').expense,0);assert.equal(C.sharedOverview(s,now).paid,4000);C.validateState(s);
});
test('cobro parcial, anulación y reapertura de deuda asumida mantienen consistencia',()=>{
 const s=setup(),g=make(s),p=pay(s,g,'a',1000);assert.throws(()=>pay(s,g,'a',2100),/pendiente/);assert.throws(()=>pay(s,g,'a',100,date.slice(0,8)+'19'),/posterior/);
 assert.equal(C.settleSharedWithoutPayment(s,g.id,now,now),8000);assert.equal(C.sharedOutstanding(s,now),0);assert.equal(C.metrics(s,'2026-02').expense,8000);assert.equal(C.wealth(s,now).net,89000);C.reopenShared(s,g.id);assert.equal(C.sharedOutstanding(s,now),8000);assert.equal(C.metrics(s,'2026-02').expense,0);C.removeSharedPayment(s,g.id,p.id);assert.equal(C.balance(s,'save',now),0);assert.equal(C.sharedOutstanding(s,now),9000);C.validateState(s);
});
test('conversión de gasto e ingreso existentes sin duplicar movimientos ni saldos',()=>{
 const s=setup();s.transactions=[{id:'expense',type:'expense',...draft().transaction},{id:'bizum',type:'income',date:feb,account:'save',amount:3000,description:'Bizum',category:'Otros ingresos'}];
 const before=C.balance(s,'bank',now),g=C.saveSharedExpense(s,draft(),{existingTxId:'expense',until:now});assert.equal(C.balance(s,'bank',now),before);assert.equal(s.transactions.length,2);
 assert.throws(()=>pay(s,g,'a',3000),/coincidente/);const p=pay(s,g,'a',0,feb,'save',{existingTxId:'bizum'});assert.equal(s.transactions.length,2);assert.equal(C.metrics(s,'2026-02').income,0);assert.equal(C.balance(s,'save',now),3000);
 C.removeSharedPayment(s,g.id,p.id);assert.equal(C.metrics(s,'2026-02').income,3000);assert.equal(C.balance(s,'save',now),3000);C.validateState(s);
});
test('edición de reparto conserva cobros y rechaza reducir la cuota por debajo de lo recibido',()=>{
 const s=setup(),g=make(s);pay(s,g,'a',2500);
 assert.throws(()=>C.saveSharedExpense(s,{...draft([{id:'a',name:'Ana',amount:2000}]),id:g.id},{until:now}),/reducir/);
 assert.throws(()=>C.saveSharedExpense(s,{...draft([{id:'b',name:'Luis',amount:3000}]),id:g.id},{until:now}),/participantes/);
 const revised=C.saveSharedExpense(s,{...draft([{id:'a',name:'Ana',amount:3500},{id:'b',name:'Luis',amount:3500}]),id:g.id},{until:now});
 assert.equal(revised.txId,g.txId);assert.equal(C.sharedDetails(s,revised,now).pending,4500);assert.equal(C.metrics(s,'2026-01').expense,5000);assert.equal(C.balance(s,'bank',now),88000);C.validateState(s);
});
test('crédito: cargo íntegro, liquidación como traspaso, reembolso sin duplicar gasto',()=>{
 const s=setup();s.cards=[{id:'credit',name:'Crédito',type:'credit',account:'bank',limit:200000,debt:0}];const g=C.saveSharedExpense(s,draft(undefined,{account:'credit',card:'credit'}),{until:now});assert.equal(C.balance(s,'credit',date),-12000);assert.equal(C.creditForecast(s,'bank',date).pending,12000);assert.equal(C.metrics(s,'2026-01').expense,3000);
 s.transactions.push({id:'settle',type:'transfer',date:feb,account:'bank',to:'credit',amount:12000,description:'Liquidación',category:''});pay(s,g,'a',3000);assert.equal(C.balance(s,'credit',now),0);assert.equal(C.balance(s,'bank',now),88000);assert.equal(C.wealth(s,now).net,97000);assert.equal(C.metrics(s,'2026-02').expense,0);C.validateState(s);
});
test('orígenes protegidos, eliminación deliberada y desvinculación conservan movimientos',()=>{
 const s=setup(),g=make(s),p=pay(s,g,'a',3000);assert.throws(()=>C.removeTx(s,g.txId),/compartidos/);assert.throws(()=>C.removeTx(s,p.txId),/compartidos/);assert.throws(()=>C.deleteSharedExpense(s,g.id),/cobros/);
 C.unlinkSharedExpense(s,g.id);assert.equal(s.transactions.length,2);assert.equal(C.metrics(s,'2026-02').income,3000);assert.equal(C.metrics(s,'2026-01').expense,12000);assert.equal(C.sharedOutstanding(s,now),0);C.validateState(s);
});
test('detecta duplicados, fechas incorrectas y reparto superior al total',()=>{
 const s=setup(),g=make(s);assert.throws(()=>C.saveSharedExpense(s,draft(),{until:now}),/coincidente/);assert.throws(()=>C.saveSharedExpense(s,draft([{name:'Exceso',amount:13000}]),{until:now}),/superar/);assert.throws(()=>C.saveSharedExpense(s,draft(undefined,{date:'2027-01-01'}),{until:now}),/no válido/);
 pay(s,g,'a',1000);assert.throws(()=>pay(s,g,'a',1000),/coincidente/);pay(s,g,'a',1000,feb,'save',{allowDuplicate:true});C.validateState(s);
});
test('migración desde v0.5.1, contactos históricos y copias coherentes',()=>{
 const s=setup();delete s.sharedExpenses;delete s.contacts;C.validateState(s);assert.deepEqual(s.sharedExpenses,[]);assert.deepEqual(s.contacts,[]);assert.ok(C.homeCardCatalog.some(x=>x.id==='shared'&&x.optional));assert.ok(!C.visibleHomeCards(s.settings.homeLayout).includes('shared'));
 const g=make(s);const c=C.saveSharedContact(s,' Ana ');assert.equal(C.saveSharedContact(s,'ana').id,c.id);C.saveSharedContact(s,'Anabel',c.id);C.deleteSharedContact(s,c.id);assert.equal(g.parts[0].name,'Ana');C.validateState(s);
 const broken=structuredClone(s);broken.sharedExpenses=[];assert.throws(()=>C.validateBackup(broken));const broken2=structuredClone(s);broken2.sharedExpenses[0].parts[0].amount=900000;assert.throws(()=>C.validateBackup(broken2));C.validateBackup(s);
});
test('reembolso no dispara conciliación errónea de una regla de ingreso',()=>{
 const s=setup(),g=make(s);pay(s,g,'a',3000);
 const r={id:'rec',description:'Otro ingreso',type:'income',amount:3000,account:'save',category:'Otros ingresos',start:feb,frequency:'monthly',active:true,mode:'manual',skipped:[]};
 assert.equal(C.recurringPending(s,r,now)[0].duplicate,false);
});
