import test from 'node:test';
import assert from 'node:assert/strict';
import {empty,preferences,expenseAccount,validateBackup} from '../core.mjs';
function sample(source='last'){
 const s=empty();
 s.settings.preferences={source};
 s.accounts=[{id:'bank'},{id:'cash',favorite:true}];
 s.cards=[{id:'credit',type:'credit'},{id:'debit',type:'debit',account:'bank'}];
 s.transactions=[
  {account:'credit',card:'credit',date:'2026-03-05',type:'expense'},
  {account:'bank',date:'2026-03-06',type:'transfer',to:'cash'},
  {account:'cash',date:'2026-02-01',type:'expense'}];
 return s;
}
test('sin preferencias previas el inicio conserva cinco movimientos y la última cuenta',()=>{
 const s=sample();delete s.settings.preferences;
 assert.equal(preferences(s).recent,5);assert.equal(expenseAccount(s),'bank');
 assert.equal(preferences(s).activity,'all');
});
test('último gasto reconoce crédito y débito y respeta el orden del historial',()=>{
 const s=sample('expense');assert.equal(expenseAccount(s),'credit');
 s.transactions.push({date:'2026-03-05',account:'bank',type:'expense',card:'debit'});
 assert.equal(expenseAccount(s),'bank');
});
test('cuenta fija, selección de favorita y alternativa si desaparece la cuenta',()=>{
 const s=sample('id:cash');assert.equal(expenseAccount(s),'cash');
 s.accounts.pop();assert.equal(expenseAccount(s),'bank');
 assert.equal(expenseAccount(sample('first')),'cash');
 assert.equal(expenseAccount(empty()),'');
});
test('preferencias en copias y recuperación frente a valores incompatibles',()=>{
 const s=empty();s.settings.preferences={source:'id:no-existe',recent:15,accounts:0,activity:'expense',density:'compact',motion:'reduce',category:'Otros'};
 const original=preferences(s);
 assert.deepEqual(validateBackup(s).settings.preferences,original);
 assert.equal(original.source,'last');assert.equal(original.accounts,0);
 s.settings.preferences.recent=-1;assert.equal(validateBackup(s).settings.preferences.recent,5);
});
