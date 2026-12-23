import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import {dissect,learnProfile,inferRow,splitCandidates} from '../universal.mjs';
import {documentMime,ocrRows,inspectDocument} from '../pdf-reader.mjs';
import {payrollReviewStatus} from '../payroll.mjs';

const read=(...lines)=>dissect([lines.map(text=>({text}))]);
const example=()=>read('Empresa: ACME SA','Nómina Diciembre 2026','Devengos','Salario base 1.500,00','Plus antigüedad 200,00','Total devengado 1.700,00','Deducciones','Seguridad Social 6,50 % 110,50','IRPF 15,00 % 255,00','Total a deducir 365,50','Líquido a percibir 1.334,50','Base de cotización 1.700,00','Base IRPF 1.700,00','Aportaciones de la empresa','Contingencias comunes 400,00');
test('secciones, importes españoles y porcentaje impreso',()=>{
 const r=example();
 assert.deepEqual([r.issuer,r.period,r.gross,r.deductions,r.net,r.rate],['ACME SA','2026-12',170000,36550,133450,'15,00']);
 assert.equal(r.canApply,false);
 assert.deepEqual(r.candidates.map(c=>c.role),['earn','earn','social','irpf','baseSS','baseTax','employer']);
});
test('la aportación empresarial y las bases no reducen el líquido',()=>{
 const r=example(),f=splitCandidates(r.candidates);
 assert.equal(f.information.length,2);
 assert.equal(f.employerContributions[0].amount,40000);
 assert.deepEqual(C.payrollTotal({...f,deductions:f.deductionLines}),{gross:170000,deductions:36550,net:133450,irpf:25500});
 assert.ok(payrollReviewStatus(r,f.earnings,f.deductionLines).matches);
 f.earnings[0].amount++;
 assert.equal(payrollReviewStatus(r,f.earnings,f.deductionLines).matches,false);
});
test('una partida desconocida exige clasificación o exclusión',()=>{
 const r=read('Grado singular 40,00');
 assert.equal(r.period,null);
 assert.throws(()=>splitCandidates(r.candidates),/Clasifica/);
 r.candidates[0].role='skip';
 assert.deepEqual(splitCandidates(r.candidates).earnings,[]);
});
test('regularizaciones con signo y decimal en punto',()=>{
 const r=read('Devengos','Ajuste -75,00','Atrasos 125.00','Vacaciones (30,00)','Otros 45,00-');
 assert.deepEqual(r.candidates.map(x=>x.amount),[-7500,12500,-3000,-4500]);
});
test('dos recibos aunque tengan el mismo líquido no se fusionan',()=>{
 const r=read('Salario base 900,00','Líquido a percibir 900,00','Salario base 900,00','Líquido a percibir 900,00');
 assert.equal(r.canReview,false);assert.equal(r.candidates.length,0);
});
test('conceptos y columnas por emisor sin guardar importes',()=>{
 const rows=[{name:'Técnico',role:'earn',position:.72,amount:12345},{name:'Cargo',role:'earn',position:.73,amount:54321}];
 const [profile]=learnProfile([],'Organización A',rows);
 assert.equal(inferRow({name:'tecnico',role:'pending'},profile).role,'earn');
 assert.equal(inferRow({name:'Nueva',role:'pending',position:.72},profile).role,'earn');
 assert.equal(inferRow({name:'Nueva',role:'pending',position:.72},null).role,'pending');
 assert.ok(!JSON.stringify(profile).includes('12345'));
 assert.equal(learnProfile([],'Otra',[...rows,{name:'Técnico',role:'other',position:.72}])[0].columns.length,0);
});
test('firmas de archivos y rechazo de HTML disfrazado de imagen',()=>{
 for(const [bytes,mime] of [['%PDF-','application/pdf'],['RIFF1234WEBP','image/webp'],['\x89PNG\r\n\x1a\n','image/png'],['\xff\xd8\xff','image/jpeg']])assert.equal(documentMime(Buffer.from(bytes,'latin1')),mime);
 assert.throws(()=>documentMime(Buffer.from('<html>')),/HEIC/);
});
test('copia de seguridad con imagen, perfil y bases',()=>{
 const s=C.empty(),r=example(),f=splitCandidates(r.candidates);
 s.settings.payrollProfiles=learnProfile([],r.issuer,r.candidates);
 const p={id:'pay1',kind:'ordinaria',period:r.period,date:'2026-12-20',account:'',earnings:f.earnings,deductions:f.deductionLines,employerContributions:f.employerContributions,documentInfo:{issuer:r.issuer,rate:r.rate,information:f.information},attachment:{name:'ejemplo.png',data:'data:image/png;base64,iVBORw0KGgo='}};
 C.savePayroll(s,p);assert.doesNotThrow(()=>C.validateBackup(s));
 assert.throws(()=>C.savePayroll(s,{...p,id:'pay2'}),/imagen/);
 s.settings.payrollProfiles[0].rules[0].role='error';assert.throws(()=>C.validateBackup(s));
});
test('OCR sin coordenadas conserva las filas con aviso',()=>{
 const rows=ocrRows({text:'Devengos\nSalario base 900,00'},900);
 const r=dissect([rows],true);assert.ok(r.ocr&&r.candidates[0].uncertain);assert.equal(r.canApply,false);
});
test('PDF digital de empresa sin plantilla municipal',async()=>{
 globalThis.DOMMatrix??=class DOMMatrix {};globalThis.ImageData??=class ImageData {};globalThis.Path2D??=class Path2D {};
 const content=[];
 const put=(text,x,y)=>content.push('BT /F1 10 Tf '+x+' '+y+' Td ('+text.replace(/[()\\]/g,'\\$&')+') Tj ET');
 ['Nomina 11/2026','Devengos','Salario base 1.500,00','Total devengado 1.500,00','Deducciones','IRPF 200,00','Total a deducir 200,00','Liquido a percibir 1.300,00'].forEach((t,i)=>put(t,30,750-i*25));
 const stream=content.join('\n'),objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
 let pdf='%PDF-1.4\n';const offsets=[];for(let i=0;i<objs.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objs[i]+'\nendobj\n'}const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 const p=await inspectDocument(new TextEncoder().encode(pdf));
 assert.equal(p.format,'universal');assert.equal(p.period,'2026-11');assert.equal(p.net,130000);
 assert.deepEqual(p.candidates.map(x=>x.role),['earn','irpf']);
});
test('las unidades y el precio no desplazan el concepto ni el importe',()=>{
 const r=read('30,00 Salario base 50,00 1.500,00');
 assert.equal(r.candidates[0].name,'Salario base');
 assert.equal(r.candidates[0].amount,150000);
 assert.ok(r.candidates[0].uncertain);
});
test('un total de retenciones sin detalle nunca se asigna a IRPF',()=>{
 const r=read('Total devengado 1.500,00','Total a deducir 200,00','Líquido a percibir 1.300,00');
 assert.deepEqual(r.candidates.map(c=>c.role),['earn','unknown']);
 assert.equal(r.canApply,false);
});
