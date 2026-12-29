import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';

test('cálculo exacto con precedencia, signos, separadores y redondeo final',()=>{
 for(const [text,n] of [['1.234,56+0,44',123500],['0.1+0.2',30],['10−2×3',400],['10÷3×3',1000],['−0,01÷2',-1],['0,01/2',1],['2*3+9/2',1050]])assert.equal(C.calculate(text),n);
 assert.equal(C.calculate("12,345+0,005",3),12350);
 for(const text of ['3÷0','1,333','+','5×','(','1..5','1e3','1'.repeat(100),'99999999999*99'])assert.throws(()=>C.calculate(text));
});
test('la edición de metadatos nunca ajusta el saldo por omisión y admite cero explícito',()=>{
 const s=C.demo(),a=s.accounts[0],before=C.balance(s,a.id),count=s.transactions.length;
 C.saveAccount(s,{...a,name:'Renombrada'});
 assert.equal(C.balance(s,a.id),before);assert.equal(s.transactions.length,count);
 C.saveAccount(s,a,{current:0});assert.equal(C.balance(s,a.id),0);assert.equal(s.transactions.length,count+1);
});
test('preferencias de teclado, páginas y medios habituales sobreviven a la copia',()=>{
 const s=C.demo();assert.equal(C.preferences(s).keyboard,'calculator');assert.equal(C.preferences(s).pageSize,15);
 s.settings.preferences={source:'id:debit',keyboard:'system',pageSize:25};
 assert.equal(C.expenseSource(s),'debit');
 s.settings.hiddenSources=['debit','save'];
 const copy=C.validateBackup(s);
 assert.equal(C.preferences(copy).pageSize,25);assert.equal(C.preferences(copy).keyboard,'system');
 assert.ok(!C.sources(copy).some(a=>['debit','save'].includes(a.id)));
 assert.ok(C.sources(copy,'save').some(a=>a.id==='save'));
 assert.notEqual(C.expenseSource(copy),'debit');
});
test('último gasto conserva la tarjeta incluso en un empate de hora',()=>{
 const s=C.demo();s.transactions=['credit','debit'].map(card=>({type:'expense',account:card==='credit'?card:'bank',card,date:C.today(),category:card==='debit'?'Salud':'Otros'}));
 assert.equal(C.expenseSource(s),'debit');assert.equal(C.expenseCategory(s),'Salud');
 s.settings.preferences={categoryMode:'fixed',category:'Viajes'};assert.equal(C.expenseCategory(s),'Viajes');
});
test('borrar una categoría reasigna referencias y agrega presupuestos sin cambiar los saldos',()=>{
 const s=C.demo(),old='Alimentación',before=s.accounts.map(a=>C.balance(s,a.id));
 s.settings.lastCategory=old;s.settings.favoriteCategories=[old];
 assert.equal(C.orderedCategories(s)[0],old);
 s.budgets.push({id:'extra',category:'Otros',amount:2000,month:C.monthNow()});
 s.statementRules.push({id:'rule',type:'expense',pattern:'tienda',category:old});
 C.replaceCategory(s,old,'Comida');assert.equal(C.expenseCategory(s),'Comida');
 C.replaceCategory(s,'Comida');C.validateBackup(s);
 assert.equal(C.expenseCategory(s),'Otros');assert.deepEqual(C.categoryFavorites(s),[]);
 assert.equal(s.budgets.find(b=>b.category==='Otros').amount,32000);
 assert.equal(s.statementRules[0].category,'Otros');assert.equal(s.templates[0].category,'Otros');
 assert.deepEqual(s.accounts.map(a=>C.balance(s,a.id)),before);
 for(const cat of C.protectedCategories)assert.throws(()=>C.replaceCategory(s,cat));
});
