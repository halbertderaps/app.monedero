export const VERSION='0.9.5 DEV';
export const categoriesDefault=['Vivienda y suministros','Alimentación','Transporte y vehículo','Restaurantes','Ocio y suscripciones','Salud','Deporte y montaña','Formación','Viajes','Compras personales','Impuestos y seguros','Otros','Nómina','Intereses','Otros ingresos'];
export const uid=()=>globalThis.crypto?.randomUUID?.()??('m'+Date.now()+Math.random().toString(36).slice(2));
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export const monthNow=()=>today().slice(0,7);
// Spanish money input: exact cents, never floating-point rounding or silent truncation.
export function cents(v){
 if(typeof v!=='string'&&typeof v!=='number')throw Error('Importe no válido.');
 let raw=String(v).trim();
 if(!raw)return 0;
 raw=raw.replace(/\u00a0|\u202f/g,' ').replace(/^€\s*|\s*€$/,'').trim().replace(/^−/,'-');
 let sign=1;
 if(/^[+-]/.test(raw)){sign=raw[0]==='-'?-1:1;raw=raw.slice(1).trim()}
 let whole,decimal='';
 // Standard Spanish grouping, or plain digits with comma decimals.
 if(/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(raw)){
  [whole,decimal='']=raw.split(',');whole=whole.replace(/\./g,'');
 }else if(/^\d*\.\d{1,2}$/.test(raw)){
  [whole,decimal]=raw.split('.');whole=whole||'0';
 }else if(/^,\d{1,2}$/.test(raw)){
  whole='0';decimal=raw.slice(1);
 }else if(/^[1-9]\d{0,2}(?:,\d{3})+\.\d{1,2}$/.test(raw)){
  // Unambiguous international decimal format (both separators required).
  [whole,decimal]=raw.split('.');whole=whole.replace(/,/g,'');
 }else if(/^[1-9]\d{0,2}(?: \d{3})+(?:[,.]\d{1,2})?$/.test(raw)){
  [whole,decimal='']=raw.split(/[,.]/);whole=whole.replace(/ /g,'');
 }else throw Error('Importe no válido. Usa 1.234,56 o 1234,56 (máximo dos decimales).');
 const units=Number(whole),fraction=Number(decimal.padEnd(2,'0')),result=units*100+fraction;
 if(!Number.isSafeInteger(result)||result>10000000000000)throw Error('El importe supera el límite admitido.');
 return result===0?0:sign*result;
}
export function moneyText(n,group=true){
 const value=n??0;
 if(!Number.isSafeInteger(value))throw Error('Importe en céntimos no válido.');
 const abs=Math.abs(value);
 let units=String(Math.floor(abs/100));
 if(group)units=units.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 return (value<0?'-':'')+units+','+String(abs%100).padStart(2,'0');
}
export const euros=n=>moneyText(n??0)+'\u00a0€';
export const sum=(arr,fn=x=>x)=>arr.reduce((a,x)=>a+fn(x),0);
export const lastDay=m=>{const y=+m.slice(0,4),n=+m.slice(5,7);return n===2?(y%4===0&&(y%100!==0||y%400===0)?29:28):[4,6,9,11].includes(n)?30:31};
export const monthEnd=m=>m+'-'+String(lastDay(m)).padStart(2,'0');
export const shiftMonth=(m,n)=>{const k=Math.max(12,Math.min(119999,+m.slice(0,4)*12+ +m.slice(5,7)-1+n));return String(Math.floor(k/12)).padStart(4,'0')+'-'+String(k%12+1).padStart(2,'0')};
const monthFormatter=new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'});
export const monthLabel=m=>monthFormatter.format(new Date(m+'-01T12:00:00Z'));
export const dateLabel=d=>d?d.split('-').reverse().join('/'):'—';
export const types={bank:'Cuenta bancaria',cash:'Efectivo',investment:'Inversión',savings:'Ahorro / depósito',debt:'Préstamo / deuda',credit:'Tarjeta de crédito'};
export const moves={income:'Ingreso',expense:'Gasto',transfer:'Transferencia',adjustment:'Ajuste de valoración'};
// Home layout is a preference, independent of balances and accounting.
export const homeCardCatalog=Object.freeze([
 {id:'cards',name:'Mis tarjetas',icon:'card',size:'half',optional:true},
 {id:'wealth',name:'Patrimonio neto',icon:'wallet',size:'full'},
 {id:'income',name:'Ingresos',icon:'down',size:'small'},
 {id:'expense',name:'Gastos',icon:'up',size:'small'},
 {id:'saving',name:'Ahorro',icon:'wallet',size:'small'},
 {id:'rate',name:'Tasa de ahorro',icon:'target',size:'small'},
 {id:'scheduled',name:'Programados',icon:'repeat',size:'half'},
 {id:'templates',name:'Plantillas',icon:'template',size:'half'},
 {id:'flow',name:'Ingresos y gastos',icon:'trend',size:'half'},
 {id:'distribution',name:'Distribución de gastos',icon:'pie',size:'half'},
 {id:'accounts',name:'Mis cuentas',icon:'bank',size:'half'},
 {id:'goals',name:'Objetivos',icon:'target',size:'half'},
 {id:'recent',name:'Últimos movimientos',icon:'list',size:'half'},
 {id:'pending',name:'Retribuciones pendientes',icon:'salary',size:'half'},
 {id:'credit',name:'Previsión de cargos de crédito',icon:'card',size:'half',optional:true},
 {id:'payroll',name:'Resumen salarial',icon:'salary',size:'half',optional:true},
 {id:'shared',name:'Gastos compartidos · por cobrar',icon:'users',size:'half',optional:true}
]);
export function normalizeHomeLayout(layout){
 const ids=homeCardCatalog.map(c=>c.id),known=new Set(ids);
 const unique=a=>[...new Set((Array.isArray(a)?a:[]).filter(id=>known.has(id)))];
 const order=unique(layout?.order);for(const id of ids)if(!order.includes(id))order.push(id);
 const favorites=Array.isArray(layout?.favorites)?unique(layout.favorites):homeCardCatalog.filter(c=>!c.optional).map(c=>c.id);
 return {order,favorites};
}
export function visibleHomeCards(layout){const l=normalizeHomeLayout(layout),f=new Set(l.favorites);return l.order.filter(id=>f.has(id))}
export function setHomeFavorites(layout, favorites){
 const l=normalizeHomeLayout(layout);return normalizeHomeLayout({...l,favorites});
}
export function reorderHomeCards(layout, visibleOrder){
 const l=normalizeHomeLayout(layout),visible=visibleHomeCards(l);
 if(!Array.isArray(visibleOrder)||visibleOrder.length!==visible.length||new Set(visibleOrder).size!==visible.length||visibleOrder.some(id=>!visible.includes(id)))throw Error('Orden de tarjetas no válido.');
 const shown=new Set(visible);let i=0;
 return {...l,order:l.order.map(id=>shown.has(id)?visibleOrder[i++]:id)};
}
export function stepHomeCard(layout,id,delta){
 const l=normalizeHomeLayout(layout),visible=visibleHomeCards(l),i=visible.indexOf(id);
 if(i<0||![-1,1].includes(delta)||i+delta<0||i+delta>=visible.length)return l;
 [visible[i],visible[i+delta]]=[visible[i+delta],visible[i]];return reorderHomeCards(l,visible);
}

export const defaultHome=()=>{const favorites=['wealth','income','expense','saving','rate','recent','scheduled','accounts','goals'];return normalizeHomeLayout({favorites,order:favorites})};
export const empty=()=>({schema:1,revision:0,accounts:[],cards:[],transactions:[],budgets:[],goals:[],payrolls:[],pending:[],recurring:[],templates:[],sharedExpenses:[],contacts:[],statementImports:[],statementRules:[],categories:[...categoriesDefault],settings:{theme:'dark',pin:null,hide:false,homeLayout:defaultHome()},closed:[],created:today()});
export const favoriteAccounts=s=>[...s.accounts].sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite));
export const accountList=s=>[...favoriteAccounts(s),...s.cards.filter(x=>x.type==='credit').map(c=>({id:c.id,name:c.name,type:'credit',opening:-(c.debt||0),color:c.color,institution:'Tarjeta'}))];
export const accountName=(s,id)=>accountList(s).find(a=>a.id===id)?.name||'Sin cuenta';
// Date is the accounting date, not a timestamp. For equal dates show the last
// incorporated entries first without inventing a time of operation.
export const validTime=t=>typeof t==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(t);
export const compareTransactions=(a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||'');
export function sortTransactions(items){return [...items].reverse().sort(compareTransactions)}

