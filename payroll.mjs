// RELEASE:084 — payroll summaries and conservative local PDF text parsing.
import {cents,validDate,validMonth,savePayroll,payrollTotal,payrollDeductions,deductionCategory,deductionCategories,uid,hasUnknownPayrollDeductions,validPayrollAmount} from './core.mjs?v=084';
export const payrollKinds={ordinaria:'Ordinaria',extra:'Paga extra',mixta:'Ordinaria + extra',atrasos:'Atrasos',otra:'Otra',resumen:'Resumen mensual'};
export const payrollShifts={practicas:'Prácticas',manana:'Mañana',tarde:'Tarde',noche:'Noche',otro:'Otro'};
export const payrollSort=(a,b)=>b.period.localeCompare(a.period)||(b.date||'').localeCompare(a.date||'');
export function payrollSummary(s,year){
 const records=s.payrolls.filter(p=>p.period.startsWith(String(year))).sort(payrollSort);
 const totals=records.map(payrollTotal),parts=records.map(payrollDeductions),sum=k=>totals.reduce((a,t)=>a+t[k],0),part=k=>parts.reduce((a,t)=>a+t[k],0);
 const months=new Set(records.map(p=>p.period)).size,net=sum('net'),gross=sum('gross'),irpf=sum('irpf');
 const unknown=part('unknown'),social=part('social'),other=part('other'),employer=part('employer'),complete=records.filter(p=>!hasUnknownPayrollDeductions(p)).length,hasUnknown=complete<records.length;
 return {records,months,net,gross,irpf,deductions:sum('deductions'),unknown,social,other,employer,employerRecords:records.filter(p=>p.employerContributions?.length).length,complete,hasUnknown,average:months?Math.round(net/months):0,irpfRate:gross&&!hasUnknown?irpf/gross*100:null,documents:records.filter(p=>p.attachment).length};
}
export function payrollMonths(s,year){
 return Array.from({length:12},(_,i)=>{
  const period=String(year)+'-'+String(i+1).padStart(2,'0'),records=s.payrolls.filter(p=>p.period===period),totals=records.map(payrollTotal),parts=records.map(payrollDeductions),sum=k=>totals.reduce((a,t)=>a+t[k],0),part=k=>parts.reduce((a,t)=>a+t[k],0);
  return {period,count:records.length,hasUnknown:records.some(hasUnknownPayrollDeductions),gross:sum('gross'),net:sum('net'),deductions:sum('deductions'),irpf:sum('irpf'),social:part('social'),other:part('other'),unknown:part('unknown'),employer:part('employer')};
 });
}
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000000000000;
export function validatePayrollImport(input){
 const v2=input?.format==='monedero-payroll-history-v2';
 if(!v2&&input?.format!=='monedero-payroll-history-v1'||!Array.isArray(input.records)||input.records.length<1||input.records.length>1200)throw Error('Archivo de historial de nóminas no compatible.');
 const seen=new Set(),lines=(list,group=false)=>{
  if(!Array.isArray(list)||list.length>200||list.some(x=>!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>180||!validPayrollAmount(x.amount)||(x.category!==undefined&&!Object.hasOwn(deductionCategories,x.category))))throw Error('Conceptos del historial no válidos.');
  return list.map(x=>group?{name:x.name,amount:x.amount,category:deductionCategory(x)}:{name:x.name,amount:x.amount});
 };
 return input.records.map(r=>{
  if(!r||!validMonth(r.period)||seen.has(r.period)||(v2&&r.earnings!==undefined?(!Number.isSafeInteger(r.gross)||!Number.isSafeInteger(r.net)||Math.abs(r.gross)>10000000000000||Math.abs(r.net)>10000000000000):(!money(r.gross)||!r.gross||!money(r.net)||r.gross<r.net))||!Object.hasOwn(payrollShifts,r.shift||'otro'))throw Error('Revisa el periodo y los importes del historial. Cada mes debe aparecer una sola vez.');
  seen.add(r.period);const difference=r.gross-r.net;
  let earnings=[{name:'Bruto mensual (resumen)',amount:r.gross}],deductions=[],employerContributions=[],kind='resumen',notes='Histórico mensual importado. Fecha exacta de cobro y devengos individuales no disponibles.';
  if(v2&&r.earnings!==undefined){
   earnings=lines(r.earnings);deductions=lines(r.deductionLines,true);employerContributions=lines(r.employerContributions||[]);
   if(!Object.hasOwn(payrollKinds,r.kind)||r.kind==='resumen'||earnings.reduce((a,x)=>a+x.amount,0)!==r.gross||deductions.reduce((a,x)=>a+x.amount,0)!==difference)throw Error('Los conceptos no coinciden con bruto y líquido.');
   kind=r.kind;notes='Desglose de recibo de nómina. Fecha exacta de cobro no indicada.';
  }else if(v2){
   if(r.deductions!==difference)throw Error('Las retenciones deben coincidir con bruto menos neto.');
   if(difference)deductions.push({name:'Retenciones sin desglose (histórico)',amount:difference,category:'unknown'});
  }else{
   if(!money(r.irpf)||r.irpf>difference)throw Error('Importes del historial incorrectos.');
   // Legacy spreadsheet used the entire difference as IRPF. Do not invent a fiscal breakdown.
   if(r.irpf===difference){if(difference)deductions.push({name:'Retenciones sin desglose (histórico)',amount:difference,category:'unknown'});}
   else {if(r.irpf)deductions.push({name:'IRPF (resumen)',amount:r.irpf,category:'irpf'});if(difference-r.irpf)deductions.push({name:'Retenciones sin desglose (histórico)',amount:difference-r.irpf,category:'unknown'});}
  }
  return {period:r.period,gross:r.gross,net:r.net,shift:r.shift||'otro',kind,earnings,deductions,employerContributions,notes};
 }).sort((a,b)=>a.period.localeCompare(b.period));
}
export function previewPayrollImport(s,input){
 const records=validatePayrollImport(input),existing=new Set(s.payrolls.map(p=>p.period)),add=records.filter(r=>!existing.has(r.period)),skipped=records.filter(r=>existing.has(r.period));
 return {records,add,skipped,first:records[0].period,last:records.at(-1).period};
}
export function mergePayrollImport(s,input){
 const result=previewPayrollImport(s,input);
 for(const r of result.add){const {gross,net,...fields}=r;savePayroll(s,{id:uid(),...fields,date:'',account:'',attachment:null,source:'history-import-v2'})}
 return {added:result.add.length,skipped:result.skipped.length};
}
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
const months=['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE'];
const labels={
 gross:/\b(?:TOTAL\s+(?:DE\s+)?(?:DEVENGADOS?|DEVENGOS?|HABERES|BRUTO)|BRUTO\s+TOTAL|IMPORTE\s+BRUTO)\b/g,
 net:/\b(?:LIQUIDO\s+(?:A\s+PERCIBIR|TOTAL|A\s+COBRAR)|TOTAL\s+LIQUIDO|NETO\s+(?:A\s+PERCIBIR|TOTAL|A\s+COBRAR)|TOTAL\s+NETO|IMPORTE\s+LIQUIDO|LIQUIDO\s+A\s+PAGAR)\b/g,
 deductions:/\b(?:TOTAL\s+(?:DE\s+)?(?:DEDUCCIONES|DESCUENTOS|A\s+DEDUCIR)|DEDUCCIONES\s+TOTALES|TOTAL\s+RETENCIONES)\b/g,
 irpf:/\b(?:RETENCION\s+(?:DEL?\s+)?I\s*\.?\s*R\s*\.?\s*P\s*\.?\s*F\.?|I\s*\.?\s*R\s*\.?\s*P\s*\.?\s*F\.?)\b/g
};
// A percentage or a date is never treated as an amount. Spain-formatted cents are required.
function amounts(line){
 const found=[];
 const regex=/(?:^|[^\d.,/])((?:[-−]?\s*(?:\d{1,3}(?:[.\s]\d{3})+|\d+),\d{2}|[-−]?\s*\d+\.\d{2}))(?![\d.,/])(?:\s*(€|EUR|%))?/g;
 for(const m of line.matchAll(regex)){if(m[2]==='%')continue;try{const n=cents(m[1].trim());if(n>=0)found.push(n)}catch{}}
 return found;
}
function rowLabels(line){
 const hits=[];for(const [kind,re] of Object.entries(labels)){for(const m of line.matchAll(re))hits.push({kind,start:m.index,end:m.index+m[0].length})}
 return hits.sort((a,b)=>a.start-b.start||b.end-a.end).filter((h,i,a)=>i===0||h.start>=a[i-1].end);
}
const datePattern=/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/g;
function dates(line){return [...line.matchAll(datePattern)].map(m=>m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')).filter(validDate)}
export function parsePayrollText(input){
 const lines=(Array.isArray(input)?input:String(input||'').split(/\r?\n/)).map(norm).filter(Boolean);
 const sets={gross:new Set(),net:new Set(),deductions:new Set(),irpf:new Set()},periods=new Set(),paidDates=new Set();
 // Two printed liquid totals can represent two receipts even when the amounts
 // coincide. Do not combine them in the generic fallback.
 if(lines.filter(l=>rowLabels(l).some(h=>h.kind==='net')).length>1)return {gross:null,net:null,deductions:null,irpf:null,period:null,date:null,canApply:false,canReview:false,earnings:[],deductionLines:[],warnings:['Se detectaron varios líquidos impresos. Selecciona un único recibo.'],explicitTotals:{gross:null,net:null,deductions:null}};

 for(let i=0;i<lines.length;i++){
  const line=lines[i],hits=rowLabels(line);
  // A row of total labels followed by an aligned row of figures.
  const next=lines[i+1]||'',nextValues=amounts(next);
  if(hits.length>1&&amounts(line).length===0&&nextValues.length===hits.length&&rowLabels(next).length===0)hits.forEach((h,j)=>sets[h.kind].add(nextValues[j]));
  else for(let j=0;j<hits.length;j++){
   const h=hits[j],part=line.slice(h.end,hits[j+1]?.start??line.length),vals=amounts(part);
   if(vals.length===1)sets[h.kind].add(vals[0]);
   // Detail lines often contain base + percentage + withheld amount; use last amount only if a percentage is explicit.
   else if(h.kind==='irpf'&&vals.length>1&&part.includes('%'))sets[h.kind].add(vals.at(-1));
   else if(!vals.length&&hits.length===1&&nextValues.length===1&&!rowLabels(next).length&&/^[\s\d.,€EUR−-]+$/.test(next))sets[h.kind].add(nextValues[0]);
  }
  if(/\b(?:PERIODO|MES\s+DE\s+LIQUIDACION|NOMINA)\b/.test(line)){
   for(let j=0;j<months.length;j++){const m=line.match(new RegExp('\\b'+months[j]+'\\s+(?:DE\\s+)?(20\\d{2}|19\\d{2})\\b'));if(m)periods.add(m[1]+'-'+String(j+1).padStart(2,'0'))}
   const ds=dates(line);if(/PERIODO|LIQUIDACION/.test(line)&&ds.length>=2&&ds.every(d=>d.slice(0,7)===ds[0].slice(0,7)))periods.add(ds[0].slice(0,7));
  }
  if(/\bFECHA\s+(?:DE\s+)?(?:ABONO|PAGO|COBRO)\b/.test(line)){const ds=dates(line);if(ds.length===1)paidDates.add(ds[0])}
 }
 const one=set=>set.size===1?[...set][0]:null,warnings=[];
 const gross=one(sets.gross),net=one(sets.net),irpf=one(sets.irpf),explicitDeductions=one(sets.deductions);
 let deductions=explicitDeductions;
 if(deductions===null&&gross!==null&&net!==null&&gross>=net&&sets.deductions.size===0)deductions=gross-net;
 const period=one(periods),date=one(paidDates);
 if(!lines.length)warnings.push('No se encontró texto seleccionable: puede ser una imagen o un PDF escaneado.');
 for(const [k,set] of Object.entries(sets))if(set.size>1)warnings.push('Hay importes contradictorios para '+({gross:'bruto',net:'neto',deductions:'deducciones',irpf:'IRPF'}[k])+'.');
 if(!period)warnings.push('Periodo no identificado con seguridad.');if(!date)warnings.push('Fecha de cobro no identificada; introdúcela si corresponde.');
 if(irpf===null)warnings.push('IRPF no identificado. No se asignará una retención inventada.');
 const consistent=gross!==null&&gross>0&&net!==null&&deductions!==null&&gross-net===deductions&&deductions>=0;
 const canApply=consistent&&irpf!==null&&irpf<=deductions&&Object.values(sets).every(set=>set.size<=1);
 if(!canApply)warnings.push('No se cargarán importes automáticamente si faltan datos o los totales no cuadran. Revisa los datos disponibles o transcribe la nómina.');
 const earnings=canApply?[{name:'Bruto total (PDF)',amount:gross}]:[],deductionLines=[];
 if(canApply){if(irpf)deductionLines.push({name:'IRPF (PDF)',amount:irpf});if(deductions-irpf)deductionLines.push({name:'Otras deducciones (PDF)',amount:deductions-irpf})}
 const canReview=!canApply&&consistent&&Object.values(sets).every(set=>set.size<=1);
 if(canReview){earnings.push({name:'Bruto total (PDF; sin desglose)',amount:gross});if(deductions)deductionLines.push({name:'Retenciones sin desglose (PDF)',amount:deductions,category:'unknown'})}
 return {gross,net,deductions,irpf,period,date,canApply,canReview,earnings,deductionLines,warnings,explicitTotals:{gross,net,deductions:explicitDeductions}};
}

// Madrid payroll tables: identify the actual columns and read signed amounts,
// without a catalogue of concept codes. Never silently fill missing concepts.
const headerTerms={key:['CLAVE','CODIGO'],description:['CONCEPTO','DESCRIPCION'],deduction:['DEDUCCIONES','RETENCIONES','DESCUENTOS'],credit:['ABONOS','DEVENGOS','HABERES']};
const tidy=x=>String(x??'').replace(/[\u00a0\u202f]/g,' ').replace(/\s+/g,' ').trim();
const endX=c=>c.x+c.width;
function headerLayout(rows){
 const items=rows.flatMap(r=>r.items).sort((a,b)=>a.x-b.x);
 const found={};
 for(const [key,terms] of Object.entries(headerTerms)){
  for(let i=0;i<items.length&&!found[key];i++){
   const first=items[i],n=norm(first.text);
   for(const term of terms){
    const m=n.match(new RegExp('\\b'+term+'\\b'));
    if(m){found[key]={x:first.x+first.width*m.index/Math.max(1,n.length),right:first.x+first.width*(m.index+m[0].length)/Math.max(1,n.length)};break}
    // Text extraction may split one heading into contiguous glyph groups.
    let joined=n.replace(/\s/g,''),right=endX(first);
    for(let j=i+1;j<items.length&&j<=i+8&&items[j].x-right<=6&&items[j].x>=right-3;j++){
     joined+=norm(items[j].text).replace(/\s/g,'');right=endX(items[j]);
     if(joined===term){found[key]={x:first.x,right};break}
     if(!term.startsWith(joined))break;
    }
    if(found[key])break;
   }
  }
 }
 if(!['key','description','deduction','credit'].every(k=>found[k]))return null;
 const center=c=>(c.x+c.right)/2,dx=center(found.deduction),cx=center(found.credit),concept=center(found.description);
 if(!(found.key.x<concept&&concept<dx&&dx<cx&&cx-dx>=20))return null;
 return {key:found.key,description:found.description,dx,cx,separator:(dx+cx)/2,employerMin:(concept+dx)/2,max:found.credit.right+(cx-dx)*.65};
}
const printedMoney=raw=>{
 let n=tidy(raw).replace(/[−–]/g,'-').replace(/\s*(?:EUR|€)$/i,'').trim();
 if(/\s*%$/.test(n))return null;
 if(/^\(.*\)$/.test(n))n='-'+n.slice(1,-1).trim();
 if(/-$/.test(n))n='-'+n.slice(0,-1).trim();
 n=n.replace(/\s*([.,])\s*/g,'$1');
 if(!/^[+\-]?\s*(?:\d{1,3}(?:[. ]\d{3})+|\d+),\d{2}$/.test(n)&&!(/^[+\-]?\s*\d+\.\d{2}$/.test(n)))return null;
 try{return cents(n)}catch{return null}
};
// Rejoin only adjacent numeric fragments (e.g. "1.", "234", ",", "50").
// A complete amount is never merged with another complete amount.
function monetaryCells(row){
 const items=[...row.items].sort((a,b)=>a.x-b.x),out=[];
 for(let i=0;i<items.length;i++){
  const c=items[i],text=tidy(c.text);let best=null;
  if(!/^[\d\s.,+\-−–()€EUR]+$/i.test(text))continue;
  for(let j=i;j<items.length&&j<i+10;j++){
   if(j>i){
    const next=items[j],previous=items[j-1],raw=tidy(next.text);
    if(next.x-endX(previous)>4||next.x<previous.x||!(/^[\d\s.,+\-−–()€EUR]+$/i.test(raw)))break;
    // Do not absorb a second distinct complete amount.
    if(best&&printedMoney(raw)!==null)break;
   }
   const joined=items.slice(i,j+1).map(x=>tidy(x.text)).join('');
   const amount=printedMoney(joined);
   if(amount!==null)best={amount,x:c.x,right:endX(items[j]),cells:items.slice(i,j+1),last:j};
   // A valid amount must not absorb a standalone subsequent number.
   if(best&&j+1<items.length&&/^\d+$/.test(tidy(items[j+1].text)))break;
  }
  if(best){
   const after=items[best.last+1];i=best.last;
   if(after&&/^\s*%/.test(after.text)&&after.x-best.right<=6)continue;
   out.push(best);
  }
 }
 // Some PDFs emit an entire row as one text item. Recover only clearly
 // delimited trailing numeric fields, using the right edge / proportional
 // spans for columns. These are reviewable if any printed total disagrees.
 for(const c of items){
  if(out.some(v=>v.cells.includes(c)))continue;
  const text=tidy(c.text);
  const pattern=/(?:^|\s{1,})(\(?[+\-−–]?\s*(?:\d{1,3}(?:\.\d{3})+|\d+)[,.]\d{2}\s*[-−–]?\)?)(?![\d.,%])(?=\s|$)/g;
  for(const m of text.matchAll(pattern)){
   if(/^\s*%/.test(text.slice(m.index+m[0].length)))continue;
   const amount=printedMoney(m[1]);if(amount===null)continue;
   const start=m.index+m[0].indexOf(m[1]),finish=start+m[1].length;
   out.push({amount,x:c.x+c.width*start/text.length,right:c.x+c.width*finish/text.length,cells:[],combined:c,part:m[0]});
  }
 }
 return out.sort((a,b)=>a.right-b.right);
}
const isSummary=n=>/\bRECIBO\s+(?:DE\s+)?LIQ(?:UIDACION)?\.?\s+(?:DE\s+)?HABERES\b/.test(n);
const isNet=n=>/\b(?:LIQUIDO|NETO)\s+(?:A\s+PERCIBIR|A\s+COBRAR|A\s+PAGAR|TOTAL)\b|\bTOTAL\s+(?:NETO|LIQUIDO)\b/.test(n);
const isEmployer=n=>/\b(?:INFO\.?\s*)?COTIZACION(?:ES)?\b.*\bAPORTACION(?:ES)?\s+(?:DE\s+LA\s+)?EMPRESA\b|\bAPORTACION(?:ES)?\s+(?:DE\s+LA\s+)?EMPRESA\b/.test(n);
const monthsIn=line=>months.flatMap((m,i)=>[...line.matchAll(new RegExp('\\b'+m+'\\s+(?:DE\\s+)?(20\\d{2}|19\\d{2})\\b','g'))].map(x=>x[1]+'-'+String(i+1).padStart(2,'0')));
const sumLines=list=>list.reduce((a,x)=>a+x.amount,0);
function conceptName(row,figures,layout){
 const removed=new Set(figures.flatMap(v=>v.cells)),limit=layout.employerMin;
 const parts=row.items.filter(c=>!removed.has(c)&&c.x<limit).sort((a,b)=>a.x-b.x).map(c=>{
  let t=c.text;for(const f of figures.filter(v=>v.combined===c))t=t.replace(f.part,' ');return tidy(t)
 }).filter(Boolean);
 let name=tidy(parts.join(' '));
 if(!name||name.length>180||!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(name))return '';
 const key=row.items.find(c=>c.x<=layout.key.right+2&&/^(?:\/?[A-Z0-9][A-Z0-9/-]{1,11})$/i.test(tidy(c.text))&&/\d/.test(c.text));
 if(key&&name.startsWith(tidy(key.text)+' '))name=tidy(key.text)+' · '+name.slice(tidy(key.text).length).trim();
 else {const m=name.match(/^(\/?[A-Z0-9][A-Z0-9/-]{1,11})\s+(.+)$/i);if(m&&/\d/.test(m[1]))name=m[1]+' · '+m[2]}
 return name;
}
export function payrollReviewStatus(reference,earnings,deductions){
 const gross=sumLines(earnings),retained=sumLines(deductions),net=gross-retained;
 const actual={gross,deductions:retained,net},differences={};
 for(const key of ['gross','deductions','net'])if(Number.isSafeInteger(reference?.[key]))differences[key]=reference[key]-actual[key];
 return {actual,differences,matches:Object.values(differences).every(n=>n===0),known:Object.keys(differences).length};
}
export function parseMadridPayroll(pages){
 const headers=new Map();
 for(let p=0;p<pages.length;p++)for(let i=0;i<pages[p].length;i++){
  const layout=headerLayout([pages[p][i]]),next=pages[p][i+1];
  // Two lines of column headers, provided the second has no monetary figure.
  const combined=!layout&&next&&!headerLayout([next])&&(!Number.isFinite(pages[p][i].y)||Math.abs(pages[p][i].y-next.y)<=22)&&!monetaryCells(next).length?headerLayout([pages[p][i],next]):null;
  if(layout||combined){headers.set(p+':'+i,{layout:layout||combined,span:layout?1:2});if(combined)i++}
 }
 if(!headers.size)return null;
 const empty=warnings=>({format:'madrid',gross:null,net:null,deductions:null,irpf:null,period:null,date:null,canApply:false,canReview:false,earnings:[],deductionLines:[],employerContributions:[],issues:[],warnings});
 const all=pages.flat(),summaryCount=all.filter(r=>isSummary(norm(r.text))).length,netCount=all.filter(r=>isNet(norm(r.text))).length;
 if(summaryCount>1||netCount>1){
  const reject=()=>empty(['Se detectó más de un recibo de nómina. Selecciona un único recibo.']);
  if(pages.length!==summaryCount||pages.length!==netCount||headers.size!==pages.length)return reject();
  const joined=[],seen=new Set();
  let identity,footer;
  for(const [p,rows] of pages.entries()){
   const h=rows.findIndex((r,i)=>headers.has(p+':'+i));
   const a=rows.findIndex(r=>isSummary(norm(r.text))),b=rows.findIndex(r=>isNet(norm(r.text)));
   if(h<2||a<=h||b<=a)return reject();
   // The first municipal sheet may include an additional 11-digit field.
   // Compare the remaining header, including the stable employee identifiers.
   const pre=rows.slice(0,h).map(r=>norm(r.text));
   const signature=JSON.stringify(pre);
   const foot=rows.slice(a,b+1).map(r=>norm(r.text)).join(' ');
   if(!p){
    identity=new Set([signature,JSON.stringify(pre.map(t=>t.replace(/ \d{11}(?= \d{12}$)/,'')))]);
    footer=foot;
   }
   if(!identity.has(signature)||foot!==footer)return reject();
   const detail=rows.slice(h+headers.get(p+':'+h).span,a);
   const key=detail.map(r=>norm(r.text)).join(' ');
   if(!key||seen.has(key))return reject();
   seen.add(key);
   // Preserve the employer section across page breaks. Only the last
   // footer is a reference for the sum of all individual signed rows.
   joined.push(rows.slice(p?h:0,p===pages.length-1?b+1:a));
  }
  const combined=parseMadridPayroll(joined);
  if(!combined?.canApply)return reject();
  return {...combined,combinedPages:pages.length};
 }
 const earnings=[],deductionLines=[],employerContributions=[],issues=[],warnings=[];
 const totalSets={gross:new Set(),deductions:new Set(),net:new Set()},periods=new Set(),paidDates=new Set();
 const note=(page,index,reason)=>issues.push({page:page+1,row:index+1,reason});
 let layout=null,section='salary',seenHeader=false,finished=false;
 for(const row of all){const line=norm(row.text);if(/\bFECHA\s+(?:DE\s+)?(?:ABONO|PAGO|COBRO)\b/.test(line)){const ds=dates(line);if(ds.length===1)paidDates.add(ds[0])}
  if(/\b(?:PERIODO|MES\s+DE\s+LIQUIDACION|NOMINA)\b/.test(line))for(const m of monthsIn(line))periods.add(m)
 }
 for(let p=0;p<pages.length;p++)for(let i=0;i<pages[p].length;i++){
  let row=pages[p][i],line=norm(row.text);const head=headers.get(p+':'+i);
  if(head){if(finished)return empty(['Se detectó otra tabla después del líquido de la nómina. Selecciona un único recibo.']);layout=head.layout;seenHeader=true;i+=head.span-1;continue}
  if(!seenHeader||finished)continue;
  if(section!=='summary'&&!isSummary(line)&&!isNet(line)&&!isEmployer(line)&&!monetaryCells(row).length){
   const next=pages[p][i+1],hasKey=row.items.some(c=>c.x<=layout.key.right+2&&/\d/.test(c.text));
   if(hasKey&&next&&Number.isFinite(row.y)&&Number.isFinite(next.y)&&row.y-next.y>0&&row.y-next.y<=16&&!headers.has(p+':'+(i+1))&&!isSummary(norm(next.text))&&!isNet(norm(next.text))&&!isEmployer(norm(next.text))&&monetaryCells(next).length&&!next.items.some(c=>c.x<=layout.key.right+2&&/\d/.test(c.text))){
    row={...row,items:[...row.items,...next.items],text:row.text+' '+next.text};line=norm(row.text);i++;
   }
  }
  const figures=monetaryCells(row).filter(v=>v.right<=layout.max);
  const ded=figures.filter(v=>v.right>=layout.dx-3&&v.right<=layout.separator),credit=figures.filter(v=>v.right>layout.separator);
  if(isSummary(line)){
   section='summary';if(ded.length===1)totalSets.deductions.add(ded[0].amount);else note(p,i,'Total de deducciones no identificado de forma inequívoca.');
   if(credit.length===1)totalSets.gross.add(credit[0].amount);else note(p,i,'Total de abonos no identificado de forma inequívoca.');
   for(const m of monthsIn(line))periods.add(m);continue;
  }
  if(isNet(line)){for(const m of monthsIn(line))periods.add(m);if(credit.length===1)totalSets.net.add(credit[0].amount);else note(p,i,'Líquido impreso no identificado de forma inequívoca.');finished=true;continue}
  if(section==='summary'){for(const m of monthsIn(line))periods.add(m);continue}
  // Explicit total labels used in alternative municipal receipts.
  const totalHits=rowLabels(line).filter(h=>h.kind!=='irpf');
  if(totalHits.length){for(const h of totalHits){const group=h.kind==='gross'?credit:h.kind==='deductions'?ded:credit;if(group.length===1)totalSets[h.kind].add(group[0].amount);else note(p,i,'Total impreso ambiguo.')}continue}
  if(isEmployer(line)){section='employer';continue}
  const applicable=section==='employer'?figures.filter(v=>v.right>=layout.employerMin):[...ded,...credit];
  if(!applicable.length){
   // A text-only continuation row or a column amount that could not be decoded
   // must not make an incomplete receipt look verified.
   const startsInKey=row.items.some(c=>c.x<=layout.key.right+2&&/\d/.test(c.text));
   const numericAtAmount=row.items.some(c=>endX(c)>= (section==='employer'?layout.employerMin:layout.dx-3)&&/\d/.test(c.text));
   if(startsInKey||numericAtAmount)note(p,i,'Concepto o importe no reconstruido; revisa el PDF.');
   continue;
  }
  const name=conceptName(row,applicable,layout);
  if(!name||section==='employer'&&applicable.length!==1||section!=='employer'&&(ded.length>1||credit.length>1)){note(p,i,'Fila con concepto o columnas ambiguas; no se ha asignado un importe.');continue}
  const put=(list,v,classification=false)=>{if(!v.amount)return;const item={name,amount:v.amount};if(classification)item.category=deductionCategory(item);list.push(item)};
  if(section==='employer')put(employerContributions,applicable[0]);
  else {if(credit.length)put(earnings,credit[0]);if(ded.length)put(deductionLines,ded[0],true)}
 }
 // Explicit text labels can provide missing printed totals if coordinates vary.
 // Do not replace a conflicting total or treat a computed difference as printed.
 const fallback=parsePayrollText(all.map(r=>r.text));
 for(const k of ['gross','deductions','net'])if(!totalSets[k].size&&fallback.explicitTotals?.[k]!==null&&Number.isSafeInteger(fallback.explicitTotals?.[k]))totalSets[k].add(fallback.explicitTotals[k]);
 if(fallback.period)periods.add(fallback.period);
 const one=set=>set.size===1?[...set][0]:null,gross=one(totalSets.gross),deductions=one(totalSets.deductions),net=one(totalSets.net),period=one(periods),date=one(paidDates);
 const irpfRows=deductionLines.filter(x=>deductionCategory(x)==='irpf'),irpf=irpfRows.length?sumLines(irpfRows):null;
 if(Object.values(totalSets).some(x=>x.size>1))warnings.push('Se encontraron totales impresos contradictorios.');
 const ref={gross,deductions,net},check=payrollReviewStatus(ref,earnings,deductionLines);
 const canApply=issues.length===0&&!!period&&earnings.length>0&&check.known===3&&gross-deductions===net&&check.matches;
 // If no detail can be recovered but the three printed totals agree, offer a
 // clearly labelled aggregate for manual verification, not fabricated lines.
 if(!canApply&&!earnings.length&&!deductionLines.length&&check.known===3&&gross-deductions===net&&validPayrollAmount(gross)){
  earnings.push({name:'Bruto total (PDF; sin desglose)',amount:gross});
  if(deductions)deductionLines.push({name:'Retenciones sin desglose (PDF)',amount:deductions,category:'unknown'});
  warnings.push('Solo se han recuperado los totales impresos; no se ha identificado el desglose de conceptos.');
 }
 const canReview=!canApply&&(earnings.length+deductionLines.length>0);
 if(!canApply)warnings.push('Lectura parcial o incierta: comprueba los conceptos y los totales impresos antes de contabilizar.');
 if(issues.length)warnings.push(issues.length+' fila(s) requieren revisión. No se han inventado los importes que faltan.');
 if(!period)warnings.push('Periodo no identificado con seguridad; confírmalo manualmente.');
 if(!date)warnings.push('No consta una fecha exacta de abono. Indícala solo si deseas vincular el ingreso a una cuenta.');
 if(irpf===null)warnings.push('No hay una línea de IRPF identificada; revisa si corresponde.');
 const extra=earnings.some(x=>/\bPAGA\s+EXTRA\b/i.test(x.name)),ordinary=earnings.some(x=>/(?:^0100\b|\bSUELDO\b)/i.test(x.name));
 return {format:'madrid',gross,net,deductions,irpf,period,date,kind:extra?(ordinary?'mixta':'extra'):'ordinaria',canApply,canReview,earnings,deductionLines,employerContributions,issues,warnings};
}

// Group for display only. Keep the code, the original rows and their signed cents.
export function conceptLabel(name){
 const full=tidy(name);
 const stripped=full.replace(/(?:\s+[·–-])?\s+retro\.?\s+(?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}$/i,'').trim();
 return stripped||full;
}
export function conceptGroups(lines){
 const groups=new Map();
 for(const [index,line] of lines.entries()){
  const label=conceptLabel(line.name);
  const key=label&&line.amount!=null?JSON.stringify([line.category||'',norm(label)]):index;
  if(!groups.has(key))groups.set(key,{label,total:0,entries:[]});
  const group=groups.get(key);
  group.total+=line.amount??0;
  group.entries.push({line,index});
 }
 return [...groups.values()];
}
