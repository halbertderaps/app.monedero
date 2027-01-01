// RELEASE:096
import * as C from './core.mjs?v=096';
export const normalizeConcept=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const dayDiff=(a,b)=>Math.abs(Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/86400000;
export function impact(t,id){if(t.account===id)return t.type==='expense'||t.type==='transfer'?-t.amount:t.amount;if(t.type==='transfer'&&t.to===id)return t.amount;return 0}
export function accountTransactions(s,id){const c=s.cards.find(x=>x.id===id);return c?.type==='debit'?s.transactions.filter(t=>t.card===id):s.transactions.filter(t=>impact(t,id)!==0)}
// The same account scope is used by the global and per-account histories.
export function movementRoute(s,t){
 const card=s.cards.find(c=>c.id===(t.card||t.account));
 const origin=C.accountName(s,t.account);
 if(t.type==='transfer')return origin+' → '+C.accountName(s,t.to);
 if(!card)return origin;
 const label=card.name+' · '+(card.type==='credit'?'Crédito':'Débito');
 return card.type==='credit'?label:origin+' · '+label;
}
export function historyRows(s,{month=C.monthNow(),period='selected',type='',account='',category='',q=''}={}){
 const query=normalizeConcept(q),byAccount=account?new Set(accountTransactions(s,account).map(t=>t.id)):null;
 return C.sortTransactions(s.transactions.filter(t=>(period==='all'||t.date.startsWith(month))&&(!type||C.transactionKind(t)===type)&&(!byAccount||byAccount.has(t.id))&&(!category||t.category===category)&&(!query||[t.description,t.category,t.notes,movementRoute(s,t)].some(v=>normalizeConcept(v).includes(query)))));
}
export const statementAccount=(s,id)=>C.accountList(s).find(a=>a.id===id&&['bank','cash','savings','investment','credit'].includes(a.type));
const fingerprint=row=>JSON.stringify([row.date,row.valueDate||'',normalizeConcept(row.description),row.amount,row.balance]);
const sameConcept=(a,b)=>{a=normalizeConcept(a);b=normalizeConcept(b);return !!a&&!!b&&(a===b||Math.min(a.length,b.length)>=8&&(a.includes(b)||b.includes(a)))};
const keyHash=s=>{let a=2166136261,b=3335557771;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b^s.charCodeAt(i),1597334677)}return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
export function statementRows(report){const counts=new Map();return report.rows.map((r,i)=>{const key=keyHash(fingerprint(r)),ordinal=(counts.get(key)||0)+1;counts.set(key,ordinal);return {...r,ordinal,key:key+'-'+ordinal,rowId:String(i)}})}
export function categoryPattern(description){const n=normalizeConcept(description).split(/\b(?:n recibo|ref mandato|referencia|concepto|fecha valor)\b/)[0].replace(/\b\d+\b/g,'').replace(/\s+/g,' ').trim().slice(0,100);return n||normalizeConcept(description).slice(0,100)}
const builtin=[
 [/mercadona|carrefour|lidl|aldi|alcampo|supermercado|\bdia\b|ahorramas/,'Alimentación'],
 [/repsol|cepsa|gasolin|gasoil|combustible|parking|renfe|metro|autopista/,'Transporte y vehículo'],
 [/netflix|spotify|suscripcion|disney|prime video/,'Ocio y suscripciones'],
 [/restaurante|\bmeson\b|cafeteria|burger|\bbar\b|pizzeria/,'Restaurantes'],
 [/alquiler|electricidad|iberdrola|naturgy|agua|endesa/,'Vivienda y suministros']
];
function pickedCategory(s,row){
 const type=row.amount>0?'income':'expense',n=normalizeConcept(row.description);
 const saved=(s.statementRules||[]).filter(r=>r.type===type&&n.includes(r.pattern)&&s.categories.includes(r.category)).sort((a,b)=>b.pattern.length-a.pattern.length)[0];
 if(saved)return saved.category;
 if(type==='income')return /nomina|sueldo|salario|salary/.test(n)?'Nómina':'Otros ingresos';
 return builtin.find(([re,cat])=>re.test(n)&&s.categories.includes(cat))?.[1]||(s.categories.includes('Otros')?'Otros':s.categories[0]);
}
export function saveStatementRule(s,pattern,category,type='expense',id=''){
 pattern=normalizeConcept(pattern).slice(0,100);if(pattern.length<3||!s.categories.includes(category)||!['income','expense'].includes(type))throw Error('Indica un texto de al menos tres caracteres, categoría y tipo.');
 s.statementRules??=[];const prior=s.statementRules.find(r=>r.type===type&&r.pattern===pattern);const next={id:id||prior?.id||C.uid(),pattern,category,type};
 s.statementRules=s.statementRules.filter(r=>r.id!==next.id&&!(r.type===type&&r.pattern===pattern)).concat(next);return next;
}
export function removeStatementRule(s,id){s.statementRules=(s.statementRules||[]).filter(x=>x.id!==id)}
const snapshot=t=>JSON.stringify([t.id,t.type,t.date,t.account,t.to||'',t.card||'',t.amount,t.description||'',t.category||'',t.notes||'',t.origin||'',t.originId||'',...(t.time?[t.time]:[])]);
const activeImports=s=>(s.statementImports||[]).filter(b=>!b.reversed);
function addIndex(map,key,value){if(!map.has(key))map.set(key,[]);map.get(key).push(value)}
function knownEntry(index,txById,account,row){
 const entries=index.get(row.key)||[];
 const matching=entries.filter(x=>x.date===row.date&&x.amount===row.amount);
 for(let i=matching.length-1;i>=0;i--){const entry=matching[i],tx=txById.get(entry.txId);if(tx&&impact(tx,account)===row.amount&&dayDiff(tx.date,row.date)<=3)return {entry,tx}}
 return matching.length?{entry:matching.at(-1),tx:null}:null;
}
function matchLabel(s,t){return C.dateLabel(t.date)+' · '+t.description+' · '+C.transactionKinds[C.transactionKind(t)]}
function reportCheck(s,account,report){
 if(!report||typeof report!=='object')throw Error('Extracto no válido.');
 const a=statementAccount(s,account);if(!a)throw Error('Selecciona una cuenta bancaria o tarjeta de crédito.');
 if(report.kind==='credit'&&a.type!=='credit'||report.kind==='account'&&a.type==='credit')throw Error('El extracto no corresponde al tipo de cuenta seleccionado.');
 if(!['XLS','XLSX','CSV'].includes(report.format)||!['account','credit','unknown'].includes(report.kind)||!['verified','inconsistent','unavailable'].includes(report.balanceState)||![report.opening,report.closing].every(n=>n===null||Number.isSafeInteger(n)))throw Error('El formato o los saldos del extracto no son válidos.');
 if(!Array.isArray(report.rows)||!report.rows.length||report.rows.length>5000)throw Error('El extracto no contiene un número válido de movimientos.');
 for(const r of report.rows)if(!r||!C.validDate(r.date)||r.date>C.today()||!Number.isSafeInteger(r.amount)||!r.amount||typeof r.description!=='string'||!r.description.trim()||r.description.length>500||r.valueDate&&!C.validDate(r.valueDate)||!(r.balance===null||Number.isSafeInteger(r.balance)))throw Error('Hay movimientos con fechas futuras o importes no válidos.');
 const dates=report.rows.map(r=>r.date).sort();
 if(report.start!==dates[0]||report.end!==dates.at(-1))throw Error('Las fechas del extracto no coinciden con sus movimientos.');
 if(report.balanceState==='verified'){
  let balance=report.opening;const chain=rows=>{let n=balance;return Number.isSafeInteger(n)&&rows.every((r,i)=>{n+=r.amount;return Number.isSafeInteger(n)&&r.balance===n&&(!i||r.date>=rows[i-1].date)})&&n===report.closing};
  if(!chain(report.rows)&&!chain([...report.rows].reverse()))throw Error('Los saldos del extracto no forman una secuencia verificable.');
 }else if(report.opening!==null||report.closing!==null)throw Error('No se puede utilizar un saldo de extracto no verificado.');
 return a;
}
export function previewStatement(s,account,report){
 const a=reportCheck(s,account,report),rows=statementRows(report),used=new Set();
 const knownIndex=new Map(),relevant=new Map(),opposing=new Map(),crossIndex=new Map(),txById=new Map(s.transactions.map(t=>[t.id,t]));
 const linkedCreditIDs=new Set(s.cards.filter(c=>c.type==='credit'&&(c.account===account||c.id===account)).map(c=>c.id===account?c.account:c.id));
 const counterpartAccounts=C.accountList(s).filter(x=>x.id!==account&&['bank','cash','savings','investment','credit'].includes(x.type));
 const payrollCandidates=a.type==='credit'?[]:s.payrolls.filter(p=>!p.account).map(p=>({p,net:C.payrollTotal(p).net}));
 const sharedCandidates=a.type==='credit'?[]:(s.sharedExpenses||[]).map(g=>({g,info:C.sharedDetails(s,g)}));
 const recurringByDate=new Map(),activeRules=(s.recurring||[]).filter(r=>r.active&&(r.account===account||r.type==='transfer'&&r.to===account||r.held?.some(t=>t.account===account||t.to===account)));
 const now=C.today();
 for(const b of activeImports(s))if(b.account===account)for(const e of b.entries)addIndex(knownIndex,e.key,e);
 for(const t of s.transactions){
  const n=impact(t,account),own=impact(t,t.account);if(n)addIndex(relevant,n,t);
  if(!t.origin&&['income','expense','adjustment'].includes(t.type)&&t.account!==account)addIndex(opposing,-own,t);
  if(linkedCreditIDs.has(t.account)&&t.type!=='transfer')addIndex(crossIndex,own,t);
 }
 const recurringAt=date=>{
  if(!recurringByDate.has(date)){const entries=[];for(const r of activeRules){try{const p=C.previewRecurringDate(s,r.id,date,{},now);if(!p.processed&&impact(p.transaction,account)!==0)entries.push({r,p})}catch{}}recurringByDate.set(date,entries)}
  return recurringByDate.get(date);
 };

 const entries=rows.map(row=>{
  const n=normalizeConcept(row.description),known=knownEntry(knownIndex,txById,account,row),category=pickedCategory(s,row);
  const candidates=(relevant.get(row.amount)||[]).filter(t=>dayDiff(t.date,row.date)<=3).sort((a,b)=>dayDiff(a.date,row.date)-dayDiff(b.date,row.date));
  const options=[{value:'skip',label:'No importar / revisar después'},{value:'new',label:a.type==='credit'&&row.amount>0?'Registrar abono de tarjeta (ajuste)':'Registrar nuevo movimiento'}];
  let reason='',choice='new',status='new';
  if(known?.tx){status='known';reason='Ya consta en un extracto importado.';choice='skip'}
  else if(known){status='review';reason='Importado anteriormente, pero el movimiento cambió o fue eliminado.';choice='skip'}
  for(const t of candidates.slice(0,25))options.push({value:'link:'+t.id,label:'Vincular · '+matchLabel(s,t)});
  if(!known&&candidates.length){
   status='review';choice='skip';reason='Coincide el importe y la fecha aproximada con movimientos existentes.';
   const exact=candidates.filter(t=>t.date===row.date&&(sameConcept(t.description,row.description)||t.origin==='payroll'&&/nomina|sueldo|salario/.test(n)));
   if(exact.length===1&&!used.has(exact[0].id)){choice='link:'+exact[0].id;used.add(exact[0].id);status='match';reason='Coincidencia probable: comprueba antes de vincular.'}
  }
  // Existing corresponding payment in another account: only a same-date ordinary entry can be explicitly transformed into a transfer.
  const opposite=(opposing.get(row.amount)||[]).filter(t=>dayDiff(t.date,row.date)<=3);
  const transferHint=/traspaso|transferencia|liquidaci|pago tarjeta|recibo tarjeta|myinvestor|aportacion/.test(n)||a.type==='credit'&&row.amount>0;
  if(transferHint||opposite.length){
   for(const t of (transferHint?opposite:[]).filter(t=>t.date===row.date&&['income','expense'].includes(t.type)&&!t.card&&statementAccount(s,t.account)).slice(0,15))options.push({value:'pair:'+t.id,label:'Convertir contraparte en traspaso · '+C.accountName(s,t.account)+' · '+t.description});
   if(transferHint){for(const other of counterpartAccounts)options.push({value:'transfer:'+other.id,label:(row.amount<0?'Traspasar a · ':'Traspaso desde · ')+other.name})}
   if(!known&&!candidates.length&&transferHint){choice='skip';status='review';reason='Posible traspaso o liquidación de tarjeta; verifica el destino.'}
   else if(!known&&!candidates.length&&opposite.length){choice='skip';status='review';reason='Hay un movimiento de signo contrario en otra cuenta: posible traspaso o reembolso.'}
  }
  const crossSame=(crossIndex.get(row.amount)||[]).find(t=>t.date===row.date);
  if(crossSame&&!known&&!candidates.length&&status==='new'){choice='skip';status='review';reason='Existe el mismo importe y fecha en la cuenta o tarjeta de crédito vinculada; comprueba que son compras diferentes.'}
  if(a.type!=='credit'&&row.amount>0){
   for(const p of payrollCandidates.filter(({p,net})=>net===row.amount&&(p.date?dayDiff(p.date,row.date)<=3:p.period===row.date.slice(0,7))).slice(0,10).map(({p})=>p))options.push({value:'payroll:'+p.id,label:'Vincular a nómina · '+C.monthLabel(p.period)});
   for(const {g,info} of sharedCandidates){if(!info.tx||row.date<info.tx.date)continue;for(const p of info.parts.filter(p=>p.pending>=row.amount)){if(/bizum|reembols|devoluc/.test(n)||n.includes(normalizeConcept(p.name))||p.pending===row.amount)options.push({value:'shared:'+g.id+':'+p.id,label:'Cobro de reparto · '+info.tx.description+' · '+p.name+' ('+C.euros(p.pending)+')'})}}
   if(!known&&!candidates.length&&options.some(o=>/^payroll:|^shared:/.test(o.value))){choice='skip';status='review';reason='Posible nómina o cobro de gasto compartido sin vincular.'}
  }
  for(const {r,p} of recurringAt(row.date)){if(Math.sign(impact(p.transaction,account))===Math.sign(row.amount)&&(Math.abs(impact(p.transaction,account))===Math.abs(row.amount)||sameConcept(p.transaction.description,row.description))){options.push({value:'rule:'+r.id,label:'Registrar vencimiento de regla · '+p.transaction.description+' ('+C.euros(p.transaction.amount)+')'})}}
  if(!known&&!candidates.length&&options.some(o=>o.value.startsWith('rule:'))){choice='skip';status='review';reason='Posible vencimiento programado; regístralo desde su regla para evitar duplicados.'}
  if(a.type!=='credit'&&row.amount>0&&!known&&!candidates.length&&/bizum|reembols|devoluc/.test(n)&&status==='new'){choice='skip';status='review';reason='Posible devolución o Bizum. Confirma si es ingreso real o vincúlalo a un reparto.'}
  if(a.type==='credit'&&row.amount>0&&!known&&!candidates.length){choice='skip';status='review';reason='Abono en tarjeta: confirma ajuste o liquidación desde el banco, no ingreso ordinario.'}
  if(!known&&row.amount>0&&candidates.some(t=>t.origin==='shared-refund')){
   const refunds=candidates.filter(t=>t.origin==='shared-refund');
   for(const t of refunds)if(!options.some(o=>o.value==='link:'+t.id))options.push({value:'link:'+t.id,label:'Vincular · '+matchLabel(s,t)});
   choice='skip';status='review';reason='Posible Bizum ya registrado. Comprueba el participante y vincula el cobro para evitar duplicarlo.';
  }
  // Two identical rows in one extract can be actual separate operations; do not silently merge.
  if(row.ordinal>1&&!known){status='review';choice='skip';reason='Otra fila idéntica en el mismo archivo. Confirma si es una operación distinta.'}
  if(known?.tx&&!options.some(o=>o.value==='link:'+known.tx.id))options.push({value:'link:'+known.tx.id,label:'Vincular al movimiento registrado'});
  return {...row,category,pattern:categoryPattern(row.description),status,reason,choice,options};
 });
 return {account,report,entries,counts:{new:entries.filter(x=>x.status==='new').length,match:entries.filter(x=>x.status==='match').length,known:entries.filter(x=>x.status==='known').length,review:entries.filter(x=>x.status==='review').length}};
}
const validateChoice=(entry,choice)=>{if(!entry.options.some(o=>o.value===choice))throw Error('La selección ya no está disponible. Revisa de nuevo el extracto.');};
const ordinary=(row,account,category,credit)=>({id:C.uid(),type:credit&&row.amount>0?'adjustment':row.amount>0?'income':'expense',date:row.date,description:row.description.slice(0,160),account,amount:credit&&row.amount>0?row.amount:Math.abs(row.amount),category:credit&&row.amount>0?'':category,notes:'Importado de extracto bancario'+(row.valueDate&&row.valueDate!==row.date?' · Fecha valor '+C.dateLabel(row.valueDate):'')});
function transfer(row,account,other,id=C.uid()){return {id,type:'transfer',date:row.date,description:row.description.slice(0,160),account:row.amount<0?account:other,to:row.amount<0?other:account,amount:Math.abs(row.amount),category:'',notes:'Traspaso conciliado con extracto'}}
export function projectedStatement(s,account,report,selections){
 const ending=report.end;if(!C.validDate(ending))return {calculated:null,difference:null};let calculated=C.balance(s,account,ending);
 for(const [i,row] of report.rows.entries()){const action=selections[String(i)]?.action||'skip';if(action==='skip'||action.startsWith('link:'))continue;if(row.date<=ending)calculated+=row.amount}
 return {calculated,difference:report.closing===null?null:report.closing-calculated};
}
function commitStatementDraft(s,account,report,selections){
 const plan=previewStatement(s,account,report),a=statementAccount(s,account),batch={id:C.uid(),account,format:report.format,start:report.start,end:report.end,createdAt:C.today(),opening:report.opening,closing:report.closing,balanceState:report.balanceState,entries:[],skipped:0,reversed:false};
 const used=new Set();s.statementImports??=[];s.statementRules??=[];
 for(const row of plan.entries){
  const selection=selections[row.rowId]||{},action=selection.action||'skip',category=selection.category||row.category;validateChoice(row,action);
  if(action==='skip'){batch.skipped++;continue}
  const [op,id,id2]=action.split(':');let t,created=false,restore=null;
  if(op==='link'){t=s.transactions.find(x=>x.id===id);if(!t||impact(t,account)!==row.amount||dayDiff(t.date,row.date)>3)throw Error('El movimiento seleccionado ya no coincide.');}
  else if(op==='new'){if(!s.categories.includes(category))throw Error('Selecciona una categoría válida.');t=ordinary(row,account,category,a.type==='credit');if(a.type==='credit'&&row.amount<0)t.card=account;C.validateTx(s,t);s.transactions.push(t);created=true}
  else if(op==='transfer'){if(!statementAccount(s,id)||id===account)throw Error('Elige dos cuentas distintas.');t=transfer(row,account,id);C.validateTx(s,t);s.transactions.push(t);created=true}
  else if(op==='pair'){const previous=s.transactions.find(x=>x.id===id);if(!previous||previous.origin||previous.card||!['income','expense'].includes(previous.type)||previous.date!==row.date||previous.account===account||impact(previous,previous.account)!==-row.amount)throw Error('La contraparte ya no es compatible.');restore={kind:'pair',before:structuredClone(previous)};t=transfer(row,account,previous.account,previous.id);C.validateTx(s,t);s.transactions=s.transactions.map(x=>x.id===t.id?t:x)}
  else if(op==='rule'){const rule=s.recurring.find(x=>x.id===id),ruleAmount=rule&&C.occurrenceTerms(rule,row.date).type==='adjustment'?row.amount:Math.abs(row.amount);const prev=C.previewRecurringDate(s,id,row.date,{amount:ruleAmount,description:row.description.slice(0,160)},C.today());if(prev.processed||impact(prev.transaction,account)!==row.amount||prev.duplicate)throw Error('La regla ya está registrada o existe un movimiento coincidente. Vincula ese movimiento.');C.applyRecurringDate(s,id,row.date,false,C.today(),{amount:ruleAmount,description:row.description.slice(0,160)});t=s.transactions.find(x=>x.id===prev.transaction.id);created=true;restore={kind:'rule'}}
  else if(op==='shared'){
   const group=s.sharedExpenses.find(g=>g.id===id);
   const allowDuplicate=group&&!C.similarReceipts(s,group,id2,account,row.amount,row.date,row.date).length;
   const p=C.recordSharedPayment(s,id,id2,{date:row.date,account,amount:row.amount,notes:'Conciliado desde extracto'},{allowDuplicate});
   t=s.transactions.find(x=>x.id===p.txId);created=true;restore={kind:'shared',group:id,payment:p.id}}
  else if(op==='payroll'){const p=s.payrolls.find(x=>x.id===id);if(!p||p.account||C.payrollTotal(p).net!==row.amount)throw Error('La nómina ya no coincide.');restore={kind:'payroll',id,account:p.account||'',date:p.date||''};C.savePayroll(s,{...p,account,date:row.date});t=s.transactions.find(x=>x.id==='pay-'+id);created=true}
  else throw Error('Acción de conciliación no admitida.');
  if(!t||used.has(t.id)||impact(t,account)!==row.amount)throw Error('No puedes vincular dos filas al mismo movimiento de la cuenta.');
  if(created&&row.time&&!t.time){t.time=row.time;C.validateTx(s,t)}
  used.add(t.id);batch.entries.push({key:row.key,date:row.date,amount:row.amount,txId:t.id,created,action:op,snapshot:snapshot(t),restore});
  if(selection.remember&&op==='new'&&t.type!=='adjustment')saveStatementRule(s,row.pattern,category,row.amount>0?'income':'expense');
 }
 if(!batch.entries.length)throw Error('Selecciona al menos un movimiento para registrar o vincular.');
 batch.calculated=C.balance(s,account,report.end);s.statementImports.push(batch);return batch;
}
function reverseStatementDraft(s,id){
 const b=(s.statementImports||[]).find(x=>x.id===id&&!x.reversed);if(!b)throw Error('Importación no encontrada o ya revertida.');
 const referenced=new Set(activeImports(s).filter(x=>x.id!==id).flatMap(x=>x.entries.map(e=>e.txId)));let removed=0,retained=0,restored=0;
 for(const e of [...b.entries].reverse()){
  if(!e.created&&!e.restore)continue;
  const t=s.transactions.find(x=>x.id===e.txId);if(!t)continue;
  if(referenced.has(t.id)||snapshot(t)!==e.snapshot){retained++;continue}
  const r=e.restore;
  if(r?.kind==='pair'){if(t.type!=='transfer'||r.before.id!==t.id||r.before.origin||!['income','expense'].includes(r.before.type)){retained++;continue}try{C.validateTx(s,r.before)}catch{retained++;continue}s.transactions=s.transactions.map(x=>x.id===t.id?structuredClone(r.before):x);restored++}
  else if(r?.kind==='payroll'){const p=s.payrolls.find(x=>x.id===r.id);if(!p||t.origin!=='payroll'||t.originId!==r.id){retained++;continue}C.savePayroll(s,{...p,account:r.account,date:r.date});restored++}
  else if(r?.kind==='shared'){const g=(s.sharedExpenses||[]).find(x=>x.id===r.group);if(!g||!g.payments.some(p=>p.id===r.payment&&p.txId===t.id)){retained++;continue}C.removeSharedPayment(s,r.group,r.payment);removed++}
  else if(r?.kind==='rule'&&t.origin==='recurring'){if(s.recurring.some(x=>x.id===t.originId&&x.active&&x.mode==='auto')){retained++;continue}s.transactions=s.transactions.filter(x=>x.id!==t.id);removed++}
  else if(!t.origin){s.transactions=s.transactions.filter(x=>x.id!==t.id);removed++}
  else retained++;
 }
 b.reversed=true;b.reversedAt=C.today();b.result={removed,retained,restored};return b.result;
}

// Commit and reverse are atomic even when invoked outside the UI's transactional save.
export function commitStatement(s,account,report,selections){const draft=structuredClone(s),batch=commitStatementDraft(draft,account,report,selections);C.validateState(draft);Object.assign(s,draft);return s.statementImports.find(b=>b.id===batch.id)}
export function reverseStatement(s,id){const draft=structuredClone(s),result=reverseStatementDraft(draft,id);C.validateState(draft);Object.assign(s,draft);return result}

// Net movement of the filtered balances, including adjustments and reimbursements.
export function dailyTotals(rows,account=''){
 const totals=new Map();
 for(const t of rows){
  const delta=t.type==='transfer'?(account?impact(t,account):0):t.type==='expense'?-t.amount:t.amount;
  totals.set(t.date,(totals.get(t.date)||0)+delta);
 }
 return totals;
}
