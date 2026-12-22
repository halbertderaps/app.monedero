import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import * as C from '../core.mjs';
import * as S from '../statements.mjs';
import {inspectStatement} from '../statement-reader.mjs';
const date='2026-01-20',next='2026-01-21';
const row=(amount,description='Compra ficticia',day=date,balance=null)=>({date:day,valueDate:'',description,amount,balance});
const report=(rows,extra={})=>({format:'CSV',kind:'unknown',rows,start:rows.map(x=>x.date).sort()[0],end:rows.map(x=>x.date).sort().at(-1),opening:null,closing:null,balanceState:'unavailable',skipped:0,...extra});
const setup=()=>{const s=C.empty();s.accounts=[{id:'bank',name:'Banco de prueba',type:'bank',opening:100000},{id:'save',name:'Ahorro',type:'savings',opening:20000}];s.cards=[{id:'credit',name:'Crédito',type:'credit',account:'bank',limit:200000,debt:0},{id:'debit',name:'Débito',type:'debit',account:'bank'}];return s};
const choices=(s,id,r,op='new',category='Otros')=>Object.fromEntries(S.previewStatement(s,id,r).entries.map(x=>[x.rowId,{action:op,category}]));
const imp=(s,id,r,op='new',cat='Otros')=>S.commitStatement(s,id,r,choices(s,id,r,op,cat));
const bytes=s=>new TextEncoder().encode(s);
test('CSV español con cabeceras, comillas, decimales y cadena de saldo inversa',async()=>{
 const csv='\ufeffFecha operación;Fecha valor;Concepto;Importe EUR;Saldo\r\n21/01/2026;20/01/2026;"Compra; ejemplo";-15,31;984,69\r\n20/01/2026;20/01/2026;Ingreso;100,00;1.000,00\r\n';
 const r=await inspectStatement(bytes(csv),'extracto.csv');assert.equal(r.kind,'account');assert.equal(r.rows.length,2);assert.equal(r.opening,90000);assert.equal(r.closing,98469);assert.equal(r.balanceState,'verified');assert.equal(r.rows[0].description,'Compra; ejemplo');assert.equal(r.rows[0].amount,-1531);
});
test('CSV reconoce columnas cargo/abono y rechaza filas corruptas sin importaciones parciales',async()=>{
 const r=await inspectStatement(bytes('Fecha,Concepto,Cargo,Abono\n20/01/2026,Tienda,12.30,\n21/01/2026,Nómina,,100.00'),'x.csv');assert.deepEqual(r.rows.map(x=>x.amount),[-1230,10000]);
 await assert.rejects(inspectStatement(bytes('Fecha;Concepto;Importe\n31/02/2026;Tienda;12,00'),'x.csv'),/Fecha/);
 await assert.rejects(inspectStatement(bytes('Fecha;Concepto;Cargo;Abono\n20/01/2026;Tienda;12;13'),'x.csv'),/columnas|simultáneamente/);
 await assert.rejects(inspectStatement(bytes('Fecha;Concepto;Importe\n20/01/2026;Tienda;1,234'),'x.csv'),/Fila|columnas/);
});
test('saldo incoherente no se presenta como verificado y no se adivina',async()=>{
 const r=await inspectStatement(bytes('Fecha;Concepto;Importe;Saldo\n20/01/2026;A;10;50\n21/01/2026;B;10;90'),'x.csv');assert.equal(r.balanceState,'inconsistent');assert.equal(r.closing,null);
});
// Synthetic minimal CFB/BIFF8 workbook, not derived from any personal extract.
function biRecord(id,data=Buffer.alloc(0)){const h=Buffer.alloc(4);h.writeUInt16LE(id);h.writeUInt16LE(data.length,2);return Buffer.concat([h,data])}
function syntheticXls(rows){
 const vals=[...new Set(rows.flat().filter(x=>typeof x==='string'))],sst=Buffer.alloc(8);sst.writeUInt32LE(vals.length);sst.writeUInt32LE(vals.length,4);
 const strings=vals.map(v=>{const b=Buffer.from(v,'utf16le'),h=Buffer.alloc(3);h.writeUInt16LE(v.length);h[2]=1;return Buffer.concat([h,b])});
 const bof=(type)=>{const a=Buffer.alloc(16);a.writeUInt16LE(0x600);a.writeUInt16LE(type,2);return biRecord(0x809,a)};
 const sh=Buffer.alloc(13);sh[6]=5;Buffer.from('Sheet').copy(sh,8);
 const global=()=>Buffer.concat([bof(5),biRecord(0x85,sh),biRecord(0xfc,Buffer.concat([sst,...strings])),biRecord(0xa)]);
 sh.writeUInt32LE(global().length);
 const sheet=[bof(0x10)];rows.forEach((r,i)=>r.forEach((v,j)=>{if(v===null)return;const d=Buffer.alloc(typeof v==='number'?14:10);d.writeUInt16LE(i);d.writeUInt16LE(j,2);if(typeof v==='number'){d.writeDoubleLE(v,6);sheet.push(biRecord(0x203,d))}else{d.writeUInt32LE(vals.indexOf(v),6);sheet.push(biRecord(0xfd,d))}}));sheet.push(biRecord(0xa));
 const workbook=Buffer.concat([global(),...sheet]),size=Math.max(4096,Math.ceil(workbook.length/512)*512),sectors=size/512,fatId=sectors+1,blob=Buffer.alloc(512*(fatId+2));
 Buffer.from('d0cf11e0a1b11ae1','hex').copy(blob);blob.writeUInt16LE(3,26);blob.writeUInt16LE(0xfffe,28);blob.writeUInt16LE(9,30);blob.writeUInt16LE(6,32);blob.writeUInt32LE(1,44);blob.writeInt32LE(0,48);blob.writeUInt32LE(4096,56);blob.writeInt32LE(-2,60);blob.writeInt32LE(-2,68);
 for(let i=0;i<109;i++)blob.writeInt32LE(i===0?fatId:-1,76+4*i);
 const dir=blob.subarray(512,1024);function entry(p,name,type,start,len){const v=Buffer.from(name+'\0','utf16le');v.copy(dir,p);dir.writeUInt16LE(v.length,p+64);dir[p+66]=type;dir.writeInt32LE(start,p+116);dir.writeUInt32LE(len,p+120)}
 entry(0,'Root Entry',5,-2,0);entry(128,'Workbook',2,1,size);workbook.copy(blob,1024);
 const fat=blob.subarray((fatId+1)*512);for(let i=0;i<128;i++)fat.writeInt32LE(-1,i*4);fat.writeInt32LE(-2,0);for(let i=1;i<=sectors;i++)fat.writeInt32LE(i===sectors?-2:i+1,i*4);fat.writeInt32LE(-3,fatId*4);return blob;
}
test('lector BIFF8 sin dependencias, formato tipo cuenta y tipo tarjeta Santander',async()=>{
 const bank=syntheticXls([['Cuenta ficticia'],['Movimientos'],['FECHA OPERACIÓN','FECHA VALOR','CONCEPTO','IMPORTE EUR','SALDO'],['21/01/2026','21/01/2026','Compra ficticia',-15.31,984.69],['20/01/2026','20/01/2026','Ingreso ficticio',100,1000]]);
 const b=await inspectStatement(bank,'cuenta.xls');assert.equal(b.kind,'account');assert.equal(b.closing,98469);assert.equal(b.opening,90000);assert.equal(b.format,'XLS');
 const card=syntheticXls([[null,'CREDITO','FECHA'],[null,'DATOS FICTICIOS'],['MOVIMIENTOS'],['FECHA OPERACIÓN','CONCEPTO','IMPORTE EUR'],['21/01/2026','Compra ficticia',-80],['20/01/2026','Abono ficticio',0.01]]);
 const c=await inspectStatement(card,'tarjeta.xls');assert.equal(c.kind,'credit');assert.equal(c.closing,null);assert.deepEqual(c.rows.map(x=>x.amount),[-8000,1]);await assert.rejects(inspectStatement(bank.subarray(0,900),'mal.xls'));
});
function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1}return (c^0xffffffff)>>>0}
function zip(entries){const locals=[],centrals=[];let offset=0;for(const [name,value] of Object.entries(entries)){const n=Buffer.from(name),raw=Buffer.from(value),compressed=deflateRawSync(raw),local=Buffer.alloc(30),central=Buffer.alloc(46),checksum=crc(raw);local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(8,8);local.writeUInt32LE(checksum,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(raw.length,22);local.writeUInt16LE(n.length,26);central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,6);central.writeUInt16LE(8,10);central.writeUInt32LE(checksum,16);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(raw.length,24);central.writeUInt16LE(n.length,28);central.writeUInt32LE(offset,42);locals.push(local,n,compressed);centrals.push(central,n);offset+=local.length+n.length+compressed.length}const directory=Buffer.concat(centrals),end=Buffer.alloc(22),count=Object.keys(entries).length;end.writeUInt32LE(0x06054b50);end.writeUInt16LE(count,8);end.writeUInt16LE(count,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...locals,directory,end])}
test('XLSX local con ZIP DEFLATE, cadenas compartidas, inline y fechas numéricas',async()=>{
 const strings=['Fecha','Concepto','Importe EUR'].map(x=>'<si><t>'+x+'</t></si>').join('');
 const x=zip({'xl/workbook.xml':'<workbook/>','xl/sharedStrings.xml':'<sst>'+strings+'</sst>','xl/worksheets/sheet1.xml':'<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row><row><c r="A2"><v>46042</v></c><c r="B2" t="inlineStr"><is><t>Compra &amp; prueba</t></is></c><c r="C2"><v>-12.34</v></c></row></sheetData></worksheet>'});
 const r=await inspectStatement(x,'x.xlsx');assert.equal(r.format,'XLSX');assert.equal(r.rows[0].description,'Compra & prueba');assert.equal(r.rows[0].amount,-1234);assert.match(r.rows[0].date,/^2026-01-/);
});
test('importación, saldo verificado, reimportación y reversión exacta',()=>{
 const s=setup(),r=report([row(-1531,'Tienda',date,98469),row(10000,'Abono',next,108469)],{kind:'account',balanceState:'verified',opening:100000,closing:108469});
 const initial=C.balance(s,'bank'),p=S.previewStatement(s,'bank',r);assert.equal(p.counts.new,2);const sel=choices(s,'bank',r);assert.equal(S.projectedStatement(s,'bank',r,sel).difference,0);
 const b=S.commitStatement(s,'bank',r,sel);assert.equal(b.calculated,108469);assert.equal(C.balance(s,'bank'),108469);assert.equal(S.previewStatement(s,'bank',r).counts.known,2);assert.throws(()=>S.commitStatement(s,'bank',r,{}),/Selecciona/);assert.equal(s.transactions.length,2);assert.deepEqual(S.reverseStatement(s,b.id),{removed:2,retained:0,restored:0});assert.equal(C.balance(s,'bank'),initial);assert.equal(s.statementImports[0].reversed,true);C.validateBackup(s);
});
test('coincidencias manuales se vinculan sin alterar saldo, reimportación parcial y reversión conservadora',()=>{
 const s=setup(),r=report([row(-1234,'Mercadona')]);s.transactions=[{id:'manual',type:'expense',date,description:'Mercadona',amount:1234,account:'bank',category:'Alimentación'}];const p=S.previewStatement(s,'bank',r);assert.equal(p.entries[0].choice,'link:manual');const b=imp(s,'bank',r,'link:manual');assert.equal(s.transactions.length,1);assert.equal(C.balance(s,'bank'),98766);assert.equal(S.previewStatement(s,'bank',r).counts.known,1);S.reverseStatement(s,b.id);assert.equal(s.transactions.length,1);
});
test('dos filas iguales son revisables, y una misma transacción no puede conciliar dos filas',()=>{
 const s=setup(),r=report([row(-1000,'Compra'),row(-1000,'Compra')]);s.transactions=[{id:'manual',type:'expense',date,description:'Compra',amount:1000,account:'bank',category:'Otros'}];const before=structuredClone(s),p=S.previewStatement(s,'bank',r);assert.equal(p.entries[1].status,'review');assert.equal(p.entries[1].choice,'skip');assert.throws(()=>imp(s,'bank',r,'link:manual'),/dos filas/);assert.deepEqual(s,before);
});
test('reversión conserva movimiento editado o usado por otro extracto',()=>{
 const s=setup(),r=report([row(-1000,'Compra')]),batch=imp(s,'bank',r),t=s.transactions[0];t.description='Editado';assert.equal(S.reverseStatement(s,batch.id).retained,1);assert.equal(s.transactions.length,1);
 const r2=report([row(-1200,'Otra compra')],{format:'XLSX'}),a=imp(s,'bank',r2),id=a.entries[0].txId,b=imp(s,'bank',r2,'link:'+id);assert.equal(S.reverseStatement(s,a.id).retained,1);assert.ok(s.transactions.some(x=>x.id===id));S.reverseStatement(s,b.id);assert.ok(s.transactions.some(x=>x.id===id));
});
test('transferencia entre cuenta y tarjeta se concilia desde ambos lados sin duplicar ingreso ni gasto',()=>{
 const s=setup(),purchase=report([row(-8000,'Compra')],{kind:'credit'});imp(s,'credit',purchase);const debit=report([row(-8000,'Liquidación tarjeta',next)]),a=imp(s,'bank',debit,'transfer:credit');assert.equal(C.balance(s,'credit'),0);assert.equal(C.balance(s,'bank'),92000);assert.equal(C.metrics(s,'2026-01').expense,8000);assert.equal(C.metrics(s,'2026-01').income,0);
 const incoming=report([row(8000,'Liquidación',next)],{kind:'credit'}),p=S.previewStatement(s,'credit',incoming);assert.ok(p.entries[0].options.some(o=>o.value==='link:'+a.entries[0].txId));imp(s,'credit',incoming,'link:'+a.entries[0].txId);assert.equal(s.transactions.length,2);
});
test('contraparte ordinaria se transforma únicamente con confirmación y vuelve a su estado previo',()=>{
 const s=setup();s.transactions=[{id:'op',type:'income',date,description:'Transferencia',account:'save',amount:10000,category:'Otros ingresos'}];const r=report([row(-10000,'Traspaso')]);const p=S.previewStatement(s,'bank',r);assert.equal(p.entries[0].choice,'skip');assert.ok(p.entries[0].options.some(o=>o.value==='pair:op'));const b=imp(s,'bank',r,'pair:op');assert.equal(s.transactions.length,1);assert.equal(s.transactions[0].type,'transfer');assert.equal(C.balance(s,'save'),30000);assert.equal(C.balance(s,'bank'),90000);assert.equal(C.metrics(s,'2026-01').income,0);assert.equal(S.reverseStatement(s,b.id).restored,1);assert.equal(s.transactions[0].type,'income');assert.equal(C.balance(s,'bank'),100000);
});
test('abono de tarjeta no es ingreso ordinario y saldo de deuda se reduce',()=>{
 const s=setup();imp(s,'credit',report([row(-5000,'Compra')],{kind:'credit'}));const r=report([row(100,'Abono',next)],{kind:'credit'});assert.equal(S.previewStatement(s,'credit',r).entries[0].choice,'skip');imp(s,'credit',r);assert.equal(C.balance(s,'credit'),-4900);assert.equal(C.metrics(s,'2026-01').income,0);assert.equal(C.metrics(s,'2026-01').adjustment,100);
});
test('Bizum pendiente se concilia con gasto compartido sin ingreso artificial y se revierte correctamente',()=>{
 const s=setup(),g=C.saveSharedExpense(s,{transaction:{date,description:'Cena',account:'credit',card:'credit',category:'Restaurantes',amount:12000},parts:[{id:'ana',name:'Ana',amount:9000}]});
 const r=report([row(3000,'Bizum Ana',next)]),p=S.previewStatement(s,'bank',r);assert.equal(p.entries[0].choice,'skip');assert.ok(p.entries[0].options.some(o=>o.value==='shared:'+g.id+':ana'));
 const b=imp(s,'bank',r,'shared:'+g.id+':ana');assert.equal(C.metrics(s,'2026-01').income,0);assert.equal(C.metrics(s,'2026-01').expense,3000);assert.equal(C.sharedOutstanding(s),6000);assert.equal(S.reverseStatement(s,b.id).removed,1);assert.equal(C.sharedOutstanding(s),9000);assert.equal(C.balance(s,'bank'),100000);
});
test('nómina sin ingreso se vincula desde extracto y su reversión conserva la nómina',()=>{
 const s=setup();C.savePayroll(s,{id:'p',period:'2026-01',date:'',kind:'ordinaria',earnings:[{name:'Bruto',amount:120000}],deductions:[{name:'IRPF',amount:20000}],account:''});
 const r=report([row(100000,'Sueldo PMM')]),p=S.previewStatement(s,'bank',r);assert.ok(p.entries[0].options.some(o=>o.value==='payroll:p'));const b=imp(s,'bank',r,'payroll:p');assert.equal(C.metrics(s,'2026-01').income,100000);assert.equal(s.payrolls[0].account,'bank');assert.equal(S.reverseStatement(s,b.id).restored,1);assert.equal(s.payrolls[0].account,'');assert.equal(C.metrics(s,'2026-01').income,0);
});
test('vencimiento programado conciliado y reversión vuelve a revisión manual',()=>{
 const s=setup();s.recurring=[{id:'r',description:'Seguro ficticio',type:'expense',account:'bank',category:'Otros',amount:5000,start:date,frequency:'monthly',active:true,mode:'manual',skipped:[]}];
 const r=report([row(-5200,'Seguro ficticio')]);assert.ok(S.previewStatement(s,'bank',r).entries[0].options.some(o=>o.value==='rule:r'));const b=imp(s,'bank',r,'rule:r');assert.equal(s.transactions[0].amount,5200);assert.ok(!C.recurringPending(s,s.recurring[0],date).length);S.reverseStatement(s,b.id);assert.equal(C.recurringPending(s,s.recurring[0],date).length,1);
});
test('reglas aprendidas, cuentas individuales y migración de copias anteriores',()=>{
 const s=setup();delete s.statementRules;delete s.statementImports;C.validateState(s);assert.deepEqual(s.statementImports,[]);const r=report([row(-2000,'Comercio ficticio 123')]),p=S.previewStatement(s,'bank',r);S.commitStatement(s,'bank',r,{'0':{action:'new',category:'Alimentación',remember:true}});assert.equal(s.statementRules.length,1);
 assert.equal(S.previewStatement(s,'bank',report([row(-2500,'Comercio ficticio 456',next)])).entries[0].category,'Alimentación');
 s.transactions.push({id:'debitx',type:'expense',date,description:'Pago débito',amount:700,account:'bank',card:'debit',category:'Otros'});assert.equal(S.accountTransactions(s,'debit').length,1);assert.equal(S.accountTransactions(s,'bank').length,2);assert.equal(S.accountTransactions(s,'credit').length,0);C.validateBackup(s);
 const invalid=structuredClone(s);invalid.statementImports[0].entries[0].amount=0;assert.throws(()=>C.validateBackup(invalid));assert.throws(()=>S.previewStatement(s,'credit',{...r,kind:'account'}),/tipo/);
});

test('posibles cargos repetidos en cuenta y tarjeta quedan para revisión y Bizum sin vincular no se presupone ingreso',()=>{
 const s=setup();imp(s,'credit',report([row(-8000,'Compra')],{kind:'credit'}));
 const same=report([row(-8000,'Compra')]);assert.equal(S.previewStatement(s,'bank',same).entries[0].choice,'skip');assert.match(S.previewStatement(s,'bank',same).entries[0].reason,/tarjeta de crédito/);
 const bizum=report([row(8000,'Bizum',next)]);assert.equal(S.previewStatement(s,'bank',bizum).entries[0].choice,'skip');
});
