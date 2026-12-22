import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import * as P from '../payroll.mjs';
const date='2026-03-25';
const base=()=>{const s=C.empty();s.accounts=[{id:'a',name:'A',type:'bank',opening:100000},{id:'b',name:'B',type:'savings',opening:20000}];return s};
const hist=(r)=>({format:'monedero-payroll-history-v2',records:r});
const row={period:'2026-01',gross:500000,net:350000,deductions:150000,shift:'tarde'};
const detailed={period:'2026-02',gross:400000,net:280000,kind:'ordinaria',earnings:[{name:'Sueldo',amount:400000}],deductionLines:[{name:'/401 · Retención IRPF',amount:90000},{name:'/350 · Trab.cont.comunes',amount:27000},{name:'/380 · TRAB.FORMAC.PROFESIONAL',amount:2000},{name:'Cuota sindical',amount:1000}],employerContributions:[{name:'Empr.cont.comunes',amount:90000}]};
test('histórico v2 y recibo detallado: diferenciar retenciones, fórmula anual, huecos y empresa',()=>{
 const s=base();assert.deepEqual(P.mergePayrollImport(s,hist([row,detailed])),{added:2,skipped:0});
 assert.deepEqual(P.mergePayrollImport(s,hist([row,detailed])),{added:0,skipped:2});
 assert.equal(s.transactions.length,0);const a=P.payrollSummary(s,2026);
 assert.deepEqual([a.gross,a.net,a.deductions,a.irpf,a.social,a.other,a.unknown,a.employer,a.employerRecords,a.irpfRate,a.months,a.average],[900000,630000,270000,90000,29000,1000,150000,90000,1,null,2,315000]);
 const ms=P.payrollMonths(s,2026);assert.equal(ms.length,12);assert.equal(ms[0].unknown,150000);assert.equal(ms[1].net,280000);assert.equal(ms[11].count,0);
 assert.equal(P.payrollSummary(s,2025).months,0);C.validateState(s);
 assert.throws(()=>P.validatePayrollImport(hist([{...detailed,net:280001}])),/no coinciden/);
 assert.throws(()=>P.validatePayrollImport(hist([{...row,deductions:42}])),/bruto menos neto/);
});
test('migración del historial anterior: no altera céntimos, cuenta, movimiento ni registros manuales',()=>{
 const s=base();const p={id:'legacy',period:'2026-01',kind:'resumen',date,account:'a',source:'history-import',earnings:[{name:'Bruto mensual (resumen)',amount:500000}],deductions:[{name:'IRPF (resumen)',amount:150000}]};
 C.savePayroll(s,p);const before=C.balance(s,'a',date),transaction=structuredClone(s.transactions[0]);
 C.savePayroll(s,{...p,id:'manual',source:'',kind:'ordinaria',period:'2026-02',account:'',date:''});
 const next=C.validateBackup(s),tot=P.payrollSummary(next,2026);assert.equal(tot.unknown,150000);assert.equal(tot.irpf,150000);assert.equal(C.balance(next,'a',date),before);assert.deepEqual(next.transactions[0],transaction);
 assert.deepEqual(C.validateBackup(next),next);
});
test('histórico antiguo con diferencia íntegra mal etiquetada se importa sin atribuirla al IRPF',()=>{
 const s=base();P.mergePayrollImport(s,{format:'monedero-payroll-history-v1',records:[{period:'2026-01',gross:300000,net:240000,irpf:60000}]});
 const t=P.payrollSummary(s,2026);assert.equal(t.irpf,0);assert.equal(t.unknown,60000);
});
test('clasificación explícita, incluso si el concepto tiene un nombre ambiguo',()=>{
 assert.equal(C.deductionCategory({name:'IRPF',category:'unknown'}),'unknown');
 assert.equal(C.deductionCategory({name:'/401 · RETENCIÓN A CTA. IRPF'}),'irpf');
 assert.equal(C.deductionCategory({name:'Trab.cont.comunes'}),'social');
 assert.equal(C.deductionCategory({name:'TRAB.FORMAC.PROFESIONAL'}),'social');
 assert.equal(C.deductionCategory({name:'Otras deducciones (PDF)'}),'unknown');
 assert.equal(C.deductionCategory({name:'Cuota sindical'}),'other');
});
test('editar cuenta referenciada mantiene identidad, transferencias, saldo, nómina, objetivo y previsiones; ajuste no cuenta como ingreso',()=>{
 const s=base();s.cards=[{id:'credit',name:'Crédito',type:'credit',account:'a',debt:12000,limit:100000}];
 s.transactions.push({id:'transfer',type:'transfer',account:'a',to:'b',amount:10000,date,description:'Traspaso',category:''});
 C.savePayroll(s,{id:'p',period:'2026-03',date,account:'a',kind:'ordinaria',earnings:[{name:'Salario',amount:100000}],deductions:[]});
 s.goals=[{id:'g',name:'Ahorro',account:'a',target:500000,saved:0,monthly:10000}];
 const before=C.balance(s,'a',date),dest=C.balance(s,'b',date),wealth=C.wealth(s,date).net;
 C.saveAccount(s,{...s.accounts[0],type:'savings',name:'Renombrada'});
 assert.equal(C.accountName(s,'a'),'Renombrada');assert.equal(C.balance(s,'a',date),before);assert.equal(s.cards[0].account,'a');assert.equal(s.payrolls[0].account,'a');
 assert.equal(C.wealth(s,date).net,wealth);assert.equal(C.creditForecast(s,'a',date).projected,before-12000);
 assert.throws(()=>C.saveAccount(s,{...s.accounts[0],type:'investment'}),/tarjetas asociadas/);
 C.saveAccount(s,{...s.accounts[0]},{current:before+12345,date});assert.equal(C.balance(s,'a',date),before+12345);assert.equal(C.balance(s,'b',date),dest);assert.equal(C.metrics(s,'2026-03').income,100000);assert.equal(C.metrics(s,'2026-03').adjustment,12345);
 assert.equal(C.goalProgress(s,s.goals[0],date),before+12345);C.validateState(s);
 C.savePayroll(s,{...s.payrolls[0],account:'b'});assert.equal(C.balance(s,'a',date),before+12345-100000);assert.equal(C.balance(s,'b',date),dest+100000);C.validateState(s);
});
