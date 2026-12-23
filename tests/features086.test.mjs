import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
test('la identidad reconoce alias de entidad y permite elegir un color manual',()=>{
 assert.equal(C.accountIdentity({institution:'  BANCO SANTANDER S.A. '}).key,'santander');
 assert.equal(C.accountIdentity({institution:'Santandér'}).key,'santander');
 assert.equal(C.accountIdentity({institution:' My Investor '}).initials,'MI');
 assert.equal(C.accountIdentity({institution:'Santander'}).logo,'./assets/banks/santander.png');
 assert.equal(C.accountIdentity({institution:'MyInvestor'}).logo,'./assets/banks/myinvestor.png');
 assert.equal(C.accountIdentity({institution:'N26'}).logo,'./assets/banks/n26.png');
 assert.equal(C.accountIdentity({institution:'N26',brandMode:'custom',color:'#abcdef'}).color,'#abcdef');
 assert.equal(C.accountIdentity({institution:'N26',brandMode:'custom',color:'#abcdef'}).logo,'');
 assert.equal(C.accountIdentity({institution:'Banco inventado',color:'#345678'}).color,'#345678');
 assert.equal(C.accountIdentity({institution:'No es Santander',name:'Santander'}).key,'');
});
test('la evolución diaria coincide con el saldo real, incluye traspasos y ajustes y excluye futuros',()=>{
 const s=C.empty();
 s.accounts=[{id:'a',name:'A',type:'bank',opening:100000},{id:'b',name:'B',type:'bank',opening:20000}];
 const tx=(id,date,type,account,amount,to)=>({id,date,type,account,amount,to});
 s.transactions=[
  tx('prev','2026-01-01','income','a',10000),
  tx('expense','2026-02-01','expense','a',5000),
  tx('send','2026-02-02','transfer','a',10000,'b'),
  tx('receive','2026-02-02','transfer','b',3000,'a'),
  tx('adjust','2026-02-03','adjustment','a',-2000),
  tx('future','2026-02-04','income','a',7000)
 ];
 const series=C.accountBalanceSeries(s,'a',4,'2026-02-03');
 assert.deepEqual(series.map(x=>x.balance),[110000,105000,98000,96000]);
 for(const x of series)assert.equal(x.balance,C.balance(s,'a',x.date));
 assert.equal(C.accountBalanceSeries(s,'b',4,'2026-02-03').at(-1).balance,27000);
 assert.deepEqual(C.accountBalanceSeries(s,'missing',4,'2026-02-03'),[]);
 assert.throws(()=>C.accountBalanceSeries(s,'a',0,'2026-02-03'));
});
test('la nueva identidad visual persiste en la copia y no altera los movimientos ni vínculos',()=>{
 const s=C.demo(),a=s.accounts[0],tx=structuredClone(s.transactions),cards=structuredClone(s.cards),w=C.wealth(s);
 const logo='data:image/png;base64,iVBORw0KGgo=';
 C.saveAccount(s,{...a,brandMode:'custom',logo,color:'#123abc'});
 assert.deepEqual(s.transactions,tx);assert.deepEqual(s.cards,cards);assert.deepEqual(C.wealth(s),w);
 assert.equal(C.validateBackup(s).accounts[0].logo,logo);
 assert.equal(C.accountIdentity(s.accounts[0]).logo,logo);
 assert.throws(()=>C.saveAccount(s,{...a,logo:'https://example.test/track.png'}));
 const invalid=structuredClone(s);invalid.accounts[0].logo='data:image/svg+xml;base64,abcd';assert.throws(()=>C.validateBackup(invalid));
});
