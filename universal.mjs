// RELEASE:084
import {cents,validMonth,validPayrollAmount} from './core.mjs?v=084';
import {parsePayrollText,parseMadridPayroll} from './payroll.mjs?v=084';
export const roles={pending:'Por clasificar',earn:'Devengo',irpf:'IRPF',social:'Seguridad Social',other:'Otra deducción',unknown:'Retención sin desglose',employer:'Aportación empresa',baseSS:'Base de cotización',baseTax:'Base de IRPF',skip:'Excluir'};
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const amounts=/(?:^|[^\d.,/])([+(−–-]?\s*(?:\d{1,3}(?:[.\u00a0 ]\d{3})+|\d+)[,.]\d{2}\)?-?)(?![\d.,/])/g;
const months='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const payrollKey=s=>normalize(s).slice(0,180);
const dedRoles=['irpf','social','other','unknown'];
const families=r=>dedRoles.includes(r)?'unknown':r;
const compact=t=>t.replace(/\s+/g,' ').trim();
function numbers(text){
 const list=[];
 for(const m of text.matchAll(amounts)){
  if(/^\s*%/.test(text.slice(m.index+m[0].length)))continue;
  let str=m[1].trim().replace(/[−–]/g,'-');
  if(str.startsWith('(')&&str.endsWith(')'))str='-'+str.slice(1,-1);
  if(str.endsWith('-'))str='-'+str.slice(0,-1);
  try{const n=cents(str);list.push({amount:n,index:m.index+m[0].indexOf(m[1]),end:m.index+m[0].length})}catch{}
 }
 return list;
}
const isNet=/\b(?:liquido|neto) (?:total|a (?:percibir|pagar|cobrar|recibir)|nomina)|\btotal (?:liquido|neto)|\bimporte liquido|\bnet pay\b/;
const totalGross=/\b(?:total (?:de )?(?:devengos?|devengados?|haberes|abonos|bruto|percepciones)|importe bruto|bruto total|gross pay)\b/;
const totalDed=/\b(?:total (?:de )?(?:deducciones|descuentos|retenciones|a deducir)|deducciones totales|total deductions)\b/;
function ruleFor(n){
 if(/\bbase\b.*(?:irpf|retencion|tributacion|imponible)/.test(n))return 'baseTax';
 if(/\bbase\b.*(?:cotiz|conting|seguridad social|ss\b)/.test(n))return 'baseSS';
 if(/\b(?:empresa|empresarial|patronal|empleador)\b/.test(n))return 'employer';
 if(/\bi r p f\b|\birpf\b|\b401 retencion/.test(n))return 'irpf';
 if(/\b(?:contingencias comunes|seguridad social|desempleo|formacion profesional|mei|equidad intergeneracional|cotizacion adicional|cuota obrera|solidaridad)\b/.test(n))return 'social';
 if(/\b(?:embargo|anticipo|cuota sindical|descuento|prestamo|retencion)\b/.test(n))return 'other';
 if(/\b(?:salario|sueldo|antiguedad|trienios?|complemento|plus|paga|pagas|gratificacion|productividad|incentivo|horas? extra\w*|dietas?|indemnizacion|transporte|nocturnidad|festivos?|atrasos|prorrata|kilometraje|retribucion|comisiones|bonus|vacaciones|salary|overtime)\b/.test(n))return 'earn';
 return 'pending';
}
function sectionFor(n){
 if(/aportacion.*empresa|cotizaciones empresariales|cuota patronal/.test(n))return 'employer';
 if(/^(?:[ivx0-9]+ )?(?:deducciones|descuentos|retenciones|a deducir|deductions)\b/.test(n))return 'unknown';
 if(/^(?:[ivx0-9]+ )?(?:devengos|abonos|percepciones|haberes|earnings)\b/.test(n))return 'earn';
 return '';
}
function header(row){
 const items=row.items||[],anchors=[];
 for(const c of items){
  const n=normalize(c.text),r=sectionFor(n);
  if(['earn','unknown'].includes(r))anchors.push({role:r,x:c.x+c.width/2});
 }
 return new Set(anchors.map(x=>x.role)).size===2?anchors:[];
}
export function inferRow(row,profile){
 const saved=profile?.rules?.find(r=>r.key===payrollKey(row.name));
 if(saved)return {...row,role:saved.role,learned:true};
 if(row.role==='pending'&&row.position!=null){
  const match=(profile?.columns||[]).filter(c=>Math.abs(c.position-row.position)<0.025);
  if(match.length===1)return {...row,role:match[0].role,learned:true};
 }
 return {...row};
}
export function learnProfile(profiles,issuer,rows){
 const key=normalize(issuer).slice(0,100);
 if(!key)throw Error('Indica el emisor para recordar la clasificación.');
 const old=profiles.find(x=>x.key===key),rules=new Map((old?.rules||[]).map(r=>[r.key,r.role]));
 const columns=[],seen=new Map();
 for(const row of rows){
  const name=payrollKey(row.original||row.name),role=row.role;
  if(!name||!Object.hasOwn(roles,role)||role==='pending')continue;
  if(seen.has(name)&&seen.get(name)!==role)seen.set(name,null);else seen.set(name,role);
  if(row.position==null||!['earn','unknown'].includes(families(role)))continue;
  let col=columns.find(c=>Math.abs(c.position-row.position)<0.025);
  if(!col)columns.push({position:row.position,role:families(role),count:1});
  else {col.count++;if(col.role!==families(role))col.role=null}
 }
 for(const [k,v] of seen)if(v)rules.set(k,v);else rules.delete(k);
 const valid=columns.filter(c=>c.role&&c.count>=2).map(({position,role})=>({position,role})).slice(0,8);
 return [...profiles.filter(x=>x.key!==key),{key,name:issuer.trim().slice(0,100),rules:[...rules].slice(-500).map(([key,role])=>({key,role})),columns:valid}].slice(-60);
}
export function dissect(pages,ocr=false){
 if(ocr&&pages.every(page=>page.every(row=>Array.isArray(row.items)))){
  const local=parseMadridPayroll(pages);
  if(local?.canApply){
   const lines=(items,role)=>items.map(x=>({...x,role:role||x.category||'unknown'}));
   return {...local,format:'universal',canApply:false,canReview:true,ocr:true,issuer:'',rate:null,
    candidates:[...lines(local.earnings,'earn'),...lines(local.deductionLines),...lines(local.employerContributions||[],'employer')],
    warnings:['Lectura OCR. Comprueba cifras, signos y separadores con el original.']};
  }
  if(local?.warnings.some(w=>/más de un recibo|otra tabla/.test(w)))return {...local,format:'universal',canApply:false,canReview:false,candidates:[],ocr:true};
 }
 const flat=pages.flat(),raw=flat.map(r=>r.text),fallback=parsePayrollText(raw),rows=[],periods=new Set(),warnings=[];
 let issuer='',section='',anchors=[],netLines=0,rate=null;
 const totals={gross:new Set(),deductions:new Set(),net:new Set()};
 if(fallback.period)periods.add(fallback.period);
 for(const [page,lines] of pages.entries()){
  anchors=[];
  for(const row of lines){
   const text=compact(row.text),n=normalize(text),values=numbers(text);
   if(!issuer&&/^(empresa|empleador|razon social)\s*[:\-]/i.test(text))issuer=text.replace(/^[^:\-]+[:\-]\s*/,'').split(/\s+(?:CIF|NIF|CCC|DOMICILIO|TRABAJADOR)\b/i)[0].trim().slice(0,100);
   if(isNet.test(n)||/\b(?:periodo|liquidacion|nomina|mes de|pay period)\b/.test(n)){
    const numeric=text.match(/(?:^|\D)(0?[1-9]|1[012])[\/.-]((?:19|20)\d\d)\b/);
    if(numeric)periods.add(numeric[2]+'-'+numeric[1].padStart(2,'0'));
    months.forEach((m,i)=>{const a=n.match(new RegExp('\\b'+m+' (?:de )?((?:19|20)\\d{2})\\b'));if(a)periods.add(a[1]+'-'+String(i+1).padStart(2,'0'))});
   }
   if(/^recibo liq de haberes/.test(n)){
    if(values.length===2){totals.deductions.add(values[0].amount);totals.gross.add(values[1].amount)}
    section='';continue;
   }
   const hits=[['gross',totalGross],['deductions',totalDed],['net',isNet]].filter(([,re])=>re.test(n));
   if(isNet.test(n))netLines++;
   if(hits.length){
    if(hits.length===1&&values.length===1)totals[hits[0][0]].add(values[0].amount);
    section='';continue;
   }
   if(!values.length){
    const cols=header(row);
    if(cols.length){anchors=cols;section=''}else if(sectionFor(n)){section=sectionFor(n);anchors=[]}
    continue;
   }
   if(/^(?:cif|nif|iban|dni|domicilio|numero de afiliacion|fecha de alta|cuenta bancaria|coste total|total|saldo anterior|a percibir|neto a cobrar)\b/.test(n))continue;
   const val=values.at(-1);
   // A leading quantity or unit price is not the name of the concept.
   const before=text.slice(0,val.index);
   const from=before.search(/[a-záéíóúñü]/i);
   const boundary=values.find(v=>v.index>from)||val;
   if(!validPayrollAmount(val.amount))continue;
   let name=compact(text.slice(values[0].index<from?from:0,boundary.index).replace(/\s*[-+]?\d+(?:[,.]\d+)?\s*%\s*$/,'').replace(/[:|·]+$/,''));
   if(!/[a-záéíóúñü]/i.test(name)||name.length>180)continue;
   const last=(row.items||[]).filter(c=>numbers(c.text).length).at(-1);
   const position=last&&row.pageWidth>0?Math.min(1,Math.max(0,(last.x+last.width)/row.pageWidth)):null;
   const col=anchors.length&&last?[...anchors].sort((a,b)=>Math.abs(a.x-last.x-last.width/2)-Math.abs(b.x-last.x-last.width/2))[0].role:'';
   let role=ruleFor(normalize(name));
   if(!['baseTax','baseSS'].includes(role)){
    if(section==='employer')role='employer';
    else if(role==='pending')role=col||section||'pending';
    else if(col&&families(role)!==col)role='pending';
   }
   const pct=text.match(/(\d{1,3}(?:[.,]\d{1,3})?)\s*%/);
   if(role==='irpf'&&pct&&Number(pct[1].replace(',','.'))<=100)rate=pct[1].replace('.',',');
   rows.push({name,original:name,amount:val.amount,role,position,page:page+1,source:text.slice(0,350),uncertain:values.length>1||row.confidence<75});
  }
 }
 if(netLines>1||fallback.warnings.some(w=>w.includes('varios líquidos')))return {...fallback,format:'universal',canReview:false,canApply:false,earnings:[],deductionLines:[],candidates:[],warnings:['Se detectaron varios recibos. Selecciona solo una nómina.']};
 if(rows.length>350)throw Error('Demasiadas líneas para revisar. Selecciona solo un recibo.');
 const ref={};
 for(const k of Object.keys(totals)){
  const set=totals[k],v=fallback.explicitTotals?.[k];if(Number.isSafeInteger(v))set.add(v);
  ref[k]=set.size===1?[...set][0]:null;if(set.size>1)warnings.push('Hay totales contradictorios. Revisa el original.');
 }
 // Offer aggregate lines only where an entire side is absent.
 if(!rows.some(x=>x.role==='pending')){
  if(ref.gross>0&&!rows.some(x=>x.role==='earn')){
   rows.push({name:'Bruto sin desglose',amount:ref.gross,role:'earn',uncertain:true});
   warnings.push('Revisa el bruto agrupado. No se encontraron devengos individuales.');
  }
  if(ref.deductions>0&&!rows.some(x=>dedRoles.includes(x.role))){
   rows.push({name:'Retenciones sin desglose',amount:ref.deductions,role:'unknown',uncertain:true});
   warnings.push('Las deducciones agrupadas quedan sin clasificar.');
  }
 }
 const period=periods.size===1?[...periods][0]:null;
 if(ocr)warnings.push('Lectura OCR. Comprueba cifras, signos y separadores con el original.');
 if(!period)warnings.push('Confirma el periodo antes de guardar.');
 if(!rows.length)warnings.push('No se han identificado conceptos. Completa los datos manualmente.');
 if(Object.values(ref).some(v=>v===null))warnings.push('Faltan totales impresos. Verifica el líquido manualmente.');
 return {...ref,format:'universal',ocr,issuer,rate,period:validMonth(period)?period:null,date:fallback.date,canApply:false,canReview:!!rows.length,candidates:rows,earnings:[],deductionLines:[],employerContributions:[],irpf:null,warnings};
}
export function splitCandidates(rows){
 const earnings=[],deductionLines=[],employerContributions=[],information=[];
 for(const r of rows){
  if(r.role==='skip')continue;
  if(!Object.hasOwn(roles,r.role)||r.role==='pending')throw Error('Clasifica o excluye las filas pendientes.');
  if(!validPayrollAmount(r.amount)||!r.name.trim()||r.name.length>180)throw Error('Revisa el concepto y el importe de cada fila.');
  const item={name:r.name.trim(),amount:r.amount};
  if(r.role==='earn')earnings.push(item);
  else if(r.role==='employer')employerContributions.push(item);
  else if(['baseSS','baseTax'].includes(r.role))information.push({...item,role:r.role});
  else deductionLines.push({...item,category:r.role});
 }
 return {earnings,deductionLines,employerContributions,information};
}
