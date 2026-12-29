import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';

const rule={id:'a',active:true,frequency:'monthly',type:'expense',amount:1080,start:'2027-01-31',skipped:[]};
test('el día 31 se adapta al mes e incluye años bisiestos sin duplicar registros',()=>{
 const s=C.empty();s.recurring=[rule];
 assert.equal(C.scheduledMonth(s,'2028-02').expense,1080);
 s.transactions=[{id:'rec-a-2028-02-29'}];
 assert.equal(C.scheduledMonth(s,'2028-02').count,0);
 assert.equal(C.scheduledMonth(s,'2028-03').count,1);
});
test('la previsión incluye todas las repeticiones del mes y separa los traspasos',()=>{
 const s=C.empty();s.recurring=[
  {...rule,frequency:'daily',skipped:['2027-02-02'],end:'2027-02-10'},
  {...rule,id:'b',type:'income',frequency:'weekly',amount:15000},
  {...rule,id:'c',type:'transfer',amount:50000},
  {...rule,id:'d',active:false},
  {...rule,id:'e',effectiveFrom:'2027-03-01'}
 ];
 s.transactions=[{id:'rec-a-2027-02-01'}];
 const before=structuredClone(s);
 assert.deepEqual(C.scheduledMonth(s,'2027-02'),{expense:8640,income:60000,transfer:50000,count:13});
 assert.deepEqual(s,before);
 assert.throws(()=>C.scheduledMonth(s,'2027-14'));
});
test('personalización de cuenta y objetivo en copias locales antiguas y nuevas',()=>{
 const s=C.demo();
 const before=C.balance(s,'bank');
 s.accounts[0].institution='Santander';
 s.accounts[0].brandMode='custom';s.accounts[0].color='#6736ee';
 s.goals[0].icon='peak';s.goals[0].color='#308652';
 const backup=C.validateBackup(s);
 assert.equal(C.accountIdentity(backup.accounts[0]).color,'#6736ee');
 assert.equal(backup.goals[0].icon,'peak');assert.equal(backup.goals[0].color,'#308652');
 assert.equal(C.balance(backup,'bank'),before);
 assert.doesNotThrow(()=>C.validateBackup(C.demo()));
});
