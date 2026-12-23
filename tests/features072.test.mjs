import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import {parseMadridPayroll,parsePayrollText,payrollReviewStatus,payrollSummary,payrollMonths,validatePayrollImport} from '../payroll.mjs';
import {inspectPayrollPDF,positionedRows} from '../pdf-reader.mjs';
const cell=(text,x,width)=>({text,x,width});
const row=(...items)=>({text:items.map(x=>x.text).join(' '),items});
const header=()=>row(cell('CLAVE',20,25),cell('CONCEPTO',210,40),cell('DEDUCCIONES',430,60),cell('ABONOS',530,35));
const line=(key,name,value,side='earn')=>row(cell(key,20,23),cell(name,50,130),cell(value,side==='earn'?533:side==='ded'?453:371,35));
const totals=(gross='1.500,00',ded='200,00')=>row(cell('RECIBO LIQ. DE HABERES PERIODO',20,156),cell('DIAS COMPT.',178,50),cell(ded,453,40),cell(gross,525,45));
const end=(net='1.300,00')=>row(cell('JUNIO 2024',25,78),cell('30',180,14),cell('LIQUIDO A PERCIBIR (EUROS)',375,122),cell(net,525,45));
const employer=()=>row(cell('INFO. COTIZACIÓN: APORTACIÓN EMPRESA',50,250));
const base=()=>[[header(),line('0100','SUELDO','1.200,00'),line('0800','COMPLEMENTO ESPECIFICO','300,00'),line('/401','RETENCIÓN A CTA. IRPF','200,00','ded'),totals(),end()]];
const amounts=p=>p.earnings.map(x=>x.amount);
test('códigos alfanuméricos, conceptos sin catálogo ni clave, encabezados con sinónimos y fragmentos monetarios',()=>{
 const p=base();p[0][0]=row(cell('CÓDIGO',20,25),cell('DESCRIPCIÓN',210,50),cell('RETEN',430,30),cell('CIONES',460,30),cell('DEVENGOS',530,35));
 p[0][2]=row(cell('PM-A8',20,23),cell('CONCEPTO NUEVO',50,130),cell('3',533,6),cell('00',539,12),cell(',',551,3),cell('00',554,14));
 const x=parseMadridPayroll(p);assert.equal(x.canApply,true,JSON.stringify(x.issues));assert.deepEqual(amounts(x),[120000,30000]);assert.match(x.earnings[1].name,/PM-A8.*CONCEPTO NUEVO/);
 p[0][2]=row(cell('Complemento sin clave',50,130),cell('300,00',533,35));const y=parseMadridPayroll(p);assert.equal(y.canApply,true);assert.equal(y.earnings[1].name,'Complemento sin clave');
});
test('regularizaciones de devengos y deducciones con signo, cotización empresarial negativa y neto exacto',()=>{
 const p=[[header(),line('0100','SUELDO','1.200,00'),line('A888','REGULARIZACIÓN','−300,00'),line('/401','RETENCIÓN A CTA. IRPF','200,00','ded'),line('/350','Trab.cont.comunes','(50,00)','ded'),employer(),line('/351','Empr.cont.comunes','25,00-','employer'),totals('900,00','150,00'),end('750,00')]];
 const x=parseMadridPayroll(p);assert.equal(x.canApply,true,JSON.stringify(x));assert.deepEqual(amounts(x),[120000,-30000]);assert.deepEqual(x.deductionLines.map(d=>d.amount),[20000,-5000]);assert.equal(x.employerContributions[0].amount,-2500);assert.equal(x.net,75000);
 const s=C.empty();s.accounts.push({id:'b',name:'Banco',type:'bank',opening:0});let record={id:'p',period:x.period,kind:x.kind,date:'2024-06-26',account:'b',earnings:x.earnings,deductions:x.deductionLines,employerContributions:x.employerContributions};
 C.savePayroll(s,record);assert.equal(C.balance(s,'b'),75000);assert.equal(s.transactions.length,1);assert.equal(payrollSummary(s,2024).social,-5000);C.validateBackup(s);
 C.savePayroll(s,{...record,earnings:[...record.earnings,{name:'Ajuste',amount:-1000}]});assert.equal(C.balance(s,'b'),74000);assert.equal(s.transactions.length,1);
});
test('lectura parcial: conserva las filas seguras y comprueba la diferencia antes de aplicar',()=>{
 const p=base();p[0][2]=row(cell('0800',20,23),cell('COMPLEMENTO',50,130),cell('ilegible',533,35));const x=parseMadridPayroll(p);
 assert.equal(x.canApply,false);assert.equal(x.canReview,true);assert.deepEqual(amounts(x),[120000]);assert.equal(x.deductionLines.length,1);assert.ok(x.issues.length);
 const diff=payrollReviewStatus(x,x.earnings,x.deductionLines);assert.equal(diff.matches,false);assert.deepEqual(diff.differences,{gross:30000,deductions:0,net:30000});
 const verified=payrollReviewStatus(x,[...x.earnings,{name:'Complemento',amount:30000}],x.deductionLines);assert.equal(verified.matches,true);
});
test('varias páginas de un único recibo, y dos recibos no combinados ni parcialmente propuestos',()=>{
 const p=base()[0];const single=parseMadridPayroll([p.slice(0,3),[header(),...p.slice(3)]]);assert.equal(single.canApply,true);assert.deepEqual(amounts(single),[120000,30000]);
 const multiple=parseMadridPayroll([p,p]);assert.equal(multiple.canApply,false);assert.equal(multiple.canReview,false);assert.equal(multiple.earnings.length,0);
});
test('concepto e importe en líneas contiguas y PDF cuyo importe usa fragmentos separados',()=>{
 const p=base();p[0].splice(2,1,{...row(cell('0800',20,23),cell('COMPLEMENTO',50,130)),y:480},{...row(cell('300,00',533,35)),y:471});
 const x=parseMadridPayroll(p);assert.equal(x.canApply,true,JSON.stringify(x.issues));assert.deepEqual(amounts(x),[120000,30000]);
});
test('ausencia del periodo exige revisión, porcentajes no son importes, deducción desconocida no es IRPF',()=>{
 const p=base();p[0][3]=row(cell('/XZ9',20,23),cell('OTRA RETENCIÓN',50,130),cell('10,00',312,30),cell('%',343,5),cell('200,00',453,35));p[0][5]=row(cell('LIQUIDO A PERCIBIR',375,122),cell('1.300,00',525,45));
 const x=parseMadridPayroll(p);assert.equal(x.canReview,true);assert.equal(x.canApply,false);assert.equal(x.period,null);assert.equal(x.irpf,null);assert.equal(x.deductionLines[0].amount,20000);assert.equal(C.deductionCategory(x.deductionLines[0]),'other');
});
test('PDF genérico coherente sin IRPF solo ofrece resumen para revisión, nunca un IRPF estimado',()=>{
 const p=parsePayrollText(['NOMINA JUNIO 2024','TOTAL DEVENGOS 1.500,00','TOTAL DEDUCCIONES 200,00','LIQUIDO A PERCIBIR 1.300,00']);
 assert.equal(p.canApply,false);assert.equal(p.canReview,true);assert.equal(p.irpf,null);assert.equal(p.deductionLines[0].category,'unknown');assert.equal(p.deductionLines[0].amount,20000);
});
test('regularizaciones no contaminan otras operaciones y un líquido no positivo no crea un ingreso',()=>{
 const s=C.empty();s.accounts.push({id:'b',type:'bank',name:'Banco',opening:0});
 const record={id:'p',period:'2024-06',date:'',account:'',kind:'atrasos',earnings:[{name:'Corrección',amount:-1000}],deductions:[]};
 C.savePayroll(s,record);assert.equal(C.payrollTotal(s.payrolls[0]).net,-1000);C.validateBackup(s);assert.throws(()=>C.savePayroll(s,{...record,account:'b',date:'2024-06-25'}),/neto debe ser positivo/);assert.equal(s.transactions.length,0);
 assert.throws(()=>C.validateTx(s,{id:'x',account:'b',description:'Gasto',type:'expense',date:'2024-06-25',amount:-100,category:'Otros'}));
 const invalid={...record,earnings:[{name:'Corrección',amount:1.2}]};assert.throws(()=>C.savePayroll(s,invalid));assert.throws(()=>C.validateBackup({...s,payrolls:[invalid]}));
});
test('retenciones desconocidas que se compensan a cero siguen identificadas como incompletas',()=>{
 const s=C.empty();C.savePayroll(s,{id:'p',period:'2024-06',date:'',account:'',kind:'atrasos',earnings:[{name:'Sueldo',amount:100000}],deductions:[{name:'Sin desglose',category:'unknown',amount:1000},{name:'Sin desglose',category:'unknown',amount:-1000}]});
 assert.equal(payrollSummary(s,2024).unknown,0);assert.equal(payrollSummary(s,2024).hasUnknown,true);assert.equal(payrollSummary(s,2024).irpfRate,null);assert.equal(payrollMonths(s,2024)[5].hasUnknown,true);
});
test('histórico v2 detallado admite ajustes firmados manteniendo la identidad bruto menos deducciones',()=>{
 const data={format:'monedero-payroll-history-v2',records:[{period:'2024-06',gross:100000,net:105000,kind:'ordinaria',earnings:[{name:'Sueldo',amount:120000},{name:'Regularización',amount:-20000}],deductionLines:[{name:'Abono de IRPF',amount:-5000,category:'irpf'}]}]};
 const p=validatePayrollImport(data)[0];assert.equal(C.payrollTotal(p).net,105000);
});

