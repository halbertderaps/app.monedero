import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyTotals} from '../statements.mjs';
import {empty,preferences,validateBackup} from '../core.mjs';
test('neto filtrado por día en céntimos, con reintegros, compras y ajustes',()=>{
 const date='2026-03-01';
 const rows=[{date,type:'income',amount:12345},{date,type:'expense',amount:1099},{date,type:'income',origin:'shared-refund',amount:330},{date,type:'adjustment',amount:-6},{date:'2026-03-02',type:'expense',amount:101}];
 assert.deepEqual([...dailyTotals(rows)],[[date,11570],['2026-03-02',-101]]);
});
test('un traspaso afecta a cada cuenta y es neutro en el conjunto',()=>{
 const date='2026-03-01',rows=[{date,type:'transfer',account:'bank',to:'credit',amount:1099}];
 assert.equal(dailyTotals(rows).get(date),0);
 assert.equal(dailyTotals(rows,'bank').get(date),-1099);
 assert.equal(dailyTotals(rows,'credit').get(date),1099);
});
test('las copias antiguas y los nuevos ajustes de presentación son compatibles',()=>{
 const s=empty();
 assert.equal(preferences(s).cardSize,'normal');
 s.settings.preferences={cardSize:'small',motion:'fast'};
 const restored=validateBackup(s);
 assert.equal(preferences(restored).cardSize,'small');
 assert.equal(preferences(restored).motion,'fast');
});
