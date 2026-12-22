import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../core.mjs';
import {parseMadridPayroll} from '../payroll.mjs';
import {inspectPayrollPDF} from '../pdf-reader.mjs';

test('la migración mantiene datos y selección habitual, tarjetas nuevas opcionales',()=>{
 const s=C.empty();delete s.settings.homeLayout;s.accounts.push({id:'a',name:'Banco',type:'bank',opening:200000});
 const saved=C.validateBackup(s),layout=saved.settings.homeLayout;
 assert.equal(C.visibleHomeCards(layout).length,13);assert.ok(!C.visibleHomeCards(layout).includes('credit'));assert.ok(!C.visibleHomeCards(layout).includes('payroll'));
 assert.equal(C.balance(saved,'a'),200000);assert.equal(s.settings.homeLayout,undefined);
});
test('favoritas, orden oculto y persistencia de configuración independiente de las finanzas',()=>{
 const s=C.empty();s.accounts.push({id:'a',name:'Banco',type:'bank',opening:200000});
 const layout=C.setHomeFavorites(s.settings.homeLayout,['wealth','expense','credit','payroll']);
 assert.deepEqual(C.visibleHomeCards(layout),['wealth','expense','credit','payroll']);
 s.settings.homeLayout=C.reorderHomeCards(layout,['credit','wealth','payroll','expense']);
 assert.deepEqual(C.visibleHomeCards(s.settings.homeLayout),['credit','wealth','payroll','expense']);
 const restored=C.validateBackup(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(restored.settings.homeLayout,s.settings.homeLayout);assert.equal(C.balance(restored,'a'),200000);
 const reAdd=C.setHomeFavorites(s.settings.homeLayout,['credit','wealth','payroll','expense','saving']);
 assert.ok(C.visibleHomeCards(reAdd).includes('saving'));assert.deepEqual(C.visibleHomeCards(reAdd).filter(id=>id!=='saving'),['credit','wealth','payroll','expense']);
 assert.deepEqual(C.visibleHomeCards(C.setHomeFavorites(layout,[])),[]);
 assert.throws(()=>C.reorderHomeCards(layout,['wealth','expense','credit','credit']),/Orden/);
});
test('normalización conserva conocidos sin duplicados, añade nuevas tarjetas y admite mover con teclado',()=>{
 const layout=C.normalizeHomeLayout({order:['expense','expense','unknown'],favorites:['expense','credit','unknown','wealth','wealth']});
 assert.equal(layout.order.length,C.homeCardCatalog.length);
 assert.deepEqual(C.visibleHomeCards(layout),['expense','wealth','credit']);
 assert.deepEqual(C.visibleHomeCards(C.stepHomeCard(layout,'wealth',-1)),['wealth','expense','credit']);
 assert.deepEqual(C.stepHomeCard(layout,'expense',-1),layout);
});
const cell=(text,x,width)=>({text,x,width});
const row=(...items)=>({text:items.map(x=>x.text).join(' '),items});
// All figures and identifiers here are fictional. Positions model document columns only.
const code=(key,label,value,column)=>row(cell(key,20,23),cell(label,50,130),cell(value,column==='earn'?533:column==='ded'?453:371,35));
const pages=[[
 row(cell('CLAVE',20,25),cell('CONCEPTO',210,40),cell('DEDUCCIONES',430,60),cell('ABONOS',530,35)),
 code('0100','SUELDO','1.200,00','earn'),
 code('0399','PAGA EXTRA','500,00','earn'),
 code('0800','COMPLEMENTO ESPECIFICO','300,00','earn'),
 code('/350','Trab.cont.comunes','100,00','ded'),
 code('/401','RETENCIÓN A CTA. IRPF','200,00','ded'),
 row(cell('**** INFO. COTIZACIÓN: APORTACIÓN EMPRESA ****',50,250)),
 code('/351','Empr.cont.comunes','350,00','employer'),
 code('/381','Empr.formac.profesional','50,00','employer'),
 row(cell('RECIBO LIQ. DE HABERES PERIODO',20,156),cell('DIAS COMPT.',178,50),cell('300,00',453,40),cell('2.000,00',525,45)),
 row(cell('JUNIO 2024',25,78),cell('30',180,14),cell('LIQUIDO A PERCIBIR (EUROS)',375,122),cell('1.700,00',525,45))
]];
test('desglose Ayuntamiento: importes por columna, códigos, paga mixta y aportación empresarial aparte',()=>{
 const p=parseMadridPayroll(pages);assert.equal(p.canApply,true);assert.equal(p.period,'2024-06');assert.equal(p.kind,'mixta');assert.equal(p.date,null);
 assert.equal(p.earnings.length,3);assert.equal(p.deductionLines.length,2);assert.equal(p.employerContributions.length,2);
 assert.equal(p.gross,200000);assert.equal(p.deductions,30000);assert.equal(p.net,170000);assert.equal(p.irpf,20000);
 assert.match(p.earnings[0].name,/0100.*SUELDO/);
 const s=C.empty();C.savePayroll(s,{id:'p',period:p.period,date:'',kind:p.kind,account:'',earnings:p.earnings,deductions:p.deductionLines,employerContributions:p.employerContributions});
 assert.deepEqual(C.payrollTotal(s.payrolls[0]),{gross:200000,deductions:30000,net:170000,irpf:20000});assert.equal(s.transactions.length,0);C.validateState(s);
 s.accounts.push({id:'bank',name:'Banco',type:'bank',opening:0});assert.throws(()=>C.savePayroll(s,{...s.payrolls[0],account:'bank'}),/fecha/);
 C.savePayroll(s,{...s.payrolls[0],account:'bank',date:'2024-06-26'});assert.equal(s.transactions.length,1);assert.equal(s.transactions[0].amount,170000);C.validateState(s);
});
test('no aplica una nómina municipal si falta un concepto, los totales no cuadran o hay dos recibos',()=>{
 const missing=structuredClone(pages);missing[0].splice(2,1);assert.equal(parseMadridPayroll(missing).canApply,false);
 const wrong=structuredClone(pages);wrong[0].at(-1).items.at(-1).text='1.800,00';assert.equal(parseMadridPayroll(wrong).canApply,false);
 assert.equal(parseMadridPayroll([...pages,...pages]).canApply,false);
 assert.equal(parseMadridPayroll([[row(cell('OTRO DOCUMENTO',20,50))]]),null);
});
test('un PDF sintético con columnas del recibo municipal se interpreta de extremo a extremo',async()=>{
 globalThis.DOMMatrix??=class DOMMatrix {};globalThis.ImageData??=class ImageData {};globalThis.Path2D??=class Path2D {};
 const rows=pages[0],escape=x=>x.replace(/[\\()]/g,'\\$&');
 const content=rows.flatMap((r,i)=>r.items.map(c=>'BT /F1 9 Tf 1 0 0 1 '+c.x+' '+(750-i*18)+' Tm ('+escape(c.text.normalize('NFD').replace(/[\u0300-\u036f]/g,''))+') Tj ET')).join('\n');
 const objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream'];
 let pdf='%PDF-1.4\n';const offsets=[0];for(let i=0;i<objs.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objs[i]+'\nendobj\n'}const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 const p=await inspectPayrollPDF(new TextEncoder().encode(pdf));assert.equal(p.format,'madrid');assert.equal(p.canApply,true);assert.equal(p.net,170000);assert.equal(p.employerContributions.length,2);
});
test('ingresar una nómina después de guardarla, moverla a otra cuenta y editar el neto no duplica ingresos',()=>{
 const s=C.empty();s.accounts=[{id:'one',name:'Cuenta uno',type:'bank',opening:0},{id:'two',name:'Cuenta dos',type:'bank',opening:0}];
 const p={id:'p',period:'2024-06',date:'',kind:'ordinaria',account:'',earnings:[{name:'Sueldo',amount:120000}],deductions:[{name:'IRPF',amount:20000}],attachment:null};
 C.savePayroll(s,p);assert.equal(s.transactions.length,0);
 C.savePayroll(s,{...p,account:'one',date:'2024-06-25'});assert.equal(s.transactions.length,1);assert.equal(C.balance(s,'one','2024-06-30'),100000);
 C.savePayroll(s,{...s.payrolls[0],account:'two'});assert.equal(s.transactions.length,1);assert.equal(C.balance(s,'one','2024-06-30'),0);assert.equal(C.balance(s,'two','2024-06-30'),100000);
 C.savePayroll(s,{...s.payrolls[0],deductions:[{name:'IRPF',amount:30000}]});assert.equal(s.transactions.length,1);assert.equal(C.balance(s,'two','2024-06-30'),90000);
 C.validateState(s);
});
test('el mismo archivo PDF no puede guardarse como dos nóminas diferentes',()=>{
 const s=C.empty(),p={id:'one',period:'2024-06',date:'',kind:'ordinaria',account:'',earnings:[{name:'Sueldo',amount:100}],deductions:[],attachment:{name:'ficticio.pdf',data:'data:application/pdf;base64,JVBERi0='}};
 C.savePayroll(s,p);assert.throws(()=>C.savePayroll(s,{...p,id:'two'}),/PDF ya está/);assert.equal(s.payrolls.length,1);
});