export const liability=a=>['debt','credit'].includes(a.type);
export function balance(s,id,until=today()){
 const a=accountList(s).find(x=>x.id===id);if(!a)return 0;
 let n=a.opening;
 for(const t of s.transactions){if(t.date>until)continue;
 if(t.account===id)n+=(t.type==='expense'||t.type==='transfer')?-t.amount:t.amount;
 if(t.type==='transfer'&&t.to===id)n+=t.amount;}
 return n;
}
// Local financial identity. Name matching uses exact, accent-insensitive aliases.
export const bankIdentities = Object.freeze([
 {name:'Santander',key:'santander',color:'#E52629',initials:'S',logo:'santander',aliases:['santander','banco santander','santander espana','banco santander sa','banco santander s a']},
 {name:'BBVA',key:'bbva',color:'#1675BC',initials:'BBVA',logo:'bbva',aliases:['bbva','banco bbva','banco bilbao vizcaya argentaria']},
 {name:'CaixaBank',key:'caixabank',color:'#007EAE',initials:'CB',logo:'caixabank',aliases:['caixabank','la caixa','caixa bank','caixabank sa']},
 {name:'MyInvestor',key:'myinvestor',color:'#6555CF',initials:'MI',logo:'myinvestor',aliases:['myinvestor','my investor','myinvestor banco','myinvestor banco sa']},
 {name:'ING',key:'ing',color:'#E86B12',initials:'ING',logo:'ing',aliases:['ing','ing direct','banco ing','ing bank']},
 {name:'Openbank',key:'openbank',color:'#DA1B45',initials:'OB',logo:'openbank',aliases:['openbank','open bank','openbank sa']},
 {name:'Sabadell',key:'sabadell',color:'#137CB5',initials:'BS',logo:'sabadell',aliases:['sabadell','banco sabadell','banco de sabadell']},
 {name:'Bankinter',key:'bankinter',color:'#E56C18',initials:'BK',logo:'bankinter',aliases:['bankinter','bankinter sa']},
 {name:'Unicaja',key:'unicaja',color:'#177B58',initials:'U',logo:'unicaja',aliases:['unicaja','unicaja banco','unicaja banco sa']},
 {name:'Revolut',key:'revolut',color:'#7774B0',initials:'R',logo:'revolut',aliases:['revolut','revolut bank','revolut bank uab']},
 {name:'N26',key:'n26',color:'#287F78',initials:'N26',logo:'n26',aliases:['n26','n26 bank','n26 bank se']},
 {name:'Trade Republic',key:'traderepublic',color:'#777C87',initials:'TR',aliases:['trade republic','traderepublic','trade republic bank']},
 {name:'ABANCA',key:'abanca',color:'#1671B8',initials:'AB',logo:'abanca',aliases:['abanca','abanca corporacion bancaria']},
 {name:'Ibercaja',key:'ibercaja',color:'#1778B0',initials:'IC',logo:'ibercaja',aliases:['ibercaja','ibercaja banco']},
 {name:'Kutxabank',key:'kutxabank',color:'#D83946',initials:'K',logo:'kutxabank',aliases:['kutxabank','kutxa bank']},
 {name:'Cajamar',key:'cajamar',color:'#157B82',initials:'CJ',logo:'cajamar',aliases:['cajamar','caja mar','cajamar caja rural']},
 {name:'inbestMe',key:'inbestme',color:'#228477',initials:'IM',aliases:['inbestme','inbest me']},
 {name:'Indexa Capital',key:'indexacapital',color:'#56759B',initials:'IC',aliases:['indexa','indexa capital']}
]);
function bankKey(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
export const validAccountLogo=logo=>logo===undefined||logo===null||typeof logo==='string'&&logo.length<=400000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo);
export function accountIdentity(a={}){
 const b=bankIdentities.find(x=>x.aliases.includes(bankKey(a.institution))||(!bankKey(a.institution)&&x.aliases.includes(bankKey(a.name))));
 const custom=a.brandMode==='custom',color=typeof a.color==='string'&&/^#[a-f0-9]{6}$/i.test(a.color)?a.color:'#58677b';
 return {name:b?.name||String(a.institution||''), color:!custom&&b?b.color:color,initials:b?.initials||'', logo:validAccountLogo(a.logo)&&a.logo?a.logo:!custom&&b?.logo?'./assets/banks/'+b.logo+'.png':'', key:b?.key||'', custom};
}
// End-of-day balance in integer cents. Opening precedes all registered movements.
export function accountBalanceSeries(s,id,days=30,until=today()){
 if(!Number.isInteger(days)||days<2||days>366||!validDate(until))throw Error('Periodo de saldo no válido.');
 const a=accountList(s).find(x=>x.id===id);if(!a)return [];
 const from=plusDays(until,1-days),deltas=new Map();let opening=a.opening;
 for(const t of s.transactions){if(t.date>until)continue;let delta=0;
  if(t.account===id)delta+=(t.type==='expense'||t.type==='transfer')?-t.amount:t.amount;
  if(t.type==='transfer'&&t.to===id)delta+=t.amount;
  if(t.date<from)opening+=delta;else deltas.set(t.date,(deltas.get(t.date)||0)+delta);
 }
 return Array.from({length:days},(_,i)=>{const date=plusDays(from,i);opening+=deltas.get(date)||0;return {date,balance:opening}});
}
export function nextChargeDate(day,from=today()){
 if(!Number.isInteger(day)||day<1||day>31||!validDate(from))return null;
 let m=from.slice(0,7),date=m+'-'+String(Math.min(day,lastDay(m))).padStart(2,'0');
 if(date<from){const next=shiftMonth(m,1);if(next===m)return null;m=next;date=m+'-'+String(Math.min(day,lastDay(m))).padStart(2,'0')}
 return date;
}
export function creditForecast(s,accountId,until=today()){
 const cards=s.cards.filter(c=>c.type==='credit'&&c.account===accountId).map(c=>({id:c.id,name:c.name,amount:Math.max(0,-balance(s,c.id,until)),date:nextChargeDate(c.chargeDay,until)}));
 const pending=sum(cards,c=>c.amount),current=balance(s,accountId,until);
 return {cards,pending,current,projected:current-pending};
}
export function wealth(s,until=today()){
 const balances=new Map(accountList(s).map(a=>[a.id,a.opening]));
 for(const t of s.transactions){if(t.date>until)continue;if(balances.has(t.account))balances.set(t.account,balances.get(t.account)+(t.type==='expense'||t.type==='transfer'?-t.amount:t.amount));if(t.type==='transfer'&&balances.has(t.to))balances.set(t.to,balances.get(t.to)+t.amount)}
 const amounts=[...balances.values()];
 const assets=sum(amounts.filter(n=>n>0))+sharedOutstanding(s,until),debts=Math.abs(sum(amounts.filter(n=>n<0)));return {assets,debts,net:assets-debts};
}
export function metrics(s,m,cutoff=monthEnd(m)){
 const tx=s.transactions.filter(t=>t.date.startsWith(m)&&t.date<=cutoff);
 const income=sum(tx.filter(t=>t.type==='income'&&t.origin!=='shared-refund'),t=>t.amount),adjustment=sum(tx.filter(t=>t.type==='adjustment'),t=>t.amount);
 const groups=new Map((s.sharedExpenses||[]).map(g=>[g.txId,g])),categories=Object.create(null);let expense=0;
 const add=(category,n)=>{if(n){expense+=n;categories[category]=(categories[category]||0)+n}};
 for(const t of tx.filter(t=>t.type==='expense')){
  const g=groups.get(t.id);add(t.category,g?t.amount-sum(g.parts,x=>x.amount):t.amount);
 }
 // Forgiven receivables become a personal expense on the date they are waived.
 const source=new Map(s.transactions.map(t=>[t.id,t]));
 for(const g of groups.values()){const t=source.get(g.txId);if(!t)continue;for(const w of g.waivers||[])if(w.date.startsWith(m)&&w.date<=cutoff)add(t.category,w.amount)}
 return {income,expense,saving:income-expense,rate:income>0?(income-expense)/income*100:null,adjustment,categories,count:tx.length};
}
export const deductionCategories=Object.freeze({irpf:'IRPF',social:'Seguridad Social',other:'Otras deducciones',unknown:'Retenciones sin desglose'});
export function deductionCategory(line){
 if(Object.hasOwn(deductionCategories,line.category))return line.category;
 const n=String(line.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/sin desglose|sin clasificar|no desglos|diferencia|otras deducciones \(pdf\)/.test(n))return 'unknown';
 if(/\bi\.?\s*r\.?\s*p\.?\s*f\b|^\/401\b/.test(n))return 'irpf';
 if(/seguridad social|cotizaci|cont[. ]?\s*comunes|contingencias|formac|desempleo|\bmei\b|jubilacion anticipada|cuota (?:de )?solidaridad|^\/(350|380)\b/.test(n))return 'social';
 return 'other';
}
// v0.3/0.4 imported the spreadsheet's gross-minus-net column as IRPF.
// Only the exact legacy imported all-deductions line is corrected; manual entries are untouched.
export function normalizeLegacyPayroll(p){
 if(p.source==='history-import'&&p.kind==='resumen'&&Array.isArray(p.deductions)&&p.deductions.length===1&&p.deductions[0].name==='IRPF (resumen)'&&!p.deductions[0].category){
  p.deductions=[{name:'Retenciones sin desglose (histórico)',amount:p.deductions[0].amount,category:'unknown'}];
  p.notes=(p.notes?p.notes+' ':'')+'El histórico no distingue IRPF de las demás deducciones.';
 }
 return p;
}
// Signed cents are valid for payroll adjustments and refunds, but zero
// lines are omitted. This does not change validation for ordinary transactions.
export const validPayrollAmount=n=>Number.isSafeInteger(n)&&n!==0&&Math.abs(n)<=10000000000000;
export const hasUnknownPayrollDeductions=p=>(p.deductions||[]).some(x=>deductionCategory(x)==='unknown');
export function payrollTotal(p){const gross=sum(p.earnings,x=>x.amount),deductions=sum(p.deductions,x=>x.amount);return {gross,deductions,net:gross-deductions,irpf:sum(p.deductions.filter(x=>deductionCategory(x)==='irpf'),x=>x.amount)}}
export function payrollDeductions(p){
 const totals={irpf:0,social:0,other:0,unknown:0,employer:sum(p.employerContributions||[],x=>x.amount)};
 for(const line of p.deductions)totals[deductionCategory(line)]+=line.amount;
 return totals;
}
export function payrollTransaction(p){return {id:'pay-'+p.id,type:'income',date:p.date,description:'Nómina · '+monthLabel(p.period),account:p.account,category:'Nómina',amount:payrollTotal(p).net,origin:'payroll',originId:p.id,notes:p.notes||''}}
export function savePayroll(s,p){
 if(!Array.isArray(p.earnings)||!p.earnings.length||!Array.isArray(p.deductions)||p.employerContributions!==undefined&&!Array.isArray(p.employerContributions)||[...p.earnings,...p.deductions,...(p.employerContributions||[])].some(x=>!x||typeof x.name!=='string'||!x.name.trim()||!validPayrollAmount(x.amount)))throw Error('Revisa los conceptos de nómina y sus importes (pueden llevar signo, pero no ser cero).');
 if(!validMonth(p.period)||(!validDate(p.date)&&!(!p.account&&!p.date)))throw Error('Indica un periodo y la fecha real de cobro si vinculas una cuenta.');
 if(p.attachment?.data&&s.payrolls.some(x=>x.id!==p.id&&x.attachment?.data===p.attachment.data))throw Error(p.attachment.data.startsWith('data:image/')?'Esta imagen ya está asociada a otra nómina. Edita el registro existente.':'Este PDF ya está asociado a otra nómina. Edita el registro existente.');
 const other=s.payrolls.filter(x=>x.id!==p.id&&x.period===p.period);
 if(other.some(x=>x.kind==='resumen')||p.kind==='resumen'&&other.length)throw Error('Ya hay registros de ese mes. Un resumen mensual no puede coexistir con nóminas individuales del mismo periodo; revisa el resumen o los registros existentes primero.');
 const t=payrollTransaction(p),prior=s.transactions.find(v=>v.id===t.id);if(prior?.time&&prior.date===t.date)t.time=prior.time;if(p.account&&t.amount<=0)throw Error('El neto debe ser positivo para registrar el ingreso');if(p.account)validateTx(s,t);
 s.payrolls=s.payrolls.filter(x=>x.id!==p.id).concat(p);
 s.transactions=s.transactions.filter(x=>x.id!==t.id);if(p.account)s.transactions.push(t);
}
export function deletePayroll(s,id){s.payrolls=s.payrolls.filter(x=>x.id!==id);s.transactions=s.transactions.filter(x=>x.id!=='pay-'+id)}
export function goalShare(s,g){
 if(g.share!=null)return g.share;
 const peers=s.goals.filter(x=>x.account===g.account);
 const unassigned=peers.filter(x=>x.share==null),index=unassigned.findIndex(x=>x.id===g.id);
 const remaining=10000-sum(peers,x=>x.share??0),count=unassigned.length||1;
 return Math.floor(remaining/count)+(index>=0&&index<remaining%count?1:0);
}
export function goalPortion(s,g,n){return Number(BigInt(Math.max(0,n))*BigInt(goalShare(s,g))/10000n)}
export function goalProgress(s,g,until=today()){return g.account?goalPortion(s,g,balance(s,g.account,until)):g.saved}
export const goalMonths=(g,saved)=>g.monthly>0?Math.ceil(Math.max(0,g.target-saved)/g.monthly):null;
export function validateTx(s,t){
 if(t.time!==undefined&&t.time!==''&&!validTime(t.time))throw Error('Hora del movimiento no válida.');
 if(!Object.hasOwn(moves,t.type)||!validDate(t.date)||!Number.isSafeInteger(t.amount)||!t.amount||(t.type!=='adjustment'&&t.amount<=0))throw Error('Revisa la fecha y el importe del movimiento.');
 if(!accountList(s).some(a=>a.id===t.account))throw Error('Selecciona una cuenta de origen.');
 if(t.type==='transfer'&&(!accountList(s).some(a=>a.id===t.to)||t.to===t.account))throw Error('Elige dos cuentas distintas.');
 if(t.card){const c=s.cards.find(x=>x.id===t.card);if(!c||t.type!=='expense'||(c.type==='credit'?c.id:c.account)!==t.account)throw Error('La tarjeta no coincide con la cuenta del gasto.');}
 if(['income','expense'].includes(t.type)&&!s.categories.includes(t.category))throw Error('Selecciona una categoría válida.');
}
export function validDate(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v}
export function validMonth(v){return typeof v==='string'&&validDate(v+'-01')}
// Scheduled bookkeeping is local; it never contacts a bank or initiates a payment.
export const frequencies={daily:'Diaria',weekly:'Semanal',monthly:'Mensual',quarterly:'Trimestral',semiannual:'Semestral',annual:'Anual'};
const dayMs=86400000;
const utcDay=d=>Date.parse(d+'T00:00:00Z');
const isoDay=n=>new Date(n).toISOString().slice(0,10);
export function plusDays(d,n){return isoDay(utcDay(d)+n*dayMs)}
export function validateRule(s,r){
 if(!r||!r.id||typeof r.description!=='string'||!r.description.trim()||!validDate(r.start)||!Object.hasOwn(frequencies,r.frequency)||!['auto','manual'].includes(r.mode??'manual')||typeof r.active!=='boolean'||(r.end&&(!validDate(r.end)||r.end<r.start))||(r.effectiveFrom&&(!validDate(r.effectiveFrom)||r.effectiveFrom<r.start))||(r.skipped&&(!Array.isArray(r.skipped)||r.skipped.some(x=>!validDate(x)))))throw Error('Revisa la programación, las fechas y la frecuencia.');
 validateTx(s,{...r,date:r.start});
 if(r.held!==undefined){
  if(!Array.isArray(r.held)||r.held.length>10000||new Set(r.held.map(t=>t.date)).size!==r.held.length)throw Error('Revisa los vencimientos conservados.');
  for(const t of r.held){
   if(!validDate(t.date)||typeof t.description!=='string'||!t.description.trim())throw Error('Vencimiento incompleto.');
   validateTx(s,t);
  }
 }
}
function monthDistance(a,b){return (+b.slice(0,4)-+a.slice(0,4))*12+ +b.slice(5,7)- +a.slice(5,7)}
export function dueDates(r,until=today(),from=r.effectiveFrom||r.start){
 if(!validDate(r.start)||!validDate(until)||!validDate(from)||!Object.hasOwn(frequencies,r.frequency))throw Error('Fecha o frecuencia programada no válida.');
 const lower=[r.start,r.effectiveFrom||r.start,from].sort().at(-1),upper=r.end&&r.end<until?r.end:until;
 if(lower>upper)return [];
 const dates=[],append=d=>{if(d>=lower&&d<=upper){if(dates.length>=10000)throw Error('Hay más de 10.000 vencimientos; acota la fecha inicial.');dates.push(d)}};
 if(r.frequency==='daily'||r.frequency==='weekly'){
  const step=r.frequency==='weekly'?7:1,anchor=utcDay(r.start),start=Math.max(0,Math.ceil((utcDay(lower)-anchor)/(step*dayMs)));
  for(let n=start;anchor+n*step*dayMs<=utcDay(upper);n++)append(isoDay(anchor+n*step*dayMs));
 }else{
  const step={monthly:1,quarterly:3,semiannual:6,annual:12}[r.frequency],anchor=r.start.slice(0,7);
  const first=Math.max(0,Math.floor(monthDistance(anchor,lower.slice(0,7))/step));
  const last=Math.floor(monthDistance(anchor,upper.slice(0,7))/step);
  for(let n=first;n<=last;n++){const m=shiftMonth(anchor,n*step);append(m+'-'+String(Math.min(+r.start.slice(8),lastDay(m))).padStart(2,'0'));}
 }
 return dates;
}
const occurrenceId=(r,date)=>'rec-'+r.id+'-'+date;
const txKey=t=>JSON.stringify([t.date,t.origin==='shared-refund'?'shared-refund':t.type,t.account,t.type==='transfer'?t.to:'',t.amount]);
const makeOccurrence=(r,date)=>({id:occurrenceId(r,date),description:r.description,type:r.type,date,account:r.account,to:r.type==='transfer'?r.to:'',category:['income','expense'].includes(r.type)?r.category:'',card:r.type==='expense'?(r.card||''):'',amount:r.amount,notes:r.notes||'',origin:'recurring',originId:r.id});
export function occurrenceTerms(r,date){return r.held?.find(t=>t.date===date)||r}
const recurringTx=(r,date)=>makeOccurrence({...occurrenceTerms(r,date),id:r.id},date);
const isOccurrence=(r,date)=>r.held?.some(t=>t.date===date)||dueDates(r,date,date).includes(date);
function occurrenceDates(r,until,from){
 const dates=new Set(dueDates(r,until,from));
 for(const t of r.held||[])if(t.date<=until&&(!from||t.date>=from))dates.add(t.date);
 return [...dates].sort();
}
export function recurringPending(s,r,until=today()){
 if(!r?.active)return [];
 const ids=new Set(s.transactions.map(t=>t.id)),skipped=new Set(r.skipped||[]),keys=new Set(s.transactions.map(txKey));
 return occurrenceDates(r,until).filter(date=>!ids.has(occurrenceId(r,date))&&!skipped.has(date)).map(date=>({date,duplicate:keys.has(txKey(recurringTx(r,date)))}));
}
export function nextRecurring(r,after=today()){
 if(!r?.active)return null;
 if(after>='9999-12-31')return null;
 const from=plusDays(after,1);
 // The maximum cadence is one year; an initial date further ahead is handled too.
 const start=[from,r.start,r.effectiveFrom||r.start].sort().at(-1),until=utcDay(start)+370*dayMs>utcDay('9999-12-31')?'9999-12-31':plusDays(start,370);
 return dueDates(r,until,start)[0]||null;
}
// A single occurrence can be edited without changing its schedule or stable identity.
// Date, route, category, card and type remain anchored to the source rule.
export function previewRecurringDate(s,id,date,overrides={},until=today()){
 const r=s.recurring.find(x=>x.id===id);if(!r?.active)throw Error('La regla está pausada o no existe.');
 if(!validDate(date)||date>until||!isOccurrence(r,date))throw Error('El vencimiento no es válido o aún no ha llegado.');
 const t=recurringTx(r,date);
 if(s.transactions.some(x=>x.id===t.id)||(r.skipped||[]).includes(date))return {processed:true,duplicate:false,transaction:t};
 if(Object.hasOwn(overrides,'amount'))t.amount=overrides.amount;
 if(Object.hasOwn(overrides,'description')){
  if(typeof overrides.description!=='string'||!overrides.description.trim()||overrides.description.trim().length>160)throw Error('Escribe un concepto válido (máximo 160 caracteres).');
  t.description=overrides.description.trim();
 }
 if(Object.hasOwn(overrides,'notes')){
  if(typeof overrides.notes!=='string'||overrides.notes.length>2000)throw Error('Las notas son demasiado largas.');
  t.notes=overrides.notes;
 }
 validateTx(s,t);
 return {processed:false,duplicate:s.transactions.some(x=>txKey(x)===txKey(t)),transaction:t};
}
export function applyRecurringDate(s,id,date,allowDuplicate=false,until=today(),overrides={}){
 const {processed,duplicate,transaction}=previewRecurringDate(s,id,date,overrides,until);
 if(processed)return false;
 if(!allowDuplicate&&duplicate)throw Error('Ya existe un movimiento coincidente. Revisa si corresponde a este vencimiento.');
 s.transactions.push(transaction);return true;
}
export function applyRecurring(s,id,until=today(),automatic=false){
 const r=s.recurring.find(x=>x.id===id);if(!r?.active)return 0;
 validateRule(s,r);let count=0;
 for(const pending of recurringPending(s,r,until)){if(pending.duplicate||(automatic&&occurrenceTerms(r,pending.date)!==r))continue;const t=recurringTx(r,pending.date);validateTx(s,t);s.transactions.push(t);count++}
 return count;
}
export function skipRecurring(s,id,date,until=today()){
 const r=s.recurring.find(x=>x.id===id);if(!r?.active||!validDate(date)||date>until||!isOccurrence(r,date))throw Error('Vencimiento no válido.');
 if(s.transactions.some(t=>t.id===occurrenceId(r,date)))throw Error('Ya está registrado.');
 r.skipped=[...new Set([...(r.skipped||[]),date])];
}
export function applyAutomatic(s,until=today()){
 let count=0;const errors=[];
 for(const r of s.recurring){if(r.active&&r.mode==='auto'){try{count+=applyRecurring(s,r.id,until,true)}catch(err){errors.push({id:r.id,message:err.message})}}}
 return {count,errors};
}
export function saveRule(s,rule,previous=null,now=today(),scope='today'){
 const r={...rule,mode:rule.mode||'manual',skipped:[...(previous?.skipped||rule.skipped||[])]};
 // Preserve outstanding dates and their original financial terms, including when paused.
 const keys=['start','frequency','end','type','account','to','card','amount','category','description','notes'];
 const changed=previous&&keys.some(k=>(previous[k]??'')!==(r[k]??''));
 if(previous&&(changed||previous.active!==r.active||scope==='pending')){
  const next=scope==='next'&&previous.active&&r.active;
  const dates=previous.active?recurringPending(s,previous,now).map(d=>d.date):(previous.held||[]).map(t=>t.date);
  r.held=dates.map(date=>{
   const terms=scope==='pending'?r:scope==='today'&&date===now&&previous.active&&r.active&&changed?r:occurrenceTerms(previous,date);
   return makeOccurrence({...terms,id:r.id},date);
  });
  const first=next?plusDays(now,1):now;
  r.effectiveFrom=r.start>first?r.start:first;
 }else r.effectiveFrom=previous?.effectiveFrom||r.effectiveFrom||r.start;
 if(r.effectiveFrom<r.start)r.effectiveFrom=r.start;
 validateRule(s,r);
 s.recurring=s.recurring.filter(x=>x.id!==r.id).concat(r);return r;
}
export function validateTemplate(s,t){
 if(!t?.id||typeof t.description!=='string'||!t.description.trim()||!['income','expense','transfer','adjustment'].includes(t.type)||!Number.isSafeInteger(t.amount)||(t.type!=='adjustment'&&t.amount<0))throw Error('Plantilla no válida.');
 validateTx(s,{...t,date:today(),amount:t.amount||1});
}
export function saveTemplate(s,t){
 validateTemplate(s,t);s.templates??=[];s.templates=s.templates.filter(x=>x.id!==t.id).concat(t);
}
export function templateDraft(t,date=today()){
 return {description:t.description,type:t.type,account:t.account,to:t.to||'',category:t.category||'',card:t.card||'',amount:t.amount,notes:t.notes||'',date};
}
export function settlePending(s,id,amount,date,account){const p=s.pending.find(x=>x.id===id);if(!p)throw Error('Retribución no encontrada');const left=p.amount-sum(p.payments,x=>x.amount);if(!Number.isSafeInteger(amount)||amount<=0||amount>left)throw Error('El importe supera la cantidad pendiente o no es válido');if(!validDate(date))throw Error('Fecha incorrecta');const pid=uid();if(account){const t={id:'pending-'+pid,description:p.description,type:'income',date,account,category:'Otros ingresos',amount,origin:'pending',originId:p.id};validateTx(s,t);s.transactions.push(t)}p.payments.push({id:pid,amount,date,account:account||''})}
export function removePayment(s,pid,paymentId){let p=s.pending.find(x=>x.id===pid);if(p)p.payments=p.payments.filter(x=>x.id!==paymentId);s.transactions=s.transactions.filter(x=>x.id!=='pending-'+paymentId)}
// Shared expenses: cash movements remain standard expenses/incomes with protected origin tags.
// Only the owner's share is consumption; money recoverable is a separate receivable.
const sharedOrigins=new Set(['shared','shared-refund']);
export const isSharedTransaction=t=>sharedOrigins.has(t?.origin);
export const transactionKind=t=>t.origin==='shared'?'shared':t.origin==='shared-refund'?'shared-refund':t.type;
export const transactionKinds={...moves,shared:'Gasto compartido','shared-refund':'Reembolso'};
export const sharedSource=(s,g)=>s.transactions.find(t=>t.id===g.txId);
const sharedGroup=(s,id)=>(s.sharedExpenses||[]).find(g=>g.id===id);
export function equalSharedParts(total,count){
 if(!Number.isSafeInteger(total)||total<=0||!Number.isInteger(count)||count<2||count>51)throw Error('Indica un importe y entre 2 y 51 participantes.');
 const base=Math.floor(total/count),rest=total%count;
 return Array.from({length:count},(_,i)=>base+Number(i<rest));
}
export function sharedDetails(s,g,until=today()){
 const tx=sharedSource(s,g),total=tx?.amount||0,active=!!tx&&tx.date<=until;
 const parts=g.parts.map(p=>{const paid=active?sum(g.payments.filter(x=>x.partId===p.id&&x.date<=until),x=>x.amount):0,waived=active?sum(g.waivers.filter(x=>x.partId===p.id&&x.date<=until),x=>x.amount):0;return {...p,paid,waived,pending:active?p.amount-paid-waived:0}});
 const assigned=sum(parts,p=>p.amount),paid=sum(parts,p=>p.paid),waived=sum(parts,p=>p.waived),pending=sum(parts,p=>p.pending);
 return {tx,total,personal:total-assigned,assigned,paid,waived,pending,parts,active};
}
export function sharedOutstanding(s,until=today()){
 const txs=new Map(s.transactions.map(t=>[t.id,t]));let n=0;
 for(const g of s.sharedExpenses||[]){const tx=txs.get(g.txId);if(!tx||tx.date>until)continue;n+=sum(g.parts,p=>p.amount)-sum(g.payments.filter(x=>x.date<=until),x=>x.amount)-sum(g.waivers.filter(x=>x.date<=until),x=>x.amount)}
 return n;
}
export function sharedOverview(s,until=today()){
 const entries=(s.sharedExpenses||[]).map(g=>({g,...sharedDetails(s,g,until)})).filter(x=>x.active).reverse().sort((a,b)=>compareTransactions(a.tx,b.tx));return {entries,pending:sum(entries,x=>x.pending),paid:sum(entries,x=>x.paid),open:entries.filter(x=>x.pending>0).length};
}
const cleanSharedName=(v,max=100)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw Error('Introduce un nombre válido.');return v.trim()};
export function saveSharedContact(s,name,id=''){
 s.contacts??=[];name=cleanSharedName(name,80);const same=s.contacts.find(c=>c.id!==id&&c.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'));
 if(same){if(id)throw Error('Ya existe un contacto con ese nombre.');return same}
 const contact={id:id||uid(),name};if(id&&!s.contacts.some(c=>c.id===id))throw Error('Contacto no encontrado.');
 s.contacts=s.contacts.filter(c=>c.id!==contact.id).concat(contact);return contact;
}
export function deleteSharedContact(s,id){s.contacts=(s.contacts||[]).filter(c=>c.id!==id)}
const safePart=p=>({id:p.id||uid(),name:cleanSharedName(p.name,80),amount:p.amount});
export const bizumAccounts=s=>favoriteAccounts(s).filter(a=>['bank','savings'].includes(a.type));
export function bizumDestination(s,tx,override=''){
 const accounts=bizumAccounts(s);
 const card=s.cards.find(c=>c.id===(tx.card||tx.account));
 const linked=card?.account||tx.account;
 return accounts.find(a=>a.id===override)||accounts.find(a=>a.id===linked)||accounts[0]||null;
}
export function similarReceipts(s,g,partId,account,amount,from,to){
 const others=new Set(g.payments.filter(p=>p.partId!==partId).map(p=>p.txId));
 return s.transactions.filter(t=>t.type==='income'&&t.account===account&&t.amount===amount&&t.date>=from&&t.date<=to&&!others.has(t.id));
}
export function quickBizum(s,id,partId,time,date=today()){
 const g=sharedGroup(s,id);if(!g)throw Error('Reparto no disponible.');
 const info=sharedDetails(s,g,date),part=info.parts.find(p=>p.id===partId);
 if(!part?.pending)throw Error('Esta cuota ya está liquidada.');
 const receiver=bizumDestination(s,info.tx,g.receiver);
 if(!receiver)throw Error('Selecciona una cuenta bancaria o registra el cobro manualmente.');
 const start=plusDays(date,-3);
 const matches=similarReceipts(s,g,partId,receiver.id,part.pending,info.tx.date>start?info.tx.date:start,date);
 if(matches.length)return {review:true,matches};
 const payment=recordSharedPayment(s,id,partId,{account:receiver.id,date,time,amount:part.pending,notes:'Bizum'},{allowDuplicate:true,until:date});
 return {review:false,payment};
}
export function undoSharedReceipt(s,id,pid){
 const g=sharedGroup(s,id),p=g?.payments.find(a=>a.id===pid);
 if(!p)throw Error('Cobro no encontrado.');
 if((s.statementImports||[]).some(b=>!b.reversed&&b.entries.some(e=>e.txId===p.txId)))p.linked=true;
 removeSharedPayment(s,id,pid);
}
function validateSharedGroup(s,g,tx,until=null){
 if(g?.receiver!==undefined&&g.receiver!==''&&!bizumAccounts(s).some(a=>a.id===g.receiver))throw Error('La cuenta de Bizum debe ser bancaria o de ahorro.');
 const validId=x=>typeof x==='string'&&x.length>0&&x.length<=200;
 const validAmount=x=>Number.isSafeInteger(x)&&x>0;
 if(!validId(g.id)||!validId(g.txId)||!tx||tx.id!==g.txId||tx.type!=='expense'||tx.origin!=='shared'||tx.originId!==g.id||!tx.description?.trim()||!validAmount(tx.amount)||until&&tx.date>until)throw Error('Gasto compartido no válido.');
 validateTx(s,tx);
 if(!Array.isArray(g.parts)||g.parts.length<1||g.parts.length>50||new Set(g.parts.map(p=>p.id)).size!==g.parts.length||g.parts.some(p=>!validId(p.id)||!p.name?.trim()||p.name.length>80||!validAmount(p.amount)))throw Error('Completa los participantes y sus cuotas.');
 const assigned=sum(g.parts,p=>p.amount);if(!Number.isSafeInteger(assigned)||assigned>tx.amount)throw Error('Las cuotas de los demás no pueden superar el importe total.');
 if(!Array.isArray(g.payments)||!Array.isArray(g.waivers))throw Error('Historial de cobros no válido.');
 const ids=new Set(g.parts.map(p=>p.id)),seen=new Set();for(const a of [...g.payments,...g.waivers]){
  if(!validId(a.id)||seen.has(a.id)||!ids.has(a.partId)||!validAmount(a.amount)||!validDate(a.date)||a.date<tx.date||until&&a.date>until)throw Error('Revisa las fechas, participantes e importes de los cobros.');
  seen.add(a.id);
 }
 for(const p of g.parts){const resolved=sum(g.payments.filter(x=>x.partId===p.id),x=>x.amount)+sum(g.waivers.filter(x=>x.partId===p.id),x=>x.amount);if(!Number.isSafeInteger(resolved)||resolved>p.amount)throw Error('No puedes reducir una cuota por debajo de lo ya cobrado o asumido.')}
 const paymentIds=new Set();for(const a of g.payments){
  if(!validId(a.txId)||paymentIds.has(a.txId)||typeof a.linked!=='boolean'||!s.accounts.some(x=>x.id===a.account&&['bank','cash','savings','investment'].includes(x.type)))throw Error('Cuenta de cobro no válida.');
  paymentIds.add(a.txId);
  const t=s.transactions.find(t=>t.id===a.txId);
  if(!t||t.type!=='income'||t.origin!=='shared-refund'||t.originId!==g.id||t.amount!==a.amount||t.date!==a.date||t.account!==a.account)throw Error('Movimiento de reembolso no coherente.');
 }
 return g;
}
export function saveSharedExpense(s,draft,{existingTxId='',allowDuplicate=false,until=today()}={}){
 s.sharedExpenses??=[];const old=sharedGroup(s,draft.id),id=old?.id||draft.id||uid(),sourceId=old?.txId||existingTxId||'shared-'+id;
 const prior=s.transactions.find(t=>t.id===sourceId);
 if(old&&!prior)throw Error('Falta el movimiento original.');
 if(existingTxId&&(!prior||prior.type!=='expense'||prior.origin))throw Error('Selecciona un gasto ordinario sin otros vínculos.');
 if(!old&&!existingTxId&&prior)throw Error('El identificador ya existe.');
 const raw=draft.transaction||{},tx={id:sourceId,type:'expense',date:raw.date,time:raw.time??prior?.time??"",description:cleanSharedName(raw.description,160),account:raw.account,category:raw.category,card:raw.card||'',to:'',amount:raw.amount,notes:String(raw.notes||'').slice(0,2000),origin:'shared',originId:id};
 const parts=(draft.parts||[]).map(safePart),g={id,txId:sourceId,receiver:draft.receiver??old?.receiver??'',method:draft.method==='equal'?'equal':'custom',parts,payments:old?.payments||[],waivers:old?.waivers||[]};
 validateSharedGroup(s,g,tx,until);
 if(!old&&!existingTxId&&!allowDuplicate&&s.transactions.some(x=>x.id!==sourceId&&txKey(x)===txKey(tx)))throw Error('Hay un gasto coincidente. Si ya lo registraste, conviértelo desde Historial; si es distinto, confirma la coincidencia.');
 s.sharedExpenses=s.sharedExpenses.filter(x=>x.id!==id).concat(g);s.transactions=prior?s.transactions.map(t=>t.id===sourceId?tx:t):s.transactions.concat(tx);
 return g;
}
export function recordSharedPayment(s,id,partId,draft,{existingTxId='',allowDuplicate=false,until=today()}={}){
 const g=sharedGroup(s,id);if(!g)throw Error('Gasto compartido no encontrado.');
 const info=sharedDetails(s,g,until),part=info.parts.find(p=>p.id===partId);if(!part||!part.pending)throw Error('No hay importe pendiente para este participante.');
 const original=existingTxId?s.transactions.find(t=>t.id===existingTxId):null;
 if(existingTxId&&(!original||original.type!=='income'||original.origin))throw Error('Elige un ingreso ordinario que todavía no esté vinculado.');
 const pid=uid(),a={id:pid,partId,txId:original?.id||'shared-refund-'+pid,linked:!!original,date:original?.date||draft.date,account:original?.account||draft.account,amount:original?.amount??draft.amount};
 if(!Number.isSafeInteger(a.amount)||a.amount<=0||a.amount>part.pending||!validDate(a.date)||a.date<info.tx.date||a.date>until)throw Error('El cobro debe ser posterior al gasto, no futuro y no superar el pendiente.');
 const t=original?{...original,origin:'shared-refund',originId:id}:{id:a.txId,type:'income',date:a.date,time:draft.time||'',description:'Reembolso · '+info.tx.description+' · '+part.name,account:a.account,amount:a.amount,category:'Otros ingresos',origin:'shared-refund',originId:id,notes:String(draft.notes||'').slice(0,2000)};
 if(!s.accounts.some(x=>x.id===a.account&&['bank','cash','savings','investment'].includes(x.type)))throw Error('Selecciona una cuenta receptora válida.');
 validateTx(s,t);
 if(!original&&!allowDuplicate&&s.transactions.some(x=>x.type==='income'&&x.account===a.account&&x.date===a.date&&x.amount===a.amount))throw Error('Ya existe un abono coincidente. Vincula el ingreso existente o confirma que es otro cobro distinto.');
 const candidate={...g,payments:g.payments.concat(a)},draftState={...s,transactions:s.transactions.filter(x=>x.id!==t.id).concat(t)};validateSharedGroup(draftState,candidate,info.tx,until);
 s.transactions=draftState.transactions;s.sharedExpenses=s.sharedExpenses.map(x=>x.id===id?candidate:x);return a;
}
export function removeSharedPayment(s,id,pid){
 const g=sharedGroup(s,id),p=g?.payments.find(a=>a.id===pid);if(!p)throw Error('Cobro no encontrado.');
 if(p.linked){s.transactions=s.transactions.map(t=>{if(t.id!==p.txId)return t;const {origin,originId,...plain}=t;return plain})}
 else s.transactions=s.transactions.filter(t=>t.id!==p.txId);
 g.payments=g.payments.filter(a=>a.id!==pid);
}
export function settleSharedWithoutPayment(s,id,date=today(),until=today()){
 const g=sharedGroup(s,id);if(!g)throw Error('Gasto no encontrado.');
 const info=sharedDetails(s,g,until);if(!validDate(date)||date<info.tx.date||date>until||g.payments.some(p=>p.date>date)||g.waivers.some(w=>w.date>date))throw Error('La fecha debe ser igual o posterior a los cobros y no futura.');
 const waivers=info.parts.filter(p=>p.pending>0).map(p=>({id:uid(),partId:p.id,amount:p.pending,date}));
 const candidate={...g,waivers:g.waivers.concat(waivers)};validateSharedGroup(s,candidate,info.tx,until);g.waivers=candidate.waivers;return sum(waivers,w=>w.amount);
}
export function reopenShared(s,id){const g=sharedGroup(s,id);if(!g)throw Error('Gasto no encontrado.');g.waivers=[]}
export function unlinkSharedExpense(s,id){
 const g=sharedGroup(s,id);if(!g)throw Error('Gasto no encontrado.');const ids=new Set([g.txId,...g.payments.map(p=>p.txId)]);
 s.transactions=s.transactions.map(t=>{if(!ids.has(t.id))return t;const {origin,originId,...plain}=t;return plain});s.sharedExpenses=s.sharedExpenses.filter(x=>x.id!==id);
}
export function sharedRemovalPlan(s,id){
 const g=sharedGroup(s,id);if(!g)throw Error('Gasto no encontrado.');
 const reconciled=new Set((s.statementImports||[]).filter(b=>!b.reversed).flatMap(b=>b.entries.map(e=>e.txId)));
 const keep=g.payments.filter(p=>p.linked||reconciled.has(p.txId)).map(p=>p.txId);
 return {keep,manual:g.payments.filter(p=>!keep.includes(p.txId)).map(p=>p.txId),reconciled:reconciled.has(g.txId)};
}
export function deleteSharedExpense(s,id,{refunds}={}){
 const g=sharedGroup(s,id);if(!g)throw Error('Gasto no encontrado.');
 if(g.payments.length&&!['keep','remove-manual'].includes(refunds))throw Error('Indica qué hacer con los cobros.');
 const plan=sharedRemovalPlan(s,id);
 const remove=new Set([g.txId,...(refunds==='remove-manual'?plan.manual:[])]);
 unlinkSharedExpense(s,id);
 s.transactions=s.transactions.filter(t=>!remove.has(t.id));
}
export function removeTx(s,id){const t=s.transactions.find(x=>x.id===id);if(t?.origin==='payroll'||t?.origin==='pending')throw Error('Modifica el registro desde Nóminas para mantener la coherencia.');if(isSharedTransaction(t))throw Error('Modifica el registro desde Gastos compartidos para conservar sus vínculos.');if(t?.origin==='recurring'){const r=s.recurring.find(x=>x.id===t.originId);if(r)r.skipped=[...new Set([...(r.skipped||[]),t.date])]}s.transactions=s.transactions.filter(x=>x.id!==id)}
export function saveAccount(s,account,{current=null,date=today()}={}){
 if(!Object.hasOwn(types,account.type)||account.type==='credit'||!Number.isSafeInteger(account.opening)||!account.name?.trim())throw Error('Revisa el tipo, nombre y saldo inicial.');
 if(!validAccountLogo(account.logo)||(account.brandMode!==undefined&&!['auto','custom'].includes(account.brandMode)))throw Error('Identidad visual no válida.');
 const old=s.accounts.find(a=>a.id===account.id);
 if((s.sharedExpenses||[]).some(g=>g.receiver===account.id)&&!['bank','savings'].includes(account.type))throw Error('Cambia antes la cuenta de Bizum del reparto.');
 if((s.sharedExpenses||[]).some(g=>g.payments.some(p=>p.account===account.id))&&!['bank','cash','savings','investment'].includes(account.type))throw Error('Esta cuenta recibe reembolsos de gastos compartidos. Conserva un tipo de cuenta compatible.');
 if(s.cards.some(c=>c.account===account.id)&&!['bank','cash','savings'].includes(account.type))throw Error('Esta cuenta tiene tarjetas asociadas. Mantén un tipo compatible (bancaria, ahorro o efectivo), o desvincula primero las tarjetas.');
 s.accounts=old?s.accounts.map(a=>a.id===account.id?{...a,...account}:a):s.accounts.concat(account);
 if(current!==null){
  if(!Number.isSafeInteger(current))throw Error('El nuevo saldo actual no es válido.');
  const delta=current-balance(s,account.id,date);
  if(delta){const tx={id:uid(),type:'adjustment',date,account:account.id,amount:delta,description:'Ajuste de saldo',category:''};validateTx(s,tx);s.transactions.push(tx)}
 }
 return account;
}
export function references(s,id){return (s.sharedExpenses||[]).some(g=>g.receiver===id)||(s.statementImports||[]).some(b=>!b.reversed&&b.account===id)||s.transactions.some(t=>t.account===id||t.to===id||t.card===id)||s.cards.some(c=>c.account===id)||s.goals.some(g=>g.account===id)||s.payrolls.some(p=>p.account===id)||s.recurring.some(r=>r.account===id||r.to===id||r.card===id||r.held?.some(t=>[t.account,t.card,t.to].includes(id)))||(s.templates||[]).some(t=>t.account===id||t.to===id||t.card===id)||s.pending.some(p=>p.payments.some(x=>x.account===id))}
export function validateBackup(input){return validateState(structuredClone(input))}
export function validateState(s){const fail=()=>{throw Error('Copia de seguridad incompatible o con datos incoherentes.')};if(!s||s.schema!==1)fail();if(s.revision!==undefined&&(!Number.isSafeInteger(s.revision)||s.revision<0))fail();
 if(s.statementImports===undefined)s.statementImports=[];if(s.statementRules===undefined)s.statementRules=[];if(s.templates===undefined)s.templates=[];if(s.sharedExpenses===undefined)s.sharedExpenses=[];if(s.contacts===undefined)s.contacts=[];if(Array.isArray(s.recurring))s.recurring=s.recurring.map(r=>{if(!r||typeof r!=='object')fail();return {...r,mode:r.mode??'manual',effectiveFrom:r.effectiveFrom||r.start}});
 if(s.settings?.homeLayout!==undefined&&(!s.settings.homeLayout||!Array.isArray(s.settings.homeLayout.order)||!Array.isArray(s.settings.homeLayout.favorites)||[...s.settings.homeLayout.order,...s.settings.homeLayout.favorites].some(x=>typeof x!=='string')))fail();
 const arr=['accounts','cards','transactions','budgets','goals','payrolls','pending','recurring','templates','categories','closed'];if(arr.some(k=>!Array.isArray(s[k]))||!s.settings||typeof s.settings!=='object')fail();
 const unique=(list)=>list.every(x=>x&&typeof x.id==='string'&&x.id&&typeof x==='object')&&new Set(list.map(x=>x.id)).size===list.length;
 if(arr.slice(0,9).some(k=>!unique(s[k]))||!unique([...s.accounts,...s.cards])||s.categories.some(x=>typeof x!=='string'||!x.trim())||!s.categories.includes('Nómina')||!s.categories.includes('Otros ingresos'))fail();
 if(!Array.isArray(s.statementImports)||!Array.isArray(s.statementRules)||!unique(s.statementImports)||!unique(s.statementRules)||s.statementImports.length>2000||s.statementRules.length>5000)fail();
 const validStmtText=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n;
 if(s.statementRules.some(r=>!validStmtText(r.pattern,100)||r.pattern.length<3||!s.categories.includes(r.category)||!['income','expense'].includes(r.type))||new Set(s.statementRules.map(r=>r.type+'|'+r.pattern)).size!==s.statementRules.length)fail();
 for(const b of s.statementImports){
  if(!validStmtText(b.account,200)||!['XLS','XLSX','CSV'].includes(b.format)||!validDate(b.start)||!validDate(b.end)||b.start>b.end||!validDate(b.createdAt)||typeof b.reversed!=='boolean'||(!b.reversed&&!accountList(s).some(a=>a.id===b.account))||!Array.isArray(b.entries)||!b.entries.length||b.entries.length>5000||!Number.isSafeInteger(b.skipped)||b.skipped<0||![b.closing,b.opening].every(n=>n===null||Number.isSafeInteger(n))||!Number.isSafeInteger(b.calculated)||!['verified','inconsistent','unavailable'].includes(b.balanceState))fail();
  if(b.reversed&&(!validDate(b.reversedAt)||!b.result||!['removed','retained','restored'].every(k=>Number.isSafeInteger(b.result[k])&&b.result[k]>=0)))fail();
  if(new Set(b.entries.map(e=>e?.txId)).size!==b.entries.length)fail();
  for(const e of b.entries){
   if(!e||!validStmtText(e.key,100)||!validStmtText(e.txId,200)||!validDate(e.date)||!Number.isSafeInteger(e.amount)||!e.amount||typeof e.created!=='boolean'||!validStmtText(e.snapshot,10000)||!['new','link','transfer','pair','rule','shared','payroll'].includes(e.action))fail();
   if(e.restore!==null&&(!e.restore||!['pair','rule','shared','payroll'].includes(e.restore.kind)))fail();
   if(['pair','rule','shared','payroll'].includes(e.action)?e.restore?.kind!==e.action:e.restore!==null)fail();
   if(e.created!==['new','transfer','rule','shared','payroll'].includes(e.action))fail();
   if(e.restore?.kind==='pair'&&(!e.restore.before||e.restore.before.id!==e.txId||e.restore.before.origin||!['expense','income'].includes(e.restore.before.type)))fail();
   if(e.restore?.kind==='shared'&&(!validStmtText(e.restore.group,200)||!validStmtText(e.restore.payment,200)))fail();
   if(e.restore?.kind==='payroll'&&(!validStmtText(e.restore.id,200)||e.restore.account!==''||typeof e.restore.date!=='string'||e.restore.date&&!validDate(e.restore.date)))fail();
  }
 }
 if(!Array.isArray(s.sharedExpenses)||!Array.isArray(s.contacts)||!unique(s.sharedExpenses)||!unique(s.contacts)||s.contacts.some(c=>typeof c.name!=='string'||!c.name.trim()||c.name.length>80)||new Set(s.contacts.map(c=>c.name.trim().toLocaleLowerCase('es'))).size!==s.contacts.length)fail();
 const integer=(n)=>Number.isSafeInteger(n),positive=n=>integer(n)&&n>0, name=x=>typeof x==='string'&&x.trim().length>0;
 if(s.accounts.some(a=>!name(a.name)||!Object.hasOwn(types,a.type)||a.type==='credit'||!integer(a.opening)||(a.favorite!==undefined&&typeof a.favorite!=='boolean')||!validAccountLogo(a.logo)||(a.brandMode!==undefined&&!['auto','custom'].includes(a.brandMode))))fail();
 if(s.cards.some(c=>!name(c.name)||!['credit','debit'].includes(c.type)||!s.accounts.some(a=>a.id===c.account&&['bank','cash','savings'].includes(a.type))||(c.type==='credit'&&(!positive(c.limit)||!integer(c.debt)||c.debt<0||(c.chargeDay!==undefined&&c.chargeDay!==null&&(!Number.isInteger(c.chargeDay)||c.chargeDay<1||c.chargeDay>31))))))fail();
 try{s.transactions.forEach(t=>validateTx(s,t))}catch{fail()}
 const has=id=>accountList(s).some(a=>a.id===id);
 if(s.budgets.some(b=>!validMonth(b.month)||!s.categories.includes(b.category)||!positive(b.amount))||new Set(s.budgets.map(b=>b.month+'|'+b.category)).size!==s.budgets.length)fail();
 for(const id of new Set(s.goals.map(g=>g.account).filter(Boolean))){
  const linked=s.goals.filter(g=>g.account===id);
  if(linked.some(g=>g.share!==undefined&&(!Number.isInteger(g.share)||g.share<0||g.share>10000))||sum(linked,g=>g.share??0)>10000)throw Error('El reparto de objetivos supera el 100 % de una cuenta.');
 }
 if(s.goals.some(g=>!name(g.name)||!positive(g.target)||!integer(g.saved)||g.saved<0||!integer(g.monthly)||g.monthly<0||(g.account&&!has(g.account))||(g.deadline&&!validDate(g.deadline))))fail();
 if(s.payrolls.some(p=>!validMonth(p.period)||(!validDate(p.date)&&!(!p.account&&!p.date))||!Array.isArray(p.earnings)||!Array.isArray(p.deductions)||(p.shift!==undefined&&typeof p.shift!=='string')||[...p.earnings,...p.deductions].some(x=>!x||!name(x.name)||!validPayrollAmount(x.amount))||(p.account&&!has(p.account))||(p.attachment&&(!name(p.attachment.name)||typeof p.attachment.data!=='string'||!/^data:(?:application\/pdf|image\/(?:png|jpeg|webp));base64,/.test(p.attachment.data)))))fail();
 if(s.payrolls.some(p=>p.employerContributions!==undefined&&(!Array.isArray(p.employerContributions)||p.employerContributions.some(x=>!x||!name(x.name)||!validPayrollAmount(x.amount)))))fail();
 if(s.payrolls.some(p=>p.deductions.some(x=>x.category!==undefined&&!Object.hasOwn(deductionCategories,x.category))))fail();
 const profiles=s.settings.payrollProfiles;
 if(profiles!==undefined&&(!Array.isArray(profiles)||profiles.length>60||profiles.some(v=>!v||!validStmtText(v.key,100)||!validStmtText(v.name,100)||!Array.isArray(v.rules)||v.rules.length>500||v.rules.some(r=>!r||!validStmtText(r.key,180)||!['earn','irpf','social','other','unknown','employer','baseSS','baseTax','skip'].includes(r.role))||!Array.isArray(v.columns)||v.columns.length>8||v.columns.some(c=>!c||!['earn','unknown'].includes(c.role)||!Number.isFinite(c.position)||c.position<0||c.position>1))))fail();
 for(const p of s.payrolls){const v=p.documentInfo;if(v!=null&&(typeof v.issuer!=='string'||v.issuer.length>100||typeof v.rate!=='string'||v.rate.length>7||!Array.isArray(v.information)||v.information.length>350||v.information.some(x=>!x||!validStmtText(x.name,180)||!validPayrollAmount(x.amount)||!['baseSS','baseTax'].includes(x.role))))fail()}
 s.payrolls.forEach(normalizeLegacyPayroll);
 if(s.payrolls.some(p=>p.kind==='resumen'&&s.payrolls.some(q=>q.id!==p.id&&q.period===p.period)))fail();
 for(const p of s.payrolls){const t=s.transactions.find(t=>t.id==='pay-'+p.id);if(p.account?(!t||t.amount!==payrollTotal(p).net||t.account!==p.account||t.date!==p.date||t.type!=='income'||t.origin!=='payroll'||t.originId!==p.id):!!t)fail()}
 if(s.pending.some(p=>!name(p.description)||!positive(p.amount)||!validDate(p.date)||!Array.isArray(p.payments)||!unique(p.payments)||p.payments.some(x=>!positive(x.amount)||!validDate(x.date)||(x.account&&!has(x.account)))||sum(p.payments,x=>x.amount)>p.amount))fail();
 for(const p of s.pending)for(const x of p.payments){const t=s.transactions.find(t=>t.id==='pending-'+x.id);if(x.account?(!t||t.amount!==x.amount||t.account!==x.account||t.date!==x.date||t.type!=='income'||t.origin!=='pending'||t.originId!==p.id):!!t)fail()}
 const linkedPayroll=new Set(s.payrolls.filter(p=>p.account).map(p=>'pay-'+p.id)),linkedPending=new Set(s.pending.flatMap(p=>p.payments.filter(x=>x.account).map(x=>'pending-'+x.id)));
 if(s.transactions.some(t=>t.origin==='payroll'&&!linkedPayroll.has(t.id)||t.origin==='pending'&&!linkedPending.has(t.id)))fail();
 try{const expected=new Set();for(const g of s.sharedExpenses){validateSharedGroup(s,g,sharedSource(s,g));for(const id of [g.txId,...g.payments.map(p=>p.txId)]){if(expected.has(id))fail();expected.add(id)}}if(s.transactions.some(t=>isSharedTransaction(t)&&!expected.has(t.id)))fail()}catch{fail()}
 try{s.recurring.forEach(r=>validateRule(s,r));s.templates.forEach(t=>validateTemplate(s,t))}catch{fail()}
 s.settings.homeLayout=normalizeHomeLayout(s.settings.homeLayout);
 if(s.settings.preferences!==undefined)s.settings.preferences=preferences(s);
 if(s.closed.some(m=>!validMonth(m))||!['light','dark','system'].includes(s.settings.theme))fail();
 if(s.settings.pin&&(!/^[a-f0-9]{32}$/.test(s.settings.pin.salt)||!/^[a-f0-9]{64}$/.test(s.settings.pin.hash)))fail();
 // A conservative bound keeps every balance and reported aggregate in exact integer cents.
 const magnitudes=[...s.accounts.map(a=>a.opening),...s.cards.filter(c=>c.type==='credit').map(c=>c.debt),...s.transactions.map(t=>t.amount),...s.budgets.map(b=>b.amount),...s.goals.flatMap(g=>[g.target,g.saved,g.monthly]),...s.payrolls.flatMap(p=>[...p.earnings,...p.deductions,...(p.employerContributions||[])].map(x=>x.amount)),...s.pending.map(p=>p.amount)];
 let total=0;for(const amount of magnitudes){total+=Math.abs(amount);if(!Number.isSafeInteger(total))fail()}
 return s;
}
export const palette=['#58677b','#7c8da4','#b3a28b','#9689ac','#73958f','#b08086','#838995','#9f9b7a'];
export function demo(){const s=empty(),m=monthNow(),prev=shiftMonth(m,-1),d=n=>m+'-'+String(Math.min(n,+today().slice(8))).padStart(2,'0');
 s.accounts=[{id:'bank',name:'Cuenta principal',institution:'Banco personal',type:'bank',opening:385000,color:palette[0],favorite:true},{id:'save',name:'Fondo monetario',institution:'Cartera de ahorro',type:'investment',opening:1170000,color:palette[1]},{id:'stock',name:'Renta variable',institution:'Cartera de inversión',type:'investment',opening:80000,color:palette[3]}];
 s.cards=[{id:'debit',name:'Tarjeta diaria',finish:'sapphire',type:'debit',account:'bank',last4:'4821',color:'#3d4758',limit:0,debt:0},{id:'credit',name:'Tarjeta crédito',finish:'graphite',type:'credit',account:'bank',last4:'7310',color:'#2b313b',limit:200000,debt:0,chargeDay:1}];
 const tr=(id,type,amount,date,description,account,category,to='',card='')=>({id,type,amount,date,description,account,category,to,card});
 s.transactions=[tr('1','income',280000,d(1),'Nómina de ejemplo','bank','Nómina'),tr('2','expense',65000,d(2),'Alquiler','bank','Vivienda y suministros'),tr('3','expense',8750,d(3),'Compra semanal','bank','Alimentación','','debit'),tr('4','expense',4250,d(5),'Gasolina','credit','Transporte y vehículo','','credit'),tr('5','expense',5400,d(7),'Restaurante','bank','Restaurantes'),tr('6','transfer',130000,d(10),'Aportación ahorro vivienda','bank','','save'),tr('7','transfer',20000,d(10),'Aportación inversión','bank','','stock'),tr('8','adjustment',3200,d(12),'Revalorización','stock',''),tr('9','expense',3900,d(13),'Suscripción y ocio','bank','Ocio y suscripciones'),tr('10','income',260000,prev+'-01','Nómina anterior','bank','Nómina'),tr('11','expense',134000,prev+'-05','Gastos mes anterior','bank','Otros')];
 s.budgets=[{id:'b1',month:m,category:'Alimentación',amount:30000},{id:'b2',month:m,category:'Restaurantes',amount:15000},{id:'b3',month:m,category:'Transporte y vehículo',amount:15000}];
 s.goals=[{id:'g1',name:'Entrada de vivienda',target:4000000,account:'save',saved:0,monthly:130000,deadline:(+m.slice(0,4)+2)+'-06-30',color:palette[0]},{id:'g2',name:'Viaje de montaña',target:150000,account:'',saved:45000,monthly:10000,deadline:'',color:palette[1]}];
 s.payrolls=[{id:'p1',period:m,date:d(1),kind:'ordinaria',earnings:[{name:'Sueldo y complementos',amount:350000},{name:'Productividad',amount:25000}],deductions:[{name:'IRPF',amount:69000},{name:'Seguridad Social',amount:26000}],account:'',notes:'Nómina ilustrativa; el ingreso del ejemplo ya consta en movimientos.'}];
 s.recurring=[{id:'r1',type:'transfer',description:'Aportación mensual a vivienda',account:'bank',to:'save',category:'',amount:130000,start:shiftMonth(m,1)+'-01',end:'',frequency:'monthly',active:true,mode:'manual',skipped:[]},{id:'r2',type:'expense',description:'Suscripción mensual',account:'bank',to:'',category:'Ocio y suscripciones',amount:1200,start:shiftMonth(m,1)+'-15',end:'',frequency:'monthly',active:true,mode:'auto',skipped:[]}];
 s.templates=[{id:'tpl1',type:'expense',description:'Compra semanal',account:'bank',to:'',category:'Alimentación',amount:0,card:'debit',notes:''},{id:'tpl2',type:'transfer',description:'Aportación de ahorro',account:'bank',to:'save',category:'',amount:130000,card:'',notes:''}];
 s.pending=[{id:'pe1',description:'Juicios',date:d(5),amount:19000,payments:[],notes:'Ejemplo'}];
 return s;
}

// Presentation preferences are optional in backups from earlier releases.
export function preferences(s){
 const p=s.settings.preferences||{};
 const choose=(key,choices,fallback)=>choices.includes(p[key])?p[key]:fallback;
 const source=typeof p.source==='string'&&p.source.startsWith('id:')&&sources(s).some(a=>a.id===p.source.slice(3))
  ?p.source:choose('source',['last','expense','first'],'last');
 return {source,categoryMode:choose('categoryMode',['last','fixed'],'last'),keyboard:choose('keyboard',['calculator','system'],'calculator'),pageSize:choose('pageSize',[10,15,25,50,100],15),recent:choose('recent',[3,5,8,10,15],5),activity:choose('activity',['all','expense','income'],'all'),
  accounts:choose('accounts',[3,5,8,10,0],5),density:choose('density',['normal','compact'],'normal'),
  cardSize:choose('cardSize',['small','normal','large'],'normal'),motion:choose('motion',['system','fast','reduce'],'system'),category:s.categories.includes(p.category)?p.category:(s.categories.includes('Otros')?'Otros':s.categories[0])};
}
export function expenseAccount(s){
 const {source}=preferences(s),list=accountList(s);
 if(source.startsWith('id:'))return source.slice(3);
 if(source!=='first'){
  const ids=new Set(list.map(a=>a.id));
  let last;
  for(const t of s.transactions){
   if(source==='expense'&&t.type!=='expense')continue;
   if(ids.has(t.account)&&(!last||compareTransactions(t,last)<=0))last=t;
  }
  if(last)return last.account;
 }
 return list[0]?.id||'';
}

// Missing finish is the original user-defined colour.
export const finishes=Object.freeze({graphite:'Grafito',titanium:'Titanio',gold:'Champán',sapphire:'Zafiro',emerald:'Esmeralda',carbon:'Carbono',custom:'Color propio'});
export const cardFinish=card=>typeof card?.finish==='string'&&Object.hasOwn(finishes,card.finish)?card.finish:'custom';
export function institutionPeers(s,card){
 const bank=id=>String(s.accounts.find(a=>a.id===id)?.institution||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');
 const key=bank(card.account);
 return key?s.cards.filter(x=>x.id!==card.id&&bank(x.account)===key):[];
}
export function saveCardDesign(s,card,applyToPeers=false){
 const finish=cardFinish(card);
 if(applyToPeers)for(const peer of institutionPeers(s,card)){
  peer.finish=finish;
  if(finish==='custom')peer.color=card.color;
 }
 const index=s.cards.findIndex(x=>x.id===card.id);
 const updated={...card,finish};
 if(index<0)s.cards.push(updated);else s.cards[index]=updated;
}

// Operate on rational values and round only the final result to cents.
export function calculate(text,precision=2){
 if(![2,3].includes(precision))throw Error("Precisión incorrecta.");
 const scale=precision===3?1000n:100n;
 const raw=String(text).replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');
 let i=0;
 const fail=()=>{throw Error('Revisa la operación.')};
 if(!raw.length||raw.length>96)fail();
 function operand(){
  const m=raw.slice(i).match(/^-?[\d.,]+/);
  if(!m)fail();
  i+=m[0].length;
  const divisor=raw[i]==='%'?100n:1n;if(divisor===100n)i++;
  if(precision===3){
   if(!/^-?\d+(?:[,.]\d{1,3})?$/.test(m[0]))fail();
   const [whole,frac='']=m[0].split(/[,.]/);
   return [BigInt(whole+frac.padEnd(3,'0')),scale*divisor];
  }
  return [BigInt(cents(m[0])),scale*divisor];
 }
 function term(){
  let [n,d]=operand();
  while(raw[i]==='*'||raw[i]==='/'){
   const divide=raw[i++]==='/',[a,b]=operand();
   if(divide&&!a)throw Error('No se puede dividir entre cero.');
   n*=divide?b:a;d*=divide?a:b;
  }
  return [n,d];
 }
 let [n,d]=term();
 while(i<raw.length){
  const op=raw[i++];if(op!=='+'&&op!=='-')fail();
  const [a,b]=term();
  n=n*b+(op==='+'?a:-a)*d;d*=b;
 }
 if(d<0n){n=-n;d=-d}
 const result=Number((n*scale+(n<0n?-1n:1n)*(d/2n))/d);
 if(Math.abs(result)>1e13)throw Error('Importe demasiado grande.');
 return result;
}
export function sources(s,include='',showAll=false){
 const rows=[...favoriteAccounts(s),...s.cards];
 const hidden=Array.isArray(s.settings.hiddenSources)?s.settings.hiddenSources:[];
 const visible=rows.filter(a=>!hidden.includes(a.id)||a.id===include);
 return showAll||!visible.length?rows:visible;
}
export function expenseSource(s){
 const rows=sources(s),mode=preferences(s).source;
 if(mode.startsWith('id:')&&rows.some(r=>r.id===mode.slice(3)))return mode.slice(3);
 if(['last','expense'].includes(mode)){
  const ids=new Set(rows.map(a=>a.id));
  const recent=s.transactions.filter(t=>(mode!=='expense'||t.type==='expense')&&ids.has(t.card||t.account)).reverse().sort(compareTransactions)[0];
  if(recent)return recent.card||recent.account;
 }
 return rows[0]?.id||'';
}
export const protectedCategories=['Otros','Nómina','Otros ingresos'];
export const categoryFavorites=s=>Array.isArray(s.settings.favoriteCategories)?s.settings.favoriteCategories:[];
export const orderedCategories=s=>{const fav=new Set(categoryFavorites(s));return [...s.categories].sort((a,b)=>Number(fav.has(b))-Number(fav.has(a)))};
export function expenseCategory(s){
 const p=preferences(s);
 if(p.categoryMode==='fixed')return p.category;
 const recent=s.settings.lastCategory||s.transactions.filter(t=>t.type==='expense').reverse().sort(compareTransactions)[0]?.category;
 return s.categories.includes(recent)?recent:p.category;
}
export function replaceCategory(s,old,name){
 if(!s.categories.includes(old)||protectedCategories.includes(old))throw Error('Categoría protegida.');
 const target=name||'Otros';
 if(name&&s.categories.includes(name)&&name!==old)throw Error('La categoría ya existe.');
 s.categories=name?s.categories.map(c=>c===old?target:c):s.categories.filter(c=>c!==old);
 if(!s.categories.includes(target))s.categories.push(target);
 const prefs=s.settings.preferences;
 if(prefs?.category===old)prefs.category=target;
 if(s.settings.lastCategory===old)s.settings.lastCategory=target;
 s.settings.favoriteCategories=categoryFavorites(s).map(c=>c===old?name:c).filter(Boolean);
 for(const list of [s.transactions,s.recurring,s.recurring.flatMap(r=>r.held||[]),s.templates,s.statementRules,s.budgets]){
  for(const item of list||[])if(item.category===old)item.category=target;
 }
 for(const batch of s.statementImports||[]){
  for(const entry of batch.entries)if(entry.restore?.before?.category===old)entry.restore.before.category=target;
 }
 const byMonth=new Map();
 s.budgets=s.budgets.filter(b=>{
  if(b.category!==target)return true;
  const entry=byMonth.get(b.month);
  if(!entry){byMonth.set(b.month,b);return true}
  if(!Number.isSafeInteger(entry.amount+b.amount))throw Error('Revisa los límites de los presupuestos.');
  entry.amount+=b.amount;return false;
 });
}

// Pending and upcoming entries in the selected month. Transfers are internal.
export function scheduledMonth(s,m){
 if(!validMonth(m))throw Error('Mes no válido.');
 const recorded=new Set(s.transactions.map(t=>t.id)),result={income:0,expense:0,transfer:0,count:0};
 for(const r of s.recurring){
  if(!r.active)continue;
  const skipped=new Set(r.skipped||[]);
  for(const date of occurrenceDates(r,monthEnd(m),m+'-01')){
   if(skipped.has(date)||recorded.has(occurrenceId(r,date)))continue;
   const item=occurrenceTerms(r,date);result[item.type]+=item.amount;result.count++;
   if(!Number.isSafeInteger(result[item.type]))throw Error('Revisa los importes programados.');
  }
 }
 return result;
}
