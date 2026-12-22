// RELEASE:050 — payroll summaries and conservative local PDF text parsing.
import {cents,validDate,validMonth,savePayroll,payrollTotal,payrollDeductions,deductionCategory,deductionCategories,uid} from './core.mjs?v=050';
export const payrollKinds={ordinaria:'Ordinaria',extra:'Paga extra',mixta:'Ordinaria + extra',atrasos:'Atrasos',otra:'Otra',resumen:'Resumen mensual'};
export const payrollShifts={practicas:'Prácticas',manana:'Mañana',tarde:'Tarde',noche:'Noche',otro:'Otro'};
export const payrollSort=(a,b)=>b.period.localeCompare(a.period)||(b.date||'').localeCompare(a.date||'');
export function payrollSummary(s,year){
 const records=s.payrolls.filter(p=>p.period.startsWith(String(year))).sort(payrollSort);
 const totals=records.map(payrollTotal),parts=records.map(payrollDeductions),sum=k=>totals.reduce((a,t)=>a+t[k],0),part=k=>parts.reduce((a,t)=>a+t[k],0);
 const months=new Set(records.map(p=>p.period)).size,net=sum('net'),gross=sum('gross'),irpf=sum('irpf');
 const unknown=part('unknown'),social=part('social'),other=part('other'),employer=part('employer'),complete=records.filter((p,i)=>parts[i].unknown===0).length;
 return {records,months,net,gross,irpf,deductions:sum('deductions'),unknown,social,other,employer,employerRecords:records.filter(p=>p.employerContributions?.length).length,complete,average:months?Math.round(net/months):0,irpfRate:gross&&!unknown?irpf/gross*100:null,documents:records.filter(p=>p.attachment).length};
}
export function payrollMonths(s,year){
 return Array.from({length:12},(_,i)=>{
  const period=String(year)+'-'+String(i+1).padStart(2,'0'),records=s.payrolls.filter(p=>p.period===period),totals=records.map(payrollTotal),parts=records.map(payrollDeductions),sum=k=>totals.reduce((a,t)=>a+t[k],0),part=k=>parts.reduce((a,t)=>a+t[k],0);
  return {period,count:records.length,gross:sum('gross'),net:sum('net'),deductions:sum('deductions'),irpf:sum('irpf'),social:part('social'),other:part('other'),unknown:part('unknown'),employer:part('employer')};
 });
}
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000000000000;
export function validatePayrollImport(input){
 const v2=input?.format==='monedero-payroll-history-v2';
 if(!v2&&input?.format!=='monedero-payroll-history-v1'||!Array.isArray(input.records)||input.records.length<1||input.records.length>1200)throw Error('Archivo de historial de nóminas no compatible.');
 const seen=new Set(),lines=(list,group=false)=>{
  if(!Array.isArray(list)||list.length>200||list.some(x=>!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>180||!money(x.amount)||!x.amount||(x.category!==undefined&&!Object.hasOwn(deductionCategories,x.category))))throw Error('Conceptos del historial no válidos.');
  return list.map(x=>group?{name:x.name,amount:x.amount,category:deductionCategory(x)}:{name:x.name,amount:x.amount});
 };
 return input.records.map(r=>{
  if(!r||!validMonth(r.period)||seen.has(r.period)||!money(r.gross)||!r.gross||!money(r.net)||r.gross<r.net||!Object.hasOwn(payrollShifts,r.shift||'otro'))throw Error('Revisa el periodo y los importes del historial. Cada mes debe aparecer una sola vez.');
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
 if(!canApply)warnings.push('No se cargarán importes automáticamente si faltan datos o los totales no cuadran. Puedes transcribirlos y guardar el PDF.');
 const earnings=canApply?[{name:'Bruto total (PDF)',amount:gross}]:[],deductionLines=[];
 if(canApply){if(irpf)deductionLines.push({name:'IRPF (PDF)',amount:irpf});if(deductions-irpf)deductionLines.push({name:'Otras deducciones (PDF)',amount:deductions-irpf})}
 return {gross,net,deductions,irpf,period,date,canApply,earnings,deductionLines,warnings};
}

// Ayuntamiento de Madrid — Payroll tables have separate amount columns and a
// clearly identified, informational employer-contribution section. Classify
// amounts spatially, not by guessing from concept names or tax percentages.
export function parseMadridPayroll(pages){
 const tables=[];
 for(const rows of pages)for(let i=0;i<rows.length;i++){
  const line=norm(rows[i].text);
  if(/\bCLAVE\b.*\bCONCEPTO\b.*\bDEDUCCIONES\b.*\bABONOS\b/.test(line))tables.push({rows,index:i});
 }
 if(!tables.length)return null;
 const empty=(warnings)=>({format:'madrid',gross:null,net:null,deductions:null,irpf:null,period:null,date:null,canApply:false,earnings:[],deductionLines:[],employerContributions:[],warnings});
 if(tables.length!==1)return empty(['Se detectó más de una tabla de nómina. Selecciona un único recibo.']);
 const {rows,index}=tables[0],header=rows[index];
 const center=key=>{const cell=header.items.find(c=>norm(c.text)===key);return cell?cell.x+cell.width/2:null};
 const deductionX=center('DEDUCCIONES'),creditX=center('ABONOS');
 if(deductionX===null||creditX===null||creditX<=deductionX)return empty(['No se han podido identificar las columnas de abonos y deducciones.']);
 const separator=(deductionX+creditX)/2;
 const amountCell=cell=>{
  const raw=cell.text.trim();
  if(!/^-?(?:\d{1,3}(?:[.\s]\d{3})+|\d+),\d{2}$/.test(raw))return null;
  try{return {amount:cents(raw),right:cell.x+cell.width,x:cell.x}}catch{return null}
 };
 const entries=rows.slice(index+1);
 const earnings=[],deductionLines=[],employerContributions=[],warnings=[];
 let section='salary',gross=null,deductions=null,net=null,period=null,date=null,summaryFound=false,failed=false;
 const bad=()=>{failed=true};
 const periodCandidates=new Set(),dateCandidates=new Set();
 for(const row of rows){
  const line=norm(row.text);
  if(/\bFECHA\s+(?:DE\s+)?(?:ABONO|PAGO|COBRO)\b/.test(line)){const ds=dates(line);if(ds.length===1)dateCandidates.add(ds[0])}
 }
 for(const row of entries){
  const line=norm(row.text),figures=row.items.map(amountCell).filter(Boolean);
  if(/\bRECIBO\s+LIQ\.?\s+DE\s+HABERES\s+PERIODO(?:\b|DIAS)/.test(line)){
   section='summary';summaryFound=true;
   const ds=figures.filter(v=>v.right<separator&&v.right>=deductionX),gs=figures.filter(v=>v.right>separator);
   if(ds.length===1&&gs.length===1){deductions=ds[0].amount;gross=gs[0].amount}else bad();
   continue;
  }
  if(section==='summary'){
   for(let j=0;j<months.length;j++){const m=line.match(new RegExp('\\b'+months[j]+'\\s+(?:DE\\s+)?(20\\d{2}|19\\d{2})\\b'));if(m)periodCandidates.add(m[1]+'-'+String(j+1).padStart(2,'0'))}
   if(/\bLIQUIDO\s+A\s+PERCIBIR\b/.test(line)){const n=figures.filter(v=>v.right>separator);if(n.length===1)net=n[0].amount;else bad();break}
   continue;
  }
  if(/INFO\.?\s*COTIZACION.*APORTACION\s+EMPRESA/.test(line)){section='employer';continue}
  const code=row.text.trim().match(/^(\/?\d{3,4})\s+(.+)$/);
  if(!code){if(figures.length)bad();continue}
  if(figures.length!==1){bad();continue}
  const v=figures[0];if(v.amount<0){bad();continue}
  const name=code[2].replace(/-?(?:\d{1,3}(?:[.\s]\d{3})+|\d+),\d{2}\s*$/,'').trim();
  if(!name||name.length>180){bad();continue}
  if(!v.amount){warnings.push('Se ha omitido un concepto de importe cero, sin efecto en los totales.');continue}
  const item={name:code[1]+' · '+name,amount:v.amount};
  if(section==='employer')employerContributions.push(item);
  else if(v.right>separator)earnings.push(item);
  else if(v.right>=deductionX)deductionLines.push(item);
  else bad();
 }
 period=periodCandidates.size===1?[...periodCandidates][0]:null;
 date=dateCandidates.size===1?[...dateCandidates][0]:null;
 const irpfRows=deductionLines.filter(x=>/\bIRPF\b/i.test(x.name)||/^\/401\b/.test(x.name));
 const irpf=irpfRows.length?irpfRows.reduce((a,x)=>a+x.amount,0):null;
 const sum=arr=>arr.reduce((a,x)=>a+x.amount,0);
 const canApply=!failed&&summaryFound&&!!period&&earnings.length>0&&gross!==null&&deductions!==null&&net!==null&&net>=0&&gross-deductions===net&&sum(earnings)===gross&&sum(deductionLines)===deductions;
 if(!canApply)warnings.push('No se han podido verificar todos los conceptos contra los totales impresos. No se cargarán automáticamente.');
 if(!date)warnings.push('No consta una fecha exacta de abono. Indícala solo si deseas vincular el ingreso a una cuenta.');
 if(irpf===null)warnings.push('No hay una línea de IRPF identificada; revisa si corresponde.');
 const extra=earnings.some(x=>/\bPAGA\s+EXTRA\b/i.test(x.name)),ordinary=earnings.some(x=>/(?:^0100\b|\bSUELDO\b)/i.test(x.name));
 return {format:'madrid',gross,net,deductions,irpf,period,date,kind:extra?(ordinary?'mixta':'extra'):'ordinaria',canApply,earnings:canApply?earnings:[],deductionLines:canApply?deductionLines:[],employerContributions:canApply?employerContributions:[],warnings};
}
