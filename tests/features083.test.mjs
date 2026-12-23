import test from 'node:test';
import assert from 'node:assert/strict';
import {conceptGroups} from '../payroll.mjs';
test('la suma conserva todos los apuntes y sus signos, sin mutar el recibo',()=>{
 const lines=[{name:'0100 · SUELDO Retro 01.2024',amount:1000},{name:'0100 · SUELDO',amount:200000},{name:'0100 · Sueldo Retro 02/2024',amount:-50}];
 const copy=structuredClone(lines),g=conceptGroups(lines);
 assert.equal(g.length,1);assert.equal(g[0].total,200950);
 assert.equal(g[0].label,'0100 · SUELDO');
 assert.deepEqual(g[0].entries.map(x=>x.line),copy);assert.deepEqual(lines,copy);
});
test('separar claves, conceptos y clases de retención diferentes',()=>{
 const lines=['0398 · PAGA EXTRA','0399 · PAGA EXTRA','0399 · PAGA EXTRAORDINARIA','IRPF','IRPF'].map((name,i)=>({name,amount:100,category:i===4?'other':'irpf'}));
 assert.equal(conceptGroups(lines).length,5);
});
test('el resultado cero no elimina los apuntes, los campos vacíos siguen siendo editables',()=>{
 const groups=conceptGroups([{name:'Plus',amount:50},{name:'Plus',amount:-50},{name:''},{name:''}]);
 assert.equal(groups.length,3);assert.equal(groups[0].total,0);assert.equal(groups[0].entries.length,2);
});
test('la agrupación del histórico permite reconstruir el orden original',()=>{
 const lines=Array.from({length:160},(_,i)=>({name:'Concepto '+i%4,amount:100+i}));
 const groups=conceptGroups(lines);
 assert.equal(groups.length,4);
 assert.deepEqual(groups.flatMap(g=>g.entries).sort((a,b)=>a.index-b.index).map(x=>x.line),lines);
});
