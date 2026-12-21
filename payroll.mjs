// RELEASE:030 — payroll summaries and conservative local PDF text parsing.
import {cents,validDate,validMonth,savePayroll,payrollTotal,uid} from './core.mjs?v=030';
export const payrollKinds={ordinaria:'Ordinaria',extra:'Paga extra',atrasos:'Atrasos',otra:'Otra',resumen:'Resumen mensual'};
export const payrollShifts={practicas:'Prácticas',manana:'Mañana',tarde:'Tarde',noche:'Noche',otro:'Otro'};
export const payrollSort=(a,b)=>b.period.localeCompare(a.period)||(b.date||'').localeCompare(a.date||'');
export function payrollSummary(s,year){
 const records=s.payrolls.filter(p=>p.period.startsWith(String(year))).sort(payrollSort);
 const totals=records.map(payrollTotal),sum=k=>totals.reduce((a,t)=>a+t[k],0);
 const months=new Set(records.map(p=>p.period)).size;
 const net=sum('net'),gross=sum('gross'),irpf=sum('irpf');
 return {records,months,net,gross,irpf,deductions:sum('deductions'),average:months?Math.round(net/months):0,irpfRate:gross?irpf/gross*100:null,documents:records.filter(p=>p.attachment).length};
}
const money=n=>Number.isSafeInteger(n)&&n>=0&&n<=10000000000000;
export function validatePayrollImport(input){
 if(input?.format!=='monedero-payroll-history-v1'||!Array.isArray(input.records)||input.records.length<1||input.records.length>1200)throw Error('Archivo de historial de nóminas no compatible.');
 const seen=new Set();
 return input.records.map(r=>{
  if(!r||!validMonth(r.period)||seen.has(r.period)||!money(r.gross)||!r.gross||!money(r.net)||!money(r.irpf)||r.gross<r.net||r.irpf>r.gross-r.net||!Object.hasOwn(payrollShifts,r.shift||'otro'))throw Error('Revisa el periodo y los importes del historial. Cada mes debe aparecer una sola vez.');
  seen.add(r.period);return {period:r.period,gross:r.gross,net:r.net,irpf:r.irpf,shift:r.shift||'otro'};
 }).sort((a,b)=>a.period.localeCompare(b.period));
}
export function previewPayrollImport(s,input){
 const records=validatePayrollImport(input),existing=new Set(s.payrolls.map(p=>p.period)),add=records.filter(r=>!existing.has(r.period)),skipped=records.filter(r=>existing.has(r.period));
 return {records,add,skipped,first:records[0].period,last:records.at(-1).period};
}
export function mergePayrollImport(s,input){
 const result=previewPayrollImport(s,input);
 for(const r of result.add){
  const deductions=[];if(r.irpf)deductions.push({name:'IRPF (resumen)',amount:r.irpf});
  const rest=r.gross-r.net-r.irpf;if(rest)deductions.push({name:'Otras deducciones (diferencia)',amount:rest});
  savePayroll(s,{id:uid(),period:r.period,date:'',kind:'resumen',shift:r.shift,account:'',earnings:[{name:'Bruto mensual (resumen)',amount:r.gross}],deductions,attachment:null,notes:'Histórico mensual importado. Fecha exacta de cobro y devengos individuales no disponibles.',source:'history-import'});
 }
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
