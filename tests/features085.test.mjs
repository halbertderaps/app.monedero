import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import {readFileSync} from 'node:fs';
test('los seis acabados tienen un recurso local, las tarjetas antiguas mantienen su color',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const state=C.demo();
 delete state.cards[0].finish;
 const original=C.validateBackup(state).cards[0];
 assert.equal(C.cardFinish(original),'custom');
 assert.equal(original.color,state.cards[0].color);
 assert.equal(C.cardFinish({finish:'__proto__'}),'custom');
 assert.equal(C.cardFinish({finish:['gold']}),'custom');
 for(const finish of Object.keys(C.finishes)){
  if(finish!=='custom')assert.ok(css.includes('assets/cards/'+finish+'.webp'));
 }
});
test('editar una tarjeta con movimientos conserva su posición y los importes',()=>{
 const s=C.demo(),before=structuredClone(s),totals=C.wealth(s);
 C.saveCardDesign(s,{...s.cards[0],finish:'titanium'});
 assert.deepEqual(s.cards[1],before.cards[1]);
 assert.equal(s.cards[0].id,before.cards[0].id);
 assert.deepEqual(C.wealth(s),totals);
 assert.deepEqual(s.transactions,before.transactions);
 assert.equal(C.validateBackup(s).cards[0].finish,'titanium');
});
test('aplicar el acabado por entidad es opcional, ignora las entidades vacías y conserva límites y deuda',()=>{
 const s=C.demo();
 s.accounts.push({...s.accounts[0],id:'b2',institution:' Banco   PERSONAL '},{...s.accounts[0],id:'b3',institution:'Banco distinto'});
 s.cards.push({...s.cards[0],id:'card2',account:'b2'},{...s.cards[0],id:'card3',account:'b3'});
 const credit=structuredClone(s.cards[1]);
 C.saveCardDesign(s,{...s.cards[0],finish:'gold'},true);
 assert.deepEqual(s.cards[1],{...credit,finish:'gold'});
 assert.equal(s.cards[2].finish,'gold');assert.equal(s.cards[3].finish,'sapphire');
 C.saveCardDesign(s,{...s.cards[0],finish:'custom',color:'#abcdef'},true);
 assert.equal(s.cards[1].color,'#abcdef');
 s.accounts[0].institution='';assert.deepEqual(C.institutionPeers(s,s.cards[0]),[]);
});
