import test from 'node:test';
import assert from 'node:assert/strict';
import {cents,moneyText,euros} from '../core.mjs';
test('formato de España, punto decimal alternativo y cantidades pegadas',()=>{
 const examples=[['1.300,50',130050],['1300,50',130050],['1300.50',130050],['1.300',130000],['1.234.567,89',123456789],['1,234.56',123456],['1 234,56',123456],['1\u202f234,56 €',123456],['€ 1.234,56',123456],['-1.300,50',-130050],['−0,01',-1],['+25,8',2580],[',5',50],['.5',50],['0,01',1],['0.10',10],['10',1000],['0',0],['',0],['100000000000',10000000000000]];
 for(const [a,b] of examples)assert.equal(cents(a),b,a);
});
test('rechaza agrupaciones ambiguas, fracciones de céntimo y valores no numéricos',()=>{
 for(const a of ['1,234','1,234,567','1.23.456','1.234,567','1,23.45','0.001','1e3','1,','1.','1 2','1 23,45','--1','1+2','NaN','Infinity','€','1,2,3','100000000000,01','1.00.00'])assert.throws(()=>cents(a),undefined,a);
});
test('representación uniforme, incluido el punto de miles a partir de cuatro cifras',()=>{
 for(const [n,s] of [[0,'0,00'],[1,'0,01'],[-1,'-0,01'],[100000,'1.000,00'],[130050,'1.300,50'],[-123456789,'-1.234.567,89'],[10000000000000,'100.000.000.000,00']]){
  assert.equal(moneyText(n),s);assert.equal(cents(moneyText(n)),n);assert.equal(euros(n),s+'\u00a0€');
 }
 assert.equal(moneyText(-130050,false),'-1300,50');
});