test('PDF real sintético con columna fragmentada, clave inédita y regularización se lee de extremo a extremo',async()=>{
 globalThis.DOMMatrix??=class DOMMatrix {};globalThis.ImageData??=class ImageData {};globalThis.Path2D??=class Path2D {};
 const content=[];
 const put=(text,x,y)=>content.push('BT /F1 10 Tf '+x+' '+y+' Td ('+text.replace(/[()\\]/g,'\\$&')+') Tj ET');
 for(const [text,x] of [['CLAVE',20],['CONCEPTO',210],['DEDUCCIONES',430],['ABONOS',530]])put(text,x,750);
 put('0100',20,730);put('SUELDO',50,730);put('1.200,00',530,730);
 put('AB-8',20,710);put('REGULARIZACION',50,710);put('-',530,710);put('300,00',534,710);
 put('/401',20,690);put('IRPF',50,690);put('200,00',458,690);
 put('RECIBO LIQ. DE HABERES PERIODO',20,665);put('200,00',458,665);put('900,00',539,665);
 put('JUNIO 2024',25,645);put('LIQUIDO A PERCIBIR',375,645);put('700,00',539,645);
 const stream=content.join('\n'),objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
 let pdf='%PDF-1.4\n';const offsets=[];for(let i=0;i<objs.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objs[i]+'\nendobj\n'}const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 const p=await inspectPayrollPDF(new TextEncoder().encode(pdf));assert.equal(p.canApply,true,JSON.stringify(p));assert.deepEqual(amounts(p),[120000,-30000]);assert.equal(p.net,70000);
});
test('la lectura genérica no fusiona dos recibos con el mismo líquido',()=>{
 const lines=['NOMINA JUNIO 2024','TOTAL DEVENGOS 1.500,00','TOTAL DEDUCCIONES 200,00','IRPF 200,00','LIQUIDO A PERCIBIR 1.300,00'];
 const p=parsePayrollText([...lines,...lines]);assert.equal(p.canApply,false);assert.equal(p.canReview,false);assert.equal(p.earnings.length,0);
});
test('si solo se recuperan los totales impresos, se permite revisar únicamente un resumen explícito',()=>{
 const p=[[header(),row(cell('0100',20,23),cell('SUELDO',50,130),cell('ilegible',530,35)),totals(),end()]];
 const x=parseMadridPayroll(p);assert.equal(x.canApply,false);assert.equal(x.canReview,true);assert.match(x.earnings[0].name,/sin desglose/);assert.equal(x.deductionLines[0].category,'unknown');assert.equal(x.net,130000);
});

import {dissect} from '../universal.mjs';
test('la plantilla municipal por OCR también exige verificación',()=>{
 const r=dissect(base(),true);assert.ok(r.ocr);assert.equal(r.canApply,false);assert.equal(r.net,130000);
 assert.deepEqual(r.candidates.map(x=>x.role),['earn','earn','irpf']);
});

function multiPage(){
 const sheet=(...entries)=>[row(cell('ENTIDAD DE PRUEBA',10,100)),row(cell('PERSONA A',10,80)),header(),...entries,totals(),end()];
 return [sheet(line('0100','SUELDO Retro 01','600,00')),sheet(line('0100','SUELDO Retro 02','600,00')),
  sheet(line('0100','SUELDO','300,00'),line('/401','IRPF','200,00','ded'),employer()),
  sheet(line('/351','Empr.cont.comunes','99,00','employer')),sheet(line('/352','Empresa IT','1,00','employer'))];
}
test('cinco hojas, un solo pie computado y aportaciones que continúan en otra hoja',()=>{
 const r=parseMadridPayroll(multiPage());
 assert.equal(r.canApply,true);assert.equal(r.combinedPages,5);assert.equal(r.net,130000);
 assert.deepEqual(amounts(r),[60000,60000,30000]);assert.deepEqual(r.employerContributions.map(x=>x.amount),[9900,100]);
});
test('no unir páginas repetidas, cabeceras distintas, totales discrepantes o sumas incompletas',()=>{
 for(const alter of [p=>p.push(p[4]),p=>p[2][1]=row(cell('PERSONA B',10,80)),p=>p[1][4]=totals('1.400,00'),p=>p.shift()]){
  const pages=multiPage();alter(pages);const r=parseMadridPayroll(pages);
  assert.equal(r.canApply,false);assert.equal(r.canReview,false);
 }
});
test('la cuota de solidaridad del trabajador queda separada de otras deducciones',()=>{
 assert.equal(C.deductionCategory({name:'/SC0 Trab. cuota solidaridad'}),'social');
 assert.equal(C.deductionCategory({name:'4401 RETENCIÓN CUOTA SINDICAL'}),'other');
});
