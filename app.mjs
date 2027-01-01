import * as U from './universal.mjs?v=096';
import * as C from './core.mjs?v=096';
import * as S from './statements.mjs?v=096';
import * as R from './statement-reader.mjs?v=096';
import {read,write,pinHash,salt} from './db.mjs?v=096';
import {classifySwipe,stepTab,createScrollLock,standalone,isAppleMobile,canScrollInDirection} from './mobile.mjs?v=096';
import * as P from './payroll.mjs?v=096';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const moneyInput=n=>(n??0)/100;
const safeColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#58677b';
const svgPaths={cart:'<path d="M2 4h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',car:'<path d="M3 17v-6l3-6h12l3 6v6H3zm0-6h18M6 17v3m12-3v3M6 14h2m8 0h2"/>',health:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',food:'<path d="M4 3v6q4 4 8 0V3M8 3v18m11 0V3q-5 3-4 11h4"/>',peak:'<path d="m2 20 9-16 5 9 2-3 5 10zM8 10l3 2 3-2"/>',users:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',grip:'<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',star:'<path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2-4.5-4.4 6.3-.9z"/>',template:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',pause:'<path d="M8 5h3v14H8zM15 5h3v14h-3z"/>',play:'<path d="m8 5 12 7-12 7z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>',moon:'<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>',home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 8V5a2 2 0 0 1 2-2h13M16 11h5v5h-5a2.5 2.5 0 0 1 0-5z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',bank:'<path d="m3 9 9-6 9 6v2H3zm2 2v7m5-7v7m4-7v7m5-7v7M3 21h18M3 18h18"/>',card:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',pie:'<path d="M12 3v9h9A9 9 0 0 0 12 3z"/><path d="M9 3.5A9 9 0 1 0 20.5 15H9z"/>',salary:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.8 2.6-2 .9-2.5-.8L2 9l2 1.8v2.4L2 15l1.7 3.3 2.5-.8 2 .9L9 21h6l.8-2.6 2-.9 2.5.8L22 15l-2-1.8v-2.4L22 9l-1.7-3.3-2.5.8-2-.9L15 3z"/>',plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',up:'<path d="M7 17 17 7M7 7h10v10"/>',down:'<path d="M7 7 17 17m0-10v10H7"/>',swap:'<path d="M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4"/>',trend:'<path d="m3 17 6-6 4 4 8-10m-5 0h5v5"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',eyeoff:'<path d="m3 3 18 18M10 5.2c.7-.1 1.3-.2 2-.2 6 0 10 7 10 7a19 19 0 0 1-3.1 3.8M6.5 6.5C3.7 8.6 2 12 2 12s4 7 10 7c1.8 0 3.4-.5 4.8-1.3"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',edit:'<path d="m14 4 6 6M4 20l5-1L21 7l-4-4L5 15z"/>',trash:'<path d="M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',repeat:'<path d="M4 12V7a2 2 0 0 1 2-2h13m-4-4 4 4-4 4M20 12v5a2 2 0 0 1-2 2H5m4-4-4 4 4 4"/>',check:'<path d="m5 12 4 4L19 6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-1.7 1.2-1.7 1.7-1.7 3M12 17h.01"/>'};
svgPaths.more='<circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/>';
const ico=(name)=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(svgPaths[name]||svgPaths.wallet)+'</svg>';
const EXPECTED_RELEASE='0.9.5 DEV';
let real=C.empty(),s=real,demoMode=false,locked=false,page='home',moveTab='history',month=C.monthNow(),tab='salary',filter={q:'',type:'',account:'',category:'',period:'selected'},toastTimer,drawer=false,saveBusy=false,installEvent=null;
let payYear=null,payMonthFocus=null;
let modalDirty=false,modalSaving=false,ready=false,txPage=0,lastDay=C.today(),lastResume=0,resumeBusy=false,updateReady=false,offlineReady=false,recoveryData=null,pwaRegistration=null,lastUpdateCheck=0;
const installed=()=>standalone(window,navigator);
const apple=()=>isAppleMobile(navigator);
let homeDrag=null,suppressHomeClick=0;
let scrollLock,syncChannel=null,syncPending=false,syncEpoch=0;
function receiveLocalRevision(revision){if(!Number.isSafeInteger(revision)||revision<=(real.revision??0))return;syncEpoch++;syncPending=true;resumeApp()}
function setupLocalSync(){try{if(window.BroadcastChannel){syncChannel=new window.BroadcastChannel('monedero-local-v1');syncChannel.onmessage=e=>receiveLocalRevision(e.data?.revision)}}catch{}window.addEventListener('storage',e=>{if(e.key==='monedero:revision:v1')try{receiveLocalRevision(JSON.parse(e.newValue).revision)}catch{}})}
function signalLocalRevision(){const data={revision:real.revision??0};try{syncChannel?.postMessage(data)}catch{}try{window.localStorage?.setItem('monedero:revision:v1',JSON.stringify({...data,nonce:Date.now()}))}catch{}}

function syncOverlay(force=false){
 const modalOpen=force||!!$('#modal')?.open,active=modalOpen||drawer;
 if(document.body&&document.documentElement?.classList){
  scrollLock??=createScrollLock({root:document.documentElement,body:document.body,readY:()=>window.scrollY||0,restoreY:y=>window.scrollTo({top:y,left:0,behavior:'instant'})});
  scrollLock.set(active);
 }
 const shell=$('.shell'),main=$('.main'),sidebar=$('.sidebar'),mobileNav=$('.mobile-nav');
 // Native dialog makes the document inert; explicitly isolate the menu overlay too.
 for(const el of [main,sidebar,mobileNav])if(el&&el!==$('#modal'))el.inert=drawer||modalOpen;
 if(shell?.classList)shell.classList.toggle('has-overlay',active);
}
function closeModal(force=false){
 const d=$('#modal');if(!d?.open)return;
 if(modalSaving&&!force)return;
 if(modalDirty&&!force){if(!window.confirm?.('¿Cerrar sin guardar los cambios?'))return;}
 d.close();modalDirty=false;syncOverlay();
 if(ready)queueMicrotask(()=>resumeApp());
}
function openDrawer(){if(locked||$('#modal')?.open||saveBusy)return;drawer=true;render();$('.drawer-inner [data-action=drawer-close]')?.focus?.({preventScroll:true})}
function closeDrawer(){drawer=false;render();$('.mobile-nav [data-action=drawer]')?.focus?.({preventScroll:true});if(ready)queueMicrotask(()=>resumeApp())}
const nav=[['home','Inicio','home'],['transactions','Movimientos','list'],['accounts','Cuentas y tarjetas','wallet'],['budgets','Presupuestos','pie'],['goals','Objetivos','target'],['payroll','Nóminas','salary'],['analytics','Estadísticas','trend'],['settings','Configuración','settings']];
const descriptions={home:'Tu resumen financiero',transactions:'Ingresos, gastos y traspasos',accounts:'Saldos, activos y deudas',budgets:'Límites por categoría',goals:'Tus metas de ahorro',payroll:'Ingresos y retenciones',analytics:'Evolución y comparativas',settings:'Preferencias y seguridad'};
const btn=(label,action,icon='',classes='',extra='')=>'<button type="button" class="button '+classes+'" data-action="'+esc(action)+'" '+extra+'>'+(icon?ico(icon):'')+esc(label)+'</button>';
const iconBtn=(icon,action,label,classes='')=>'<button type="button" class="button iconbtn '+classes+'" data-action="'+esc(action)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+ico(icon)+'</button>';
const value=n=>s.settings.hide?'•••••':C.euros(n);
const pct=n=>n===null?'—':s.settings.hide?'•••••':new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(n)+' %';
const signed=n=>s.settings.hide?'•••••':(n>0?'+':'')+C.euros(n);
const formatDate=C.dateLabel;
const asOf=()=>month>C.monthNow()?C.monthEnd(month):month===C.monthNow()?C.today():C.monthEnd(month);
const status=(n)=>n<0?'bad':'good';
const txAmount=t=>t.type==='expense'?-t.amount:t.type==='transfer'?t.amount:t.amount;
const txSign=t=>t.type==='transfer'?value(t.amount):signed(txAmount(t));
function periodNav(scope,period,annual,prev,next){
 const text=annual?period.slice(0,4):C.monthLabel(period).replace(' de ',' ');
 return '<div class="month-control">'+iconBtn('left',prev,annual?'Año anterior':'Mes anterior','ghost')+'<button type="button" class="period-jump" data-action="period:'+scope+'" aria-label="Elegir periodo, '+esc(text)+'"><strong>'+esc(text)+'</strong></button>'+iconBtn('right',next,annual?'Año siguiente':'Mes siguiente','ghost')+'</div>';
}
const monthControls=()=>periodNav('main',month,false,'prev-month','next-month');
function choosePeriod(scope){
 const account=scope==='account',annual=account&&detailPeriod==='year';
 const selected=account?detailMonth:scope==='forecast'?forecastMonth:month;
 const year=Number(selected.slice(0,4));
 const years=Array.from(new Set([year,...Array.from({length:31},(_,i)=>year-15+i),...s.transactions.map(t=>Number(t.date.slice(0,4))),Number(C.today().slice(0,4))])).filter(y=>y>=1000&&y<=9999).sort((a,b)=>b-a);
 const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
 modal(annual?'Elegir año':'Elegir mes','<div class="form-grid">'+field('Año',select('year',opt(years.map(y=>[y,y]),year)),annual)+(annual?'':field('Mes',select('month',opt(months.map(m=>[m,C.monthLabel('2026-'+m).split(' ')[0]]),selected.slice(5)))))+'</div>',async d=>{
  const chosen=d.year+'-'+(annual?selected.slice(5):d.month);
  if(!C.validMonth(chosen))throw Error('Periodo no válido.');
  if(account){detailMonth=chosen;detailLimit=80}else if(scope==='forecast')forecastMonth=chosen;else{month=chosen;txPage=0}
  render();
 },'Aplicar');
}
const goalIcons=[['home','Vivienda'],['car','Vehículo'],['plane','Viajes'],['peak','Montaña'],['trend','Inversión'],['wallet','Ahorro'],['screen','Tecnología'],['book','Formación'],['health','Salud'],['shield','Emergencias'],['users','Familia'],['music','Ocio'],['target','Meta'],['star','Especial'],['bank','Banco'],['cart','Compras']];
Object.assign(svgPaths,{
 plane:'<path d="M21 3c-1-1-3 0-4 1l-5 5-8-2-2 2 7 4-4 5-3-1-1 1 5 5 1-1-1-3 5-4 4 7 2-2-2-8 5-5c1-1 2-3 1-4Z"/>',
 screen:'<rect x="2" y="3" width="20" height="14" rx="3"/><path d="M12 17v4M7 21h10"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 shield:'<path d="M12 2 3 6v5q1 7 9 11 8-4 9-11V6Z M8 12l3 3 5-6"/>',
 music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>'
});
function goalSymbol(g){return goalIcons.some(([id])=>id===g.icon)?g.icon:/vivienda|casa/i.test(g.name)?'home':'target'}
function goalAppearance(g){
 if(!g)return;
 const options=goalIcons.map(([key,label])=>'<label><input type="radio" name="icon" value="'+key+'" '+(key===goalSymbol(g)?'checked':'')+'><span>'+ico(key)+esc(label)+'</span></label>').join('');
 const editor=modal('Personalizar objetivo','<div class="symbol-grid" style="--symbol:'+safeColor(g.color)+'">'+options+'</div>'+field('Color del objetivo',color(g.color)),async d=>{
  if(!goalIcons.some(([key])=>key===d.icon))throw Error('Elige un icono.');
  await change(x=>{const target=x.goals.find(t=>t.id===g.id);target.icon=d.icon;target.color=safeColor(d.color)},'Objetivo actualizado');
 });
 editor.addEventListener('input',e=>{if(e.target.name==='color')editor.querySelector('.symbol-grid').style.setProperty('--symbol',safeColor(e.target.value))});
}

const navButton=([id,label,icon])=>'<button class="nav-button '+(page===id?'active':'')+'" data-action="nav:'+id+'">'+ico(icon)+esc(label)+'</button>';
const section=(title,body,action='',actionLabel='Ver todo',description='')=>'<section class="panel"><div class="panel-head"><div><h2>'+esc(title)+'</h2>'+(description?'<p>'+esc(description)+'</p>':'')+'</div>'+(action?'<button class="linkbutton" data-action="'+esc(action)+'">'+esc(actionLabel)+' '+ico('right')+'</button>':'')+'</div>'+body+'</section>';
const emptyState=(heading,copy,action='',label='Añadir')=>'<div class="empty"><b>'+esc(heading)+'</b>'+esc(copy)+(action?'<br>'+btn(label,action,'plus','small'):'')+'</div>';
const progress=(n,over=false)=>s.settings.hide?'':'<div class="progress '+(over?'over':'')+'" role="progressbar" aria-valuenow="'+Math.max(0,Math.min(100,Math.round(n)))+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.max(0,Math.min(100,n||0))+'%"></i></div>';
const metric=(label,amount,icon,small='',cls='')=>'<div class="metric"><div class="metric-label"><span>'+esc(label)+'</span><span class="bubble">'+ico(icon)+'</span></div><b class="big '+cls+'">'+esc(amount)+'</b><small>'+esc(small)+'</small></div>';
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
const resolvedTheme=()=>s.settings.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):s.settings.theme;
const themeButton=(classes='')=>{const dark=resolvedTheme()==='dark';return iconBtn(dark?'sun':'moon','toggle-theme',dark?'Activar modo claro':'Activar modo oscuro','theme-button '+classes)};
function applyTheme(){
 const prefs=C.preferences(s);
 document.documentElement.dataset.density=prefs.density;
 document.documentElement.dataset.motion=prefs.motion;
 document.documentElement.dataset.cardSize=prefs.cardSize;
 const theme=resolvedTheme();document.documentElement.dataset.theme=theme;document.querySelector('meta[name=theme-color]').content=theme==='dark'?'#191d23':'#20242b';for(const el of $$('[data-action="toggle-theme"]')){el.innerHTML=ico(theme==='dark'?'sun':'moon');el.title=theme==='dark'?'Activar modo claro':'Activar modo oscuro';el.setAttribute('aria-label',el.title)}}
async function change(mut,message='Cambios guardados'){if(saveBusy)throw Error('Espera a que termine el guardado.');saveBusy=true;try{const next=structuredClone(s);mut(next);C.validateState(next);if(!demoMode){await write(next,real.revision??0);real=next;signalLocalRevision()}await collapseRemoved(next).catch(()=>{});s=next;applyTheme();render();if(message)toast(message)}finally{saveBusy=false;if(syncPending)queueMicrotask(()=>resumeApp())}}
function go(id){if(!nav.some(x=>x[0]===id))return;page=id;drawer=false;render();window.scrollTo({top:0,behavior:'instant'})}
let lastSurface='',lastPeriod='',lastPalette='',lastLedger=new Map(),skipRuleTap=0;
function motionTime(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
 return {system:220,fast:140,reduce:0}[C.preferences(s).motion];
}
function markFigures(root){
 if(!document.createTreeWalker||!root)return;
 const tree=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(tree.nextNode()){
  const n=tree.currentNode;
  if(/\d/.test(n.data)&&!n.parentElement.closest('svg,button,select,input,textarea,option,script,style,.figure-text,[contenteditable]'))nodes.push(n);
 }
 for(const n of nodes){
  const parts=n.data.split(/([+−-]?\d+(?:[.,:/]\d+)*(?:[ \u00a0\u202f]?[€%])?)/g);
  if(parts.length<2)continue;
  const frag=document.createDocumentFragment();
  parts.forEach((v,i)=>{if(i%2){const el=document.createElement('mon-figure');el.className='figure-text';el.textContent=v;frag.append(el)}else if(v)frag.append(v)});
  n.replaceWith(frag);
 }
}
function finishSurface(){
 const main=$('.main');
 if(!main?.querySelectorAll)return;
 const key=[page,page==='accounts'?detailAccount:'',page==='transactions'?moveTab:'',page==='payroll'?tab:'',demoMode].join('|');
 const period=page==='accounts'?detailMonth:page==='payroll'?payYear||month.slice(0,4):page==='transactions'&&moveTab==='recurring'?forecastMonth:month;
 const ms=motionTime(),theme=resolvedTheme(),same=key===lastSurface;
 const animate=(node,frames)=>{if(ms)node?.animate?.(frames,{duration:ms,easing:'cubic-bezier(.18,.76,.26,1)'})};
 if(!drawer&&lastSurface&&(!same||lastPeriod!==period||lastPalette!==theme)){
  const from=!same?(page==='accounts'&&detailAccount?'translateY(8px) scale(.989)':'translateY(6px)'):lastPeriod!==period?'translateX('+(period>lastPeriod?12:-12)+'px)':'translateY(0)';
  animate(main,[{opacity:lastPalette!==theme ? .78 : .48,transform:from},{opacity:1,transform:'none'}]);
 }
 const ledger=new Map();
 for(const node of main.querySelectorAll('.account-branded .amount,.detail-hero-balance strong,.metric .big,.payroll-hero>strong')){
  const text=node.textContent.trim();
  if(!text.endsWith('€'))continue;
  let amount;try{amount=C.cents(text)}catch{continue}
  const name=node.closest('.account-branded')?.dataset.action||node.closest('.metric')?.querySelector('.metric-label')?.textContent||'main';
  ledger.set(name,amount);
  const old=lastLedger.get(name);
  if(ms&&same&&lastPalette===theme&&old!=null&&old!==amount&&!drawer){
   const start=performance.now();
   const step=now=>{
    if(!node.isConnected)return;
    const t=Math.min(1,Math.max(0,(now-start)/ms));
    node.textContent=t<1?C.euros(Math.round(old+(amount-old)*(1-(1-t)**3))):text;
    if(t<1)requestAnimationFrame(step);else markFigures(node);
   };
   requestAnimationFrame(step);
  }
 }
 lastLedger=ledger;lastSurface=key;lastPeriod=period;lastPalette=theme;
 markFigures(main);
}
async function collapseRemoved(next){
 if(!document.createTreeWalker||!motionTime())return;
 const groups=[['goals','goal-del'],['recurring','rec-del'],['transactions','tx-del'],['accounts','account-del'],['cards','card-del']];
 for(const [list,action] of groups){
  if(s[list].length!==next[list].length+1)continue;
  const remaining=new Set(next[list].map(x=>x.id)),gone=s[list].find(x=>!remaining.has(x.id));
  if(!gone)continue;
  const button=$$('[data-action^="'+action+':"]').find(b=>b.dataset.action===action+':'+gone.id&&b.getClientRects().length);
  const row=button?.closest('.agenda-rule,.goal-card,.account-branded,.payment-tile,.mobile-tx,tr');
  if(row?.animate){
   const anim=row.animate([{opacity:1},{opacity:0,transform:'scale(.96)',height:'0px',paddingBlock:'0px',overflow:'hidden'}],{duration:Math.min(170,motionTime()),fill:'forwards'});
   await anim.finished.catch(()=>{});return;
  }
 }
}
function render(){
 const unfolded=new Set($$('details[data-rule][open]').map(el=>el.dataset.rule));
 const filtersOpen=!!$('.detail-history details[open]')?.open;
 const expanded=page==='settings'?Array.from($$('.pref-fold[open]'),el=>el.dataset.fold):[];
 if(homeDrag)clearHomeDrag(true);
 applyTheme();
 if(locked){lastLedger.clear();lastSurface='';$('#app').innerHTML='<div class="lockscreen"><form id="unlock" class="lock-card"><img src="./assets/icon-192.png" alt=""><h1>MONEDERO</h1><p class="muted">Introduce tu PIN para acceder.</p><input aria-label="PIN" name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" required autocomplete="off" maxlength="8"><button class="button primary" type="submit">Desbloquear</button><div class="form-error" id="unlock-error"></div></form></div>';syncOverlay();return}
 let title=nav.find(x=>x[0]===page)?.[1]||'Inicio';
 $('#app').innerHTML='<div class="shell"><aside class="sidebar"><div class="nav-caption">Gestión financiera</div>'+nav.slice(0,6).map(navButton).join('')+'<div class="nav-caption">Herramientas</div>'+nav.slice(6).map(navButton).join('')+'<div class="nav-bottom">'+(s.settings.pin?navButton(['lock','Bloquear','lock']):'')+'<div class="local-pill"><span class="online-dot"></span>Datos en este dispositivo</div></div></aside><main class="main"><header class="app-header shader-header" data-section="'+page+'" data-gesture="'+(page==='payroll'?'year':(['home','budgets','analytics'].includes(page)||page==='transactions'&&moveTab==='history'?'month':''))+'"><img class="section-art" src="./assets/headers/'+page+'.webp" width="'+(page==='home'?1536:506)+'" height="'+(page==='home'?1024:378)+'" alt="" draggable="false"><div class="mobile-top"><div class="mobile-header-actions"><div class="local-pill"><span class="online-dot"></span>Local</div>'+(page==='home'?themeButton('mobile-theme')+iconBtn('settings','home-custom','Personalizar pantalla de inicio','header-settings mobile-settings'):'')+'</div></div><div class="topbar"><div class="section-heading"><h1>'+esc(title)+'</h1><p class="sub">'+esc(descriptions[page])+'</p></div><div class="top-actions">'+((['home','budgets','analytics'].includes(page)||page==='transactions'&&moveTab==='history')?monthControls():page==='payroll'?payrollYearSelect(payYear||month.slice(0,4)):'')+iconBtn(s.settings.hide?'eyeoff':'eye','hide','Ocultar / mostrar saldos')+(page==='home'?themeButton('desktop-theme')+iconBtn('settings','home-custom','Personalizar pantalla de inicio','header-settings desktop-settings'):'')+btn('Nuevo movimiento','tx-new','plus','primary')+'</div></div></header>'+(updateReady?'<div class="banner update-banner"><span><strong>Nueva versión preparada.</strong> Actualiza cuando termines de editar.</span>'+btn('Actualizar','update-now','repeat','small')+'</div>':'')+(demoMode?'<div class="banner warning"><span><strong>Modo demostración.</strong> Datos ficticios; no altera tus datos reales.</span>'+btn('Salir de la demo','demo-exit','','small')+'</div>':'')+({home:home,transactions:transactions,accounts:accounts,budgets:budgets,goals:goals,payroll:payroll,analytics:analytics,settings:settings}[page]||home)()+'</main><nav class="mobile-nav" aria-label="Navegación móvil">'+[['home','Inicio','home'],['accounts','Cuentas','wallet']].map(([id,l,i])=>'<button class="'+(page===id?'active':'')+'" data-action="nav:'+id+'">'+ico(i)+l+'</button>').join('')+'<button class="add-mobile" aria-label="Nuevo movimiento" data-action="tx-new">'+ico('plus')+'</button>'+[['transactions','Movimientos','list'],['menu','Más','more']].map(([id,l,i])=>'<button class="'+(page===id?'active':'')+'" data-action="'+(id==='menu'?'drawer':'nav:'+id)+'">'+ico(i)+l+'</button>').join('')+'</nav><div class="nav-drawer '+(drawer?'open':'')+'" data-action="drawer-close" aria-hidden="'+(!drawer)+'"><div class="drawer-inner" role="dialog" aria-modal="true" aria-label="Herramientas"><div class="drawer-handle" data-gesture="drawer-head" aria-hidden="true"></div><div class="panel-head" data-gesture="drawer-head"><h2>Herramientas</h2>'+iconBtn('close','drawer-close','Cerrar menú')+'</div>'+nav.slice(3).map(navButton).join('')+(s.settings.pin?navButton(['lock','Bloquear','lock']):'')+'</div></div></div>';
 setupRails();
 for(const el of $$('details[data-rule]'))if(unfolded.has(el.dataset.rule))el.open=true;
 if(filtersOpen&&$('.detail-history details'))$('.detail-history details').open=true;
 finishSurface();
 for(const el of $$('.pref-fold'))el.open=expanded.includes(el.dataset.fold);
 syncOverlay();
}
const rules=()=>s.recurring||[];
const pendingRules=()=>C.sum(rules().filter(r=>r.active),r=>dueInfo(r).due.length);
const sharedGroup=id=>(s.sharedExpenses||[]).find(g=>g.id===id);
const txLabel=t=>C.transactionKinds[C.transactionKind(t)];
const templates=()=>s.templates||[];
const movementIcon=t=>({income:'down',expense:'up',transfer:'swap',adjustment:'trend'}[t]||'list');
const routeText=t=>S.movementRoute(s,t);
const historyAccounts=()=>[...C.accountList(s).map(a=>[a.id,a.name+(a.type==='credit'?' · Crédito':'')]),...s.cards.filter(c=>c.type==='debit').map(c=>[c.id,c.name+' · Débito'])];
const historyRows=()=>{if(filter.account&&!historyAccounts().some(([id])=>id===filter.account))filter.account='';if(filter.category&&!s.categories.includes(filter.category))filter.category='';return S.historyRows(s,{...filter,month})};
function dueInfo(r){try{const due=C.recurringPending(s,r);return {due,next:C.nextRecurring(r),err:''}}catch(err){return {due:[],next:null,err:err.message}}}
function recurringSummary(){
 const active=rules().filter(r=>r.active),infos=active.map(r=>({r,...dueInfo(r)})),pending=C.sum(infos,x=>x.due.length),next=infos.filter(x=>x.next).sort((a,b)=>a.next.localeCompare(b.next))[0];
 return '<div class="quick-finance"><button class="quick-card" data-action="move-tab:recurring"><span class="quick-icon">'+ico('repeat')+'</span><span class="quick-text"><strong>Programados</strong><small>'+esc(pending?pending+' por revisar':next?'Próximo '+formatDate(next.next):active.length?active.length+' activos':'Sin reglas')+'</small></span>'+ico('right')+'</button><button class="quick-card" data-action="move-tab:templates"><span class="quick-icon">'+ico('template')+'</span><span class="quick-text"><strong>Plantillas</strong><small>'+esc(templates().length?templates().length+' guardadas':'Registro rápido')+'</small></span>'+ico('right')+'</button></div>';
}
function categoryIcon(t){
 return t.type==='expense'?({'Vivienda y suministros':'home','Alimentación':'cart','Transporte y vehículo':'car','Restaurantes':'food','Salud':'health','Deporte y montaña':'peak','Compras personales':'cart','Ocio y suscripciones':'star','Impuestos y seguros':'bank'})[t.category]||movementIcon(t.type):movementIcon(t.type);
}
function trendStrip(series,label){
 if(s.settings.hide||series.length<2)return '';
 const high=Math.max(...series),low=Math.min(...series);
 const points=series.map((v,i)=>[2+116*i/(series.length-1),high===low?14:25-22*(v-low)/(high-low)].join(',')).join(' ');
 return '<svg class="trend-strip" viewBox="0 0 120 28" preserveAspectRatio="none" role="img" aria-label="'+esc(label+' · '+series.map(value).join(', '))+'"><polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}
function txRow(t){const card=s.cards.find(c=>c.id===(t.card||t.account));return '<div class="list-row recent-row" role="button" tabindex="0" data-action="tx-view:'+esc(t.id)+'"><span class="list-icon">'+ico(card&&t.type!=='transfer'?'card':categoryIcon(t))+'</span><div class="list-main"><strong>'+esc(t.description)+'</strong><small>'+esc((t.category||txLabel(t))+' · '+(t.date===C.today()?(t.time||'Hoy'):t.date===C.plusDays(C.today(),-1)?'Ayer':formatDate(t.date)))+'</small><small class="recent-route">'+esc(routeText(t))+'</small></div><div class="list-value '+(t.type==='income'||t.type==='adjustment'?status(t.amount):'')+'">'+esc(txSign(t))+'</div></div>'}
function barChart(m=month){if(s.settings.hide)return '<p class="form-hint">Gráfico oculto por privacidad de importes.</p>';const months=Array.from({length:6},(_,i)=>C.shiftMonth(m,i-5)),vals=months.map(x=>C.metrics(s,x,x===C.monthNow()?C.today():C.monthEnd(x))),max=Math.max(1,...vals.flatMap(v=>[v.income,v.expense]));return '<div class="legend"><span><i class="dot" style="background:#729e89"></i>Ingresos</span><span><i class="dot" style="background:#afb9c9"></i>Gastos</span></div><div class="chart-bars" role="img" aria-label="Comparativa de ingresos y gastos por mes">'+months.map((x,i)=>'<div class="bar-group"><div class="bar-track" title="'+esc(C.monthLabel(x)+': '+value(vals[i].income)+' ingresos, '+value(vals[i].expense)+' gastos')+'"><div class="bar in" style="height:'+vals[i].income/max*100+'%"></div><div class="bar out" style="height:'+vals[i].expense/max*100+'%"></div></div><span class="bar-label">'+esc(C.monthLabel(x).split(' ')[0].slice(0,3))+'</span></div>').join('')+'</div>'}
function donut(v){if(s.settings.hide)return '<p class="form-hint">Gráfico oculto por privacidad de importes.</p>';const cat=Object.entries(v.categories).sort((a,b)=>b[1]-a[1]);let start=0;const segments=cat.map(([n,x],i)=>{const a=start;start+=100*x/v.expense;return C.palette[i%C.palette.length]+' '+a+'% '+start+'%'});return v.expense?'<div class="donut-wrap"><div class="donut" style="background:conic-gradient('+segments.join(',')+')" role="img" aria-label="Distribución de gastos"><div class="donut-inner"><span>Total</span><b>'+esc(value(v.expense))+'</b></div></div><div class="category-list">'+cat.slice(0,6).map(([n,x],i)=>'<div class="cat-row"><i class="dot" style="background:'+C.palette[i%C.palette.length]+'"></i><span class="cat-name" title="'+esc(n)+'">'+esc(n)+'</span><b>'+esc(value(x))+'</b></div>').join('')+(cat.length>6?'<span class="tiny muted">+'+(cat.length-6)+' categorías</span>':'')+'</div></div>':emptyState('Aún no hay gastos','Registra un gasto para ver su distribución.','tx-new','Registrar movimiento')}
function home(){
 const prefs=C.preferences(s),activity=prefs.activity;
 const recent=S.historyRows(s,{month}).filter(t=>activity==='all'||t.type===activity).slice(0,prefs.recent);

 const v=C.metrics(s,month,asOf()),old=C.metrics(s,C.shiftMonth(month,-1)),w=C.wealth(s,asOf()),prev=C.wealth(s,C.monthEnd(C.shiftMonth(month,-1))),variation=w.net-prev.net;
 const trend=s.settings.hide?'<span class="sr-only">Gráfico oculto por privacidad de importes</span>':trendStrip(Array.from({length:6},(_,i)=>i===5?w.net:C.wealth(s,C.monthEnd(C.shiftMonth(month,i-5))).net),'Patrimonio · seis meses');
 const changeRate=prev.net>0&&!s.settings.hide?' · '+pct(variation/prev.net*100):'';
 const catalog=C.homeCardCatalog,layout=C.normalizeHomeLayout(s.settings.homeLayout),visible=C.visibleHomeCards(layout);
 const cards={
  wealth:()=>'<section class="hero" role="button" tabindex="0" data-action="nav:analytics"><div class="hero-info"><span class="overline">'+(month===C.monthNow()?'Patrimonio neto':month<C.monthNow()?'Patrimonio al cierre':'Patrimonio registrado')+'</span><strong class="balance">'+esc(value(w.net))+'</strong><span class="tag '+status(variation)+'">'+ico('trend')+esc(signed(variation)+changeRate)+'</span></div>'+trend+'</section>',
  income:()=>metric('Ingresos',value(v.income),'down',signed(v.income-old.income)+' vs. mes anterior'),
  expense:()=>metric('Gastos',value(v.expense),'up',signed(v.expense-old.expense)+' vs. mes anterior'),
  saving:()=>metric('Ahorro',value(v.saving),'wallet','Ingresos − gastos',status(v.saving)),
  rate:()=>metric('Tasa de ahorro',s.settings.hide?'•••':pct(v.rate),'target','Sobre ingresos del mes'),
  scheduled:()=>{const active=rules().filter(r=>r.active),infos=active.map(r=>({r,...dueInfo(r)})),pending=C.sum(infos,x=>x.due.length),next=infos.filter(x=>x.next).sort((a,b)=>a.next.localeCompare(b.next))[0];return '<button class="quick-card home-quick '+(pending?'quick-review':'')+'" data-action="move-tab:recurring"><span class="quick-icon">'+ico('repeat')+'</span><span class="quick-text"><strong>Programados</strong><small>'+esc(pending?pending+' por revisar':next?'Próximo '+formatDate(next.next):active.length?active.length+' activos':'Sin reglas')+'</small></span>'+ico('right')+'</button>'},
  templates:()=>'<button class="quick-card home-quick" data-action="move-tab:templates"><span class="quick-icon">'+ico('template')+'</span><span class="quick-text"><strong>Plantillas</strong><small>'+esc(templates().length?templates().length+' guardadas':'Registro rápido')+'</small></span>'+ico('right')+'</button>',
  flow:()=>section('Ingresos y gastos',barChart(),'nav:analytics','Ver análisis','Últimos seis meses'),
  distribution:()=>section('Distribución de gastos',donut(v),'nav:analytics','Detalle'),
  cards:()=>section('Mis tarjetas',s.cards.length?rail('homeCards',s.cards.map(paymentCard)):emptyState('Sin tarjetas','Vincula una tarjeta a tu cuenta.','card-new','Añadir tarjeta')),
  accounts:()=>section('Mis cuentas · saldo actual',C.accountList(s).length?C.accountList(s).slice(0,prefs.accounts||undefined).map(a=>'<div class="list-row home-account" style="--account-brand:'+safeColor(C.accountIdentity(a).color)+'" data-custom="'+C.accountIdentity(a).custom+'" tabindex="0" role="button" data-action="account-open:'+esc(a.id)+'">'+accountIdentityMark(a,'compact-brand-mark')+'<div class="list-main"><strong>'+esc(a.name)+'</strong><small>'+esc(C.types[a.type])+'</small></div><div class="list-value">'+esc(value(C.balance(s,a.id)))+'</div></div>').join(''):emptyState('Sin cuentas','Crea una cuenta bancaria o de efectivo.','account-new'),'nav:accounts','Gestionar'),
  goals:()=>section('Objetivos',s.goals.length?s.goals.slice(0,3).map(g=>{const n=C.goalProgress(s,g,asOf());return '<div style="margin:14px 0"><div class="inline" style="justify-content:space-between;margin-bottom:8px"><strong class="smalltext">'+esc(g.name)+'</strong><span class="tiny muted">'+esc(value(n))+' / '+esc(value(g.target))+'</span></div>'+progress(100*n/g.target)+'</div>'}).join(''):emptyState('Define tu primera meta','Ahorro para vivienda, viajes o cualquier objetivo.','goal-new'),'nav:goals','Ver objetivos'),
  recent:()=>section(({all:'Últimos movimientos',expense:'Últimos gastos',income:'Últimos ingresos'})[activity],s.transactions.length?recent.map(txRow).join('')||emptyState('Sin resultados este mes','Usa el botón de nuevo movimiento.','tx-new'):emptyState('Todavía no hay movimientos','Registra tu primer ingreso o gasto.','tx-new'),'history-reset','Ver todos','Del mes seleccionado'),
  pending:()=>section('Retribuciones pendientes',s.pending.length?s.pending.filter(p=>C.sum(p.payments,x=>x.amount)<p.amount).slice(0,4).map(p=>'<div class="list-row"><span class="list-icon">'+ico('salary')+'</span><div class="list-main"><strong>'+esc(p.description)+'</strong><small>'+esc(formatDate(p.date))+'</small></div><div class="list-value">'+esc(value(p.amount-C.sum(p.payments,x=>x.amount)))+'</div></div>').join('')||emptyState('Todo al día','No hay retribuciones sin cobrar.','pending-new'):emptyState('Nada pendiente','Registra horas extra, juicios o productividad.','pending-new'),'nav:payroll','Gestionar'),
  credit:()=>section('Previsión de cargos de crédito',C.favoriteAccounts(s).filter(a=>s.cards.some(c=>c.type==='credit'&&c.account===a.id)).map(a=>'<div class="home-credit"><strong>'+esc(a.name)+'</strong>'+forecastCard(a)+'</div>').join('')||emptyState('No hay tarjetas de crédito','Vincula una tarjeta a tu cuenta.','card-new'),'nav:accounts','Ver cuentas'),
  shared:()=>{const info=C.sharedOverview(s);return section('Gastos compartidos','<div class="shared-home-total"><small>Pendiente de recibir</small><strong>'+esc(value(info.pending))+'</strong></div><div class="shared-home-foot"><span>'+info.open+' repartos abiertos</span><span>'+esc(value(info.paid))+' recuperados</span></div>','move-tab:shared','Gestionar')},
  payroll:()=>{const year=month.slice(0,4),summary=P.payrollSummary(s,year);return section('Resumen salarial · '+year,'<div class="home-salary-net"><small>Neto acumulado</small><strong>'+esc(value(summary.net))+'</strong></div><div class="home-salary-details"><div><small>Media mensual</small><b>'+esc(value(summary.average))+'</b></div><div><small>Meses registrados</small><b>'+summary.months+'</b></div></div>','nav:payroll','Ver nóminas')}
 };
 return (!demoMode&&!s.accounts.length?'<div class="welcome"><div><h2>Empieza por tus cuentas</h2><p>Añade tus saldos iniciales o explora una demostración sin modificar tus datos.</p></div><div class="actions">'+btn('Ver demostración','demo-start','','small')+btn('Añadir cuenta','account-new','plus','primary small')+'</div></div>':'')+
 (visible.length?'<div class="home-layout" id="home-layout" aria-label="Tarjetas de inicio">'+visible.map(id=>{const item=catalog.find(c=>c.id===id);return '<div class="home-widget home-widget-'+item.size+'" data-home-card="'+id+'" aria-label="'+esc(item.name)+'" tabindex="0" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><div class="home-widget-content">'+cards[id]()+'</div></div>'}).join('')+'</div>':'<section class="panel">'+emptyState('Tu inicio a medida','Añade las tarjetas que quieras consultar.','home-custom','Elegir tarjetas')+'</section>')+'<div class="home-live sr-only" aria-live="polite"></div>';
}
function customizeHome(){
 const layout=C.normalizeHomeLayout(s.settings.homeLayout),favorite=new Set(layout.favorites);
 modal('Personalizar pantalla de inicio','<p class="form-hint">Marca como favoritas las tarjetas que quieres ver. Podrás cambiar su posición desde Inicio manteniéndolas pulsadas.</p><div class="home-custom-list">'+layout.order.map(id=>{const c=C.homeCardCatalog.find(x=>x.id===id);return '<label class="home-custom-row"><span class="list-icon">'+ico(c.icon)+'</span><span class="home-custom-name">'+esc(c.name)+'</span><input type="checkbox" name="home-'+id+'" '+(favorite.has(id)?'checked':'')+'><span class="home-custom-star" aria-hidden="true">'+ico('star')+'</span></label>'}).join('')+'</div><button type="button" class="button ghost full" data-action="home-default">Usar diseño compacto</button>',async (data,editor)=>{
  const selected=layout.order.filter(id=>Object.hasOwn(data,'home-'+id));
  await change(x=>{x.settings.homeLayout=C.setHomeFavorites(editor.dataset.compact?C.defaultHome():x.settings.homeLayout,selected)},'Inicio personalizado');
 },'Guardar cambios','home-custom-dialog');
}
function arrangeHomeCard(id){
 const visible=C.visibleHomeCards(s.settings.homeLayout),i=visible.indexOf(id),name=C.homeCardCatalog.find(c=>c.id===id)?.name;
 if(i<0||!name)return;
 modal('Orden de tarjeta','<p class="form-hint">'+esc(name)+' · '+(i+1)+' de '+visible.length+'</p><div class="home-arrange-options">'+btn('Subir','home-step:'+id+':-1','up','',i===0?'disabled':'')+btn('Bajar','home-step:'+id+':1','down','',i===visible.length-1?'disabled':'')+'</div><p class="form-hint">También puedes mantener pulsada la tarjeta y arrastrarla en Inicio.</p>',async()=>{},'Cerrar');
}
function opt(list,selected){return list.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(l)+'</option>').join('')}
const accOptions=(selected,optional=false,onlyBank=false)=>opt([...(optional?[['','Sin vincular']]:[]),...C.accountList(s).filter(a=>!onlyBank||['bank','cash','savings'].includes(a.type)).map(a=>[a.id,a.name])],selected);
const payrollAccounts=(selected='')=>C.favoriteAccounts(s).filter(a=>['bank','cash','savings','investment'].includes(a.type)||a.id===selected);
const payrollAccountOptions=(selected='',optional=true)=>opt([...(optional?[['','Solo guardar nómina (sin ingreso)']]:[['','Selecciona una cuenta']]),...payrollAccounts(selected).map(a=>[a.id,a.name])],selected);
function checkPayrollIncome(p){
 if(!p.account)return;
 if(!C.validDate(p.date)||p.date>C.today())throw Error('Indica la fecha real de abono, no una fecha futura.');
 const n=C.payrollTotal(p).net;
 if(n<=0)throw Error('El líquido de la nómina debe ser positivo.');
 const match=s.transactions.some(t=>t.id!=='pay-'+p.id&&t.type==='income'&&t.account===p.account&&t.date===p.date&&t.amount===n);
 if(match&&!window.confirm?.('Ya existe un ingreso con el mismo importe, fecha y cuenta. ¿Confirmas que se trata de un ingreso distinto y quieres registrarlo también?'))throw Error('Ingreso no registrado. Revisa los movimientos antes de vincularlo.');
}

const sourceLabel=a=>a.name+(a.type==='credit'?' · Crédito':a.type==='debit'?' · Débito':a.institution?' · '+a.institution:'');
function sourceOptions(selected){
 const rows=C.sources(s,selected);
 return ['Cuentas','Tarjetas'].map((name,i)=>{
  const items=rows.filter(a=>s.cards.includes(a)===!!i);
  return items.length?'<optgroup label="'+name+'">'+opt(items.map(a=>[a.id,sourceLabel(a)]),selected)+'</optgroup>':'';
 }).join('');
}
function editSources(){
 const rows=C.sources(s,'',true),visible=C.sources(s);
 if(!rows.length){toast('Primero añade una cuenta.');return}
 modal('Medios habituales','<p class="noted">Solo afecta a los nuevos gastos. Las cuentas seguirán en tu patrimonio y en el historial.</p>'+rows.map((a,i)=>'<label class="setting-row source-check">'+esc(sourceLabel(a))+'<input type="checkbox" name="source'+i+'" '+(visible.includes(a)?'checked':'')+'></label>').join(''),async d=>{
  const hidden=rows.filter((a,i)=>!d['source'+i]).map(a=>a.id);
  if(hidden.length===rows.length)throw Error('Selecciona al menos un medio de pago.');
  await change(x=>{x.settings.hiddenSources=hidden});
 });
}
const catOptions=sel=>opt(C.orderedCategories(s).map(c=>[c,c]),sel);
document.addEventListener('keydown',e=>{
 if(e.target?.matches?.('.home-account,[role=button][data-action],article.account-selectable')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
});
let filtersExpanded=false;
function transactions(){
 const dueCount=pendingRules();
 const tabs='<div class="seg-tabs movement-tabs" data-gesture="movement-tabs" role="tablist" aria-label="Gestión de movimientos">'+[['history','Historial','list'],['recurring','Programados','repeat'],['templates','Plantillas','template'],['shared','Compartidos','users']].map(([id,label,icon])=>'<button type="button" class="seg-tab '+(moveTab===id?'active':'')+'" role="tab" aria-selected="'+(moveTab===id)+'" data-action="move-tab:'+id+'">'+ico(icon)+'<span>'+esc(label)+'</span>'+(id==='recurring'&&dueCount?'<span class="review-badge" aria-label="'+dueCount+' por revisar">'+dueCount+'</span>':'')+'</button>').join('')+'</div>';
 if(moveTab==='recurring')return tabs+'<div class="recurring-pane">'+recurringList()+'</div>';
 if(moveTab==='templates')return tabs+templatesList();
 if(moveTab==='shared')return tabs+sharedList();
 const all=historyRows();const v=C.metrics(s,month,asOf());
 return tabs+'<details class="history-overview"><summary>Resumen mensual</summary><p class="history-summary-label">Resumen de '+esc(C.monthLabel(month))+' · independiente de los filtros</p><div class="metrics">'+metric('Ingresos',value(v.income),'down')+metric('Gastos',value(v.expense),'up')+metric('Ahorro',value(v.saving),'wallet')+metric('Ajustes',value(v.adjustment),'trend')+'</div>'+
 '</details><section class="panel ledger"><div class="panel-head"><div><h2>Historial de movimientos</h2><p>'+all.length+' movimientos · neto diario según filtros</p></div>'+btn('Exportar CSV','csv','download','small','title="Exportar los movimientos de los filtros actuales"')+'</div><div class="ledger-controls"><input aria-label="Buscar movimientos" placeholder="Buscar movimientos" data-filter="q" value="'+esc(filter.q)+'"><details class="history-filters" '+(filtersExpanded?'open':'')+'><summary aria-label="Filtros">'+ico('settings')+'<small>'+([filter.q,filter.type,filter.category,filter.account,filter.period==='all'].filter(Boolean).length||'')+'</small>'+ico('right')+'</summary><div class="filters"><select aria-label="Tipo" data-filter="type">'+opt([['','Todos los tipos'],...Object.entries(C.transactionKinds)],filter.type)+'</select><select aria-label="Cuenta o tarjeta" data-filter="account">'+opt([['','Todas las cuentas y tarjetas'],...historyAccounts()],filter.account)+'</select><select aria-label="Categoría" data-filter="category">'+opt([['','Todas las categorías'],...C.orderedCategories(s).map(c=>[c,c])],filter.category)+'</select><select aria-label="Periodo" data-filter="period">'+opt([['selected','Mes seleccionado'],['all','Todo el historial']],filter.period)+'</select></div></details></div><div id="tx-results">'+txTable(all)+'</div></section>';
}
function movementSheet(id){
 const t=s.transactions.find(m=>m.id===id);if(!t)return;
 modal('Movimiento','<div class="movement-sheet"><h3>'+esc(t.description)+'</h3><strong>'+esc(txSign(t))+'</strong><p>'+esc(txDate(t))+'</p><p>'+esc(t.category||txLabel(t))+' · '+esc(routeText(t))+'</p><p>'+esc(t.notes||'')+'</p><div class="actions">'+txActions(t)+'</div></div>',async()=>{},'Cerrar');
}
function txActions(t,mobile=false){
 if(C.isSharedTransaction(t))return btn('Ver reparto','shared-detail:'+t.originId,'users','small');
 const items=t.origin==='payroll'||t.origin==='pending'?btn('Ver origen','nav:payroll','','small'):iconBtn('edit','tx-edit:'+t.id,'Editar movimiento','small')+iconBtn('trash','tx-del:'+t.id,'Eliminar movimiento','small danger');
 return items+iconBtn('template','tpl-from:'+t.id,'Guardar como plantilla','small');
}
function txTable(all){
 if(!all.length)return emptyState('Sin movimientos','No hay resultados con los filtros seleccionados.','tx-new','Nuevo movimiento');
 const size=C.preferences(s).pageSize,pages=Math.ceil(all.length/size);
 txPage=Math.max(0,Math.min(txPage,pages-1));
 const start=txPage*size,visible=all.slice(start,start+size),totals=S.dailyTotals(all,filter.account);
 const pager='<div class="history-pager"><label>Por página <select aria-label="Movimientos por página" data-pref="pageSize">'+opt([10,15,25,50,100].map(n=>[n,n]),size)+'</select></label><span>'+ (start+1)+'–'+(start+visible.length)+' de '+all.length+'</span><div><button class="button iconbtn ghost" aria-label="Página anterior" data-action="tx-page:-1" '+(!txPage?'disabled':'')+'>'+ico('left')+'</button><b>'+ (txPage+1)+' / '+pages+'</b><button class="button iconbtn ghost" aria-label="Página siguiente" data-action="tx-page:1" '+(txPage===pages-1?'disabled':'')+'>'+ico('right')+'</button></div></div>';
 const group=(t,i,desktop=false)=>{
  if(i&&visible[i-1].date===t.date)return '';
  const row='<div class="day-total"><strong>'+esc(t.date===C.today()?'Hoy':t.date===C.plusDays(C.today(),-1)?'Ayer':formatDate(t.date))+'</strong><span>Neto '+esc(signed(totals.get(t.date)))+'</span></div>';
  return desktop?'<tr class="day-heading"><td colspan="6">'+row+'</td></tr>':row;
 };
 return '<div class="mobile-transactions">'+visible.map((t,i)=>group(t,i)+'<article class="mobile-tx" tabindex="0" role="button" data-action="tx-view:'+esc(t.id)+'" '+(C.isSharedTransaction(t)||['payroll','pending'].includes(t.origin)?'':'data-gesture="tx-row" data-tx="'+esc(t.id)+'"')+'><div class="mobile-tx-main"><span class="list-icon">'+ico(categoryIcon(t))+'</span><div class="list-main"><strong>'+esc(t.description)+'</strong><small>'+esc((t.category||txLabel(t))+(t.time?' · '+t.time:'')+' · '+routeText(t))+'</small></div><strong class="mobile-tx-amount '+(t.type==='income'||t.type==='adjustment'&&t.amount>0?'good':'')+'">'+esc(txSign(t))+'</strong>'+ico('right')+'</div></article>').join('')+'</div><div class="tablewrap desktop-transactions"><table><thead><tr><th>Fecha</th><th>Concepto</th><th>Cuenta / tarjeta</th><th>Categoría</th><th class="right">Importe</th><th class="right">Acciones</th></tr></thead><tbody>'+visible.map((t,i)=>group(t,i,true)+'<tr><td class="nowrap">'+esc(txDate(t))+'</td><td><strong>'+esc(t.description)+'</strong><br><span class="tiny muted">'+esc(txLabel(t))+(t.origin&&!C.isSharedTransaction(t)?' · '+esc(t.origin==='payroll'?'Nómina':t.origin==='pending'?'Retribución':'Recurrente'):'')+'</span></td><td>'+esc(routeText(t))+'</td><td>'+esc(t.category||'—')+'</td><td class="right nowrap '+(t.type==='income'?'good':'')+'"><strong>'+esc(txSign(t))+'</strong></td><td class="right nowrap">'+txActions(t)+'</td></tr>').join('')+'</tbody></table></div>'+pager;
}
function sharedSummary(info){
 return '<div class="shared-figures"><div><small>Pagado en total</small><strong>'+esc(value(info.total))+'</strong></div><div><small>Tu gasto'+(info.waived?' (incl. asumido)':'')+'</small><strong>'+esc(value(info.personal+info.waived))+'</strong></div><div><small>Recuperado</small><strong class="good">'+esc(value(info.paid))+'</strong></div><div><small>Por recibir</small><strong class="'+(info.pending?'shared-due':'good')+'">'+esc(value(info.pending))+'</strong></div></div>';
}
const clockNow=()=>new Date().toTimeString().slice(0,5);
const txDate=t=>formatDate(t.date)+(t.time?' · '+t.time:'');
function clockField(tx={}){
 return field('Hora',input('time',tx.time??(tx.id?'':clockNow()),'time',tx.time?.length===8?'step="1"':''));
}
function sharedList(){
 const overview=C.sharedOverview(s),open=overview.entries.filter(x=>x.pending),done=overview.entries.filter(x=>!x.pending);
 const card=x=>'<article class="split-card"><button class="split-open" data-action="shared-detail:'+esc(x.g.id)+'"><span class="list-main"><strong>'+esc(x.tx.description)+'</strong><small>'+esc(txDate(x.tx))+' · '+(x.parts.length+1)+' personas</small></span><span class="list-value"><strong>'+esc(value(x.pending||x.total))+'</strong><small>'+(x.pending?'Por cobrar':'Liquidado')+'</small></span>'+ico('right')+'</button><div class="split-tools"><small>Tu parte · '+esc(value(x.personal+x.waived))+'</small>'+btn('Editar','shared-edit:'+x.g.id,'edit','ghost small')+iconBtn('trash','shared-delete:'+x.g.id,'Eliminar gasto compartido','ghost danger')+'</div></article>';
 return '<div class="split-overview"><div><small>Pendiente de recuperar</small><strong>'+esc(value(overview.pending))+'</strong></div>'+btn('Nuevo gasto','shared-new','plus','primary')+'</div>'+
 (open.length?'<div class="grid-cards shared-grid">'+open.map(card).join('')+'</div>':!done.length?'<div class="panel"><h3>Tu primer gasto compartido</h3><p class="form-hint">Indica el total y añade a quienes te deben dinero. Tu parte se calcula automáticamente.</p></div>':'')+
 (done.length?'<details class="split-more settled"><summary>Liquidados · '+done.length+'</summary><div class="grid-cards shared-grid">'+done.map(card).join('')+'</div></details>':'');
}
function removeSplit(id){
 const g=sharedGroup(id);if(!g)return;
 const info=C.sharedDetails(s,g),plan=C.sharedRemovalPlan(s,id);
 const choice=plan.manual.length?field('Cobros manuales ('+plan.manual.length+')',select('refunds',opt([['keep','Conservar como ingresos'],['remove-manual','Eliminar también estos cobros']],'keep')),true):'';
 modal('Eliminar gasto compartido','<p class="split-warning">Se eliminarán el reparto y el cargo de <b>'+esc(value(info.total))+'</b> de «'+esc(info.tx.description)+'» del '+esc(txDate(info.tx))+'.</p>'+
 (plan.reconciled?'<p class="form-hint">El cargo figura en un extracto. Al borrarlo puede dejar de cuadrar el saldo.</p>':'')+choice+
 (plan.keep.length?'<p class="form-hint">Los cobros vinculados o conciliados ('+plan.keep.length+') se conservarán como ingresos.</p>':'')+
 '<p class="form-hint">Para mantener todos los movimientos, elige desvincular.</p>'+btn('Desvincular reparto','shared-unlink:'+id,'swap','small'),
 async d=>change(x=>C.deleteSharedExpense(x,id,{refunds:d.refunds||'keep'}),'Gasto eliminado'),'Eliminar gasto','shared-dialog split-danger');
}
function bizumSelector(source,override=''){
 const accounts=C.bizumAccounts(s);
 if(!accounts.length)return '';
 const card=s.cards.find(c=>'card:'+c.id===source);
 const suggested=C.bizumDestination(s,{account:card?.account||source});
 return field('Recibir Bizum en',select('receiver',opt([['','Automática · '+suggested.name],...accounts.map(a=>[a.id,a.name])],override)));
}
function bizumReview(id,partId,matches){
 const part=sharedGroup(id)?.parts.find(p=>p.id===partId);
 const lines=matches.map(t=>'<div class="biz-match"><div><strong>'+esc(t.description)+'</strong><small>'+esc(txDate(t)+' · '+C.accountName(s,t.account))+'</small></div><b>'+esc(value(t.amount))+'</b></div>').join('');
 modal('Posible Bizum duplicado','<p class="form-hint">Hay abonos del mismo importe en esta cuenta. Comprueba el de '+esc(part.name)+' antes de registrarlo.</p>'+lines+
 '<div class="biz-choices">'+(matches.some(t=>!t.origin)?btn('Vincular ingreso existente','shared-link:'+id+':'+partId,'swap','primary'):'')+btn('Es otro cobro','shared-extra:'+id+':'+partId,'plus')+btn('Volver al reparto','shared-detail:'+id,'left','ghost')+'</div>',async()=>{},'Cerrar','shared-dialog');
}
async function markBizum(id,partId){
 const previous=$('.modal-scroll')?.scrollTop||0;
 let result;
 try{
  await change(x=>{
   result=C.quickBizum(x,id,partId,clockNow());
   if(result.review)throw Error('Revisar el cobro');
  },'');
 }catch(err){if(result?.review){bizumReview(id,partId,result.matches);return}throw err}
 sharedDetail(id,result.payment.id);
 const scroller=$('.modal-scroll');if(scroller)scroller.scrollTop=previous;
}
function sharedDetail(id,latest=''){
 const g=sharedGroup(id);if(!g)return;const info=C.sharedDetails(s,g);
 const receiver=C.bizumDestination(s,info.tx,g.receiver);
 const forecast=receiver?C.creditForecast(s,receiver.id):null;
 const destination=receiver?'<div class="biz-destination">'+ico('bank')+'<div><small>Recibir Bizum en</small><strong>'+esc(receiver.name)+'</strong></div>'+iconBtn('edit','shared-edit:'+id,'Cambiar cuenta receptora','ghost')+'</div>':'';
 const projection=forecast?.pending?'<details class="split-more biz-forecast"><summary>Saldo tras liquidar tarjetas <b>'+esc(value(forecast.projected))+'</b></summary><div>Saldo actual <b>'+esc(value(forecast.current))+'</b></div><div>Crédito pendiente <b>'+esc(value(forecast.pending))+'</b></div></details>':'';
 const people=info.parts.map(p=>{
  const last=g.payments.filter(a=>a.partId===p.id).at(-1);
  const ref=id+':'+p.id;
  const caption=p.pending?(p.paid?'Quedan '+value(p.pending):value(p.pending)):p.waived?'Liquidado':'Cobrado · '+value(p.paid);
  return '<div class="biz-person"><div class="biz-main"><span class="person-avatar">'+esc(p.name.slice(0,1).toUpperCase())+'</span><div class="list-main"><strong>'+esc(p.name)+'</strong><small>'+esc(caption)+'</small></div>'+
  (p.pending&&receiver?btn('Recibido','bizum:'+ref,'check','primary small biz-mark','aria-label="'+esc('Registrar cobro de '+p.name+' · '+value(p.pending)+' en '+receiver.name)+'"'):p.pending?btn('Registrar cobro','shared-pay:'+ref,'plus','small primary'):'<span class="biz-paid">'+ico('check')+' Listo</span>')+'</div>'+
  (last?'<div class="biz-undo" '+(latest===last.id?'role="status"':'')+'><span>'+esc(value(last.amount)+' · '+C.accountName(s,last.account))+'</span>'+btn('Deshacer','shared-unpay:'+id+':'+last.id,'repeat','ghost small')+'</div>':'')+
  (p.pending?'<details class="biz-options"><summary>Más opciones</summary><div class="shared-person-actions">'+btn('Parcial o cambiar datos','shared-pay:'+ref,'edit','small')+btn('Vincular ingreso','shared-link:'+ref,'swap','small')+'</div></details>':'')+'</div>';
 }).join('');
 const paymentTx=new Map(s.transactions.map(t=>[t.id,t]));
 const payments=[...g.payments].reverse().sort((a,b)=>C.compareTransactions(paymentTx.get(a.txId),paymentTx.get(b.txId))).map(a=>'<div class="shared-person"><span class="list-icon">'+ico('down')+'</span><div class="list-main"><strong>'+esc(g.parts.find(p=>p.id===a.partId)?.name||'Participante')+'</strong><small>'+esc(txDate(paymentTx.get(a.txId))+' · '+C.accountName(s,a.account)+(a.linked?' · Vinculado':''))+'</small></div><b>'+esc(value(a.amount))+'</b>'+iconBtn('trash','shared-unpay:'+id+':'+a.id,'Anular cobro','small danger')+'</div>').join('');
 const waivers=g.waivers.map(a=>'<div class="shared-person"><span class="list-icon">'+ico('check')+'</span><div class="list-main"><strong>'+esc(g.parts.find(p=>p.id===a.partId)?.name||'Participante')+'</strong><small>Asumido · '+esc(formatDate(a.date))+'</small></div><b>'+esc(value(a.amount))+'</b></div>').join('');
 modal(info.tx.description,'<div class="shared-detail-head"><p class="form-hint">'+esc(txDate(info.tx)+' · '+routeText(info.tx))+'</p>'+sharedSummary(info)+'</div>'+destination+projection+'<h3 class="shared-dialog-title">Participantes</h3>'+people+(payments?'<details class="split-more"><summary>Historial de cobros · '+g.payments.length+'</summary>'+payments+'</details>':'')+
 '<details class="split-more"><summary>Otras opciones</summary>'+waivers+'<div class="shared-detail-actions">'+(info.pending?btn('Asumir pendiente','shared-settle:'+id,'check','small'):'')+(g.waivers.length?btn('Reabrir','shared-reopen:'+id,'repeat','small'):'')+btn('Desvincular reparto','shared-unlink:'+id,'swap','small')+'</div></details><div class="shared-detail-actions">'+btn('Editar reparto','shared-edit:'+id,'edit','small')+btn('Eliminar gasto','shared-delete:'+id,'trash','small danger')+'</div>',async()=>{},'Cerrar','shared-dialog');
}
function sharedForm(g=null,initial=null,existingTxId=''){
 if(!C.accountList(s).length){accountForm();toast('Primero añade una cuenta.');return}
 const tx=g?C.sharedSource(s,g):initial||{},parts=g?.parts||[{id:C.uid(),name:'',amount:0}];
 const source=tx.card||tx.account||C.expenseSource(s);
 const sources=C.sources(s,tx.card||tx.account).map(a=>[s.cards.includes(a)?'card:'+a.id:a.id,sourceLabel(a)]);
 const selected=s.cards.some(c=>c.id===source)?'card:'+source:source;
 const row=p=>'<div class="split-line" data-part="'+esc(p.id)+'">'+input('name-'+p.id,p.name,'text','maxlength="80" placeholder="Nombre opcional" autocomplete="off"')+moneyControl('amount-'+p.id,p.amount,'required min="0.01"','split-amount')+'<button type="button" class="button iconbtn ghost" data-split-remove aria-label="Quitar participante">'+ico('close')+'</button></div>';
 let savedId=g?.id||'';
 const f=modal(g?'Editar reparto':'Nuevo gasto compartido','<div class="split-form">'+
 field('Concepto',input('description',tx.description,'text','required maxlength="160" placeholder="Cena, viaje…"'))+
 field('Importe total (€)',moneyControl('amount',tx.amount??null,'required min="0.01"'))+
 field('Pagado con',select('source',opt(sources,selected),'required'))+
 '<div class="biz-receiver">'+bizumSelector(selected,g?.receiver)+'</div>'+
 '<details class="split-more"><summary>'+esc(txDate({date:tx.date||C.today(),time:tx.time??(tx.id?'':clockNow())}))+' · '+esc(tx.category||C.expenseCategory(s))+'</summary><div class="split-dates">'+field('Fecha',input('date',tx.date||C.today(),'date','required max="'+C.today()+'"'))+clockField(tx)+'</div>'+field('Categoría',select('category',catOptions(tx.category||C.expenseCategory(s))))+field('Notas',textArea('notes',tx.notes))+'</details>'+
 field('Método de reparto',select('method',opt([['equal','A partes iguales, incluyéndome'],['custom','Importes personalizados']],g?.method||(g?'custom':'equal'))))+
 '<div id="shared-parts">'+parts.map(row).join('')+'</div><button type="button" class="button full" data-split-add>'+ico('plus')+' Añadir persona</button>'+
 '<div class="split-summary" aria-live="polite"><div><small>Tu parte</small><strong id="split-own">—</strong></div><div><small>Parte de los demás</small><strong id="split-other">—</strong></div></div>'+
 (!g&&!existingTxId?'<label class="save-template" data-duplicate hidden><input type="checkbox" name="duplicate"><span>Es otro gasto distinto del que ya existe</span></label>':'')+'</div>',async(d,form)=>{
  const total=positive(d.amount),entries=[...form.querySelectorAll('[data-part]')],equal=d.method==='equal'?C.equalSharedParts(total,entries.length+1):null;
  const list=entries.map((el,i)=>({id:el.dataset.part,name:d['name-'+el.dataset.part]?.trim()||'Persona '+(i+1),amount:equal?equal[i+1]:positive(d['amount-'+el.dataset.part])}));
  const source=d.source||d.account,card=s.cards.find(c=>'card:'+c.id===source);
  const draft={id:g?.id,receiver:d.receiver||"",method:d.method,transaction:{description:d.description,date:d.date,time:d.time??tx.time??'',category:d.category,amount:total,account:card?(card.type==='credit'?card.id:card.account):source,card:card?.id||'',notes:d.notes},parts:list};
  try{await change(x=>{x.settings.lastCategory=d.category;savedId=C.saveSharedExpense(x,draft,{existingTxId,allowDuplicate:!!d.duplicate}).id},'Reparto guardado')}
  catch(err){if(err.message.includes('gasto coincidente')){const box=form.querySelector('[data-duplicate]');if(box)box.hidden=false}throw err}
 },'Guardar reparto','shared-dialog',()=>{moveTab='shared';go('transactions');sharedDetail(savedId);return true});
 const update=()=>{
  const entries=[...f.querySelectorAll('[data-part]')],equal=f.elements.method.value==='equal';let total=0,other=0,ok=true;
  try{total=C.cents(f.elements.amount.value);if(total<=0||!entries.length)ok=false}catch{ok=false}
  let shares=null;try{if(equal&&ok)shares=C.equalSharedParts(total,entries.length+1)}catch{ok=false}
  for(const [i,el] of entries.entries()){const v=el.querySelector('.split-amount');v.disabled=equal;
   const name=el.querySelector('input[type=text]');name.placeholder='Persona '+(i+1);name.setAttribute?.('aria-label','Nombre de la persona '+(i+1));v.setAttribute?.('aria-label','Cuota de la persona '+(i+1));if(equal){v.value=shares?C.moneyText(shares[i+1]):'';if(shares)other+=shares[i+1]}else try{other+=C.cents(v.value)}catch{ok=false}}
  const own=f.querySelector('#split-own'),pending=f.querySelector('#split-other');own.textContent=ok?value(total-other):'—';own.classList.toggle('bad',ok&&total<other);pending.textContent=ok?value(other):'—';
  const {date,time,category}=f.elements;
  if(date?.value&&category)f.querySelector('.split-more summary').textContent=txDate({date:date.value,time:time.value})+' · '+category.value;
 };
 f.addEventListener('input',update);f.addEventListener('change',e=>{
  if(e.target.name==='source')f.querySelector('.biz-receiver').innerHTML=bizumSelector(e.target.value,f.elements.receiver?.value);
  update();
 });
 f.addEventListener('click',e=>{if(e.target.closest('[data-split-add]')){if(f.querySelectorAll('[data-part]').length>=50){toast('Máximo 50 participantes adicionales.');return}f.querySelector('#shared-parts').insertAdjacentHTML('beforeend',row({id:C.uid(),name:'',amount:0}));modalDirty=true;update();f.querySelector('#shared-parts').lastElementChild.querySelector('input').focus()}const remove=e.target.closest('[data-split-remove]');if(remove){if(f.querySelectorAll('[data-part]').length<=1){toast('Incluye al menos una persona además de ti.');return}remove.closest('[data-part]').remove();modalDirty=true;update()}});update();
}
function sharedPayForm(id,partId,link=false,confirmed=false){
 const g=sharedGroup(id);if(!g)return;const info=C.sharedDetails(s,g),part=info.parts.find(p=>p.id===partId);if(!part?.pending)return;
 const preferred=C.bizumDestination(s,info.tx,g.receiver)?.id;
 const eligible=s.transactions.filter(t=>t.type==='income'&&!t.origin&&t.amount<=part.pending&&t.date>=info.tx.date&&t.date<=C.today()&&payrollAccounts().some(a=>a.id===t.account)).reverse().sort((a,b)=>Number(b.account===preferred&&b.amount===part.pending)-Number(a.account===preferred&&a.amount===part.pending)||C.compareTransactions(a,b));
 if(link&&!eligible.length){modal('Vincular ingreso','<p class="form-hint">No hay ingresos sin vincular que encajen con la fecha y el importe pendiente. Si acabas de recibir un Bizum, utiliza Registrar cobro.</p>'+btn('Registrar cobro','shared-pay:'+id+':'+partId,'plus','primary')+btn('Volver','shared-detail:'+id,'left','small'),async()=>{},'Cerrar','shared-dialog');return}
 modal((link?'Vincular ingreso · ':'Registrar cobro · ')+part.name,'<div class="split-summary"><div><small>Pendiente</small><strong>'+esc(value(part.pending))+'</strong></div></div><div class="form-grid">'+(link?field('Ingreso ya registrado',select('existing',opt(eligible.map(t=>[t.id,txDate(t)+' · '+t.description+' · '+C.accountName(s,t.account)+' · '+value(t.amount)]),''),'required'),true):field('Importe recibido (€)',amount('amount',part.pending,'required min="0.01" max="'+moneyInput(part.pending)+'"'))+field('Fecha de cobro',input('date',C.today(),'date','required min="'+info.tx.date+'" max="'+C.today()+'"'))+clockField()+field('Cuenta receptora',select('account',payrollAccountOptions(C.bizumDestination(s,info.tx,g.receiver)?.id||payrollAccounts()[0]?.id,false),'required'),true)+'<details class="split-more full"><summary>Más opciones</summary>'+field('Notas',textArea('notes',''),true)+'<label class="save-template full"><input type="checkbox" name="duplicate"><span>Confirmo que un posible abono coincidente es distinto</span></label></details>')+'<p class="form-hint full">'+(link?'Se reclasificará el ingreso existente sin cambiar tu saldo.':'El cobro aumenta el saldo de la cuenta receptora, pero no se contabiliza como ingreso salarial ni ordinario.')+'</p></div>',async d=>{await change(x=>C.recordSharedPayment(x,id,partId,link?{}:{date:d.date,time:d.time,account:d.account,amount:positive(d.amount),notes:d.notes},{existingTxId:d.existing||'',allowDuplicate:confirmed||!!d.duplicate}),'Cobro registrado')},link?'Vincular':'Registrar cobro','shared-dialog',()=>{sharedDetail(id);return true});
}
let ruleFilter='all',forecastMonth=C.monthNow();
function agendaForecast(){
 let totals;
 try{totals=C.scheduledMonth(s,forecastMonth)}catch(err){return '<p role="alert">'+esc(err.message)+'</p>'}
 return '<section class="agenda-forecast"><div class="agenda-cap"><strong>Por registrar</strong>'+periodNav('forecast',forecastMonth,false,'forecast-prev','forecast-next')+'</div><div class="agenda-stats">'+[['expense','Gastos'],['income','Ingresos'],['transfer','Traspasos']].map(([key,title])=>'<div><small>'+title+'</small><b>'+esc(value(totals[key]))+'</b></div>').join('')+'</div><small>'+totals.count+' vencimientos del mes · Incluye pendientes de revisión</small></section>';
}
function recurringList(){
 const infos=rules().map(r=>({r,...dueInfo(r)}));
 const review=infos.filter(x=>x.r.active&&x.due.length).sort((a,b)=>a.due[0].date.localeCompare(b.due[0].date));
 const normal=infos.filter(x=>x.r.active&&!x.due.length).sort((a,b)=>(a.next||'z').localeCompare(b.next||'z'));
 const paused=infos.filter(x=>!x.r.active),pending=C.sum(review,x=>x.due.length);
 const counts=new Map();
 for(const t of s.transactions)if(t.origin==='recurring')counts.set(t.originId,(counts.get(t.originId)||0)+1);
 const card=({r,due,next,err})=>{
  const original=due.length?C.occurrenceTerms(r,due[0].date):r;
  const date=due[0]?.date||next;
  const hint=err?'Revisar regla':due.length?(due.length===1?'1 pendiente':due.length+' pendientes'):!r.active?'Pausada':!next?'Finalizada':C.frequencies[r.frequency];
  return '<details class="agenda-rule" data-rule="'+esc(r.id)+'"><summary data-swipe-rule="'+esc(r.id)+'"><span class="list-icon">'+ico(movementIcon(r.type))+'</span><span class="agenda-name"><strong>'+esc(r.description)+'</strong><small>'+esc((date?formatDate(date)+' · ':'')+hint)+'</small></span><b class="'+(r.type==='income'?'good':'')+'">'+esc((s.settings.hide?'':r.type==='income'?'+':r.type==='expense'?'−':'')+value(r.amount))+'</b>'+ico('right')+'</summary>'+
  '<div class="agenda-body"><div class="agenda-info"><strong>'+esc(routeText(r))+'</strong><small>'+esc(C.moves[r.type]+' · '+C.frequencies[r.frequency]+' · '+(r.mode==='auto'?'Automática':'Manual'))+'</small><small>'+esc(formatDate(r.start)+(r.end?' → '+formatDate(r.end):''))+' · '+(counts.get(r.id)||0)+' registrados</small></div>'+
  (err?'<p role="alert">'+esc(err)+'</p>':'')+
  (due.length?'<div class="review-occurrence"><strong>'+esc(formatDate(due[0].date)+' · '+value(original.amount)+' · '+routeText(original))+(due[0].duplicate?' · Posible duplicado':'')+'</strong><div class="review-actions">'+btn('Registrar','rec-one:'+r.id+':'+due[0].date,'check','small primary')+btn('Editar','rec-edit-one:'+r.id+':'+due[0].date,'edit','small')+btn('Omitir','rec-skip:'+r.id+':'+due[0].date,'','small')+'</div>'+btn('Revisar todos ('+due.length+')','rec-review:'+r.id,'list','small')+'</div>':'')+
  '<div class="schedule-actions rule-card-actions">'+btn(r.active?'Pausar':'Reanudar','rec-toggle:'+r.id,r.active?'pause':'play','small')+btn('Historial','rec-history:'+r.id,'list','small')+btn('Editar','rec-edit:'+r.id,'edit','small')+btn('Eliminar','rec-del:'+r.id,'trash','small danger')+'</div></div></details>';
 };
 const grouped=new Map();
 for(const item of normal){
  const key=item.next?.slice(0,7)||'';
  if(!grouped.has(key))grouped.set(key,[]);
  grouped.get(key).push(item);
 }
 const rows=items=>'<div class="agenda-rows">'+items.map(card).join('')+'</div>';
 const title='<div class="panel-head agenda-title"><h2>Movimientos programados</h2>'+btn('Nueva regla','rec-new','plus','small primary')+'</div>';
 if(!infos.length)return title+section('Tu primera automatización',emptyState('Sin reglas recurrentes','Programa traspasos, ingresos o gastos.','rec-new','Crear regla'));
 const filterBar='<div class="agenda-tabs" aria-label="Estado de las reglas">'+[['all','Todas',infos.length],['active','Activas',infos.length-paused.length],['paused','Pausadas',paused.length]].map(([key,title,n])=>'<button data-action="agenda:'+key+'" aria-pressed="'+(ruleFilter===key)+'">'+title+' · '+n+'</button>').join('')+'</div>';
 const attention=review.length?'<section class="agenda-review"><h3 class="review-heading">Por revisar <span>'+pending+'</span></h3>'+rows(review)+'</section>':'';
 const future=[...grouped].map(([key,items])=>'<section class="agenda-block"><h3>'+esc(key?'Próximo · '+C.monthLabel(key):'Sin próximo vencimiento')+'</h3>'+rows(items)+'</section>').join('');
 const inactive=paused.length?'<details data-rule="paused-group" class="agenda-paused" '+(ruleFilter==='paused'?'open':'')+'><summary>Pausadas · '+paused.length+'</summary>'+rows(paused)+'</details>':'';
 return '<div class="agenda">'+title+filterBar+(ruleFilter!=='paused'?attention+agendaForecast()+future+(normal.length+review.length?'':'<p class="noted">Sin reglas activas.</p>'):'')+(ruleFilter!=='active'?(inactive|| (ruleFilter==='paused'?'<p class="noted">Sin reglas pausadas.</p>':'')):'')+'<p class="noted">Desliza a la izquierda para editar o a la derecha para pausar o reanudar. Las reglas solo registran movimientos en este dispositivo.</p></div>';
}
function templatesList(){
 return '<div class="panel-head section-actions"><div><h2>Plantillas de movimientos</h2><p>Prepara gastos, ingresos y traspasos que repites habitualmente.</p></div>'+btn('Nueva plantilla','tpl-new','plus','primary')+'</div>'+
 (templates().length?'<div class="grid-cards template-grid">'+templates().map(t=>'<article class="template-card"><div class="schedule-head"><span class="list-icon">'+ico(movementIcon(t.type))+'</span><div class="list-main"><strong>'+esc(t.description)+'</strong><small>'+esc(C.moves[t.type])+'</small></div></div><div class="schedule-balance">'+(t.amount?esc(value(t.amount)):'Importe libre')+'</div><div class="schedule-route">'+ico(t.type==='transfer'?'swap':'wallet')+esc(routeText(t))+'</div>'+(t.category?'<span class="tag template-category">'+esc(t.category)+'</span>':'')+'<div class="schedule-actions">'+btn('Usar plantilla','tpl-use:'+t.id,'plus','primary small')+iconBtn('edit','tpl-edit:'+t.id,'Editar plantilla')+iconBtn('trash','tpl-del:'+t.id,'Eliminar plantilla','danger')+'</div></article>').join('')+'</div>':section('Crea tu primer acceso rápido',emptyState('Sin plantillas','Guarda los datos de tus movimientos frecuentes y completa solo lo que cambie.','tpl-new','Crear plantilla')))+
 '<div class="automation-note">'+ico('template')+'<div><strong>Guardar no registra un movimiento</strong><p>Al utilizar una plantilla se abre el formulario con sus datos precargados. Puedes modificarlos antes de confirmar.</p></div></div>';
}
function reviewRule(id){
 const r=rules().find(x=>x.id===id);if(!r)return;
 const {due,err}=dueInfo(r);if(err){toast(err);return}
 const normal=due.filter(x=>!x.duplicate).length;
 modal('Revisar vencimientos · '+r.description,'<div class="review-summary"><strong>'+due.length+' pendientes</strong><p class="muted smalltext">Importe actual: '+esc(value(r.amount))+'</p></div>'+(due.length?'<div class="due-list">'+due.slice(0,100).map(d=>'<div class="due-row rule-review-row"><div class="list-main"><strong>'+esc(formatDate(d.date))+'</strong><small>'+esc(value(C.occurrenceTerms(r,d.date).amount)+' · '+routeText(C.occurrenceTerms(r,d.date)))+' · '+esc(d.duplicate?'Posible duplicado · comprueba el historial':'Vencimiento pendiente')+'</small></div><div class="actions rule-review-actions">'+btn('Registrar','rec-one:'+r.id+':'+d.date,'check','primary small')+btn('Editar','rec-edit-one:'+r.id+':'+d.date,'edit','small')+btn('Omitir','rec-skip:'+r.id+':'+d.date,'','small')+'</div></div>').join('')+'</div>':'<p class="muted">No hay vencimientos pendientes.</p>')+(due.length>100?'<p class="noted">Se muestran los primeros 100. Puedes registrar juntos los vencimientos sin coincidencias.</p>':'')+'<p class="form-hint">Edita un vencimiento si el importe ha cambiado. Solo se modificará ese movimiento; la regla seguirá igual. Si ya lo registraste, omítelo.</p>',async()=>{if(normal){let n=0;await change(x=>{n=C.applyRecurring(x,id)},'');toast(n+' movimientos registrados')}},normal?'Registrar '+normal+' sin coincidencia':'Cerrar','rule-review-dialog');
}
function reviewRemaining(id){const r=rules().find(x=>x.id===id);if(!r||!dueInfo(r).due.length)return false;reviewRule(id);return true}
function editRecurringOccurrence(id,date){
 const r=rules().find(x=>x.id===id);
 if(!r||!dueInfo(r).due.some(x=>x.date===date)){toast('Este vencimiento ya no está pendiente.');return}
 const terms=C.occurrenceTerms(r,date);
 const duplicateCopy='Existe un movimiento con la misma fecha, cuenta e importe. Confirma la coincidencia solo si son dos operaciones diferentes.';
 const f=modal('Editar vencimiento','<div class="occurrence-context"><div><small>'+esc(C.moves[terms.type])+' · '+esc(formatDate(date))+'</small><strong>'+esc(terms.description)+'</strong><span>'+esc(routeText(terms))+'</span></div><div class="occurrence-original"><small>Previsto</small><strong>'+esc(value(terms.amount))+'</strong></div></div><div class="form-grid occurrence-form">'+field('Importe real (€)',amount('amount',terms.amount,'required '+(terms.type==='adjustment'?'':'min="0.01"')),true)+field('Concepto',input('description',terms.description,'text','required maxlength="160"'),true)+field('Notas (opcional)',textArea('notes',terms.notes),true)+'</div><div class="occurrence-warning" id="occurrence-warning" hidden><p>'+esc(duplicateCopy)+'</p><label class="save-template"><input type="checkbox" name="confirmDuplicate"><span>Confirmo que es un movimiento distinto</span></label></div><p class="form-hint">Se registra únicamente este vencimiento. No se modifica la regla, su importe previsto ni las fechas de los demás meses.</p><div class="occurrence-back">'+btn('Volver a vencimientos','rec-back:'+id,'left','small ghost')+'</div>',async d=>{
  const overrides={amount:C.cents(d.amount),description:requireText(d.description),notes:d.notes||''};
  let recorded=false;
  await change(x=>{recorded=C.applyRecurringDate(x,id,date,d.confirmDuplicate==='on',C.today(),overrides)},'');
  toast(recorded?'Vencimiento editado y registrado':'El vencimiento ya estaba resuelto');
 },'Registrar importe real','rule-occurrence-dialog',()=>reviewRemaining(id));
 const refresh=()=>{
  const warning=f.querySelector('#occurrence-warning'),check=f.elements.confirmDuplicate;
  if(!warning||!check)return;
  check.checked=false;
  try{const p=C.previewRecurringDate(s,id,date,{amount:C.cents(f.elements.amount.value)});warning.hidden=!p.duplicate;check.disabled=!p.duplicate}catch{warning.hidden=true;check.disabled=true}
 };
 f.addEventListener('input',e=>{if(e.target.name==='amount')refresh()});
 refresh();
}
function ruleHistory(id){const r=rules().find(x=>x.id===id);if(!r)return;const tx=s.transactions.filter(t=>t.origin==='recurring'&&t.originId===id) .reverse().sort(C.compareTransactions);modal('Historial · '+r.description,'<div class="review-summary"><strong>'+tx.length+' registrados</strong><p class="muted smalltext">'+(r.skipped||[]).length+' omitidos</p></div>'+(tx.length?'<div class="rule-history-list">'+tx.slice(0,100).map(txRow).join('')+'</div>':'<p class="muted">Todavía no hay movimientos generados.</p>')+(tx.length>100?'<p class="noted">Últimos 100 movimientos.</p>':'')+(r.skipped?.length?'<h3 class="section-title">Fechas omitidas</h3><div class="chips">'+r.skipped.slice(-30).reverse().map(d=>'<span class="tag">'+esc(formatDate(d))+'</span>').join('')+'</div>':''),async()=>{},'Cerrar','rule-history-dialog')}
function forecastCard(a){
 const f=C.creditForecast(s,a.id);if(!f.cards.length)return '';
 return '<div class="credit-forecast"><div class="forecast-heading">'+ico('card')+'<strong>Previsión de cargo</strong></div><div class="forecast-figures"><div><small>Crédito pendiente</small><b>'+esc(value(f.pending))+'</b></div><div><small>Saldo tras cargo</small><b class="'+status(f.projected)+'">'+esc(value(f.projected))+'</b></div></div><details class="forecast-details"><summary>Tarjetas y fechas de cargo</summary>'+f.cards.map(c=>'<div class="forecast-line"><span>'+esc(c.name)+'</span><span>'+esc(c.date?formatDate(c.date):'Sin fecha prevista')+'</span><strong>'+esc(value(c.amount))+'</strong></div>').join('')+'<small>Estimación si se liquida el crédito pendiente íntegro.</small></details></div>';
}
let detailAccount='',detailPeriod='month',detailMonth=C.monthNow(),detailFilter={q:'',type:'',category:'',from:'',to:''},detailLimit=80;
function openAccount(id){if(!C.accountList(s).some(a=>a.id===id)&&!s.cards.some(c=>c.id===id))return;detailAccount=id;detailPeriod='month';detailMonth=C.monthNow();detailFilter={q:'',type:'',category:'',from:'',to:''};detailLimit=80;page='accounts';drawer=false;render();window.scrollTo({top:0,behavior:'instant'})}
function accountRange(){
 if(detailPeriod==='all')return {from:'0001-01-01',to:C.today()};
 if(detailPeriod==='custom')return {from:detailFilter.from||'0001-01-01',to:detailFilter.to||C.today()};
 if(detailPeriod==='year')return {from:detailMonth.slice(0,4)+'-01-01',to:detailMonth.slice(0,4)+'-12-31'};
 return {from:detailMonth+'-01',to:C.monthEnd(detailMonth)};
}
function accountDetailRows(id,filtered=false){
 const range=accountRange(),rows=S.accountTransactions(s,id).filter(t=>t.date>=range.from&&t.date<=range.to);
 if(detailFilter.category&&!s.categories.includes(detailFilter.category))detailFilter.category='';
 return C.sortTransactions(rows.filter(t=>!filtered||((!detailFilter.type||C.transactionKind(t)===detailFilter.type)&&(!detailFilter.category||t.category===detailFilter.category)&&(!detailFilter.q||[t.description,t.category,t.notes,routeText(t)].some(v=>S.normalizeConcept(v).includes(S.normalizeConcept(detailFilter.q)))))));
}
const detailImpact=(t,id)=>s.cards.some(c=>c.id===id&&c.type==='debit')?-t.amount:S.impact(t,id);
function accountExpenseSummary(id,range){
 const scoped=S.accountTransactions(s,id),byId=new Set(scoped.map(t=>t.id)),groups=(s.sharedExpenses||[]).filter(g=>byId.has(g.txId)),periodTx=scoped.filter(t=>t.date>=range.from&&t.date<=range.to);
 let income=0,expense=0;const categories=Object.create(null),add=(c,n)=>{expense+=n;categories[c]=(categories[c]||0)+n};
 for(const t of periodTx){if(t.type==='income'&&t.origin!=='shared-refund')income+=t.amount;if(t.type==='expense'){const g=groups.find(g=>g.txId===t.id);add(t.category,g?t.amount-C.sum(g.parts,p=>p.amount):t.amount)}}
 for(const g of groups){const tx=C.sharedSource(s,g);for(const w of g.waivers||[])if(w.date>=range.from&&w.date<=range.to)add(tx.category,w.amount)}
 return {income,expense,categories};
}
function accountBalanceChart(id,card){
 const months=Array.from({length:6},(_,i)=>C.shiftMonth(detailMonth,i-5)),debit=card?.type==='debit',vals=months.map(m=>debit?C.sum(S.accountTransactions(s,id).filter(t=>t.date.startsWith(m)),t=>t.amount):C.balance(s,id,m===C.monthNow()?C.today():C.monthEnd(m))),max=Math.max(1,...vals.map(Math.abs));
 if(s.settings.hide)return '<p class="form-hint">Gráfico oculto por privacidad de importes.</p>';
 return '<div class="detail-chart" style="--chart-color:'+safeColor(card?.color||C.accountIdentity(s.accounts.find(item=>item.id===id)).color)+'" role="img" aria-label="'+(debit?'Compras por mes':'Evolución del saldo al cierre de mes')+'">'+months.map((m,i)=>'<div class="detail-chart-col"><span class="detail-chart-value">'+esc(value(vals[i]))+'</span><div class="detail-chart-track"><i class="'+(vals[i]<0?'negative':'')+'" style="height:'+(vals[i]===0?0:Math.max(1,Math.abs(vals[i])/max*100))+'%"></i></div><small>'+esc(C.monthLabel(m).split(' ')[0].slice(0,3))+'</small></div>').join('')+'</div>';
}
function accountDetail(){
 const id=detailAccount,a=C.accountList(s).find(x=>x.id===id),card=s.cards.find(x=>x.id===id);if(!a&&!card){detailAccount='';return accounts()}
 const debit=card?.type==='debit',credit=card?.type==='credit',name=a?.name||card.name,range=accountRange(),all=accountDetailRows(id),rows=accountDetailRows(id,true),visible=rows.slice(0,detailLimit),stats=accountExpenseSummary(id,range),incoming=C.sum(all,t=>Math.max(0,detailImpact(t,id))),outgoing=C.sum(all,t=>Math.max(0,-detailImpact(t,id))),current=debit?null:C.balance(s,id),recent=(s.statementImports||[]).filter(b=>b.account===id&&!b.reversed&&b.closing!==null).reverse().sort((a,b)=>b.end.localeCompare(a.end))[0],diff=recent?recent.closing-C.balance(s,id,recent.end):null;
 const periodTitle=detailPeriod==='all'?'Todo el historial':detailPeriod==='custom'?'Periodo personalizado':detailPeriod==='year'?detailMonth.slice(0,4):C.monthLabel(detailMonth),categories=Object.entries(stats.categories).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);
 return '<div class="detail-back">'+btn('Todas las cuentas','account-list','left','small ghost')+'</div><section class="account-detail-hero" data-custom="'+(!card&&C.accountIdentity(a).custom)+'" '+(card?'data-finish="'+C.cardFinish(card)+'" ':'')+'style="--detail-accent:'+safeColor(card?.color||C.accountIdentity(a).color)+'"><div class="detail-hero-head">'+(card?'<span class="detail-hero-icon">'+ico('card')+'</span>':accountIdentityMark(a,'detail-brand-mark'))+'<div><h2>'+esc(name)+'</h2><p>'+esc(card?(credit?'Tarjeta de crédito':'Tarjeta de débito')+' · '+C.accountName(s,card.account):a.institution||C.types[a.type])+'</p></div></div><div class="detail-hero-balance"><small>'+esc(debit?'Compras en el periodo':credit?'Crédito dispuesto':'Saldo actual')+'</small><strong>'+esc(value(debit?outgoing:credit?Math.max(0,-current):current))+'</strong></div>'+(credit?'<div class="detail-credit-limit">'+progress(100*Math.max(0,-current)/card.limit)+'<small>Disponible '+esc(value(Math.max(0,card.limit+Math.min(0,current))))+' · Límite '+esc(value(card.limit))+'</small></div>':'')+'<div class="detail-hero-actions">'+btn('Nuevo movimiento','account-tx:'+id,'plus','small')+(card?btn('Editar tarjeta','card-edit:'+id,'edit','small'):btn('Editar cuenta','account-edit:'+id,'edit','small'))+(!debit&&S.statementAccount(s,id)?btn('Importar extracto','statement-import:'+id,'download','small primary'):'')+btn('Exportar CSV','account-csv:'+id,'download','small')+(!debit?btn('Ajustar saldo','adjust:'+id,'swap','small'):'')+'</div></section>'+(!card?'<div class="panel account-detail-spark">'+accountSpark(a)+'</div>':'')+
 (recent&&(!diff||recent.dismissedDiff!==diff)?'<div class="statement-reconcile '+(diff?'mismatch':'matched')+'"><span class="list-icon">'+ico(diff?'help':'check')+'</span><div><strong>'+esc(diff?'Diferencia con último extracto':'Saldo conciliado con último extracto')+'</strong><small>'+esc(formatDate(recent.end)+' · Extracto '+value(recent.closing)+' · MONEDERO '+value(C.balance(s,id,recent.end)))+'</small></div><b>'+esc(diff?signed(diff):'✓')+'</b>'+(diff?iconBtn('close','dismiss-diff:'+recent.id,'Ocultar diferencia'):'')+'</div>':'')+
 '<div class="detail-period"><div class="period-tabs">'+[['month','Mes'],['year','Año'],['all','Todo'],['custom','Intervalo']].map(([key,title])=>'<button data-action="detail-period:'+key+'" aria-pressed="'+(detailPeriod===key)+'">'+title+'</button>').join('')+'</div>'+(['month','year'].includes(detailPeriod)?periodNav('account',detailMonth,detailPeriod==='year','account-prev','account-next'):'')+(detailPeriod==='custom'?'<div class="detail-date-range">'+field('Desde',input('from',detailFilter.from,'date','data-account-filter="from"'))+field('Hasta',input('to',detailFilter.to,'date','data-account-filter="to"'))+'</div>':'')+'</div>'+
 (range.from>range.to?'<p class="range-error" role="alert">La fecha inicial debe ser anterior o igual a la final.</p>':'')+
 '<div class="metrics detail-metrics">'+metric('Abonos en cuenta',value(incoming),'down','Incluye traspasos')+metric('Cargos en cuenta',value(outgoing),'up','Incluye traspasos')+metric('Ingresos reales',value(stats.income),'wallet','Sin reembolsos')+metric('Gasto personal',value(stats.expense),'pie','Sin traspasos')+'</div>'+
 '<div class="dashboard-grid detail-dashboard">'+section(debit?'Compras por mes':'Evolución del saldo',accountBalanceChart(id,card),'','','Últimos 6 meses')+section('Gasto por categoría',categories.length?categories.slice(0,8).map(([cat,n])=>'<div class="detail-category"><div><span>'+esc(cat)+'</span><b>'+esc(value(n))+'</b></div>'+(s.settings.hide?'':progress(100*n/Math.max(1,stats.expense)))+'</div>').join(''):emptyState('Sin gastos','No hay gasto personal en este periodo.'))+'</div>'+
 '<section class="panel detail-history"><div class="panel-head"><div><h2>Movimientos de '+esc(name)+'</h2><p>'+rows.length+' movimientos · '+esc(periodTitle)+'</p></div>'+(!debit&&S.statementAccount(s,id)?btn('Extractos','statement-history:'+id,'list','small'):'')+'</div><div class="detail-filters"><input aria-label="Buscar movimientos de cuenta" placeholder="Buscar concepto..." data-account-filter="q" value="'+esc(detailFilter.q)+'"><select aria-label="Tipo" data-account-filter="type">'+opt([['','Todos los tipos'],...Object.entries(C.transactionKinds)],detailFilter.type)+'</select><select aria-label="Categoría" data-account-filter="category">'+opt([['','Todas las categorías'],...C.orderedCategories(s).map(c=>[c,c])],detailFilter.category)+'</select></div>'+
 (visible.length?'<div class="detail-tx-list">'+visible.map(t=>{const amount=detailImpact(t,id);return '<article class="detail-tx"><span class="list-icon">'+ico(movementIcon(t.type))+'</span><div class="detail-tx-info"><strong>'+esc(t.description)+'</strong><small>'+esc(txDate(t)+' · '+txLabel(t)+(t.category?' · '+t.category:''))+'</small>'+(t.type==='transfer'||t.card&&t.card!==id?'<small>'+esc(routeText(t))+'</small>':'')+'</div><strong class="detail-tx-amount '+(amount>0?'good':'')+'">'+esc(signed(amount))+'</strong><div class="detail-tx-actions">'+txActions(t,true)+'</div></article>'}).join('')+'</div>':emptyState('Sin movimientos','No hay operaciones para estos filtros.','account-tx:'+id,'Registrar movimiento'))+
 (visible.length<rows.length?'<div class="load-more">'+btn('Mostrar más','account-more','list','small')+'</div>':'')+'</section>';
}
async function accountCSV(id){
 const range=accountRange();if(range.from>range.to){toast('La fecha inicial debe ser anterior o igual a la final.');return}
 const rows=accountDetailRows(id,true),cell=x=>'"'+(typeof x==='string'&&/^[\s]*[=+@-]/.test(x)?"'"+x:String(x??'')).replace(/"/g,'""')+'"',amountCell=n=>'"'+C.moneyText(n,false)+'"';
 const content=['Fecha operación;Hora;Concepto;Tipo;Categoría;Importe EUR;Notas',...rows.map(t=>[cell(formatDate(t.date)),cell(t.time||""),cell(t.description),cell(txLabel(t)),cell(t.category),amountCell(detailImpact(t,id)),cell(t.notes)].join(';'))].join('\r\n');
 if(await download('MONEDERO-cuenta-'+C.today()+'.csv','\uFEFF'+content,'text/csv;charset=utf-8'))toast('Extracto CSV preparado');
}
function statementImport(id=''){
 const eligible=C.accountList(s).filter(a=>a.id===id&&S.statementAccount(s,a.id));if(!eligible.length){accountForm();toast('Primero crea la cuenta o tarjeta.');return}
 let report=null,account=id;
 modal('Importar extracto bancario','<div class="statement-intro"><span class="statement-intro-icon">'+ico('download')+'</span><div><strong>Importación privada</strong><small>El archivo se analiza en tu dispositivo. Nada se guarda hasta que confirmes.</small></div></div><div class="form-grid">'+field('Cuenta o tarjeta de destino',select('account',opt(eligible.map(a=>[a.id,a.name+' · '+C.types[a.type]]),id),'required'),true)+field('Extracto XLS, XLSX o CSV','<input required type="file" name="statement" accept=".xls,.xlsx,.csv,.tsv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv">',true)+'</div><div class="statement-help"><h3>Formatos compatibles</h3><p>Extractos Santander de cuenta y crédito; Excel o CSV con columnas reconocibles de fecha, concepto e importe. Máximo 15 MB y 5.000 movimientos.</p><p>No se importan números completos de tarjeta, IBAN de cabecera ni datos del titular. Revisa las coincidencias y el saldo antes de guardar.</p></div>',async(d,f)=>{
  const file=f.elements.statement.files[0];if(!file||file.size>15*1024*1024)throw Error('Selecciona un archivo de hasta 15 MB.');
  account=id;report=await R.inspectStatement(await file.arrayBuffer(),file.name);S.previewStatement(s,account,report);
 },'Analizar extracto','statement-dialog',()=>{statementPreview(account,report);return true});
}
function statementPreview(account,report){
 const plan=S.previewStatement(s,account,report),choices=Object.fromEntries(plan.entries.map(r=>[r.rowId,{action:r.choice,category:r.category,remember:false}]));let pageIndex=0,mode='all',query='',savedBatch=null;const perPage=30;
 const f=modal('Revisar extracto','<div class="statement-preview-top"><div><span class="tag">'+esc(report.format)+'</span><h3>'+esc(C.accountName(s,account))+'</h3><small>'+esc(formatDate(report.start)+' — '+formatDate(report.end))+'</small></div><strong>'+plan.entries.length+' movimientos</strong></div>'+(report.skipped?'<p class="form-hint">'+report.skipped+' filas de resumen o importe cero se han omitido.</p>':'')+'<div class="statement-counts"><div><small>Nuevos</small><b>'+plan.counts.new+'</b></div><div><small>Coincidencias</small><b>'+plan.counts.match+'</b></div><div><small>Ya importados</small><b>'+plan.counts.known+'</b></div><div><small>Por revisar</small><b class="'+(plan.counts.review?'bad':'')+'">'+plan.counts.review+'</b></div></div>'+
 (report.balanceState==='verified'?'<div class="statement-balance-box"><div><small>Saldo inicial del extracto</small><strong>'+esc(value(report.opening))+'</strong></div><div><small>Saldo bancario final</small><strong>'+esc(value(report.closing))+'</strong></div><div><small>Saldo previsto MONEDERO</small><strong id="statement-projected">—</strong></div><div><small>Diferencia</small><strong id="statement-difference">—</strong></div><p>El saldo inicial no se cambia automáticamente. Si no cuadra, revisa los movimientos existentes o realiza un ajuste explícito desde la cuenta.</p></div>':'<div class="statement-warning">'+ico('help')+'<span>'+esc(report.balanceState==='inconsistent'?'Las filas no forman una secuencia de saldos coherente. No se puede verificar el cierre.':'El archivo no contiene un saldo acumulado verificable.')+'</span></div>')+
 '<div class="statement-controls"><select aria-label="Mostrar filas" data-statement-filter><option value="all">Todos los movimientos</option><option value="review">Por revisar</option><option value="new">Nuevos</option><option value="match">Coincidencias</option><option value="known">Ya importados</option></select><input aria-label="Buscar concepto" placeholder="Buscar concepto..." data-statement-search></div><div id="statement-rows"></div><div id="statement-pages"></div><div class="statement-footer-summary" aria-live="polite" id="statement-selected"></div><p class="form-hint">Las coincidencias dudosas y los movimientos ya importados quedan excluidos por defecto. Confirma los casos de traspasos, abonos y reembolsos antes de guardar. Puedes volver a importar las filas omitidas más adelante.</p>',async()=>{
  await change(x=>{savedBatch=S.commitStatement(x,account,report,choices)},'Extracto conciliado');
 },'Confirmar importación','statement-dialog statement-review-dialog',()=>{openAccount(account);statementResult(savedBatch);return true});
 const rowView=r=>{
  const c=choices[r.rowId],kind={new:'Nuevo',match:'Coincidencia',known:'Ya importado',review:'Por revisar'}[r.status];
  return '<article class="statement-row statement-'+r.status+'" data-statement-row="'+r.rowId+'"><div class="statement-row-top"><div><span class="tag statement-tag">'+kind+'</span><strong>'+esc(r.description)+'</strong><small>'+esc(formatDate(r.date)+(r.valueDate&&r.valueDate!==r.date?' · Valor '+formatDate(r.valueDate):''))+'</small></div><b class="'+(r.amount>0?'good':'')+'">'+esc(signed(r.amount))+'</b></div>'+(r.reason?'<p class="statement-row-reason">'+esc(r.reason)+'</p>':'')+field('Acción',select('action-'+r.rowId,opt(r.options.map(o=>[o.value,s.settings.hide?o.label.replace(/[\d.,]+\s*€/g,'•••••'):o.label]),c.action),'data-statement-action="'+r.rowId+'"'),true)+(c.action==='new'?'<div class="statement-classify">'+field('Categoría',select('category-'+r.rowId,catOptions(c.category),'data-statement-category="'+r.rowId+'"'),true)+(S.statementAccount(s,account)?.type==='credit'&&r.amount>0?'':'<label class="statement-remember"><input type="checkbox" data-statement-remember="'+r.rowId+'" '+(c.remember?'checked':'')+'> Recordar esta clasificación</label>')+'</div>':'')+'</article>';
 };
 function selectionStats(){
  const selected=Object.values(choices).filter(v=>v.action!=='skip').length,created=Object.values(choices).filter(v=>v.action!=='skip'&&!v.action.startsWith('link:')&&!v.action.startsWith('pair:')).length,linked=selected-created;
  f.querySelector('#statement-selected').textContent=selected+' seleccionados · '+created+' nuevos registros · '+linked+' conciliados';
  if(report.balanceState==='verified'){const v=S.projectedStatement(s,account,report,choices);f.querySelector('#statement-projected').textContent=value(v.calculated);const d=f.querySelector('#statement-difference');d.textContent=signed(v.difference);d.classList.toggle('bad',!!v.difference);d.classList.toggle('good',!v.difference)}
  f.querySelector('[type=submit]').disabled=!selected;
 }
 function draw(){
  const rows=plan.entries.filter(r=>(mode==='all'||r.status===mode)&&(!query||S.normalizeConcept(r.description).includes(S.normalizeConcept(query))));
  const max=Math.max(0,Math.ceil(rows.length/perPage)-1);pageIndex=Math.min(max,pageIndex);f.querySelector('#statement-rows').innerHTML=rows.slice(pageIndex*perPage,(pageIndex+1)*perPage).map(rowView).join('')||'<p class="form-hint">No hay filas con este filtro.</p>';
  f.querySelector('#statement-pages').innerHTML=rows.length>perPage?'<div class="statement-pagination"><button type="button" class="button small" data-statement-page="-1" '+(!pageIndex?'disabled':'')+'>'+ico('left')+' Anterior</button><small> '+(pageIndex+1)+' / '+(max+1)+' </small><button type="button" class="button small" data-statement-page="1" '+(pageIndex===max?'disabled':'')+'>Siguiente '+ico('right')+'</button></div>':'';
  selectionStats();
 }
 f.addEventListener('change',e=>{const el=e.target;if(el.dataset.statementAction!==undefined){choices[el.dataset.statementAction].action=el.value;const article=el.closest('[data-statement-row]');article.outerHTML=rowView(plan.entries.find(r=>r.rowId===el.dataset.statementAction));selectionStats()}else if(el.dataset.statementCategory!==undefined){choices[el.dataset.statementCategory].category=el.value;selectionStats()}else if(el.dataset.statementRemember!==undefined){choices[el.dataset.statementRemember].remember=el.checked}else if(el.matches('[data-statement-filter]')){mode=el.value;pageIndex=0;draw()}});
 f.addEventListener('input',e=>{if(e.target.matches('[data-statement-search]')){query=e.target.value;pageIndex=0;draw()}});
 f.addEventListener('click',e=>{const b=e.target.closest('[data-statement-page]');if(b){pageIndex+=Number(b.dataset.statementPage);draw();f.querySelector('#statement-rows').scrollIntoView?.({block:'start',behavior:'smooth'})}});
 draw();
}
function statementResult(batch){
 if(!batch)return;const diff=batch.closing===null?null:batch.closing-batch.calculated;
 modal('Importación completada','<div class="statement-result"><span class="statement-result-icon">'+ico('check')+'</span><h3>'+batch.entries.length+' operaciones conciliadas</h3><p>'+batch.entries.filter(e=>e.created).length+' registros nuevos · '+batch.skipped+' filas omitidas</p>'+(diff===null?'<p>No había saldo bancario verificable en el extracto.</p>':'<div class="statement-balance-box"><div><small>Saldo bancario</small><strong>'+esc(value(batch.closing))+'</strong></div><div><small>Saldo en MONEDERO</small><strong>'+esc(value(batch.calculated))+'</strong></div><div><small>Diferencia</small><strong class="'+(diff?'bad':'good')+'">'+esc(signed(diff))+'</strong></div></div>')+'</div>'+btn('Ver historial de extractos','statement-history:'+batch.account,'list','small'),async()=>{},'Cerrar','statement-dialog');
}
function statementHistory(id=''){
 const list=(s.statementImports||[]).filter(b=>!id||b.account===id).slice().reverse();
 modal('Historial de extractos','<div class="statement-history-list">'+(list.length?list.map(b=>'<article class="statement-history-item"><div class="schedule-head"><span class="list-icon">'+ico(b.reversed?'repeat':'list')+'</span><div class="list-main"><strong>'+esc(C.accountName(s,b.account))+' · '+esc(b.format)+'</strong><small>'+esc(formatDate(b.start)+' — '+formatDate(b.end))+'</small></div><span class="tag">'+(b.reversed?'Revertido':'Conciliado')+'</span></div><div class="statement-history-info"><span>'+b.entries.length+' operaciones · '+b.skipped+' omitidas</span><span>'+esc(formatDate(b.createdAt))+'</span></div>'+(b.closing!==null?'<small class="muted">Saldo del extracto: '+esc(value(b.closing))+'</small>':'')+btn('Ver operaciones','statement-batch:'+b.id,'list','small')+(b.reversed?'<p class="form-hint">'+(b.result?.removed||0)+' eliminados · '+(b.result?.restored||0)+' restaurados · '+(b.result?.retained||0)+' conservados</p>':btn('Revertir importación','statement-undo:'+b.id,'repeat','small danger'))+'</article>').join(''):'<p class="form-hint">Todavía no hay extractos importados.</p>')+'</div><div class="shared-detail-actions">'+(id?btn('Importar extracto','statement-import:'+id,'download','primary small'):'')+btn('Reglas de categorías','statement-rules','settings','small')+'</div><p class="form-hint">Revertir elimina solo movimientos creados por ese extracto y sin cambios posteriores. Se conservan los movimientos ya existentes, editados o conciliados en otro extracto. Las reglas de categorías se conservan.</p>',async()=>{},'Cerrar','statement-dialog');
}
function statementBatch(id,offset=0){
 const b=(s.statementImports||[]).find(x=>x.id===id);if(!b)return;const entries=b.entries.slice(offset,offset+60);
 const rows=entries.map(e=>{const t=s.transactions.find(x=>x.id===e.txId);return '<div class="shared-person"><span class="list-icon">'+ico(e.amount>0?'down':'up')+'</span><div class="list-main"><strong>'+esc(t?.description||'Movimiento ya no disponible')+'</strong><small>'+esc(formatDate(e.date)+' · '+({new:'Nuevo',link:'Vinculado',transfer:'Traspaso',pair:'Conciliación',shared:'Reembolso',payroll:'Nómina',rule:'Regla'}[e.action]||'Registro'))+'</small></div><b>'+esc(signed(e.amount))+'</b></div>'}).join('');
 modal('Operaciones del extracto','<p class="form-hint">'+esc(C.accountName(s,b.account)+' · '+formatDate(b.start)+' — '+formatDate(b.end))+'</p>'+rows+'<div class="statement-pagination">'+btn('Anterior','statement-batch:'+id+':'+Math.max(0,offset-60),'left','small',offset?'':'disabled')+'<small>'+Math.min(offset+entries.length,b.entries.length)+' de '+b.entries.length+'</small>'+btn('Siguiente','statement-batch:'+id+':'+(offset+60),'right','small',offset+60>=b.entries.length?'disabled':'')+'</div>'+btn('Volver a extractos','statement-history:'+b.account,'list','small'),async()=>{},'Cerrar','statement-dialog');
}
function statementRules(){
 const list=(s.statementRules||[]).slice().sort((a,b)=>a.pattern.localeCompare(b.pattern,'es'));
 modal('Reglas de categorización','<div class="statement-history-list">'+(list.length?list.map(r=>'<div class="shared-person"><span class="list-icon">'+ico('pie')+'</span><div class="list-main"><strong>'+esc(r.pattern)+'</strong><small>'+esc(C.moves[r.type]+' · '+r.category)+'</small></div>'+iconBtn('edit','statement-rule-edit:'+r.id,'Editar regla','small')+iconBtn('trash','statement-rule-delete:'+r.id,'Eliminar regla','small danger')+'</div>').join(''):'<p class="form-hint">No hay reglas aprendidas. Puedes guardarlas al confirmar un movimiento o crearlas aquí.</p>')+'</div>'+btn('Nueva regla','statement-rule-new','plus','primary small'),async()=>{},'Cerrar','statement-dialog');
}
function statementRuleForm(id=''){
 const r=(s.statementRules||[]).find(x=>x.id===id);modal(r?'Editar regla de categoría':'Nueva regla de categoría','<div class="form-grid">'+field('Texto que contiene el concepto',input('pattern',r?.pattern,'text','required maxlength="100"'),true)+field('Tipo de movimiento',select('type',opt([['expense','Gasto'],['income','Ingreso']],r?.type||'expense')))+field('Categoría',select('category',catOptions(r?.category||'Otros')))+'<p class="form-hint full">La regla se aplica como propuesta, nunca cambia movimientos históricos automáticamente.</p></div>',async d=>{await change(x=>S.saveStatementRule(x,d.pattern,d.category,d.type,id),'Regla guardada')},'Guardar','statement-dialog',()=>{statementRules();return true});
}

function cardFace(c,interactive=false){
 const account=s.accounts.find(a=>a.id===c.account);
 const last=/^[0-9]{4}$/.test(c.last4||'')?c.last4:'••••';
 const institution=account?.institution?.trim()||'';
 const label=account?.name||'Cuenta de cargo';
 return '<div class="card-surface" data-finish="'+C.cardFinish(c)+'" style="--card-color:'+safeColor(c.color)+'">'+
  '<div class="card-brand"><strong>'+esc(c.name?.trim()||'Mi tarjeta')+'</strong><span>'+(c.type==='credit'?'Crédito':'Débito')+'</span>'+ (interactive?iconBtn('more','account-options:'+c.id,'Opciones de tarjeta','ghost'):'')+'</div>'+
  '<div class="card-emv" aria-hidden="true"><i></i></div>'+
  '<div class="card-digits">•••• <b>'+esc(last)+'</b></div>'+
  '<div class="card-issuer">'+esc(institution&&institution!==label?institution+' · '+label:label)+'</div></div>';
}
const railPositions=new Map();
function rail(key,items){
 return '<div class="wallet-strip"><div class="wallet-rail" data-rail="'+key+'">'+items.join('')+'</div>'+(items.length>1?'<div class="rail-nav">'+iconBtn('left','rail:'+key+':-1','Anterior')+'<span aria-live="polite">1 / '+items.length+'</span>'+iconBtn('right','rail:'+key+':1','Siguiente')+'</div>':'')+'</div>';
}
function setupRails(){
 for(const el of $$('[data-rail]')){
  const nav=el.nextElementSibling;if(!nav)continue;
  const step=()=>el.children[1].offsetLeft-el.children[0].offsetLeft;
  el.onscroll=()=>{
   const at=Math.round(el.scrollLeft/(step()||1));
   railPositions.set(el.dataset.rail,at);
   nav.style?.setProperty('--rail-at',(100*at/(el.children.length-1))+'%');nav.querySelector('span').textContent=(at+1)+' / '+el.children.length;
   nav.firstElementChild.disabled=el.scrollLeft<=1;
   nav.lastElementChild.disabled=el.scrollLeft+el.clientWidth>=el.scrollWidth-1;
  };
  el.scrollLeft=(railPositions.get(el.dataset.rail)||0)*step();el.onscroll();
 }
}
function paymentCard(c){
 const credit=c.type==='credit',debt=credit?Math.max(0,-C.balance(s,c.id)):0;
 return '<article class="payment-tile account-selectable" tabindex="0" data-action="account-open:'+esc(c.id)+'">'+cardFace(c,true)+
  '<div class="payment-info">'+(credit?'<div class="payment-usage"><span>Dispuesto '+esc(value(debt))+'</span><span>Límite '+esc(value(c.limit))+'</span></div>'+progress(100*debt/c.limit)+'<div class="payment-free">Disponible <strong>'+esc(value(Math.max(0,c.limit-debt)))+'</strong></div>'+(debt&&C.nextChargeDate(c.chargeDay)?'<small>Cargo estimado · '+esc(formatDate(C.nextChargeDate(c.chargeDay)))+'</small>':''):'')+
  (credit&&debt?'<div class="payment-free"><span>Saldo tras liquidar esta tarjeta</span><strong>'+esc(value(C.balance(s,c.account)-debt))+'</strong></div>':'')+'</div></article>';
}
function designPicker(card){
 const finish=card?C.cardFinish(card):'graphite';
 return '<div class="full card-design"><div data-card-preview>'+cardFace(card||{finish})+'</div>'+
  '<fieldset class="finish-set"><legend>Acabado</legend><div class="finish-grid">'+Object.entries(C.finishes).map(([id,name])=>
   '<label><input type="radio" name="finish" value="'+id+'" '+(finish===id?'checked':'')+'><span class="finish-sample" data-finish="'+id+'">'+ico('check')+'</span><span>'+esc(name)+'</span></label>').join('')+'</div></fieldset>'+
   '<div data-custom-color>'+field('Color personalizado',color(card?.color),true)+'</div>'+
   '<label class="match-bank" hidden><input type="checkbox" name="matchBank"><span></span></label></div>';
}
function bindCardPreview(f,c){
 const el=f.elements;
 if(!el.finish)return;
 const match=f.querySelector('.match-bank');
 function refresh(event){
  const card={id:c?.id,account:el.account.value,type:el.type.value,finish:el.finish.value,name:el.name.value,last4:el.last4.value,color:el.color.value};
  f.querySelector('[data-card-preview]').innerHTML=cardFace(card);
  f.querySelector('[data-custom-color]').hidden=card.finish!=='custom';
  f.querySelector('.finish-grid').style.setProperty('--card-color',safeColor(card.color));
  const others=C.institutionPeers(s,card).length;
  if(!others||event?.target===el.account)el.matchBank.checked=false;
  match.hidden=!others;
  if(others){
   const bank=s.accounts.find(a=>a.id===card.account).institution.trim();
   match.querySelector('span').textContent='Aplicar también '+(others===1?'a la otra tarjeta':'a las otras '+others+' tarjetas')+' de '+bank;
  }
 }
 f.addEventListener('input',refresh);f.addEventListener('change',refresh);refresh();
}

function accountIdentityMark(a,extra=''){
 const ident=C.accountIdentity(a),useInitials=ident.initials&&!ident.custom;
 return '<span class="account-brand-mark '+(ident.logo.startsWith('./assets/banks/')&&!['n26','caixabank','revolut'].includes(ident.key)?'wordmark ':'')+extra+'" style="--account-brand:'+safeColor(ident.color)+'" aria-hidden="true">'+(ident.logo?'<img src="'+esc(ident.logo)+'" alt="" width="42" height="42" draggable="false">':useInitials?'<span class="account-brand-initials">'+esc(ident.initials)+'</span>':ico(a.type==='credit'||a.type==='debt'?'card':a.type==='investment'?'trend':a.type==='cash'?'wallet':'bank'))+'</span>';
}
function accountSpark(a){
 if(s.settings.hide)return '<div class="account-spark account-spark-private"><span>Últimos 30 días</span><small>Oculto por privacidad</small></div>';
 const series=C.accountBalanceSeries(s,a.id,31),vals=series.map(x=>x.balance),min=Math.min(...vals),max=Math.max(...vals),span=max-min||1,change=vals.at(-1)-vals[0];
 const pts=vals.map((n,i)=>[4+i*232/(vals.length-1),max===min?26:44-(n-min)/span*36]),path=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),end=pts.at(-1);
 return '<div class="account-spark" style="--account-brand:'+safeColor(C.accountIdentity(a).color)+'"><div class="account-spark-label"><span>Últimos 30 días</span><strong class="'+(change>0?'good':change<0?'bad':'muted')+'">'+esc(signed(change))+'</strong></div><svg viewBox="0 0 240 52" preserveAspectRatio="none" role="img" aria-label="'+esc('Evolución del saldo de '+formatDate(series[0].date)+' a '+formatDate(series.at(-1).date)+': de '+value(vals[0])+' a '+value(vals.at(-1)))+'"><path class="spark-area" d="'+path+' L236 51 L4 51 Z"/><path class="spark-line" d="'+path+'"/><circle class="spark-point" cx="'+end[0]+'" cy="'+end[1]+'" r="3"/></svg><div class="account-spark-dates"><span>'+esc(formatDate(series[0].date))+'</span><span>Hoy</span></div></div>';
}
function accountTile(a){
 const ident=C.accountIdentity(a),forecast=forecastCard(a);
 return '<article class="account-card account-selectable account-branded" tabindex="0" data-custom="'+ident.custom+'" style="--account-brand:'+safeColor(ident.color)+'" data-action="account-open:'+esc(a.id)+'"><div class="head">'+accountIdentityMark(a)+'<div><h3>'+esc(a.name)+'</h3><span class="tiny muted">'+esc(a.institution||C.types[a.type])+'</span></div><div class="account-head-actions">'+btn('', 'account-favorite:'+a.id,'star','iconbtn ghost '+(a.favorite?'favorite-active':''),'aria-label="'+(a.favorite?'Quitar de favoritas':'Marcar favorita')+'" aria-pressed="'+!!a.favorite+'"')+iconBtn('more','account-options:'+a.id,'Opciones de cuenta','ghost')+'</div></div><div class="account-balance-label">Saldo actual</div><div class="amount">'+esc(value(C.balance(s,a.id)))+'</div><span class="tag">'+esc(C.types[a.type])+'</span>'+accountSpark(a)+(forecast?'<details class="forecast-details mini-forecast"><summary>Previsión de cargo</summary>'+forecast+'</details>':'')+'</article>';
}
async function localAccountLogo(file){
 if(!file?.size||file.size>2*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Selecciona una imagen PNG, JPG o WebP de hasta 2 MB.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('No se puede leer la imagen.'));img.src=url});
 const canvas=document.createElement('canvas'),ratio=Math.min(1,256/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 const data=canvas.toDataURL('image/png');if(!C.validAccountLogo(data))throw Error('La imagen no es válida.');return data;
 }finally{URL.revokeObjectURL(url)}
}
function accounts(){if(detailAccount)return accountDetail();const w=C.wealth(s),totalCredit=C.sum(s.cards.filter(c=>c.type==='credit'),c=>Math.max(0,-C.balance(s,c.id)));
 return '<details class="wallet-totals"><summary>Resumen patrimonial</summary><div class="metrics">'+metric('Patrimonio',value(w.net),'wallet')+metric('Activos',value(w.assets),'bank')+metric('Deudas',value(w.debts),'card')+metric('Crédito dispuesto',value(totalCredit),'card')+'</div>'+(C.sharedOutstanding(s)?'<div class="receivable-note"><span class="list-icon">'+ico('users')+'</span><div><strong>Pendiente de recibir '+esc(value(C.sharedOutstanding(s)))+'</strong><small>Incluido en activos, no disponible en las cuentas.</small></div>'+btn('Ver reparto','move-tab:shared','','small')+'</div>':'')+'</details><div class="panel-head wallet-heading"><h2>Cuentas y activos</h2><div class="actions">'+btn('Añadir cuenta','account-new','plus','primary')+'</div></div>'+(s.accounts.length?rail('accounts',C.favoriteAccounts(s).map(accountTile)):section('Sin cuentas',emptyState('Añade tu primera cuenta','Puedes añadir cuentas corrientes, fondos, depósitos, efectivo o deudas.','account-new')))+
 '<div class="panel-head wallet-heading"><h2>Mis tarjetas</h2>'+btn('Añadir tarjeta','card-new','plus','primary')+'</div>'+(s.cards.length?rail('cards',s.cards.map(paymentCard)):section('Sin tarjetas',emptyState('Añade una tarjeta','Las de débito cargan la cuenta vinculada. Las de crédito generan deuda hasta liquidarlas.','card-new')))+'<p class="noted">No se solicitan números completos, fechas de caducidad ni códigos CVV. El límite de crédito no es patrimonio ni ingreso.</p>';
}
function budgetPace(spent,limit){
 if(month!==C.monthNow()||s.settings.hide)return '';
 const day=Number(C.today().slice(-2)),days=Number(C.monthEnd(month).slice(-2));
 const estimate=Math.round(spent*days/day);
 return '<div class="budget-pace"><span>Previsión a ritmo actual</span><strong class="'+(estimate>limit?'bad':'')+'">'+esc(value(estimate))+'</strong></div>';
}
function budgets(){const v=C.metrics(s,month,asOf()),bs=s.budgets.filter(b=>b.month===month),total=C.sum(bs,b=>b.amount),spent=C.sum(bs,b=>v.categories[b.category]||0);
 return '<div class="metrics">'+metric('Presupuestado',value(total),'target')+metric('Gasto presupuestado',value(spent),'up')+metric('Disponible',value(total-spent),'wallet','Solo categorías presupuestadas',status(total-spent))+metric('Categorías',String(bs.length),'pie')+'</div><div class="panel-head"><h2>Presupuestos de '+esc(C.monthLabel(month))+'</h2><div class="actions">'+btn('Copiar mes anterior','budget-copy','repeat','small')+btn('Nuevo presupuesto','budget-new','plus','primary')+'</div></div>'+(bs.length?'<div class="grid-cards">'+bs.map(b=>{const n=v.categories[b.category]||0;return '<article class="goal-card"><div class="panel-head"><h3>'+esc(b.category)+'</h3><div class="actions">'+iconBtn('edit','budget-edit:'+b.id,'Editar presupuesto','ghost')+iconBtn('trash','budget-del:'+b.id,'Eliminar presupuesto','ghost danger')+'</div></div><div class="amount '+(n>b.amount?'bad':'')+'">'+esc(value(n))+' <span class="tiny muted">/ '+esc(value(b.amount))+'</span></div>'+progress(n/b.amount*100,n>b.amount)+budgetPace(n,b.amount)+'<div class="foot">'+esc(value(Math.abs(b.amount-n)))+' '+(n>b.amount?'por encima del límite':'disponibles')+' · '+pct(n/b.amount*100)+'</div></article>'}).join('')+'</div>':section('Sin presupuestos',emptyState('Controla tus gastos','Asigna un límite mensual a cualquier categoría.','budget-new','Crear presupuesto')));
}
function goalEvolution(g){
 if(s.settings.hide||!g.account)return '';
 const series=C.accountBalanceSeries(s,g.account,31).map(v=>C.goalPortion(s,g,v.balance));
 return '<div class="goal-evolution"><small>Últimos 30 días · '+esc(signed(series.at(-1)-series[0]))+'</small>'+trendStrip(series,'Saldo vinculado')+'</div>';
}
function goals(){return '<div class="panel-head"><h2>Mis objetivos</h2>'+btn('Nuevo objetivo','goal-new','plus','primary')+'</div>'+(s.goals.length?'<div class="grid-cards">'+s.goals.map(g=>{const n=C.goalProgress(s,g),months=C.goalMonths(g,n),project=months===null?'Sin aportación prevista':months===0?'Objetivo alcanzado':months>1200?'Más de 100 años':C.monthLabel(C.shiftMonth(C.monthNow(),months));return '<article class="goal-card" style="--symbol:'+safeColor(g.color)+'"><div class="panel-head"><button type="button" class="goal-symbol" data-action="goal-symbol:'+esc(g.id)+'" aria-label="Personalizar icono de '+esc(g.name)+'">'+ico(goalSymbol(g))+'</button><div class="actions">'+iconBtn('edit','goal-edit:'+g.id,'Editar objetivo','ghost')+iconBtn('trash','goal-del:'+g.id,'Eliminar objetivo','ghost danger')+'</div></div><h3>'+esc(g.name)+'</h3><div class="amount">'+esc(value(n))+' <span class="tiny muted">/ '+esc(value(g.target))+'</span></div>'+progress(n/g.target*100)+goalEvolution(g)+'<div class="foot"><strong>'+pct(Math.min(100,n/g.target*100))+'</strong> · '+esc(value(Math.max(0,g.target-n)))+' restantes<br>'+esc(g.account?'Vinculado a '+C.accountName(s,g.account)+' · '+C.moneyText(C.goalShare(s,g))+' %':'Ahorro registrado manualmente')+'<br>Previsión: '+esc(project)+(g.deadline?'<br>Fecha objetivo: '+esc(formatDate(g.deadline)):'')+'<br>Aportación prevista: '+esc(value(g.monthly))+' / mes</div>'+(!g.account?btn('Actualizar ahorro','goal-edit:'+g.id,'edit','small'):'')+'</article>'}).join('')+'</div>':section('Sin objetivos',emptyState('Tu próxima meta empieza aquí','Puedes vincular un objetivo a una cuenta o actualizarlo manualmente.','goal-new','Crear objetivo')))+'<p class="noted">Los objetivos no añaden dinero al patrimonio. Las previsiones suponen aportaciones constantes y no incluyen rendimientos.</p>';
}
const deductionLabels=C.deductionCategories;
function deductionBreakdown(p){
 const d=C.payrollDeductions(p),total=C.payrollTotal(p).deductions;
 return '<details class="salary-detail"><summary>Desglose de retenciones '+esc(value(total))+'</summary>'+Object.entries(deductionLabels).filter(([id])=>d[id]!==0||id==='irpf'||id==='social').map(([id,label])=>'<div class="salary-detail-row"><span>'+esc(label)+'</span><b>'+esc(d[id]?value(d[id]):C.hasUnknownPayrollDeductions(p)?'No consta':value(0))+'</b></div>').join('')+(p.employerContributions?.length?'<div class="salary-detail-row company-detail"><span>Empresa · no se descuenta</span><b>'+esc(value(d.employer))+'</b></div>':'')+'</details>';
}
function earningDetails(p){
 if(!p.earnings?.length)return '';
 const row=(name,n)=>'<div class="salary-detail-row"><span>'+esc(name)+'</span><b>'+esc(value(n))+'</b></div>';
 return '<details class="salary-detail"><summary>Desglose de devengos</summary>'+P.conceptGroups(p.earnings).map(g=>g.entries.length===1?row(g.entries[0].line.name,g.total):conceptFold(g,g.entries.map(({line})=>row(line.name,line.amount)).join(''))).join('')+'</details>';
}
function payrollMobile(ps){return '<div class="mobile-payroll payroll-grid">'+ps.map(p=>{const t=C.payrollTotal(p);return '<details class="mobile-pay-card payroll-card"><summary class="schedule-head"><span class="list-icon">'+ico('salary')+'</span><div class="list-main"><strong>'+esc(C.monthLabel(p.period))+'</strong><small>'+esc(P.payrollKinds[p.kind]||p.kind)+(p.shift?' · '+esc(P.payrollShifts[p.shift]||p.shift):'')+'</small></div><div class="list-value good"><strong>'+esc(value(t.net))+'</strong><small>'+(p.attachment?'Documento adjunto':'Neto')+'</small></div>'+ico('right')+'</summary><div class="payroll-card-metrics"><div><small>Bruto</small><strong>'+esc(value(t.gross))+'</strong></div><div><small>Retenciones</small><strong>'+esc(value(t.deductions))+'</strong></div></div>'+earningDetails(p)+deductionBreakdown(p)+'<div class="payroll-card-date">'+esc(p.date?formatDate(p.date):'Fecha exacta no indicada')+(p.attachment?' · Documento adjunto':'')+'</div><div class="schedule-actions"><span class="tag">'+(p.account?'Ingreso vinculado':p.kind==='resumen'?'Histórico · sin ingreso':'Sin vincular')+'</span>'+(p.attachment?iconBtn('download','pay-pdf:'+p.id,'Descargar documento'):'')+iconBtn('edit','pay-edit:'+p.id,'Ver / editar nómina')+iconBtn('trash','pay-del:'+p.id,'Eliminar nómina','danger')+'</div>'+(t.net>0?'<div class="payroll-link-row">'+(p.account?'<div><small>Cuenta de ingreso</small><strong>'+esc(C.accountName(s,p.account))+'</strong></div>':'<div><small>Ingreso por nómina</small><strong>Sin vincular</strong></div>')+btn(p.account?'Cambiar cuenta':'Ingresar líquido','pay-link:'+p.id,p.account?'swap':'down',p.account?'small':'primary small')+'</div>':'')+'</details>'}).join('')+'</div>'}
function payrollYearSelect(year){const years=[...new Set([year,C.today().slice(0,4),...Array.from({length:21},(_,i)=>String(Number(year)+i-10)).filter(v=>v.length===4),...s.payrolls.map(p=>p.period.slice(0,4))])].sort().reverse();return '<div class="payroll-year-control" data-gesture="year">'+iconBtn('left','prev-year','Año anterior','ghost')+'<select data-payroll-year="1" aria-label="Año de nóminas">'+opt(years.map(y=>[y,y]),year)+'</select>'+iconBtn('right','next-year','Año siguiente','ghost')+'</div>'}
function payrollHistory(ps,year){return '<section class="panel payroll-history"><div class="panel-head payroll-heading"><div><h2>Historial de nóminas</h2><p>'+ps.length+' registros · '+year+'</p></div></div><div class="payroll-toolbar">'+btn('Nueva nómina','pay-new','plus','primary')+btn('Importar historial','pay-import','download','')+'</div>'+(ps.length?payrollMobile([...ps].sort(P.payrollSort)):emptyState('Aún no hay nóminas','Registra tus nóminas o importa un historial mensual.','pay-new','Registrar nómina'))+'</section>'}
function payroll(){const year=payYear||month.slice(0,4),ps=s.payrolls.filter(p=>p.period.startsWith(year)),totals=ps.map(C.payrollTotal),gross=C.sum(totals,x=>x.gross),net=C.sum(totals,x=>x.net),deductions=C.sum(totals,x=>x.deductions),irpf=C.sum(totals,x=>x.irpf),months=new Set(ps.map(p=>p.period)).size,pend=C.sum(s.pending,p=>p.amount-C.sum(p.payments,x=>x.amount));
 const sum=P.payrollSummary(s,year);
 return '<div class="payroll-overview"><div class="payroll-hero"><span class="payroll-hero-kicker">Neto acumulado</span><strong>'+esc(value(net))+'</strong><span>'+ps.length+' nóminas · Media mensual de '+esc(value(sum.average))+'</span></div><details class="pay-totals"><summary>Detalle anual</summary><div class="payroll-overview-metrics">'+metric('Bruto anual',value(gross),'salary',year)+metric('Media neta mensual',value(sum.average),'trend',months+' meses registrados')+metric('Retenciones',value(deductions),'salary',gross&&!s.settings.hide?pct(deductions/gross*100)+' del bruto':'—')+metric('Por cobrar',value(pend),'calendar')+'</div></details></div><div class="tabs" data-gesture="payroll-tabs">'+[['salary','Nóminas'],['pending','Pendientes'],['year','Análisis anual']].map(([id,l])=>'<button class="tab '+(tab===id?'active':'')+'" data-action="pay-tab:'+id+'">'+l+'</button>').join('')+'</div>'+
 (tab==='salary'?section('Observatorio salarial',yearPayrollChart(year))+payrollHistory(ps,year):
 tab==='pending'?section('Retribuciones pendientes',s.pending.length?[...s.pending].sort((a,b)=>b.date.localeCompare(a.date)).map(p=>{const paid=C.sum(p.payments,x=>x.amount),left=p.amount-paid;return '<div class="list-row"><span class="list-icon">'+ico(left?'calendar':'check')+'</span><div class="list-main"><strong>'+esc(p.description)+'</strong><small>'+esc(formatDate(p.date))+' · '+(left===0?'Cobrada':paid?'Cobro parcial':'Pendiente')+'</small><small>'+esc(value(paid))+' cobrados de '+esc(value(p.amount))+'</small></div><div class="list-value">'+esc(value(left))+'<small>pendiente</small></div><div class="actions">'+(left?btn('Cobrar','pending-pay:'+p.id,'check','small'):'')+iconBtn('edit','pending-edit:'+p.id,'Editar retribución')+iconBtn('trash','pending-del:'+p.id,'Eliminar retribución','danger')+'</div></div>'+(p.payments.length?'<div style="padding-left:52px">'+p.payments.map(x=>'<div class="setting-row"><span class="tiny muted">'+esc(formatDate(x.date)+' · '+value(x.amount)+(x.account?' · '+C.accountName(s,x.account):' · sin movimiento'))+'</span>'+iconBtn('trash','payment-del:'+p.id+':'+x.id,'Anular cobro','ghost danger')+'</div>').join('')+'</div>':'')}).join(''):emptyState('Sin retribuciones pendientes','Registra juicios, productividad, venta de jornadas, dietas y otros conceptos.','pending-new','Nueva retribución'),'pending-new','Añadir')+
 '<p class="noted">Si la retribución se cobra dentro de una nómina cuyo ingreso ya registraste, marca el cobro sin crear movimiento para evitar duplicidades.</p>':
 payrollObservatory(sum,year));
}
function payrollObservatory(summary,year){
 const prev=P.payrollSummary(s,String(+year-1)),current=P.payrollMonths(s,year),prior=P.payrollMonths(s,String(+year-1)),common=current.filter((x,i)=>x.count&&prior[i].count),currentCommon=C.sum(common,x=>x.net),priorCommon=C.sum(prior.filter((x,i)=>x.count&&current[i].count),x=>x.net);
 const comparison=common.length&&priorCommon>0&&!s.settings.hide?pct((currentCommon-priorCommon)/priorCommon*100)+' · '+common.length+' meses comparables':'—';
 return section('Observatorio salarial',yearPayrollChart(year))+section('Retenciones y cotizaciones',observatoryDeductions(summary))+
 '<div class="metrics salary-comparison">'+metric('Media bruta mensual',value(summary.months?Math.round(summary.gross/summary.months):0),'salary',summary.months+' meses registrados')+metric('Evolución neta interanual',comparison,'trend','Solo meses presentes en ambos años')+metric('Neto año anterior',prev.months?value(prev.net):'—','calendar',prev.months+' meses · '+(+year-1))+metric('Nóminas',String(summary.records.length),'list',summary.complete+' con retenciones clasificadas')+'</div>'+
 section('Desglose de conceptos',payrollBreakdown(summary.records))+section('Detalle mensual',payrollMonthTable(year))+annualPayrollComparison(year);
}
function annualPayrollComparison(selected){
 const years=[...new Set(s.payrolls.map(p=>p.period.slice(0,4)))].sort().reverse();
 if(years.length<2)return '';
 return section('Comparativa anual','<div class="tablewrap"><table class="salary-annual-table"><thead><tr><th>Año</th><th>Meses</th><th class="right">Bruto</th><th class="right">Neto</th><th class="right">Retenciones</th></tr></thead><tbody>'+years.map(y=>{const t=P.payrollSummary(s,y);return '<tr><td><button class="linkbutton" data-action="pay-year:'+y+'" '+(y===selected?'aria-current="true"':'')+'>'+y+'</button></td><td>'+t.months+'/12</td><td class="right">'+esc(value(t.gross))+'</td><td class="right">'+esc(value(t.net))+'</td><td class="right">'+esc(value(t.deductions))+'</td></tr>'}).join('')+'</tbody></table></div>');
}
function observatoryDeductions(t){
 const complete=t.records.length&&!t.hasUnknown,items=[['irpf','IRPF identificado'],['social','Seguridad Social identificada'],['other','Otras deducciones identificadas'],['unknown','Sin desglose']];
 const colors={irpf:'var(--salary-irpf)',social:'var(--salary-social)',other:'var(--salary-other)',unknown:'var(--salary-unknown)'};
 return '<div class="salary-deduction-total"><span>Total de retenciones</span><strong>'+esc(value(t.deductions))+'</strong></div>'+
 (!s.settings.hide&&t.deductions>0&&items.every(([id])=>t[id]>=0)?'<div class="salary-segments" role="img" aria-label="Distribución de deducciones">'+items.filter(([id])=>t[id]>0).map(([id])=>'<i style="width:'+100*t[id]/t.deductions+'%;background:'+colors[id]+'"></i>').join('')+'</div>':'')+
 items.map(([id,label])=>'<div class="salary-detail-row"><span><i class="dot" style="background:'+colors[id]+'"></i>'+label+'</span><b>'+esc(t[id]?value(t[id]):!t.records.length?'—':t.hasUnknown&&id!=='unknown'?'No consta':value(0))+'</b></div>').join('')+
 (t.hasUnknown?'<p class="noted">Hay importes sin desglose. El IRPF y la Seguridad Social identificados son parciales, no totales fiscales anuales. No se estiman partidas desconocidas.</p>':'')+
 (complete&&t.gross&&!s.settings.hide?'<p class="noted">IRPF identificado / bruto: '+esc(pct(t.irpf/t.gross*100))+' · Retenciones / bruto: '+esc(pct(t.deductions/t.gross*100))+'</p>':'')+
 '<div class="salary-company-summary"><div><small>Aportaciones empresa (informativas)</small><strong>'+esc(t.employerRecords?value(t.employer):'No constan')+'</strong></div><span>'+t.employerRecords+' de '+t.records.length+' nóminas · no reducen el neto</span></div>';
}
const payrollMonthNames=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
function yearPayrollChart(y){
 const vals=P.payrollMonths(s,y),selected=vals.find(v=>v.period===payMonthFocus)||[...vals].reverse().find(v=>v.count)||vals[0],max=Math.max(0,...vals.flatMap(v=>[v.gross,v.net])),min=Math.min(0,...vals.flatMap(v=>[v.gross,v.net])),range=Math.max(1,max-min),baseline=-100*min/range;
 const prior=P.payrollMonths(s,String(Number(y)-1)).find(v=>v.period.slice(5)===selected.period.slice(5));
 const comparison=prior?.count&&selected.count?'<div class="salary-compare"><span>Neto frente a '+esc(C.monthLabel(prior.period))+'</span><strong>'+esc(signed(selected.net-prior.net))+'</strong></div>':'';
 const total=(v,key)=>v.count?value(v[key]):'Sin datos';
 const bar=(n,cls)=>'<i class="salary-chart-bar '+cls+(n<0?' salary-negative':'')+'" style="height:'+(s.settings.hide?0:Math.abs(n)/range*100)+'%;'+(n<0?'top:'+(100-baseline):'bottom:'+baseline)+'%"></i>';
 return '<div class="salary-chart-key"><span><i class="dot salary-gross-dot"></i>Bruto</span><span><i class="dot salary-net-dot"></i>Neto</span><span class="salary-chart-range">'+(s.settings.hide?'Importes ocultos':esc(value(max)))+'</span></div>'+
 '<div class="salary-chart '+(min<0?'salary-chart-signed':'')+'" aria-label="Bruto y neto de las doce mensualidades">'+vals.map((v,i)=>'<button type="button" class="salary-chart-month '+(v.period===selected.period?'selected ':'')+(!v.count?'missing':'')+'" data-action="pay-month:'+v.period+'" aria-pressed="'+(v.period===selected.period)+'" aria-label="'+esc(C.monthLabel(v.period)+': bruto '+total(v,'gross')+', neto '+total(v,'net'))+'"><span class="salary-chart-track" style="--salary-zero:'+(s.settings.hide?0:baseline)+'%">'+(v.count&&!s.settings.hide?bar(v.gross,'salary-gross-bar')+bar(v.net,'salary-net-bar'):'<span class="salary-chart-empty">–</span>')+'</span><span class="salary-chart-label">'+payrollMonthNames[i][0]+'</span></button>').join('')+'</div>'+
 '<div class="salary-month-focus"><strong>'+esc(C.monthLabel(selected.period))+'</strong>'+(selected.count?'<div><small>Bruto</small><b>'+esc(value(selected.gross))+'</b></div><div><small>Neto</small><b>'+esc(value(selected.net))+'</b></div><div><small>Retenciones</small><b>'+esc(value(selected.deductions))+'</b></div>':'<span class="muted">No hay nóminas registradas</span>')+'</div>'+comparison;
}
function payrollMonthTable(year){const prior=P.payrollMonths(s,String(+year-1));let rows=P.payrollMonths(s,year).map(v=>{const old=prior.find(x=>x.period.slice(5)===v.period.slice(5));return '<tr><td>'+esc(C.monthLabel(v.period))+'</td>'+['gross','deductions','net','irpf','social','unknown'].map(k=>'<td class="right">'+esc(!v.count?'—':v.hasUnknown&&['irpf','social'].includes(k)&&!v[k]?'No consta':value(v[k]))+'</td>').join('')+'<td class="right">'+esc(v.count&&v.gross&&!s.settings.hide?pct(v.deductions/v.gross*100):'—')+'</td><td class="right">'+esc(v.count&&v.gross&&!v.hasUnknown&&!s.settings.hide?pct(v.irpf/v.gross*100):'—')+'</td><td class="right">'+esc(v.count&&old?.count?signed(v.net-old.net):'—')+'</td></tr>'});return '<div class="tablewrap"><table class="salary-month-table"><thead><tr><th>Periodo</th><th class="right">Bruto</th><th class="right">Retenciones</th><th class="right">Neto</th><th class="right">IRPF ident.</th><th class="right">Seg. Social ident.</th><th class="right">Sin desglose</th><th class="right">% retenciones</th><th class="right">% IRPF</th><th class="right">Δ neto interanual</th></tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'}
function conceptFold(group,body){
 return '<details class="pay-fold"><summary><span class="pay-heading"><span class="pay-label">'+esc(group.label)+'</span><strong class="pay-subtotal">'+esc(value(group.total))+'</strong></span>'+
  '<span class="pay-disclosure"><span class="pay-count">'+group.entries.length+' partidas</span>'+ico('right')+'</span></summary><div class="pay-parts">'+body+'</div></details>';
}
function editableConcepts(lines){
 return P.conceptGroups(lines).map(group=>{
  const body=group.entries.map(({line,index})=>lineRow(line,index,group.entries.length>1)).join('');
  return group.entries.length===1?body:conceptFold(group,body);
 }).join('');
}
function updateConceptFold(fold){
 if(!fold)return;
 const rows=[...fold.querySelectorAll('.salary-row')];
 if(!rows.length){fold.remove();return}
 if(rows.length===1){rows[0].querySelector('.pay-part-label')?.remove();fold.replaceWith(rows[0]);return}
 const labels=new Set(rows.map(r=>P.conceptLabel(r.querySelector('.line-name').value)));
 fold.querySelector('.pay-label').textContent=labels.size===1?[...labels][0]:'Conceptos en edición';
 fold.querySelector('.pay-count').textContent=rows.length+' partidas';
 const total=fold.querySelector('.pay-subtotal');
 try{total.textContent=value(rows.reduce((sum,r)=>sum+C.cents(r.querySelector('.line-amt').value),0))}
 catch{total.textContent='Revisar'}
}
function payrollBreakdown(ps){
 const collect=key=>ps.flatMap(p=>(p[key]||[]).map(x=>({...x,period:p.period})));
 const earnings=collect('earnings'),deductions=collect('deductions'),employer=collect('employerContributions');
 const item=(name,n)=>'<div class="setting-row"><span>'+esc(name)+'</span><strong>'+esc(value(n))+'</strong></div>';
 const rows=lines=>P.conceptGroups(lines).sort((a,b)=>b.total-a.total).map(g=>{
  if(g.entries.length===1)return item(g.entries[0].line.name,g.total);
  return conceptFold(g,g.entries.map(({line})=>item(C.monthLabel(line.period)+' · '+line.name,line.amount)).join(''));
 }).join('');
 const blocks=Object.entries(deductionLabels).map(([id,label])=>{
  const lines=deductions.filter(x=>C.deductionCategory(x)===id).map(x=>({...x,category:id}));
  return lines.length?'<h3 class="smalltext">'+esc(label)+'</h3>'+rows(lines):'';
 }).join('');
 return '<div class="settings-layout pay-analysis"><div><h3 class="smalltext">Devengos</h3>'+rows(earnings)+'</div><div>'+blocks+
  (employer.length?'<h3 class="smalltext">Empresa · aportaciones informativas</h3>'+rows(employer):'')+'</div></div>';
}

function analytics(){const v=C.metrics(s,month,asOf()),w=C.wealth(s,asOf()),prev=C.wealth(s,C.monthEnd(C.shiftMonth(month,-1))),closed=s.closed.includes(month),cat=Object.entries(v.categories).sort((a,b)=>b[1]-a[1]);return '<div class="metrics">'+metric('Patrimonio',value(w.net),'wallet',signed(w.net-prev.net)+' vs. mes anterior')+metric('Ahorro',value(v.saving),'target',pct(v.rate)+' de ingresos')+metric('Ajustes de valoración',value(v.adjustment),'trend','No son ingresos ni gastos')+metric('Movimientos',String(v.count),'list')+'</div><div class="dashboard-grid">'+section('Ingresos y gastos',barChart(),'','', 'Últimos seis meses')+section('Evolución del patrimonio',wealthChart())+section('Distribución de gastos',donut(v))+section('Gastos por categoría',cat.length?cat.map(([k,n])=>'<div class="setting-row"><div><strong>'+esc(k)+'</strong><small>'+pct(n/v.expense*100)+'</small></div><strong>'+esc(value(n))+'</strong></div>').join(''):emptyState('Sin gastos','No hay movimientos de gasto.'))+'</div><div style="height:17px"></div>'+section('Resumen mensual','<div class="setting-row"><span>Ingresos</span><strong>'+esc(value(v.income))+'</strong></div><div class="setting-row"><span>Gastos</span><strong>'+esc(value(v.expense))+'</strong></div><div class="setting-row"><span>Ahorro</span><strong class="'+status(v.saving)+'">'+esc(value(v.saving))+'</strong></div><div class="setting-row"><span>Variación patrimonial</span><strong>'+esc(signed(w.net-prev.net))+'</strong></div><div class="setting-row"><div><strong>'+ (closed?'Mes revisado':'Mes sin revisar')+'</strong><small>Marca el mes como revisado; podrás seguir corrigiendo sus datos.</small></div>'+btn(closed?'Reabrir':'Marcar revisado','close-month','check','small')+'</div><p class="noted">El patrimonio usa saldos iniciales como base de todo el historial y movimientos hasta el final del mes (o hasta hoy en el mes actual). No incluye cotizaciones automáticas.</p>')}
function wealthChart(){if(s.settings.hide)return '<p class="form-hint">Gráfico oculto por privacidad de importes.</p>';const ms=Array.from({length:6},(_,i)=>C.shiftMonth(month,i-5)),vals=ms.map(m=>C.wealth(s,m===C.monthNow()?C.today():C.monthEnd(m)).net),max=Math.max(1,...vals.map(Math.abs));return '<div class="chart-bars" role="img" aria-label="Patrimonio al cierre de los últimos seis meses">'+ms.map((m,i)=>'<div class="bar-group"><div class="bar-track" title="'+esc(C.monthLabel(m)+': '+value(vals[i]))+'"><div class="bar '+(vals[i]<0?'negative':'in')+'" style="width:60%;height:'+Math.abs(vals[i])/max*100+'%"></div></div><span class="bar-label">'+esc(C.monthLabel(m).slice(0,3))+'</span></div>').join('')+'</div><p class="noted">Los saldos iniciales se consideran anteriores a todo el historial.</p>'}
function settings(){
 const p=C.preferences(s),accounts=C.accountList(s);
 const row=(name,note,control)=>'<div class="setting-row"><div><strong>'+esc(name)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</div>'+control+'</div>';
 const picker=(name,key,options,note='',wide=false)=>'<div class="setting-row pref-choice'+(wide?' pref-wide':'')+'"><label for="pref-'+key+'"><strong>'+esc(name)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</label><select id="pref-'+key+'" data-pref="'+key+'">'+opt(options,p[key])+'</select></div>';
 const group=(icon,title,body)=>'<section class="panel pref-panel"><h2><span>'+ico(icon)+'</span>'+esc(title)+'</h2>'+body+'</section>';
 const fold=(icon,title,hint,body)=>'<details class="pref-fold" data-fold="'+icon+'"><summary><span>'+ico(icon)+'</span><div><strong>'+esc(title)+'</strong><small>'+esc(hint)+'</small></div>'+ico('right')+'</summary><div class="pref-inside">'+body+'</div></details>';
 const counts=values=>values.map(n=>[n,n?String(n):'Todas']);
 const available=C.sources(s),current=available.find(a=>a.id===C.expenseSource(s));
 const accountName=a=>a.name+(a.type==='credit'?' · crédito':a.type==='debit'?' · débito':a.institution?' · '+a.institution:'');
 return '<div class="pref-page"><div class="pref-grid">'+
 group('home','Pantalla de inicio',
 row('Personalizar pantalla de inicio','Tarjetas visibles y orden.',btn('Personalizar','home-custom','settings','small'))+
 picker('Últimos movimientos','recent',counts([3,5,8,10,15]))+
 picker('Mostrar','activity',[['all','Todos'],['expense','Solo gastos'],['income','Solo ingresos']])+
 picker('Cuentas visibles','accounts',counts([3,5,8,10,0]),'Las favoritas aparecen primero.'))+
 group('wallet','Nuevos gastos',
 picker('Medio de pago','source',[['last','Último movimiento'],['expense','Último gasto'],['first','Primera de la lista'],...available.map(a=>['id:'+a.id,'Fija · '+accountName(a)])],
 'Puedes cambiarla al registrar cada gasto.',true)+
 (current?'<div class="pref-preview">'+ico(current.type==='credit'?'card':'bank')+'<div><small>Próximo gasto</small><strong>'+esc(accountName(current))+'</strong></div></div>':'<p class="noted">Añade una cuenta para empezar.</p>')+
 row('Medios habituales','Elige las cuentas y tarjetas del selector de gastos.',btn('Elegir','sources-edit','edit','small'))+
 picker('Categoría inicial','categoryMode',[['last','Última utilizada'],['fixed','Categoría fija']])+
 (p.categoryMode==='fixed'?picker('Categoría fija','category',C.orderedCategories(s).map(c=>[c,c]),'',true):'')+
 picker('Teclado de importes','keyboard',[['calculator','Calculadora'],['system','Numérico del sistema']],'',true))+
 group('sun','Apariencia',
 row('Tema','','<select aria-label="Tema" id="theme-select">'+opt([['system','Sistema'],['light','Claro'],['dark','Oscuro']],s.settings.theme)+'</select>')+
 picker('Densidad visual','density',[['normal','Estándar'],['compact','Compacta']])+
 picker('Tarjetas de inicio','cardSize',[['small','Pequeñas'],['normal','Estándar'],['large','Grandes']])+
 picker('Animaciones','motion',[['system','Sistema'],['fast','Rápidas'],['reduce','Reducidas']]))+
 group('lock','Privacidad y seguridad',
 row('Ocultar importes','Se aplica a los resúmenes.','<button class="ios-toggle" role="switch" aria-label="Ocultar importes" aria-checked="'+!!s.settings.hide+'" data-action="hide"></button>')+
 row('Bloqueo mediante PIN','Protege la interfaz. Los datos se guardan sin cifrar.',btn(s.settings.pin?'Cambiar / quitar':'Configurar','pin-config','lock','small'))+
 (s.settings.pin?row('Bloquear ahora','',btn('Bloquear','lock','lock','small')):''))+
 '</div><div class="panel pref-tools">'+
 fold('bank','Extractos bancarios','Importaciones y reglas de categorización','<div class="setting-row"><div><strong>Historial de importaciones</strong><small>Consulta o revierte extractos conciliados.</small></div>'+btn('Historial','statement-history','list','small')+'</div><div class="setting-row"><div><strong>Reglas de categorización</strong><small>Aprende de tus clasificaciones.</small></div>'+btn('Gestionar','statement-rules','settings','small')+'</div>')+fold('download','Copias de seguridad','Exportar, restaurar y descargar CSV','<div class="setting-row"><div><strong>Exportar datos</strong><small>Cuentas, nóminas, documentos y movimientos en JSON.</small></div>'+btn('Exportar','backup','download','small')+'</div><div class="setting-row"><div><strong>Restaurar copia</strong><small>Reemplaza todos los datos del dispositivo.</small></div>'+btn('Importar','restore','','small')+'</div><div class="setting-row"><div><strong>Exportar movimientos</strong><small>Archivo CSV compatible con hojas de cálculo.</small></div>'+btn('CSV','csv','download','small')+'</div><p class="noted">Guarda copias en un lugar seguro. Contienen información financiera y no están cifradas.</p>')+
 fold('list','Categorías',s.categories.length+' categorías · Favoritas primero',C.orderedCategories(s).map(c=>'<div class="setting-row cat-entry"><button type="button" class="button ghost iconbtn" aria-label="Favorita · '+esc(c)+'" aria-pressed="'+C.categoryFavorites(s).includes(c)+'" data-action="category-star:'+esc(encodeURIComponent(c))+'">'+ico('star')+'</button><strong>'+esc(c)+'</strong>'+(C.protectedCategories.includes(c)?'':iconBtn('edit','category-edit:'+encodeURIComponent(c),'Editar '+c))+'</div>').join('')+btn('Nueva categoría','category-new','plus','small'))+
 fold('help','Acerca de MONEDERO','Instalación, gestos y demostración','<div class="setting-row"><div><strong>Versión</strong><small>'+C.VERSION+' · Datos locales · EUR</small></div><span class="tag">PWA</span></div><div class="setting-row"><div><strong>Aplicación instalada</strong><small>'+esc(installed()?'Modo independiente activo':apple()?'Safari → Compartir → Añadir a pantalla de inicio':'Instala MONEDERO desde tu navegador.')+'</small></div>'+btn(installed()?'Ayuda':'Instalar','install','','small')+'</div><div class="setting-row"><div><strong>Disponibilidad offline</strong><small>'+esc(offlineReady?'Recursos de la aplicación preparados':'Primera carga o preparación pendiente')+'</small></div><span class="tag">'+(offlineReady?'Preparada':'Pendiente')+'</span></div><div class="setting-row"><div><strong>Gestos</strong><small>Desliza la cabecera para navegar por periodos, las pestañas para cambiar de vista y el tirador para cerrar.</small></div>'+btn('Ayuda','gesture-help','help','small')+'</div><div class="setting-row"><div><strong>Datos de demostración</strong><small>Explora todas las pantallas con datos ficticios.</small></div>'+btn(demoMode?'Salir':'Probar',demoMode?'demo-exit':'demo-start','','small')+'</div>')+'</div>'+group('repeat','Actualizaciones',row('MONEDERO · '+C.VERSION,offlineReady?'Disponible sin conexión':'Preparando recursos',btn('Buscar','check-update','repeat','small')))+'<div class="pref-danger">'+fold('trash','Borrar datos','Eliminar los registros del dispositivo','<div class="setting-row"><div><strong>Reiniciar aplicación</strong><small>Elimina todos los registros del dispositivo.</small></div>'+btn('Borrar datos','reset','trash','small danger')+'</div>')+'</div></div>';
}
const field=(label,content,full=false)=>{const safe=esc(label);const control=content.replace(/<(input|select|textarea)\b[^>]*>/,tag=>{return /\baria-label=/.test(tag)?tag.replace(/aria-label="[^"]*"/,'aria-label="'+safe+'"'):tag.replace(/^<(input|select|textarea)/,'<$1 aria-label="'+safe+'"')});return '<div class="field '+(full?'full':'')+'"><label>'+safe+'</label>'+control+'</div>'};
const input=(name,val='',type='text',extra='')=>'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(val)+'" aria-label="'+esc(name)+'" '+extra+'>';
const select=(name,options,extra='')=>'<select name="'+name+'" aria-label="'+esc(name)+'" '+extra+'>'+options+'</select>';
const textArea=(name,val='')=>'<textarea name="'+name+'" aria-label="'+name+'" rows="3">'+esc(val)+'</textarea>';
const amount=(name,n=0,extra='')=>moneyControl(name,n??0,extra);
function moneyControl(name,n,extra='',classes=''){
 const min=extra.match(/min="([^"]*)"/)?.[1]??'',max=extra.match(/max="([^"]*)"/)?.[1]??'';
 const required=/\brequired\b/.test(extra);
 const signs=min===''||C.cents(min)<0;
 const inp='<input '+(name?'name="'+esc(name)+'" ':'')+'class="money-input '+classes+'" type="text" inputmode="'+(C.preferences(s).keyboard==='system'?'decimal':'none')+'" enterkeyhint="done" lang="es" autocomplete="off" spellcheck="false" aria-label="'+esc(name||'Importe en euros')+'" data-money="true" data-min="'+esc(min)+'" data-max="'+esc(max)+'" '+(required?'required ':'')+'maxlength="32" placeholder="0,00" value="'+esc(n===null?'':C.moneyText(n))+'">';
 return '<div class="money-field">'+inp+'<span class="money-currency" aria-hidden="true">€</span><button type="button" class="money-sign" data-money-sign aria-label="Cambiar signo del importe" title="Cambiar signo" '+(signs?'':'hidden')+'>+/−</button></div>';
}
function validateMoneyField(el,normalize=false){
 if(el.disabled)return true;
 let error='';
 try{
  if(!el.value.trim()){if(el.required)error='Introduce un importe.'}
  else{
   const n=C.cents(el.value);
   if(el.dataset.min!==''&&n<C.cents(el.dataset.min))error='El importe mínimo es '+C.euros(C.cents(el.dataset.min))+'.';
   else if(el.dataset.max!==''&&n>C.cents(el.dataset.max))error='El importe máximo es '+C.euros(C.cents(el.dataset.max))+'.';
   else if(normalize)el.value=C.moneyText(n);
  }
 }catch(err){error=err.message||'Importe no válido.'}
 el.setCustomValidity(error);el.setAttribute('aria-invalid',error?'true':'false');return !error;
}
function setMoneyMin(el,min){
 el.dataset.min=min;
 const button=el.closest('.money-field')?.querySelector('[data-money-sign]');
 if(button)button.hidden=min!==''&&C.cents(min)>=0;
 el.setCustomValidity('');el.removeAttribute('aria-invalid');
}
const color=(n)=>input('color',safeColor(n),'color');
function modal(title,body,save,label='Guardar',variant='',afterSave=null){
 const d=$('#modal');
 if(modalSaving)throw Error('Espera a que termine el guardado.');
 modalDirty=false;d.className=variant?'rule-dialog '+variant:'';
 d.innerHTML='<header class="modal-head" data-gesture="modal-head"><div class="modal-title-wrap"><span class="modal-grip" aria-hidden="true"></span><h2 id="modal-title">'+esc(title)+'</h2></div>'+iconBtn('close','modal-close','Cerrar','ghost')+'</header><form id="modal-form" class="modal-body"><div class="modal-scroll">'+body+'<div class="form-error" id="form-error" role="alert"></div></div><div class="form-footer">'+(label==='Cerrar'?'':btn('Cancelar','modal-close'))+'<button type="submit" class="button primary">'+esc(label)+'</button></div></form>';
 markFigures(d);
 if(!d.open){syncOverlay(true);try{d.showModal();if(motionTime())d.querySelector?.('.modal-body')?.animate?.([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:motionTime(),easing:'ease-out'})}catch(err){syncOverlay();throw err}syncOverlay()}
 const f=$('#modal-form');
 const dirty=()=>{modalDirty=true};
 f.addEventListener?.('invalid',e=>{const fold=e.target.closest?.('details');if(fold)fold.open=true},true);
 f.addEventListener?.('input',dirty);f.addEventListener?.('change',dirty);
 f.addEventListener?.('click',e=>{if(e.target.closest('[data-line-add],.line-del,[data-action="pdf-remove"]'))dirty()});
 f.onsubmit=async e=>{
  e.preventDefault();if(modalSaving)return;
  const submit=f.querySelector('[type=submit]');modalSaving=true;submit.disabled=true;
  const closeButtons=d.querySelectorAll?.('[data-action="modal-close"]')||[];for(const b of closeButtons)b.disabled=true;
  try{
   for(const el of f.querySelectorAll('[data-money]')){if(!validateMoneyField(el,true)){for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;el.reportValidity();el.focus();throw Error(el.validationMessage||'Revisa el importe y el tipo de movimiento.')}}
   await save(Object.fromEntries(new FormData(f)),f);if(afterSave){modalSaving=false;if(!afterSave())closeModal(true)}else closeModal(true);
  }catch(err){const error=$('#form-error');if(error){error.textContent=err.message||'No se pudo guardar.';error.scrollIntoView?.({block:'nearest',behavior:'smooth'})}}
  finally{modalSaving=false;submit.disabled=false;for(const b of closeButtons)b.disabled=false;if(ready&&!d.open)queueMicrotask(()=>resumeApp())}
 };
 return f;
}
const requireText=(x,msg='Escribe un nombre.')=>{x=String(x||'').trim();if(!x)throw Error(msg);return x};
const positive=(v,msg='Introduce un importe mayor que cero.')=>{const n=C.cents(v);if(n<=0)throw Error(msg);return n};
const nonneg=v=>{const n=C.cents(v);if(n<0)throw Error('El importe no puede ser negativo.');return n};
function accountForm(a){
 if(a?.type==='credit')return cardForm(s.cards.find(c=>c.id===a.id));
 let logo=a?.logo||null;
 const editor=modal(a?'Editar cuenta':'Nueva cuenta','<div class="form-grid">'+(a?'<div class="account-edit-current full"><small>Saldo actual calculado</small><strong>'+esc(value(C.balance(s,a.id)))+'</strong></div>':'')+field('Nombre',input('name',a?.name,'text','required maxlength="70"'),true)+field('Tipo',select('type',opt(Object.entries(C.types).filter(([k])=>k!=='credit'),a?.type||'bank')))+field('Entidad (opcional)',input('institution',a?.institution,'text','maxlength="80" list="known-banks"')+'<datalist id="known-banks">'+C.bankIdentities.map(bank=>'<option value="'+esc(bank.name)+'"></option>').join('')+'</datalist>')+(a?'':field('Saldo inicial (€)',amount('opening',0,'required')))+field('Estilo de cuenta',select('brandMode',opt([['auto','Identidad automática de entidad'],['custom','Color personalizado']],a?.brandMode||'auto')),true)+field('Color personalizado',color(a?.color))+'<div class="account-preview full" style="--account-brand:'+safeColor(C.accountIdentity(a).color)+'"><span>'+ico('bank')+'</span><strong>'+esc(a?.name||'Mi cuenta')+'</strong></div>'+field('Logotipo local (opcional)','<input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp">')+(logo?'<label class="account-logo-choice full">'+accountIdentityMark(a)+'<input type="checkbox" name="removeLogo"> Quitar imagen personalizada</label>':'')+'<p class="form-hint full">Reconoce entidades por su nombre. Si no hay un logotipo disponible, se muestran sus iniciales; puedes usar tu propia imagen. El archivo se guarda únicamente en el dispositivo y en tus copias de seguridad.</p>'+(a?field('Corregir saldo actual (€), opcional',moneyControl('newCurrent',null,''),true)+'<p class="form-hint full">Déjalo vacío para conservar el saldo calculado. Si introduces un importe, se registrará la diferencia como ajuste a fecha de hoy, sin borrar movimientos ni alterar ingresos o gastos. Usa un saldo negativo para deudas.</p>':'')+'<p class="form-hint full">El saldo inicial es anterior a todos los movimientos registrados. Para una deuda, usa un saldo negativo (el importe adeudado también se admite en positivo). Los cambios conservan los vínculos existentes.</p></div>',async d=>{
  let n=a?a.opening:C.cents(d.opening);if(!a&&d.type==='debt')n=-Math.abs(n);
  if(d.removeLogo)logo=null;
  if(d.logoFile?.size)logo=await localAccountLogo(d.logoFile);
  const current=d.newCurrent?.trim()?C.cents(d.newCurrent):null;
  await change(x=>C.saveAccount(x,{...a,id:a?.id||C.uid(),brandMode:d.brandMode||a?.brandMode||'auto', logo,name:requireText(d.name),type:d.type,institution:(d.institution||'').trim(),opening:n,color:safeColor(d.color),favorite:!!a?.favorite},{current}));
 });
 const preview=editor.querySelector('.account-preview');
 const refresh=()=>{
  const {name,institution,color,brandMode}=editor.elements;
  preview.style.setProperty('--account-brand',C.accountIdentity({name:name.value,institution:institution.value,color:color.value,brandMode:brandMode.value}).color);
  preview.querySelector('strong').textContent=name.value.trim()||'Mi cuenta';
 };
 editor.addEventListener('input',e=>{if(e.target.name==='color')editor.elements.brandMode.value='custom';refresh()});
 editor.addEventListener('change',e=>{if(e.target.name==='color')editor.elements.brandMode.value='custom';refresh()});
}
function cardForm(c){if(!s.accounts.some(a=>['bank','cash','savings'].includes(a.type))){accountForm();toast('Primero crea la cuenta vinculada.');return}const f=modal(c?'Editar tarjeta':'Nueva tarjeta','<div class="form-grid">'+designPicker(c)+field('Nombre',input('name',c?.name,'text','required maxlength="70"'),true)+field('Tipo',select('type',opt([['debit','Débito'],['credit','Crédito']],c?.type||'debit')))+field('Cuenta de cargo',select('account',accOptions(c?.account,false,true),'required'))+field('Últimos 4 dígitos (opcional)',input('last4',c?.last4,'text','inputmode="numeric" pattern="[0-9]{4}" maxlength="4"'),true)+'<div id="credit-fields" class="full form-grid">'+field('Límite de crédito (€)',amount('limit',c?.limit??100000,'min="0.01"'))+field('Deuda inicial (€)',amount('debt',c?.debt,'min="0"'))+field('Día estimado de cargo (opcional)',input('chargeDay',c?.chargeDay??'','number','data-day inputmode="'+(C.preferences(s).keyboard==='system'?'numeric':'none')+'" min="1" max="31" step="1"'),true)+'</div><p class="form-hint full">Débito: carga directa en cuenta. Crédito: registra una deuda que puedes liquidar desde la cuenta vinculada. Nunca guardes datos completos de tarjeta.</p></div>',async d=>{if(c&&c.type!==d.type&&C.references(s,c.id))throw Error('No puedes modificar el tipo de una tarjeta con movimientos.');if(c&&c.type==='debit'&&c.account!==d.account&&C.references(s,c.id))throw Error('No puedes cambiar la cuenta de una tarjeta de débito con movimientos.');const obj={...c,id:c?.id||C.uid(),finish:d.finish||c?.finish||"graphite",name:requireText(d.name),type:d.type,account:d.account,last4:d.last4,color:safeColor(d.color),limit:d.type==='credit'?positive(d.limit):0,debt:d.type==='credit'?nonneg(d.debt):0,chargeDay:d.type==='credit'&&d.chargeDay?Number(d.chargeDay):null};await change(x=>{C.saveCardDesign(x,obj,!!d.matchBank)})});const sync=()=>{const show=f.elements.type.value==='credit';$('#credit-fields').hidden=!show;$('#credit-fields').style.display=show?'grid':'none';f.elements.limit.disabled=!show;f.elements.debt.disabled=!show;if(f.elements.chargeDay)f.elements.chargeDay.disabled=!show;f.elements.limit.required=show};f.elements.type.onchange=sync;sync();bindCardPreview(f,c)}
const calculationKeys=['AC','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0',',','='];
function quickMovement(t,prefAccount,prefCategory,choose,options){
 const edit=!!t.id;
 const type=t.type||'expense',local=C.preferences(s).keyboard==='calculator';
 const row=(icon,title,content)=>'<label class="entry-row">'+ico(icon)+'<span>'+title+'</span>'+content+'</label>';
 const keys=calculationKeys;
 const amountField=local?'<div class="entry-display"><output aria-live="polite" data-expression>0</output><div><input name="amount" aria-label="Importe en euros" readonly inputmode="none" data-money="true" data-min="0.01" data-max="" placeholder="0,00" value="'+esc(t.amount?C.moneyText(t.amount):'')+'"><span>€</span></div></div>':field('Importe (€)',amount('amount',t.amount,'required'));
 const keypad=local?'<div class="entry-keys">'+keys.map(k=>'<button type="button" aria-label="'+(k==='⌫'?'Borrar cifra':k==='AC'?'Limpiar':k==='='?'Calcular':k)+'" data-entry-key="'+k+'">'+k+'</button>').join('')+'</div>':'';
 return '<div class="quick-entry">'+options+'<div class="entry-type">'+select('type',opt(Object.entries(C.moves),type),'aria-label="Tipo de movimiento"')+ico('down')+'</div>'+amountField+
 '<div class="entry-rows">'+row('edit','Concepto',input('description',t.description,'text','required maxlength="160" placeholder="Escribe un concepto" autocomplete="off"'))+
 '<div id="tx-cat">'+row('list','Categoría',select('category',catOptions(t.category||prefCategory)))+'</div>'+
 row('card','Cuenta o tarjeta',select('account',type==='expense'?sourceOptions(prefAccount):accOptions(prefAccount),'required'))+
 '<div id="tx-to">'+row('swap','Destino',select('to',accOptions(t.to)))+'</div></div>'+
 '<details class="entry-more"><summary><span data-entry-date>'+esc(txDate({date:t.date||C.today(),time:t.time??clockNow()}))+'</span><b>Más opciones</b></summary><div class="form-grid">'+
 field('Fecha',input('date',t.date||C.today(),'date','required max="'+C.today()+'"'))+clockField(t)+choose+
 field('Notas',textArea('notes',t.notes),true)+(!t.origin?'<label class="save-template full" id="shared-toggle"><input type="checkbox" name="shareExpense">Gasto compartido</label>':'')+
 (!edit?'<label class="save-template full" id="save-template-toggle"><input type="checkbox" name="saveTemplate">Guardar como plantilla</label>':'')+
 '<p class="form-hint full" id="tx-hint"></p></div></details>'+keypad+'</div>';
}
function bindEntry(f,t){
 const input=f.elements.amount,screen=f.querySelector('[data-expression]'),pad=f.querySelector('.entry-keys');
 if(!f.closest)return;
 const dialog=f.closest('dialog');
 const update=()=>{
  const type=f.elements.type.value;
  dialog.querySelector('h2').textContent=t.id?'Editar movimiento':({expense:'Nuevo gasto',income:'Nuevo ingreso',transfer:'Nuevo traspaso',adjustment:'Ajustar saldo'})[type];
  f.querySelector('[type=submit]').textContent=t.id?'Guardar cambios':type==='expense'&&f.elements.shareExpense?.checked?'Repartir gasto':({expense:'Guardar gasto',income:'Guardar ingreso',transfer:'Guardar traspaso',adjustment:'Guardar ajuste'})[type];
  f.querySelector('[data-entry-date]').textContent=txDate({date:f.elements.date.value,time:f.elements.time?.value||''});
 };
 f.addEventListener('change',update);update();
 if(!pad)return;
 let raw='',fresh=true;
 function resize(){
  input.style.setProperty('--digits',(Math.max(4,(input.value||'0,00').length)+.05)+'ch');
  input.style.setProperty('--size',Math.max(16,Math.min(42,Math.floor((pad.clientWidth||310)*1.32/Math.max(4,input.value.length))))+'px');
 }
 function reset(){resize();raw=input.value?C.moneyText(C.cents(input.value),false):'';fresh=true;screen.textContent=raw||'0';input.setCustomValidity('')}
 reset();f.resetEntry=reset;
 function press(k){
  let result;
  const original=raw;
  if(k==='AC')raw='';
  else if(k==='⌫')raw=raw.slice(0,-1);
  else if(k==='='){
   if(!raw)return;
   try{raw=C.moneyText(C.calculate(raw),false)}catch(err){screen.textContent=err.message;return}
  }else if(/^[0-9,]$/.test(k)){
   if(fresh)raw='';
   const tail=raw.split(/[+−×÷-]/).at(-1);
   if(tail.endsWith('%')||tail.includes(',')&&(k===','||tail.split(',')[1].length>=2))return;
   if(k===','&&!tail)raw+='0';
   raw+=k;
  }else if(k==='%'){if(!/\d$/.test(raw))return;raw+=k}
  else if(!raw){if(k==='−')raw=k;else return}
  else if(/[+−×÷]$/.test(raw)){if(raw.length>1)raw=raw.slice(0,-1)+k}
  else if(!raw.endsWith(','))raw+=k;
  fresh=k==='=';if(raw.length>96){raw=original;screen.textContent='Operación demasiado larga';input.value='';return}
  screen.textContent=raw||'0';screen.scrollLeft=screen.scrollWidth;
  try{result=raw?C.calculate(raw):null}catch(err){if(!/[+−×÷,]$/.test(raw))screen.textContent=err.message}
  input.value=result==null?'':C.moneyText(result);
  resize();
  input.dispatchEvent(new Event('input',{bubbles:true}));
  f.querySelector('#form-error').textContent='';
 }
 pad.onclick=e=>{if(e.target.dataset.entryKey)press(e.target.dataset.entryKey)};
 f.addEventListener('keydown',e=>{
  if(e.target!==input&&!pad.contains(e.target)||e.ctrlKey||e.altKey||e.metaKey)return;
  const key=({Backspace:'⌫',Delete:'AC','.':',','/':'÷','*':'×','-':'−'})[e.key]||e.key;
  if([...pad.children].some(b=>b.dataset.entryKey===key)){e.preventDefault();press(key)}
 });
}

function txForm(t={},rec=false,template=false){
 if(!rec&&!template&&C.isSharedTransaction(t)){sharedDetail(t.originId);return}
 if(!C.accountList(s).length){accountForm();toast('Primero añade una cuenta.');return}
 const edit=!!t.id,standard=!rec&&!template;
 const defaults=standard&&!edit&&!t.account&&!t.card;
 const prefAccount=t.card||t.account||C.expenseSource(s);
 const prefCategory=!edit&&(!t.type||t.type==='expense')?C.expenseCategory(s):'Otros';
 let sharedDraft=null;
 const title=rec?(edit?'Editar regla recurrente':'Nueva regla recurrente'):template?(edit?'Editar plantilla':'Nueva plantilla'):(edit?'Editar movimiento':'Nuevo movimiento');
 const choose=standard&&!edit&&templates().length?'<div class="form-template full"><div class="form-template-icon">'+ico('template')+'</div>'+field('Usar plantilla',select('template',opt([['','Elegir plantilla (opcional)'],...templates().map(x=>[x.id,x.description])],'')),true)+'</div>':'';
 const additional=rec?(edit?field('Aplicar cambios',select('scope',opt([['today','Desde hoy'],['next','Desde el próximo vencimiento'],['pending','También a pendientes anteriores']],'today')),true)+'<p class="form-hint full">Las fechas pendientes se conservan. Puedes mantener sus importes y cuentas originales o aplicarles también las nuevas condiciones.</p>':'')+'<div class="form-rule-box full"><h3>'+ico('repeat')+' Programación</h3><div class="form-grid">'+field('Frecuencia',select('frequency',opt(Object.entries(C.frequencies),t.frequency||'monthly')))+field('Fecha final (opcional)',input('end',t.end,'date'))+field('Modo de registro',select('mode',opt([['manual','Revisar antes de registrar'],['auto','Automático al abrir']],t.mode||'manual')),true)+field('Estado',select('active',opt([['true','Activa'],['false','Pausada']],String(t.active??true))),true)+'</div><p class="form-hint" id="rule-hint"></p></div>':template?'<p class="form-hint full">Introduce un importe predeterminado o deja 0,00 € para completarlo cada vez. La plantilla no crea ningún movimiento.</p>':'';
 const suggestions=defaults&&!s.settings.hide?[...new Set(C.sortTransactions(s.transactions.filter(v=>v.type==='expense')).slice(0,60).map(v=>v.description))].slice(0,12):[];
 const options=suggestions.length?'<datalist id="recent-concepts">'+suggestions.map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist>':'';
 const form=modal(title,standard?quickMovement(t,prefAccount,prefCategory,choose,options):'<div class="form-grid tx-fields">'+
  field('Tipo de movimiento',select('type',opt(Object.entries(C.moves),t.type||'expense')),true)+
  field('Concepto',input('description',t.description,'text','required maxlength="160"'),true)+
  field(template?'Importe predeterminado (€)':'Importe (€)',amount('amount',t.amount,template?'':'required'))+
  (template?'':field('Primera fecha',input('date',t.start||C.today(),'date','required')))+
  field('Cuenta o tarjeta',select('account',(!t.type||t.type==='expense')?sourceOptions(prefAccount):accOptions(prefAccount),'required'))+
  '<div id="tx-to">'+field('Cuenta de destino',select('to',accOptions(t.to)))+'</div><div id="tx-cat">'+field('Categoría',select('category',catOptions(t.category||prefCategory)))+'</div>'+
  field('Notas (opcional)',textArea('notes',t.notes),true)+additional+'<p class="form-hint full" id="tx-hint"></p></div>',async d=>{
  if(standard&&!d.amount?.trim())throw Error('Introduce un importe o completa la operación.');
  const amt=C.cents(d.amount),cardObj=d.type==='expense'?s.cards.find(c=>c.id===(d.card||d.account)):null,card=cardObj?.id||'';
  const obj={...t,...(standard?{time:d.time??t.time??''}:{}),id:t.id||C.uid(),description:requireText(d.description),type:d.type,date:template?C.today():d.date,amount:amt,account:cardObj?(cardObj.type==='credit'?cardObj.id:cardObj.account):d.account,to:d.type==='transfer'?d.to:'',category:['expense','income'].includes(d.type)?d.category:'',card,notes:d.notes||''};
  if(template){const draft={...C.templateDraft(obj),id:obj.id};delete draft.date;await change(x=>C.saveTemplate(x,draft),'Plantilla guardada');return}
  C.validateTx(s,obj);
  if(standard&&d.type==='expense'&&d.shareExpense&&!t.origin){sharedDraft=obj;return}
  if(rec){
   if(d.end&&d.end<d.date)throw Error('La fecha final debe ser posterior al inicio.');
   const rule={...obj,start:d.date,end:d.end||'',frequency:d.frequency,mode:d.mode,active:d.active==='true',skipped:t.skipped||[]};
   let generated=0;await change(x=>{const r=C.saveRule(x,rule,edit?t:null,C.today(),d.scope||'today');if(r.active&&r.mode==='auto')generated=C.applyRecurring(x,r.id,C.today(),true)},'');
   toast(generated?'Regla guardada · '+generated+' movimientos registrados':'Regla guardada');
  }else{
   await change(x=>{if(t.origin==='recurring'&&t.date!==obj.date)throw Error('No se puede cambiar la fecha de un movimiento recurrente; elimina y registra manualmente.');if(obj.type==='expense'&&!edit)x.settings.lastCategory=obj.category;if(edit)x.transactions=x.transactions.map(v=>v.id===obj.id?obj:v);else x.transactions.push(obj);if(d.saveTemplate){const draft={...C.templateDraft(obj),id:C.uid()};delete draft.date;C.saveTemplate(x,draft)}},d.saveTemplate?'Movimiento y plantilla guardados':'Movimiento guardado');
  }
 },template?'Guardar plantilla':rec?'Guardar regla':'Guardar movimiento',rec?'rule-edit-dialog':standard?'entry-dialog':'',()=>{if(sharedDraft){sharedForm(null,sharedDraft,edit?t.id:'');return true}return false});
 if(standard)bindEntry(form,t);
 if(defaults&&form.elements.description){
  if(options)form.elements.description.setAttribute('list','recent-concepts');
  form.elements.description.enterKeyHint='next';
  form.elements.description.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();form.elements.amount.focus();form.elements.amount.select()}});
 }
 const sync=()=>{
  const type=form.elements.type.value;
  if(rec||standard)form.dataset.movementType=type;
  if(form.elements.shareExpense){form.elements.shareExpense.disabled=type!=='expense';form.querySelector('#shared-toggle').hidden=type!=='expense';if(form.elements.saveTemplate){const sharing=type==='expense'&&form.elements.shareExpense.checked;form.elements.saveTemplate.disabled=sharing;form.querySelector('#save-template-toggle').hidden=sharing;}}
  const togg=(id,show)=>{const el=form.querySelector(id);el.style.display=show?'':'none';el.querySelector('select').disabled=!show};
  togg('#tx-to',type==='transfer');togg('#tx-cat',['income','expense'].includes(type));
  setMoneyMin(form.elements.amount,type==='adjustment'?'':template?'0':'0.01');
  form.querySelector('#tx-hint').textContent=type==='income'&&s.cards.some(c=>c.type==='credit'&&c.id===form.elements.account.value)?'Si es una liquidación o devolución de crédito, utiliza transferencia o ajuste para no incrementar tus ingresos.':type==='transfer'?'Una transferencia mueve dinero entre cuentas; no cambia tu patrimonio ni tu ahorro.':type==='adjustment'?'La variación puede ser positiva o negativa; no afecta al ahorro mensual.':type==='expense'?'El gasto se registra una sola vez, incluso si se paga a crédito.':'El ingreso aumenta el saldo y el ahorro del mes.';
  if(rec){const auto=form.elements.mode.value==='auto';form.querySelector('#rule-hint').textContent=(auto?'Los vencimientos pendientes se registrarán al guardar y al abrir MONEDERO; las coincidencias requieren revisión.':'Los vencimientos aparecerán para confirmarlos antes de registrarse.')+(edit?' Los vencimientos conservados quedan para revisión manual.':'')+' Solo es un apunte contable; no mueve dinero en el banco.'}
 };
 let manualAccount=false,manualCategory=false;
 form.elements.type.onchange=()=>{
  const isExpense=form.elements.type.value==='expense';
  const previous=form.elements.account.value;
  const chosen=defaults&&!manualAccount?(isExpense?prefAccount:C.accountList(s)[0].id):previous;
  form.elements.account.innerHTML=isExpense?sourceOptions(chosen===t.account||chosen===t.card?chosen:C.sources(s).some(a=>a.id===chosen)?chosen:C.expenseSource(s)):accOptions(s.cards.find(c=>c.id===chosen&&c.type==='debit')?.account||chosen);
  if(defaults&&!manualCategory&&form.elements.category)form.elements.category.value=isExpense?prefCategory:'Otros';
  sync();
 };
 if(form.elements.category)form.elements.category.onchange=()=>{manualCategory=true};

 form.elements.account.onchange=()=>{manualAccount=true;sync()};if(form.elements.shareExpense)form.elements.shareExpense.onchange=sync;
 if(rec)form.elements.mode.onchange=sync;
 if(choose)form.elements.template.onchange=()=>{
  const item=templates().find(x=>x.id===form.elements.template.value);if(!item)return;
  manualAccount=manualCategory=true;form.elements.type.value=item.type;form.elements.description.value=item.description;form.elements.account.innerHTML=item.type==='expense'?sourceOptions(item.card||item.account):accOptions(item.account);form.elements.to.value=item.to||form.elements.to.options[0]?.value||'';form.elements.category.value=item.category||'Otros';form.elements.notes.value=item.notes||'';form.elements.amount.value=item.amount?C.moneyText(item.amount):'';form.resetEntry?.();sync();form.elements.amount.focus();
 };
 sync();
}
function adjustForm(id){const a=C.accountList(s).find(x=>x.id===id);if(!a)return;const current=C.balance(s,id);modal('Ajustar saldo · '+a.name,'<div class="form-grid">'+field('Saldo actual calculado', '<strong>'+esc(value(current))+'</strong>',true)+field('Nuevo saldo (€)',amount('new',current,'required'),true)+field('Concepto',input('description','Ajuste de saldo','text','required'),true)+'<p class="form-hint full">Registra la diferencia como ajuste de valoración a fecha de hoy. Para deudas usa saldo negativo. No afecta al cálculo de ingresos o gastos.</p></div>',async d=>{const desired=C.cents(d.new);await change(x=>{const delta=desired-C.balance(x,id);if(!delta)throw Error('El saldo ya coincide.');const t={id:C.uid(),type:'adjustment',date:C.today(),time:clockNow(),account:id,amount:delta,description:requireText(d.description),category:''};C.validateTx(x,t);x.transactions.push(t)})})}
function budgetForm(b){modal(b?'Editar presupuesto':'Nuevo presupuesto','<div class="form-grid">'+field('Mes',input('month',b?.month||month,'month','required'))+field('Categoría',select('category',catOptions(b?.category||s.categories[0])))+field('Límite mensual (€)',amount('amount',b?.amount??10000,'required min="0.01"'),true)+'</div>',async d=>{if(!C.validMonth(d.month))throw Error('Elige un mes válido.');if(s.budgets.some(x=>x.id!==b?.id&&x.month===d.month&&x.category===d.category))throw Error('Ya existe un presupuesto para esa categoría y mes.');const obj={id:b?.id||C.uid(),month:d.month,category:d.category,amount:positive(d.amount)};await change(x=>{x.budgets=x.budgets.filter(y=>y.id!==obj.id).concat(obj)})})}
function goalForm(g){modal(g?'Editar objetivo':'Nuevo objetivo','<div class="form-grid">'+field('Nombre',input('name',g?.name,'text','required maxlength="100"'),true)+field('Objetivo (€)',amount('target',g?.target,'required min="0.01"'))+field('Ahorro actual (€), si es manual',amount('saved',g?.saved,'min="0"'))+field('Vincular cuenta (opcional)',select('account',accOptions(g?.account,true)),true)+field('Asignación de la cuenta (%)',input('share',g?.share!=null?C.moneyText(g.share):'','text','inputmode="decimal" placeholder="Automática"'),true)+'<p class="form-hint full">Los objetivos sin porcentaje se reparten por igual el saldo sin asignar. El reparto solo afecta a la planificación.</p>'+field('Aportación mensual prevista (€)',amount('monthly',g?.monthly,'min="0"'))+field('Fecha objetivo (opcional)',input('deadline',g?.deadline,'date'))+field('Color',color(g?.color))+'<p class="form-hint full">Al vincular una cuenta, el ahorro actual se calcula con su saldo. No crea dinero ni movimientos nuevos.</p></div>',async d=>{const obj={...g,id:g?.id||C.uid(),name:requireText(d.name),target:positive(d.target),saved:nonneg(d.saved),account:d.account,share:d.account&&d.share?.trim()?C.cents(d.share):undefined,monthly:nonneg(d.monthly),deadline:d.deadline,color:safeColor(d.color)};await change(x=>{x.goals=x.goals.filter(y=>y.id!==obj.id).concat(obj)})})}
function deductionGroups(lines){
 return Object.entries(deductionLabels).map(([id,label])=>'<div class="salary-deduction-group"><div class="inline salary-group-head"><strong>'+esc(label)+'</strong><button type="button" class="button small" data-line-add="deduction-'+id+'">'+ico('plus')+' Añadir</button></div><div class="salary-lines" id="deduction-'+id+'" data-deduction-category="'+id+'">'+editableConcepts(lines.filter(l=>C.deductionCategory(l)===id))+'</div></div>').join('');
}
function lineRow(item,index='',grouped=false){
 const name=item?.name||'',base=P.conceptLabel(name);
 const caption=grouped&&base!==name.trim()?'<span class="pay-part-label">'+esc(name.trim().slice(base.length).trim())+'</span>':'';
 return '<div class="salary-row" data-order="'+index+'" data-suggested="'+esc(item?.amount==null?item?.name||'':'')+'">'+caption+'<input aria-label="Concepto" class="line-name" placeholder="Concepto" value="'+esc(item?.name||'')+'">'+moneyControl('',item?.amount??null,'','line-amt')+'<button class="button iconbtn danger line-del" type="button" aria-label="Eliminar concepto">'+ico('trash')+'</button></div>'}
function payForm(p){let controller=null,learning=null,extra=p?.documentInfo||null,attachment=p?.attachment||null,parsed=null,source=p?.source||'',pdfGeneration=0,pdfBusy=false,reviewReference=null,reviewConfirmed=false,reviewPending=false;const f=modal(p?'Ver / editar nómina':'Nueva nómina','<div class="form-grid">'+field('PDF o imagen de nómina · máximo 10 MB','<input type="file" name="pdf" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"><div class="pdf-reader-actions"><button type="button" class="button small" data-pay-read>Leer PDF en el dispositivo o analizar imagen</button></div><p class="form-hint">PDF digital, escaneado o foto JPG, PNG o WebP. Lectura local en español. Adjunta un solo recibo.</p><div id="pdf-result" class="pdf-result" aria-live="polite"></div><div id="attached" class="form-hint">'+(attachment?esc(attachment.name)+' '+btn('Quitar documento','pdf-remove','','small'):'')+'</div>',true)+field('Periodo',input('period',p?.period||(payYear?payYear+month.slice(4):month),'month','required'))+field('Fecha de cobro (si se conoce)',input('date',p?p.date:'','date','max="'+C.today()+'"'))+field('Tipo',select('kind',opt(Object.entries(P.payrollKinds),p?.kind||'ordinaria')))+field('Turno (opcional)',select('shift',opt([['','Sin indicar'],...Object.entries(P.payrollShifts)],p?.shift||'')))+field('Ingresar el líquido íntegro en',select('account',payrollAccountOptions(p?.account||'')),true)+'<p class="form-hint full">Selecciona una cuenta para registrar un único ingreso por el neto, o guarda la nómina sin modificar saldos.</p>'+'<div class="field full"><div class="inline" style="justify-content:space-between"><label>Devengos</label><button type="button" class="button small" data-line-add="earnings">'+ico('plus')+' Añadir</button></div><div class="salary-lines" id="earnings">'+editableConcepts((p?.earnings||[{name:'Sueldo base'},{name:'Complementos'}]))+'</div></div><div class="field full"><label>Retenciones y deducciones</label><div id="deductions">'+deductionGroups(p?.deductions||[{name:'IRPF'},{name:'Seguridad Social'}])+'</div><p class="form-hint">Clasifica cada concepto en su apartado. Si no conoces el desglose, usa Retenciones sin desglose.</p></div><div class="payroll-summary full" id="pay-totals"></div><div class="full" id="pay-review" aria-live="polite"></div><details class="full employer-details" '+(p?.employerContributions?.length?'open':'')+'><summary>Empresa · cotizaciones informativas</summary><p class="form-hint">No forman parte de tus deducciones ni modifican el neto.</p><div class="salary-lines" id="employer">'+editableConcepts((p?.employerContributions||[]))+'</div><button type="button" class="button small" data-line-add="employer">'+ico('plus')+' Añadir aportación</button></details>'+field('Observaciones',textArea('notes',p?.notes),true)+'<p class="form-hint full">Si vinculas una cuenta, se genera o actualiza un único ingreso por el neto. Deja sin vincular si ya registraste ese ingreso.</p></div>',async (d,form)=>{if(!C.validMonth(d.period)||(d.date?!C.validDate(d.date):!!d.account))throw Error('Indica la fecha de cobro real si vinculas una cuenta.');if(pdfBusy)throw Error('Espera a que termine la lectura del documento.');const getLines=id=>[...form.querySelectorAll('#'+id+' .salary-row')].sort((a,b)=>id==='deductions'?0:Number(a.dataset.order||'Infinity')-Number(b.dataset.order||'Infinity')).flatMap(r=>{const name=r.querySelector('.line-name').value.trim(),raw=r.querySelector('.line-amt').value.trim();if(!raw&&(!name||name===r.dataset.suggested))return [];const amount=C.cents(raw);if(!name||!C.validPayrollAmount(amount)){for(let d=r.closest?.('details');d;d=d.parentElement.closest('details'))d.open=true;r.querySelector(name?'.line-amt':'.line-name').focus?.();throw Error(name?'Introduce un importe distinto de cero en cada concepto.':'Indica el nombre del concepto.')}return [{name:requireText(name),amount,...(id==='deductions'&&r.closest?.('[data-deduction-category]')?{category:r.closest('[data-deduction-category]').dataset.deductionCategory}:{})}]});const earnings=getLines('earnings'),deductions=getLines('deductions'),employerContributions=getLines('employer');if(reviewPending)throw Error('Aplica los conceptos detectados o elige usar el documento solo como adjunto.');if(!earnings.length)throw Error('Añade al menos un devengo.');if(reviewReference){const check=P.payrollReviewStatus(reviewReference,earnings,deductions);if(!check.matches)throw Error('Los conceptos no coinciden con los totales detectados. Revisa las diferencias o usa el documento solo como adjunto si la lectura es incorrecta.');if(!reviewReference.canApply&&!reviewConfirmed)throw Error('Confirma que has cotejado la lectura parcial con la nómina original.')}const file=form.elements.pdf.files[0];if(file){if(file.size>10*1024*1024)throw Error('El documento supera los 10 MB.');const mime=(await import('./pdf-reader.mjs?v=096')).documentMime(await file.slice(0,12).arrayBuffer());const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).replace(/^data:[^;]*;base64,/,'data:'+mime+';base64,'));r.onerror=reject;r.readAsDataURL(file)});attachment={name:file.name,data}}const obj={id:p?.id||C.uid(),period:d.period,date:d.date,kind:d.kind,shift:d.shift||'',account:d.account,earnings,deductions,employerContributions,notes:d.notes,attachment,source,documentInfo:extra};checkPayrollIncome(obj);await change(x=>{C.savePayroll(x,obj);if(learning)x.settings.payrollProfiles=U.learnProfile(x.settings.payrollProfiles||[],learning.issuer,learning.rows)})});const recalc=()=>{let e=0,d=0;f.querySelectorAll('#earnings .line-amt').forEach(x=>{try{e+=C.cents(x.value)}catch{}});f.querySelectorAll('#deductions .line-amt').forEach(x=>{try{d+=C.cents(x.value)}catch{}});$('#pay-totals').innerHTML='<div><small>Bruto</small><b>'+esc(value(e))+'</b></div><div><small>Retenciones</small><b>'+esc(value(d))+'</b></div><div><small>Neto</small><b class="'+status(e-d)+'">'+esc(value(e-d))+'</b></div>';const review=f.querySelector('#pay-review');if(review){
 if(!reviewReference){review.innerHTML='';return}
 const check=P.payrollReviewStatus(reviewReference,[{amount:e}],[{amount:d}]),label={gross:'Bruto',deductions:'Deducciones',net:'Líquido'};
 review.innerHTML='<div class="pdf-reconcile '+(check.matches?'pdf-reconcile-ok':'pdf-reconcile-warn')+'"><strong>'+esc(check.known?(check.matches?'Totales detectados coinciden':'Diferencia con los totales del documento'):'Sin totales impresos verificables')+'</strong>'+
 Object.entries(check.differences).filter(([,n])=>n!==0).map(([k,n])=>'<div class="pdf-reconcile-row"><span>'+label[k]+'</span><b>'+esc(signed(n))+'</b></div>').join('')+
 (!check.matches?'<p class="form-hint">Diferencia = impreso menos conceptos. Completa o corrige los importes antes de guardar.</p>':'')+
 (!reviewReference.canApply?'<label class="statement-remember pdf-review-confirm"><input type="checkbox" data-pay-confirm '+(reviewConfirmed?'checked':'')+' '+(!check.matches?'disabled':'')+'><span>He cotejado todos los conceptos y el líquido con el documento original.</span></label>':'')+'</div>';
 }};f.addEventListener('input',e=>{if(e.target.matches?.('[data-pay-confirm]')){reviewConfirmed=!!e.target.checked;return}if(e.target.matches?.('.line-name,.line-amt')){reviewConfirmed=false;
 if(e.target.matches('.line-name'))e.target.closest('.salary-row').querySelector('.pay-part-label')?.remove();
 updateConceptFold(e.target.closest('.pay-fold'))}recalc()});f.addEventListener('click',e=>{const add=e.target.closest('[data-line-add]'),del=e.target.closest('.line-del'),remove=e.target.closest('[data-action="pdf-remove"]');if(add){reviewConfirmed=false;f.querySelector('#'+add.dataset.lineAdd).insertAdjacentHTML('beforeend',lineRow({}));recalc()}if(del){reviewConfirmed=false;const fold=del.closest('.pay-fold');del.closest('.salary-row').remove();updateConceptFold(fold);recalc()}if(remove){controller?.abort();learning=null;extra=null;reviewReference=null;reviewConfirmed=false;reviewPending=false;recalc();pdfGeneration++;pdfBusy=false;parsed=null;const out=$('#pdf-result');if(out)out.innerHTML='';attachment=null;$('#attached').textContent='Documento eliminado al guardar.';f.elements.pdf.value='';f.querySelector('[data-pay-read]').disabled=false}});
 const applyParsed=result=>{
  const priorPeriod=f.elements.period.value;if(result.period)f.elements.period.value=result.period;else if(!p)f.elements.period.value='';
  if(result.date)f.elements.date.value=result.date;else if(result.period&&result.period!==priorPeriod)f.elements.date.value='';
  reviewReference=result;reviewConfirmed=false;reviewPending=false;
  if(result.kind)f.elements.kind.value=result.kind;
  f.querySelector('#earnings').innerHTML=editableConcepts(result.earnings);
  f.querySelector('#deductions').innerHTML=deductionGroups(result.deductionLines);
  const employer=f.querySelector('#employer');
  employer.innerHTML=editableConcepts((result.employerContributions||[]));
  if(result.employerContributions?.length)employer.closest('details').open=true;
  source=result.format==='madrid'?'pdf-madrid':result.ocr?'ocr':'pdf';modalDirty=true;recalc();
 };
 const preview=result=>{
  const details=result.format==='madrid'&&(result.canApply||result.canReview)?'<div class="pdf-detail-counts">'+(result.combinedPages?'<span>'+result.combinedPages+' páginas · un recibo</span>':'')+'<span>'+result.earnings.length+' abonos</span><span>'+result.deductionLines.length+' deducciones</span><span>'+result.employerContributions.length+' aportaciones empresa</span></div>':'';
  return '<strong>'+esc(result.format==='madrid'?(result.canApply?'Ayuntamiento de Madrid · verificado':'Ayuntamiento de Madrid · revisar lectura'):'Datos detectados')+'</strong><div class="pdf-preview-grid">'+[['Bruto',result.gross],['Neto',result.net],['IRPF',result.irpf],['Deducciones',result.deductions]].map(([k,v])=>'<div><small>'+k+'</small><b>'+esc(v===null?'No detectado':value(v))+'</b></div>').join('')+'</div>'+details+'<p>'+esc(result.period?C.monthLabel(result.period):'Periodo por confirmar')+'</p>'+result.warnings.map(x=>'<p class="form-hint">'+esc(x)+'</p>').join('')+
 (result.issues?.length?'<details class="pdf-issues"><summary>'+result.issues.length+' filas para comprobar</summary>'+result.issues.slice(0,20).map(x=>'<p class="form-hint">Página '+x.page+' · fila de texto '+x.row+': '+esc(x.reason)+'</p>').join('')+'</details>':'');
 };
 const profiles=()=>s.settings.payrollProfiles||[];
 const profileFor=name=>profiles().find(v=>v.key===U.normalize(name).slice(0,100));
 const importEditor=result=>{
  const issuer=result.issuer||p?.documentInfo?.issuer||'',profile=profileFor(issuer);
  const items=result.candidates.map(c=>U.inferRow(c,profile));
  return '<div class="universal-editor"><div class="reader-title">'+ico('salary')+'<strong>'+(result.ocr?'Lectura por OCR':'Lectura del documento')+' · '+items.length+' partidas</strong></div>'+
   '<label>Empresa o emisor<input data-issuer list="pay-issuers" maxlength="100" placeholder="Indica la empresa" value="'+esc(issuer)+'"></label><datalist id="pay-issuers">'+profiles().map(x=>'<option value="'+esc(x.name)+'"></option>').join('')+'</datalist>'+
   '<label class="statement-remember"><input type="checkbox" data-remember>Recordar conceptos y columnas para este emisor</label>'+
   '<p class="form-hint">Comprueba los totales impresos. Puedes corregir errores de lectura. Las bases y aportaciones empresariales no modifican el líquido.</p>'+
   '<div class="reader-totals">'+[['gross','Bruto'],['deductions','Deducciones'],['net','Líquido']].map(([key,label])=>'<label data-ref="'+key+'">'+label+moneyControl('',result[key])+'</label>').join('')+'</div>'+
   '<label>Tipo de IRPF impreso (%)<input type="text" inputmode="'+(C.preferences(s).keyboard==='system'?'decimal':'none')+'" data-rate maxlength="7" placeholder="Sin indicar" value="'+esc(result.rate||'')+'"></label>'+
   items.map((r,i)=>'<div class="reader-item" data-candidate="'+i+'"><div class="reader-source"><strong data-status>'+esc(r.learned?'Aprendido':r.role==='pending'?'Por clasificar':r.uncertain?'Comprobar importe':'Revisar')+'</strong><span>'+esc(r.page?'Pág. '+r.page:'Resumen')+'</span></div>'+
    (r.source?'<small>'+esc(s.settings.hide?'Importes ocultos':r.source)+'</small>':'')+
    '<input aria-label="Concepto '+(i+1)+'" data-name maxlength="180" value="'+esc(r.name)+'">'+
    '<div class="reader-pair"><select aria-label="Clasificación '+(i+1)+'" data-role>'+opt(Object.entries(U.roles),r.role)+'</select>'+moneyControl('',r.amount)+'</div></div>').join('')+
   '<p class="form-hint" data-import-error role="alert"></p><button class="button primary" type="button" data-import-lines>Pasar al desglose</button></div>';
 };
 const clearExtract=()=>{reviewReference=null;reviewConfirmed=false;reviewPending=false;learning=null;extra=null;parsed=null;recalc()};
 const manualButton='<button type="button" class="button small" data-pay-manual>Usar solo como adjunto</button>';
 const ocrButton='<button type="button" class="button small" data-pay-ocr>Reintentar con OCR</button>';
 const details=meta=>meta?'<div class="reader-extra"><strong>'+esc(meta.issuer||'Datos del documento')+'</strong>'+
  (meta.rate?'<p>Tipo de IRPF · '+esc(s.settings.hide?'•••••':meta.rate+' %')+'</p>':'')+
  (meta.information||[]).map(x=>'<p>'+esc(x.name)+' · '+esc(value(x.amount))+'</p>').join('')+'</div>':'';
 const renderImport=result=>{
  const out=$('#pdf-result');
  if(result.format==='universal'){
   reviewPending=true;
   out.innerHTML=result.warnings.map(x=>'<p class="form-hint">'+esc(x)+'</p>').join('')+
    (result.candidates.length?importEditor(result):'')+'<div class="pdf-review-actions">'+(!result.ocr?ocrButton:'')+manualButton+'</div>';
   return;
  }
  const occupied=[...f.querySelectorAll('#earnings .line-amt, #deductions .line-amt, #employer .line-amt')].some(x=>x.value.trim());
  if(result.canApply&&!p&&!occupied){applyParsed(result);out.innerHTML=preview(result)+'<p class="pdf-applied">Conceptos cargados. Revisa antes de guardar.</p>'+manualButton}
  else {reviewPending=true;out.innerHTML=preview(result)+'<div class="pdf-review-actions">'+(result.canApply||result.canReview?'<button type="button" class="button primary small" data-pay-apply>'+esc(result.canApply?'Aplicar datos detectados':'Revisar conceptos detectados')+'</button>':'')+ocrButton+manualButton+'</div>'}
 };
 const readPDF=async(forceOCR=false)=>{
  const out=$('#pdf-result'),file=f.elements.pdf.files[0],readButton=f.querySelector('[data-pay-read]');
  if(!file&&!attachment){out.textContent='Selecciona un PDF o una imagen.';return}
  controller?.abort();controller=new AbortController();const signal=controller.signal;
  const generation=++pdfGeneration;pdfBusy=true;readButton.disabled=true;clearExtract();
  const current=()=>$('#modal-form')===f&&$('#modal')?.open&&generation===pdfGeneration&&!signal.aborted;
  out.textContent='Leyendo documento localmente…';
  try{
   if(file&&file.size>10*1024*1024)throw Error('El documento supera los 10 MB.');
   const bytes=file?await file.arrayBuffer():Uint8Array.from(atob(attachment.data.split(',')[1]),c=>c.charCodeAt(0));
   const lib=await import('./pdf-reader.mjs?v=096');
   const result=await lib.inspectDocument(bytes,{signal,forceOCR,onProgress:msg=>{if(current())out.textContent=msg}});
   if(!current())return;parsed=result;renderImport(result);
  }catch(err){if(current()){reviewPending=true;out.innerHTML='<p class="form-hint">'+esc('No se pudo leer el documento. '+(err.message||'Prueba con un PDF digital o una foto más nítida.'))+'</p>'+manualButton}}
  finally{if(generation===pdfGeneration){pdfBusy=false;readButton.disabled=false}}
 };
 if(typeof document.querySelector('#modal')?.addEventListener==='function')$('#modal').addEventListener('close',()=>controller?.abort(),{once:true});
 f.addEventListener('change',e=>{
  if(e.target.name==='pdf'){
   controller?.abort();pdfGeneration++;pdfBusy=false;clearExtract();const out=$('#pdf-result');if(out)out.innerHTML='';
   if(f.elements.pdf.files[0])readPDF();else f.querySelector('[data-pay-read]').disabled=false;
  }
  if(e.target.matches?.('[data-issuer]')&&parsed?.candidates){
   const profile=profileFor(e.target.value);
   f.querySelectorAll('[data-candidate]').forEach((el,i)=>{
    if(el.dataset.edited)return;
    const r=U.inferRow(parsed.candidates[i],profile);
    el.querySelector('[data-money]').disabled=r.role==='skip';el.querySelector('[data-role]').value=r.role;el.querySelector('[data-status]').textContent=r.learned?'Aprendido':r.role==='pending'?'Por clasificar':'Revisar';
   });
  }
  if(e.target.matches?.('[data-role]')){
   const el=e.target.closest('[data-candidate]');el.dataset.edited='1';el.querySelector('[data-status]').textContent=e.target.value==='pending'?'Por clasificar':'Revisado';
   el.querySelector('[data-money]').disabled=e.target.value==='skip';
  }
 });
 f.addEventListener('click',async e=>{
  if(e.target.closest('[data-import-lines]')&&parsed?.candidates){
   const out=$('#pdf-result'),error=f.querySelector('[data-import-error]');
   try{
    const rows=[...f.querySelectorAll('[data-candidate]')].map((el,i)=>{
     const role=el.querySelector('[data-role]').value;
     return {...parsed.candidates[i],name:el.querySelector('[data-name]').value.trim(),role,amount:role==='skip'?0:C.cents(el.querySelector('[data-money]').value)};
    });
    const fields=U.splitCandidates(rows),issuer=f.querySelector('[data-issuer]').value.trim(),remember=f.querySelector('[data-remember]').checked;
    if(remember&&!U.normalize(issuer))throw Error('Indica la empresa para recordar conceptos.');
    const ref={};for(const el of f.querySelectorAll('[data-ref]')){const raw=el.querySelector('[data-money]').value.trim();ref[el.dataset.ref]=raw?C.cents(raw):null}
    if(Object.values(ref).every(Number.isSafeInteger)&&ref.gross-ref.deductions!==ref.net)throw Error('Comprueba los tres totales impresos. Bruto menos deducciones debe coincidir con el líquido.');
    const rate=f.querySelector('[data-rate]').value.trim().replace('.',',');
    if(rate&&(!/^\d{1,3}(,\d{1,3})?$/.test(rate)||Number(rate.replace(',','.'))>100))throw Error('Revisa el porcentaje de IRPF.');
    if([...f.querySelectorAll('#earnings .line-amt, #deductions .line-amt, #employer .line-amt')].some(x=>x.value.trim())&&!window.confirm('Se sustituirá el desglose actual del formulario por las filas revisadas. ¿Continuar?'))return;
    learning=remember?{issuer,rows}:null;extra={issuer,information:fields.information,rate};
    const result={...parsed,...fields,...ref,canApply:false};applyParsed(result);
    out.innerHTML='<p class="pdf-applied">Desglose preparado. Completa las partidas que falten y confirma los importes al final.</p>'+details(extra)+manualButton;
    f.querySelector('#earnings')?.scrollIntoView?.({block:'nearest'});
   }catch(err){error.textContent=err.message}return;
  }
  if(e.target.closest('[data-pay-apply]')&&(parsed?.canApply||parsed?.canReview)){applyParsed(parsed);$('#pdf-result').innerHTML=preview(parsed)+'<p class="pdf-applied">Revisa los conceptos antes de guardar.</p>'+manualButton;return}
  if(e.target.closest('[data-pay-manual]')){if(!window.confirm('Se conservarán los campos del formulario y se ignorará la lectura. Comprueba los importes manualmente.'))return;clearExtract();source='manual';$('#pdf-result').textContent='Solo adjunto. Introduce los conceptos manualmente.';return}
  if(e.target.closest('[data-pay-ocr]'))await readPDF(true);
  if(e.target.closest('[data-pay-read]'))await readPDF();
 });
 if(extra)$('#pdf-result').innerHTML=details(extra);
 recalc()}
function payLinkForm(p){
 if(!p)return;
 const total=C.payrollTotal(p).net;if(total<=0){toast('Esta nómina no tiene un líquido positivo.');return}
 if(!payrollAccounts(p.account).length){accountForm();toast('Crea primero una cuenta para recibir el ingreso.');return}
 modal(p.account?'Cambiar cuenta de ingreso':'Ingresar líquido de nómina','<div class="payroll-link-hero"><small>'+esc(C.monthLabel(p.period))+'</small><strong>'+esc(value(total))+'</strong><span>Líquido íntegro</span></div><div class="form-grid">'+field('Cuenta de destino',select('account',payrollAccountOptions(p.account||'',false),'required'),true)+field('Fecha real de abono',input('date',p.date||'','date','required max="'+C.today()+'"'),true)+(p.kind==='resumen'?'<p class="form-hint full">Es un resumen mensual. Vincúlalo solo si quieres registrar ese total como un ingreso único y no está contabilizado.</p>':'')+'<p class="form-hint full">'+(p.account?'Se actualizará el ingreso existente en la cuenta seleccionada, sin duplicarlo.':'Se creará un único ingreso asociado a esta nómina. No supone una transferencia bancaria real.')+'</p></div>',async d=>{
  if(!payrollAccounts(p.account).some(a=>a.id===d.account))throw Error('Selecciona una cuenta de destino.');
  const current=s.payrolls.find(x=>x.id===p.id);if(!current)throw Error('La nómina ya no existe.');
  const updated={...current,account:d.account,date:d.date};checkPayrollIncome(updated);await change(x=>C.savePayroll(x,updated),p.account?'Cuenta de ingreso actualizada':'Líquido ingresado en '+C.accountName(s,d.account));
 },p.account?'Actualizar cuenta':'Registrar ingreso');
}
function payrollImportForm(){
 const f=modal('Importar historial de nóminas','<div class="form-grid">'+field('Archivo privado JSON','<input type="file" name="history" accept=".json,application/json" required>',true)+'<div class="pdf-result full" id="history-preview" aria-live="polite"></div><p class="form-hint full">Añade meses no registrados. No sustituye tus datos ni crea ingresos, movimientos o saldos. Los meses existentes se omiten.</p></div>',async(_,form)=>{
  const file=form.elements.history.files[0];if(!file||file.size>2*1024*1024)throw Error('Selecciona el archivo de historial JSON (máximo 2 MB).');
  const data=JSON.parse(await file.text()),preview=P.previewPayrollImport(s,data);if(!preview.add.length){toast('Todos los meses ya están registrados.');return}
  let count;await change(x=>{count=P.mergePayrollImport(x,data)},'');payYear=preview.last.slice(0,4);payMonthFocus=preview.last;tab='salary';go('payroll');toast(count.added+' meses importados · '+count.skipped+' omitidos');
 },'Importar historial');
 f.addEventListener('change',async e=>{if(e.target.name!=='history')return;const out=$('#history-preview');try{const file=e.target.files[0];if(!file||file.size>2*1024*1024)throw Error('Archivo no válido.');const p=P.previewPayrollImport(s,JSON.parse(await file.text()));out.innerHTML='<strong>'+p.add.length+' meses nuevos</strong><p>'+esc(C.monthLabel(p.first))+' — '+esc(C.monthLabel(p.last))+'</p><p>'+p.skipped.length+' meses existentes se omitirán.</p>'}catch(err){out.textContent=err.message}});
}
function pendingForm(p){modal(p?'Editar retribución':'Nueva retribución pendiente','<div class="form-grid">'+field('Concepto',input('description',p?.description,'text','required maxlength="120"'),true)+field('Fecha de referencia',input('date',p?.date||C.today(),'date','required'))+field('Importe esperado (€)',amount('amount',p?.amount,'required min="0.01"'))+field('Notas',textArea('notes',p?.notes),true)+'<p class="form-hint full">Registra el importe previsto (preferiblemente neto si lo conoces). No afecta a tus saldos hasta registrar un cobro con cuenta vinculada.</p></div>',async d=>{const a=positive(d.amount);if(p&&a<C.sum(p.payments,z=>z.amount))throw Error('El importe no puede ser inferior a lo ya cobrado.');const obj={id:p?.id||C.uid(),description:requireText(d.description),date:d.date,amount:a,notes:d.notes,payments:p?.payments||[]};await change(x=>{x.pending=x.pending.filter(y=>y.id!==obj.id).concat(obj)})})}
function pendingPay(p){const left=p.amount-C.sum(p.payments,x=>x.amount);modal('Registrar cobro','<div class="form-grid">'+field('Concepto','<strong>'+esc(p.description)+'</strong>',true)+field('Importe cobrado (€)',amount('amount',left,'required min="0.01" max="'+moneyInput(left)+'"'))+field('Fecha',input('date',C.today(),'date','required max="'+C.today()+'"'))+field('Cuenta (opcional)',select('account',accOptions('',true)),true)+'<p class="form-hint full">Sin vincular: marca como cobrado sin crear ingreso, por ejemplo si ya está incluido en tu nómina.</p></div>',async d=>change(x=>C.settlePending(x,p.id,positive(d.amount),d.date,d.account)))}
function categoryForm(old){modal(old?'Editar categoría':'Nueva categoría','<div class="form-grid">'+field('Nombre',input('name',old,'text','required maxlength="60"'),true)+(old?'<div class="full">'+btn('Eliminar categoría','category-del:'+encodeURIComponent(old),'trash','small danger')+'</div>':'')+'</div>',async d=>{const name=requireText(d.name);if(s.categories.some(c=>c.toLowerCase()===name.toLowerCase()&&c!==old))throw Error('La categoría ya existe.');await change(x=>{if(old)C.replaceCategory(x,old,name);else x.categories.push(name)})})}
function confirmAction(title,copy,fn,label='Eliminar',variant='',afterSave=null){modal(title,'<p class="smalltext" style="line-height:1.6">'+esc(copy)+'</p>',fn,label,variant,afterSave)}
async function download(name,data,type){
 const blob=new Blob([data],{type});
 if((apple()||installed())&&typeof File==='function'&&navigator.share&&navigator.canShare){
  const file=new File([blob],name,{type});
  try{if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return true}}catch(err){if(err.name==='AbortError')return false}
 }
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return true;
}
async function csv(){
 const cell=v=>'"'+(v&&typeof v==='object'&&Object.hasOwn(v,'cents')?C.moneyText(v.cents,false):typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:String(v??'')).replace(/"/g,'""')+'"';
 const lines=[['Fecha','Hora','Tipo','Concepto','Cuenta','Destino','Tarjeta','Categoría','Importe EUR','Notas'],...(page==='transactions'&&moveTab==='history'?historyRows():C.sortTransactions(s.transactions)).map(t=>[t.date,t.time||'',txLabel(t),t.description,C.accountName(s,t.account),t.to?C.accountName(s,t.to):'',s.cards.find(c=>c.id===t.card)?.name||'',t.category,{cents:t.type==='expense'?-t.amount:t.amount},t.notes||''])];
 if(await download('MONEDERO-movimientos-'+C.today()+'.csv','\uFEFF'+lines.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8'))toast('Archivo CSV preparado')
}
function pinForm(){if(demoMode){toast('El PIN se configura en tus datos reales.');return}modal('Bloqueo mediante PIN','<div class="form-grid">'+(s.settings.pin?field('PIN actual',input('current','','password','required inputmode="numeric" pattern="[0-9]{4,8}"'),true):'')+field('Nuevo PIN (4–8 cifras)',input('pin','','password','inputmode="numeric" pattern="[0-9]{4,8}" '+(s.settings.pin?'':'required')),true)+field('Confirmar nuevo PIN',input('confirm','','password','inputmode="numeric" pattern="[0-9]{4,8}"'),true)+'<p class="form-hint full">'+(s.settings.pin?'Deja el nuevo PIN vacío para quitar el bloqueo. ':'')+'No cifra tus datos ni sustituye el bloqueo del dispositivo. No existe recuperación por correo.</p></div>',async d=>{if(s.settings.pin&&(await pinHash(d.current,s.settings.pin.salt))!==s.settings.pin.hash)throw Error('PIN actual incorrecto.');if(d.pin!==d.confirm)throw Error('Los PIN no coinciden.');if(d.pin&&!/^\d{4,8}$/.test(d.pin))throw Error('Introduce entre 4 y 8 cifras.');let config=null;if(d.pin){const sl=salt();config={salt:sl,hash:await pinHash(d.pin,sl)}}await change(x=>{x.settings.pin=config})})}
function restoreForm(){modal('Restaurar copia de seguridad','<div class="form-grid">'+field('Copia JSON de MONEDERO','<input required type="file" name="backup" accept=".json,application/json">',true)+'<p class="form-hint full">Esta operación reemplaza los datos actuales. Exporta una copia antes de continuar. La copia debe proceder de MONEDERO.</p></div>',async (_,f)=>{const file=f.elements.backup.files[0];if(!file||file.size>100*1024*1024)throw Error('Archivo no válido o demasiado grande (máximo 100 MB).');const imported=C.validateBackup(JSON.parse(await file.text()));if(imported.settings.pin){imported.settings.pin=null;}await change(x=>{Object.keys(x).forEach(k=>delete x[k]);Object.assign(x,imported)},'Copia restaurada. Configura de nuevo el PIN si lo necesitas.');},'Restaurar datos')}
function transactionRemovalMessage(id){
 const tx=s.transactions.find(t=>t.id===id);
 return (tx?tx.description+' · '+formatDate(tx.date)+' · '+txSign(tx)+'. ':'')+'El saldo y las estadísticas se recalcularán.';
}
async function handle(action,e){const [op,id,id2]=action.split(':');if(modalSaving&&op!=='modal-close')return;if(saveBusy&&op!=='modal-close'){toast('Espera a que termine el guardado.');return}switch(op){
 case 'home-custom':customizeHome();break;
 case 'home-default':{const f=$('#modal-form');f.dataset.compact='1';for(const c of C.homeCardCatalog){const el=f.elements['home-'+c.id];if(el)el.checked=C.defaultHome().favorites.includes(c.id)}modalDirty=true;break}
 case 'home-arrange':arrangeHomeCard(id);break;
 case 'home-step':await change(x=>{x.settings.homeLayout=C.stepHomeCard(x.settings.homeLayout,id,Number(id2))},'Orden guardado');closeModal(true);break;
 case 'nav':if($('#modal')?.open&&$('#modal').querySelector?.('.movement-sheet'))closeModal(true);if(id==='lock'||id==='hide')return handle(id);if(id==='accounts')detailAccount='';go(id);break;
 case 'period':choosePeriod(id);break;
 case 'agenda':ruleFilter=['active','paused'].includes(id)?id:'all';render();break;
 case 'forecast-prev':case 'forecast-next':forecastMonth=C.shiftMonth(forecastMonth,op==='forecast-prev'?-1:1);render();break;
 case 'prev-month':month=C.shiftMonth(month,-1);txPage=0;render();break;
 case 'next-month':month=C.shiftMonth(month,1);txPage=0;render();break;
 case 'prev-year':payYear=C.shiftMonth((payYear||month.slice(0,4))+'-01',-12).slice(0,4);payMonthFocus=null;render();break;
 case 'next-year':payYear=C.shiftMonth((payYear||month.slice(0,4))+'-01',12).slice(0,4);payMonthFocus=null;render();break;
 case 'drawer':openDrawer();break;
 case 'drawer-close':if(e?.target.closest('.drawer-inner')&&!e.target.closest('button'))return;closeDrawer();break;
 case 'hide':await change(x=>{x.settings.hide=!x.settings.hide},'');break;
 case 'toggle-theme':{const theme=resolvedTheme()==='dark'?'light':'dark';await change(x=>{x.settings.theme=theme},'Modo '+(theme==='dark'?'oscuro':'claro')+' activado');break}
 case 'demo-start':if(!demoMode){detailAccount='';demoMode=true;s=C.demo();month=C.monthNow();go('home');toast('Demostración activada')}break;
 case 'demo-exit':detailAccount='';demoMode=false;s=real;month=C.monthNow();go('home');toast('Has vuelto a tus datos');break;
 case 'modal-close':closeModal();break;
 case 'reload':location.reload();break;
 case 'check-update':if(!pwaRegistration){toast('Servicio de actualización aún no disponible.');break}lastUpdateCheck=0;await pwaRegistration.update();toast(updateReady?'Nueva versión preparada.':'Comprobación de actualización iniciada.');break;
 case 'update-now':if(!saveBusy&&!modalSaving&&!$('#modal')?.open&&!drawer)location.reload();else toast('Termina de editar antes de actualizar.');break;
 case 'recovery-export':if(recoveryData){const copy=structuredClone(recoveryData);if(copy.settings)copy.settings.pin=null;await download('MONEDERO-recuperacion-'+C.today()+'.json',JSON.stringify(copy,null,2),'application/json')}break;
 case 'tx-view':movementSheet(id);break;
 case 'tx-page':txPage+=Number(id);render();window.scrollTo({top:0,behavior:'instant'});break;
 case 'pdf-remove':break;
 case 'history-reset':filtersExpanded=false;filter={q:'',type:'',account:'',category:'',period:'selected'};txPage=0;moveTab='history';go('transactions');break;
 case 'move-tab':txPage=0;if(id==='recurring'){ruleFilter='all';forecastMonth=C.monthNow()}moveTab=['history','recurring','templates','shared'].includes(id)?id:'history';go('transactions');break;
 case 'shared-new':sharedForm();break;
 case 'shared-detail':sharedDetail(id);break;
 case 'shared-edit':{const g=sharedGroup(id);if(g)sharedForm(g);break}
 case 'bizum':await markBizum(id,id2);break;
 case 'shared-extra':sharedPayForm(id,id2,false,true);break;
 case 'shared-pay':sharedPayForm(id,id2);break;
 case 'shared-link':sharedPayForm(id,id2,true);break;
 case 'shared-unpay':{const g=sharedGroup(id),p=g?.payments.find(x=>x.id===id2);if(!p)break;confirmAction('Deshacer cobro',C.sharedRemovalPlan(s,id).keep.includes(p.txId)?'Se conservará el ingreso original y volverá a ser ordinario. El importe volverá a estar pendiente.':'Se eliminará el abono de la cuenta y volverá a estar pendiente.',()=>change(x=>C.undoSharedReceipt(x,id,id2),'Cobro anulado'),'Anular','shared-dialog',()=>{sharedDetail(id);return true});break}
 case 'shared-settle':confirmAction('Asumir el importe pendiente','No habrá otro cargo bancario. El importe no recuperado se añadirá a tus gastos personales de hoy.',()=>change(x=>C.settleSharedWithoutPayment(x,id),'Importe asumido'),'Asumir','shared-dialog',()=>{sharedDetail(id);return true});break;
 case 'shared-reopen':confirmAction('Reabrir reparto','Se restaurarán las cantidades asumidas como pendientes de recibir. Los cobros se conservan.',()=>change(x=>C.reopenShared(x,id),'Reparto reabierto'),'Reabrir','shared-dialog',()=>{sharedDetail(id);return true});break;
 case 'shared-unlink':confirmAction('Desvincular reparto','Se mantendrán todos los movimientos bancarios y volverán a contabilizarse como gasto e ingresos ordinarios. Se eliminará el seguimiento de participantes.',()=>change(x=>C.unlinkSharedExpense(x,id),'Reparto desvinculado'),'Desvincular','shared-dialog');break;
 case 'shared-delete':removeSplit(id);break;
 case 'tx-new':txForm();break;
 case 'tx-edit':{const t=s.transactions.find(t=>t.id===id);if(t)txForm(t);break}
 case 'tx-del':confirmAction('Eliminar movimiento',transactionRemovalMessage(id),()=>change(x=>C.removeTx(x,id)));break;
 case 'account-options':{
 const a=s.accounts.find(x=>x.id===id),card=s.cards.find(x=>x.id===id);
 if(!a&&!card)break;
 const prefix=card?'card':'account';
 modal((a||card).name,'<div class="option-stack">'+btn('Editar',prefix+'-edit:'+id,'edit')+(card?.type==='credit'?btn('Liquidar tarjeta','card-pay:'+id,'swap'):'')+(a?btn('Ajustar saldo','adjust:'+id,'wallet'):'')+btn('Eliminar',prefix+'-del:'+id,'trash','danger')+'</div>',async()=>{},'Cerrar');break}
 case 'account-open':openAccount(id);break;
 case 'account-list':detailAccount='';go('accounts');break;
 case 'account-more':detailLimit+=80;render();break;
 case 'detail-period':detailPeriod=id;detailLimit=80;render();break;
 case 'account-prev':detailMonth=C.shiftMonth(detailMonth,detailPeriod==='year'?-12:-1);detailLimit=80;render();break;
 case 'account-next':detailMonth=C.shiftMonth(detailMonth,detailPeriod==='year'?12:1);detailLimit=80;render();break;
 case 'rail':{const el=$('[data-rail="'+id+'"]');el?.scrollBy({left:Number(id2)*(el.children[1].offsetLeft-el.children[0].offsetLeft),behavior:C.preferences(s).motion==='reduce'?'instant':'smooth'});break}
 case 'account-tx':{const c=s.cards.find(x=>x.id===id);txForm({account:c?.type==='debit'?c.account:id,card:c?.id||'',type:'expense'});break}
 case 'account-csv':await accountCSV(id);break;
 case 'dismiss-diff':await change(x=>{const b=x.statementImports.find(b=>b.id===id);if(b)b.dismissedDiff=b.closing-C.balance(x,b.account,b.end)},'Aviso oculto · Extracto conservado');break;
 case 'statement-import':statementImport(id);break;
 case 'statement-history':statementHistory(id);break;
 case 'statement-batch':statementBatch(id,Math.max(0,Number(id2)||0));break;
 case 'statement-undo':{const b=(s.statementImports||[]).find(x=>x.id===id);if(!b)break;let result;confirmAction('Revertir importación','Se revertirán los movimientos creados y las vinculaciones realizadas por este extracto que sigan intactos. Se conservarán los movimientos editados, preexistentes o vinculados a otros extractos.',()=>change(x=>{result=S.reverseStatement(x,id)},''),'Revertir','statement-dialog',()=>{toast(result.removed+' eliminados · '+result.restored+' restaurados · '+result.retained+' conservados');statementHistory(b.account);return true});break}
 case 'statement-rules':statementRules();break;
 case 'statement-rule-new':statementRuleForm();break;
 case 'statement-rule-edit':statementRuleForm(id);break;
 case 'statement-rule-delete':confirmAction('Eliminar regla','Los movimientos ya clasificados no cambiarán.',()=>change(x=>S.removeStatementRule(x,id),'Regla eliminada'),'Eliminar','statement-dialog',()=>{statementRules();return true});break;
 case 'account-new':accountForm();break;
 case 'account-favorite':await change(x=>{const a=x.accounts.find(v=>v.id===id);if(a)a.favorite=!a.favorite},'');break;
 case 'account-edit':accountForm(s.accounts.find(a=>a.id===id));break;
 case 'account-del':if(C.references(s,id)){toast('No puedes eliminar una cuenta vinculada a movimientos, tarjetas u otros registros.');break}confirmAction('Eliminar cuenta','Se eliminará también su saldo inicial del patrimonio.',()=>change(x=>{x.accounts=x.accounts.filter(a=>a.id!==id)}));break;
 case 'card-new':cardForm();break;
 case 'card-edit':cardForm(s.cards.find(c=>c.id===id));break;
 case 'card-del':if(C.references(s,id)){toast('La tarjeta tiene movimientos o registros asociados y no puede eliminarse.');break}confirmAction('Eliminar tarjeta','Se eliminará la tarjeta y, si es crédito, su deuda inicial.',()=>change(x=>{x.cards=x.cards.filter(c=>c.id!==id)}));break;
 case 'card-pay':{const c=s.cards.find(c=>c.id===id),n=Math.max(0,-C.balance(s,id));if(!n){toast('No hay importe dispuesto pendiente.');break}modal('Liquidar tarjeta · '+c.name,'<div class="form-grid">'+field('Cuenta de cargo',select('account',accOptions(c.account,false,true)),true)+field('Importe a pagar (€)',amount('amount',n,'required min="0.01" max="'+moneyInput(n)+'"'))+field('Fecha',input('date',C.today(),'date','required max="'+C.today()+'"'))+'<p class="form-hint full">Una liquidación es una transferencia a la cuenta de crédito, no un nuevo gasto.</p></div>',async d=>{const amount=positive(d.amount);const debt=Math.max(0,-C.balance(s,id,d.date));if(amount>debt)throw Error('El importe supera la deuda a esa fecha.');await change(x=>{const t={id:C.uid(),type:'transfer',date:d.date,time:d.date===C.today()?clockNow():'',description:'Liquidación · '+c.name,account:d.account,to:c.id,amount,category:''};C.validateTx(x,t);x.transactions.push(t)})});break}
 case 'adjust':adjustForm(id);break;
 case 'budget-new':budgetForm();break;
 case 'budget-edit':budgetForm(s.budgets.find(b=>b.id===id));break;
 case 'budget-del':confirmAction('Eliminar presupuesto','No se eliminarán tus gastos.',()=>change(x=>{x.budgets=x.budgets.filter(y=>y.id!==id)}));break;
 case 'budget-copy':{const prev=C.shiftMonth(month,-1),bs=s.budgets.filter(b=>b.month===prev&&!s.budgets.some(x=>x.month===month&&x.category===b.category));if(!bs.length){toast('No hay presupuestos del mes anterior que copiar.');break}await change(x=>{x.budgets.push(...bs.map(b=>({...b,id:C.uid(),month})))},'Presupuestos copiados');break}
 case 'goal-new':goalForm();break;
 case 'goal-symbol':goalAppearance(s.goals.find(g=>g.id===id));break;
 case 'goal-edit':goalForm(s.goals.find(g=>g.id===id));break;
 case 'goal-del':confirmAction('Eliminar objetivo','No se modifican los saldos ni movimientos de tus cuentas.',()=>change(x=>{x.goals=x.goals.filter(y=>y.id!==id)}));break;
 case 'rec-new':txForm({},true);break;
 case 'rec-edit':txForm(rules().find(r=>r.id===id),true);break;
 case 'rec-del':confirmAction('Eliminar regla','Los movimientos ya generados se conservan.',()=>change(x=>{x.recurring=x.recurring.filter(r=>r.id!==id)}),'Eliminar','rule-confirm-dialog');break;
 case 'rec-toggle':{const r=rules().find(x=>x.id===id);if(!r)break;if(r.active){confirmAction('Pausar regla','No se registrarán nuevos vencimientos mientras esté pausada.',()=>change(x=>{const current=x.recurring.find(v=>v.id===id);C.saveRule(x,{...current,active:false},current)},'Regla pausada'),'Pausar','rule-confirm-dialog')}else{confirmAction('Reanudar regla','La programación continuará desde hoy; no se recuperarán los vencimientos del periodo de pausa.',()=>change(x=>{const p=x.recurring.find(v=>v.id===id);const next=C.saveRule(x,{...p,active:true},p);if(next.mode==='auto')C.applyRecurring(x,id,C.today(),true)},'Regla reanudada'),'Reanudar','rule-confirm-dialog')}break}
 case 'rec-review':reviewRule(id);break;
 case 'rec-edit-one':editRecurringOccurrence(id,id2);break;
 case 'rec-back':if(!modalDirty||window.confirm?.('¿Volver sin registrar los cambios?'))reviewRule(id);break;
 case 'rec-history':ruleHistory(id);break;
 case 'rec-apply':{let n=0;await change(x=>{n=C.applyRecurring(x,id)},'');toast(n?n+' movimientos registrados':'No hay movimientos nuevos sin coincidencias');break}
 case 'rec-one':{const r=rules().find(x=>x.id===id),d=r&&dueInfo(r).due.find(x=>x.date===id2);if(!d)break;const perform=async()=>{await change(x=>{C.applyRecurringDate(x,id,id2,!!d.duplicate)},'Vencimiento registrado')};confirmAction(d.duplicate?'Confirmar posible duplicado':'Registrar vencimiento',d.duplicate?'Ya existe un movimiento con la misma fecha, cuenta e importe. Confirma solo si son dos operaciones distintas.':'Se registrará el vencimiento del '+formatDate(id2)+'.',perform,'Registrar','rule-confirm-dialog',()=>reviewRemaining(id));break}
 case 'rec-skip':confirmAction('Omitir vencimiento','No se creará el movimiento de '+formatDate(id2)+'. Úsalo si ya está registrado o no corresponde.',()=>change(x=>C.skipRecurring(x,id,id2),'Vencimiento omitido'),'Omitir','rule-confirm-dialog',()=>reviewRemaining(id));break;
 case 'tpl-new':txForm({},false,true);break;
 case 'tpl-edit':txForm(templates().find(x=>x.id===id),false,true);break;
 case 'tpl-use':{const t=templates().find(x=>x.id===id);if(t)txForm(C.templateDraft(t));break}
 case 'tpl-from':{const t=s.transactions.find(x=>x.id===id);if(t&&!C.isSharedTransaction(t))txForm(C.templateDraft(t),false,true);break}
 case 'tpl-del':confirmAction('Eliminar plantilla','Los movimientos ya registrados se conservan.',()=>change(x=>{x.templates=x.templates.filter(t=>t.id!==id)},'Plantilla eliminada'));break;
 case 'pay-year':if(/^\d{4}$/.test(id)){payYear=id;payMonthFocus=null;render()}break;
 case 'pay-month':if(C.validMonth(id)){payMonthFocus=id;render();document.querySelector('[data-action="pay-month:'+id+'"]')?.focus?.({preventScroll:true})}break;
 case 'pay-tab':if(['salary','pending','year'].includes(id)){tab=id;render()}break;
 case 'pay-import':payrollImportForm();break;
 case 'pay-link':payLinkForm(s.payrolls.find(p=>p.id===id));break;
 case 'pay-new':payForm();break;
 case 'pay-edit':payForm(s.payrolls.find(p=>p.id===id));break;
 case 'pay-del':confirmAction('Eliminar nómina','Se eliminará también el ingreso vinculado, si existe.',()=>change(x=>C.deletePayroll(x,id)));break;
 case 'pay-pdf':{const p=s.payrolls.find(x=>x.id===id),a=p?.attachment;if(!a)break;const bytes=Uint8Array.from(atob(a.data.split(',')[1]),c=>c.charCodeAt(0));await download(a.name,bytes,a.data.slice(5,a.data.indexOf(';')));break}
 case 'pending-new':pendingForm();break;
 case 'pending-edit':pendingForm(s.pending.find(p=>p.id===id));break;
 case 'pending-pay':pendingPay(s.pending.find(p=>p.id===id));break;
 case 'pending-del':confirmAction('Eliminar retribución','Se eliminarán también los ingresos vinculados a sus cobros.',()=>change(x=>{const p=x.pending.find(y=>y.id===id);for(const q of p.payments)C.removePayment(x,id,q.id);x.pending=x.pending.filter(y=>y.id!==id)}));break;
 case 'payment-del':confirmAction('Anular cobro','Se volverá a sumar al pendiente y se eliminará su ingreso vinculado.',()=>change(x=>C.removePayment(x,id,id2)),'Anular cobro');break;
 case 'sources-edit':editSources();break;
 case 'category-new':categoryForm();break;
 case 'category-star':await change(x=>{const name=decodeURIComponent(id),fav=new Set(C.categoryFavorites(x));if(fav.has(name))fav.delete(name);else fav.add(name);x.settings.favoriteCategories=[...fav]},'Favoritas actualizadas');break;
 case 'category-edit':if(!C.protectedCategories.includes(decodeURIComponent(id)))categoryForm(decodeURIComponent(id));break;
 case 'category-del':{const name=decodeURIComponent(id),count=s.transactions.filter(t=>t.category===name).length;if(C.protectedCategories.includes(name))break;confirmAction('Eliminar «'+name+'»',count+' movimientos pasarán a Otros. También se reasignarán reglas y plantillas. Los presupuestos de la misma mensualidad se sumarán en Otros. Se conservarán los importes.',async()=>{await change(x=>C.replaceCategory(x,name));if(filter.category===name){filter.category='Otros';render()}});break}
 case 'close-month':await change(x=>{x.closed=x.closed.includes(month)?x.closed.filter(m=>m!==month):[...x.closed,month]},'Estado del mes actualizado');break;
 case 'csv':await csv();break;
 case 'backup':{let copy=structuredClone(s);copy.settings.pin=null;if(await download('MONEDERO-copia-'+C.today()+'.json',JSON.stringify(copy,null,2),'application/json'))toast('Copia preparada. Guárdala en un lugar seguro.');break}
 case 'restore':restoreForm();break;
 case 'pin-config':pinForm();break;
 case 'lock':drawer=false;if(s.settings.pin){locked=true;render()}break;
 case 'reset':confirmAction('Borrar todos los datos','Esta acción es irreversible. Exporta una copia de seguridad antes de continuar.',()=>change(x=>{Object.keys(x).forEach(k=>delete x[k]);Object.assign(x,C.empty())},'Datos borrados'),'Borrar todos los datos');break;
 case 'install':if(installEvent){await installEvent.prompt();installEvent=null}else modal('MONEDERO en tu dispositivo','<p class="form-hint">'+esc(installed()?'MONEDERO ya se está ejecutando en modo independiente. Conserva una copia de seguridad periódica.':apple()?'Abre MONEDERO en Safari, pulsa Compartir y selecciona Añadir a pantalla de inicio. Antes de cambiar de entorno, exporta una copia y revisa que tus datos estén disponibles en la aplicación instalada.':'Abre el menú de tu navegador y selecciona Instalar aplicación.')+'</p>',async()=>{},'Cerrar');break;
 case 'gesture-help':modal('Gestos de MONEDERO','<div class="gesture-guide"><p><strong>Periodos:</strong> desliza horizontalmente la cabecera para cambiar de mes o año.</p><p><strong>Pestañas:</strong> desliza el selector de Movimientos o Nóminas para cambiar de vista.</p><p><strong>Menú:</strong> desliza hacia la derecha desde cerca del borde izquierdo (sin tocar el borde del sistema) para abrir Más.</p><p><strong>Cerrar:</strong> desliza hacia abajo desde el tirador de una ventana o del menú. Si hay cambios sin guardar, se pedirá confirmación.</p><p><strong>Inicio:</strong> toca MONEDERO en la cabecera.</p></div>',async()=>{},'Cerrar');break;
 }}
// Localize only after editing, never alter the value while the decimal keyboard is in use.
document.addEventListener('focusin',e=>{const el=e.target;if(!el.matches?.('[data-money]'))return;try{if(el.value.trim()){const n=C.cents(el.value);el.value=C.moneyText(n,false);if(n===0)el.select?.()}}catch{}});
document.addEventListener('focusout',e=>{const el=e.target;if(el.matches?.('[data-money]'))validateMoneyField(el,true)});
document.addEventListener('input',e=>{const el=e.target;if(!el.matches?.('[data-money]'))return;el.setCustomValidity('');el.removeAttribute('aria-invalid')});
document.addEventListener('click',e=>{const button=e.target.closest?.('[data-money-sign]');if(!button||button.hidden)return;const el=button.closest('.money-field')?.querySelector('[data-money]');if(!el||el.disabled)return;e.preventDefault();const raw=el.value.trim();el.value=/^[-−]/.test(raw)?raw.slice(1):'-'+raw.replace(/^\+/,'');el.setCustomValidity('');el.removeAttribute('aria-invalid');el.dispatchEvent(new Event('input',{bubbles:true}));el.focus()});
document.addEventListener('click',e=>{if(e.target.closest('.forecast-details')||Date.now()<ignoreRowUntil&&e.target.closest('.mobile-tx,.recent-row'))return;const el=e.target.closest('[data-action]');if(!el)return;if(el.classList.contains('nav-drawer')&&e.target.closest('.drawer-inner'))return;handle(el.dataset.action,e).catch(err=>toast(err.message||'Ha ocurrido un error.'))});
document.addEventListener('change',async e=>{
 const key=e.target.dataset.pref;
 if(key&&Object.hasOwn(C.preferences(s),key)){
  const y=window.scrollY,value=['accounts','recent','pageSize'].includes(key)?Number(e.target.value):e.target.value;
  e.target.blur?.();if(key==='pageSize')txPage=0;
  try{await change(x=>{x.settings.preferences={...C.preferences(x),[key]:value}},'Preferencias guardadas')}
  catch(err){render();toast(err.message)}
  window.scrollTo({top:y,behavior:'instant'});return
 }
 if(e.target.id==='theme-select'){const y=window.scrollY,theme=e.target.value;e.target.blur?.();try{await change(x=>{x.settings.theme=theme},'Tema actualizado')}catch(err){render();toast(err.message)}window.scrollTo({top:y,behavior:'instant'});return}if(e.target.dataset.filter&&e.target.dataset.filter!=='q'){txPage=0;filter[e.target.dataset.filter]=e.target.value;render()}});
document.addEventListener('change',e=>{if(e.target.dataset.payrollYear&&/^\d{4}$/.test(e.target.value)){payYear=e.target.value;payMonthFocus=null;render()}});
let accountFilterTimer;document.addEventListener('change',e=>{const k=e.target.dataset.accountFilter;if(!k||k==='q')return;if(k==='period')detailPeriod=e.target.value;else detailFilter[k]=e.target.value;detailLimit=80;render()});
document.addEventListener('input',e=>{if(e.target.dataset.accountFilter!=='q')return;detailFilter.q=e.target.value;detailLimit=80;clearTimeout(accountFilterTimer);accountFilterTimer=setTimeout(()=>{if(page==='accounts'&&detailAccount&&!$('#modal')?.open){const pos=e.target.selectionStart,active=document.activeElement===e.target;render();const i=$('[data-account-filter=q]');if(active&&i){i.focus();i.setSelectionRange(pos,pos)}}},180)});
let filterTimer;document.addEventListener('input',e=>{if(e.target.dataset.filter==='q'){txPage=0;filter.q=e.target.value;clearTimeout(filterTimer);filterTimer=setTimeout(()=>{if(page==='transactions'&&moveTab==='history'&&!$('#modal')?.open&&!drawer){const active=document.activeElement===e.target,pos=e.target.selectionStart;render();const i=$('[data-filter=q]');if(active&&i){i.focus();i.setSelectionRange(pos,pos)}}},220)}});
document.addEventListener('submit',async e=>{if(e.target.id!=='unlock')return;e.preventDefault();const p=e.target.elements.pin.value;try{if(await pinHash(p,s.settings.pin.salt)!==s.settings.pin.hash){$('#unlock-error').textContent='PIN incorrecto.';return}locked=false;render();lastResume=0;resumeApp()}catch(err){$('#unlock-error').textContent='No se pudo verificar el PIN.'}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer&&!$('#modal')?.open){e.preventDefault();closeDrawer()}});
$('#modal')?.addEventListener?.('cancel',e=>{e.preventDefault();closeModal()});
$('#modal')?.addEventListener?.('close',()=>{if(!$('#modal')?.open){modalDirty=false;syncOverlay()}});
// Keep vertical scrolling native; recognize deliberate swipes only on explicit zones.
const cancelZoom=e=>{if(e.cancelable)e.preventDefault()};
for(const type of ['gesturestart','gesturechange','gestureend'])document.addEventListener(type,cancelZoom,{passive:false});
let lastTouch=null,touchStart=null;
document.addEventListener('toggle',e=>{if(e.target?.matches?.('.history-filters')&&e.target.isConnected)filtersExpanded=e.target.open},true);
const controls='button,input,select,textarea,a,label,[role=button],[contenteditable]';
let heldRow,ignoreRowUntil=0;
function cancelRowPress(){clearTimeout(heldRow?.timer);heldRow=null}
function gestureZone(target,x){
 if(target?.closest?.('.wallet-rail,.figure-text'))return '';
 const el=target?.closest?.('[data-gesture]'),zone=el?.dataset?.gesture||'';
 const control=!!target?.closest?.(controls);
 if(control&&!(zone==='movement-tabs'||zone==='payroll-tabs'||zone==='tx-row'))return '';
 if($('#modal')?.open)return zone==='modal-head'?zone:'';
 if(drawer)return zone==='drawer-head'?zone:'';
 if(locked)return '';
 if(!control&&x>=18&&x<=42&&target?.closest?.('.main')&&!target?.closest?.('.tablewrap'))return 'main';
 return zone;
}
function gestureAction(action){
 if(action==='close-modal')return closeModal();
 if(action==='close-drawer')return closeDrawer();
 if(action==='open-drawer')return openDrawer();
 if(action.endsWith('movement-tab')){const next=stepTab(moveTab,['history','recurring','templates','shared'],action.startsWith('next')?1:-1);if(next!==moveTab)return handle('move-tab:'+next);return}
 if(action.endsWith('payroll-tab')){const next=stepTab(tab,['salary','pending','year'],action.startsWith('next')?1:-1);if(next!==tab)return handle('pay-tab:'+next);return}
 return handle(action);
}
document.addEventListener('click',e=>{if(Date.now()<skipRuleTap&&e.target.closest?.('[data-swipe-rule]')){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1){touchStart=null;lastTouch=null;return}
 const t=e.touches[0],rule=e.target?.closest?.('[data-swipe-rule]')?.dataset?.swipeRule,zone=rule?'rule':gestureZone(e.target,t.clientX);
 touchStart={x:t.clientX,y:t.clientY,lastY:t.clientY,time:Date.now(),zone,rule,row:zone==='tx-row'?e.target.closest('[data-tx]'):null};
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(e.touches.length>1){touchStart=null;lastTouch=null;cancelZoom(e);return}
 const t=e.touches[0];if(!touchStart||!t)return;
 const dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y,delta=t.clientY-touchStart.lastY;touchStart.lastY=t.clientY;
 const horizontal=Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.5;
 const vertical=Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.5;
 // Prevent page panning only after a gesture is established, not on normal taps.
 if(horizontal&&['rule','tx-row','month','year','movement-tabs','payroll-tabs','main'].includes(touchStart.zone)){if(touchStart.zone!=='main'||dx>0)cancelZoom(e);return}
 if(vertical&&['modal-head','drawer-head'].includes(touchStart.zone)&&dy>0){cancelZoom(e);return}
 if((drawer||$('#modal')?.open)&&vertical){
  const scroll=e.target?.closest?.('textarea,.modal-scroll,.drawer-inner,.due-list,.calc-pad');
  // Older iOS can propagate a scroll at either end of a nested scroller.
  if(!canScrollInDirection(scroll,delta)&&!canScrollInDirection(scroll?.parentElement?.closest?.('.modal-scroll,.drawer-inner'),delta))cancelZoom(e)
 }
},{passive:false});
document.addEventListener('wheel',e=>{
 if(e.ctrlKey){cancelZoom(e);return}
 if((drawer||$('#modal')?.open)&&!e.target?.closest?.('.modal-scroll,.drawer-inner,.calc-pad'))cancelZoom(e)
},{passive:false});
document.addEventListener('touchcancel',()=>{touchStart=null;lastTouch=null},{passive:true});
document.addEventListener('touchend',e=>{
 if(e.touches.length||!touchStart||!e.changedTouches.length){lastTouch=null;touchStart=null;return}
 const start=touchStart,t=e.changedTouches[0],now=Date.now();touchStart=null;
 const dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(start.zone==='rule'&&start.rule&&!modalSaving&&!saveBusy&&!drawer&&!$('#modal')?.open&&now-start.time<650&&Math.abs(dx)>74&&Math.abs(dx)>Math.abs(dy)*2){
  cancelZoom(e);lastTouch=null;skipRuleTap=now+350;
  handle((dx<0?'rec-edit:':'rec-toggle:')+start.rule).catch(err=>toast(err.message));return;
 }
 if(start.zone==='tx-row'&&start.row?.isConnected&&!modalSaving&&!saveBusy&&!drawer&&!$('#modal')?.open&&now-start.time<850&&Math.abs(dx)>74&&Math.abs(dx)>Math.abs(dy)*2){
  cancelZoom(e);lastTouch=null;ignoreRowUntil=now+400;
  Promise.resolve(handle((dx>0?'tx-edit:':'tx-del:')+start.row.dataset.tx)).catch(err=>toast(err.message));return
 }
 const action=classifySwipe({dx,dy,elapsed:now-start.time,zone:start.zone,atEdge:start.zone==='main'});
 if(action&&!modalSaving&&!saveBusy){cancelZoom(e);lastTouch=null;Promise.resolve(gestureAction(action)).catch(err=>toast(err.message));return}
 if(Math.hypot(dx,dy)>12){lastTouch=null;return}
 const isControl=e.target?.closest?.(controls);
 if(!isControl&&lastTouch&&now-lastTouch.time<300&&Math.hypot(t.clientX-lastTouch.x,t.clientY-lastTouch.y)<24){cancelZoom(e);lastTouch=null}
 else lastTouch={time:now,x:t.clientX,y:t.clientY};
},{passive:false});
// Reorder without mutating state until drop. Native scroll wins if the finger
// moves before the long-press threshold; ordinary taps remain ordinary taps.
function clearHomeDrag(restore=false){
 const d=homeDrag;if(!d)return;
 homeDrag=null;clearTimeout(d.timer);if(d.frame)cancelAnimationFrame(d.frame);
 d.card?.classList.remove('home-widget-dragging');d.grid?.classList.remove('home-is-dragging');document.documentElement?.classList.remove('home-drag-active');
 d.ghost?.remove();
 if(restore&&d.active&&d.grid?.isConnected){for(const id of d.initial){const node=[...d.grid.children].find(el=>el.dataset.homeCard===id);if(node)d.grid.appendChild(node)}}
}
function startHomePress(target,x,y,mode,identifier){
 if(page!=='home'||locked||drawer||saveBusy||modalSaving||$('#modal')?.open||homeDrag)return;
 const card=target?.closest?.('[data-home-card]'),grid=card?.parentElement;
 if(!card||grid?.id!=='home-layout'||grid.children.length<2)return;
 if(target.closest('.figure-text'))return;
 const control=target.closest(controls);
 if(control&&!control.closest('.home-grip,.home-quick,.hero'))return;
 const initial=[...grid.children].map(c=>c.dataset.homeCard);
 homeDrag={card,grid,id:card.dataset.homeCard,initial,mode,identifier,startX:x,startY:y,x,y,active:false,timer:null,frame:null,lastSwapX:x,lastSwapY:y,lastSwapScroll:window.scrollY||0};
 const d=homeDrag;
 d.timer=setTimeout(()=>{
  if(homeDrag!==d||!d.card.isConnected||page!=='home'||drawer||locked||$('#modal')?.open||saveBusy){clearHomeDrag();return}
  const rect=card.getBoundingClientRect();
  if(rect.width<=0||rect.height<=0){clearHomeDrag();return}
  d.active=true;d.offsetX=x-rect.left;d.offsetY=y-rect.top;
  d.ghost=card.cloneNode(true);d.ghost.classList.add('home-drag-ghost');d.ghost.removeAttribute('data-home-card');d.ghost.setAttribute('aria-hidden','true');d.ghost.inert=true;
  d.ghost.style.width=rect.width+'px';d.ghost.style.height=rect.height+'px';d.ghost.style.left=rect.left+'px';d.ghost.style.top=rect.top+'px';
  document.body.appendChild(d.ghost);card.classList.add('home-widget-dragging');grid.classList.add('home-is-dragging');document.documentElement.classList.add('home-drag-active');
  touchStart=null;lastTouch=null;try{navigator.vibrate?.(18)}catch{}
  const live=$('.home-live');if(live)live.textContent='Tarjeta seleccionada. Arrastra y suelta para cambiar su posición.';
  const tick=()=>{if(homeDrag!==d||!d.active)return;const h=window.innerHeight||document.documentElement.clientHeight,edge=85;
   const speed=d.y<edge?-Math.max(1,Math.min(15,Math.round((edge-d.y)/5))):d.y>h-edge?Math.max(1,Math.min(15,Math.round((d.y-(h-edge))/5))):0;
   if(speed){const previous=window.scrollY;window.scrollBy(0,speed);if(previous!==window.scrollY)moveHomeDrag(d.x,d.y,true)}
   d.frame=requestAnimationFrame(tick);
  };d.frame=requestAnimationFrame(tick);
 },440);
}
function moveHomeDrag(x,y,scrolling=false){
 const d=homeDrag;if(!d)return;
 d.x=x;d.y=y;
 if(!d.active){if(Math.hypot(x-d.startX,y-d.startY)>10)clearHomeDrag();return}
 d.ghost.style.left=(x-d.offsetX)+'px';d.ghost.style.top=(y-d.offsetY)+'px';
 if(!scrolling&&Math.hypot(x-d.lastSwapX,y-d.lastSwapY)<8)return;
 if(scrolling&&Math.abs((window.scrollY||0)-d.lastSwapScroll)<8)return;
 const target=document.elementFromPoint(x,y)?.closest?.('[data-home-card]');
 if(!target||target===d.card||target.parentElement!==d.grid)return;
 const items=[...d.grid.children],from=items.indexOf(d.card),to=items.indexOf(target);
 if(from<0||to<0||from===to)return;
 const reduce=document.documentElement.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const positions=new Map(items.filter(e=>e!==d.card).map(e=>[e,e.getBoundingClientRect()]));
 if(to<from)d.grid.insertBefore(d.card,target);else d.grid.insertBefore(d.card,target.nextSibling);
 d.lastSwapX=x;d.lastSwapY=y;d.lastSwapScroll=window.scrollY||0;
 if(!reduce)for(const [el,before] of positions){const after=el.getBoundingClientRect(),dx=before.left-after.left,dy=before.top-after.top;if(Math.abs(dx)+Math.abs(dy)>1){el.getAnimations?.().forEach(a=>a.cancel());el.animate?.([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],{duration:document.documentElement.dataset.motion==='fast'?105:205,easing:'cubic-bezier(.2,.8,.2,1)'})}}
}
async function finishHomeDrag(commit){
 const d=homeDrag;if(!d)return;
 if(!d.active){clearHomeDrag();return}
 const reordered=[...d.grid.children].map(c=>c.dataset.homeCard),changed=reordered.join('|')!==d.initial.join('|');
 suppressHomeClick=Date.now()+350;touchStart=null;lastTouch=null;clearHomeDrag(!commit);
 if(!commit||!changed){if(syncPending)resumeApp();return}
 try{await change(x=>{x.settings.homeLayout=C.reorderHomeCards(x.settings.homeLayout,reordered)},'');const live=$('.home-live');if(live)live.textContent='Orden de tarjetas guardado.';toast('Orden de inicio guardado')}
 catch(err){render();toast(err.message||'No se ha podido guardar el orden.')}
}
function installHomeGestures(){
 document.addEventListener('keydown',e=>{const card=e.target.closest?.('[data-home-card]');if(!card||e.target!==card||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const id=card.dataset.homeCard;change(x=>{x.settings.homeLayout=C.stepHomeCard(x.settings.homeLayout,id,e.key==='ArrowUp'?-1:1)},'Orden guardado').then(()=>document.querySelector('[data-home-card="'+id+'"]')?.focus()).catch(err=>toast(err.message))});
 document.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){if(homeDrag)finishHomeDrag(false);return}
  const t=e.changedTouches[0]||e.touches[0];if(t)startHomePress(e.target,t.clientX,t.clientY,'touch',t.identifier);
 },{capture:true,passive:true});
 document.addEventListener('touchmove',e=>{
  const d=homeDrag;if(!d||d.mode!=='touch')return;
  if(e.touches.length!==1){finishHomeDrag(false);return}
  const t=[...e.touches].find(x=>x.identifier===d.identifier);if(!t){finishHomeDrag(false);return}
  if(d.active){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
  moveHomeDrag(t.clientX,t.clientY);
 },{capture:true,passive:false});
 document.addEventListener('touchend',e=>{const d=homeDrag;if(!d||d.mode!=='touch')return;if(d.active){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}finishHomeDrag(true)},{capture:true,passive:false});
 document.addEventListener('touchcancel',()=>{if(homeDrag?.mode==='touch')finishHomeDrag(false)},{capture:true,passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)startHomePress(e.target,e.clientX,e.clientY,'mouse',e.pointerId)},{capture:true,passive:true});
 document.addEventListener('pointermove',e=>{const d=homeDrag;if(d?.mode==='mouse'&&e.pointerId===d.identifier){if(d.active&&e.cancelable)e.preventDefault();moveHomeDrag(e.clientX,e.clientY)}},{capture:true,passive:false});
 document.addEventListener('pointerup',e=>{const d=homeDrag;if(d?.mode==='mouse'&&e.pointerId===d.identifier){if(d.active&&e.cancelable)e.preventDefault();finishHomeDrag(true)}},{capture:true,passive:false});
 document.addEventListener('pointercancel',e=>{if(homeDrag?.mode==='mouse')finishHomeDrag(false)},{capture:true,passive:true});
 document.addEventListener('contextmenu',e=>{if(homeDrag&&e.target.closest?.('[data-home-card]'))e.preventDefault()},{capture:true});
 document.addEventListener('click',e=>{if(Date.now()<suppressHomeClick&&e.target.closest?.('[data-home-card]')){e.preventDefault();e.stopImmediatePropagation()}},{capture:true});
 window.addEventListener('blur',()=>{if(homeDrag)finishHomeDrag(false)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&homeDrag)finishHomeDrag(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&homeDrag){e.preventDefault();finishHomeDrag(false)}});
}

document.addEventListener('touchstart',e=>{
 cancelRowPress();
 const row=e.target.closest?.('.mobile-tx,.recent-row');
 if(!row||e.touches.length!==1||e.target.closest('.figure-text'))return;
 const {clientX:x,clientY:y}=e.touches[0];
 heldRow={x,y,timer:setTimeout(()=>{
  if(!row.isConnected||drawer||locked||$('#modal')?.open)return;
  touchStart=null;ignoreRowUntil=Date.now()+700;handle(row.dataset.action).catch(err=>toast(err.message));
 },500)};
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(heldRow&&(e.touches.length!==1||Math.hypot(e.touches[0].clientX-heldRow.x,e.touches[0].clientY-heldRow.y)>8))cancelRowPress();
},{passive:true});
for(const event of ['touchend','touchcancel'])document.addEventListener(event,cancelRowPress,{passive:true});

installHomeGestures();
let autoBusy=false;
async function runAutomatic(){
 if(!ready||homeDrag?.active||autoBusy||saveBusy||modalSaving||locked||demoMode||drawer||document.visibilityState==='hidden'||$('#modal')?.open||!rules().some(r=>r.active&&r.mode==='auto'))return;
 autoBusy=true;saveBusy=true;
 try{
  // Avoid copying PDF attachments and history if there are no new due occurrences.
  const due=rules().filter(r=>r.active&&r.mode==='auto').map(r=>({r,...dueInfo(r)}));
  if(due.some(x=>x.err))toast('Hay una regla automática que requiere revisión.');
  if(!due.some(x=>x.due.some(d=>!d.duplicate&&C.occurrenceTerms(x.r,d.date)===x.r)))return;
  const draft=structuredClone(s),result=C.applyAutomatic(draft);
  if(result.count){C.validateState(draft);await write(draft,real.revision??0);s=real=draft;signalLocalRevision();render();toast(result.count+' movimientos automáticos registrados')}
  if(result.errors.length)toast('Hay una regla automática que requiere revisión.');
 }catch(err){toast(err.message||'No se pudieron aplicar los movimientos automáticos.')}
 finally{autoBusy=false;saveBusy=false;if(syncPending)setTimeout(()=>resumeApp(),200)}
}
function checkUpdate(){
 if(pwaRegistration&&navigator.onLine!==false&&Date.now()-lastUpdateCheck>60000){lastUpdateCheck=Date.now();pwaRegistration.update().catch(()=>{})}
}
async function resumeApp(){
 checkUpdate();
 if(!ready||homeDrag?.active||resumeBusy||saveBusy||modalSaving||locked||drawer||$('#modal')?.open||demoMode||document.visibilityState==='hidden')return;
 if(!syncPending&&Date.now()-lastResume<1300)return;
 lastResume=Date.now();resumeBusy=true;let retry=false;
 try{
  const epoch=syncEpoch,revision=real.revision??0,fresh=await read();
  if(homeDrag?.active||saveBusy||modalSaving||drawer||$('#modal')?.open||demoMode||locked||revision!==(real.revision??0))return;
  retry=epoch!==syncEpoch;if(!retry)syncPending=false;const date=C.today();let needsRender=false;
  if(date!==lastDay){if(month===lastDay.slice(0,7))month=date.slice(0,7);lastDay=date;needsRender=true}
  if(fresh!==undefined&&(fresh.revision??0)!==revision){
   const next=C.validateBackup(fresh),pinChanged=JSON.stringify(next.settings.pin)!==JSON.stringify(real.settings.pin);
   s=real=next;locked=pinChanged&&!!next.settings.pin;needsRender=true;
  }
  if(needsRender||updateReady&&!$('.update-banner'))render();
  if(!locked)await runAutomatic();
 }catch(err){toast(err.message||'No se pudo revisar el estado local.')}
 finally{resumeBusy=false;if(retry&&syncPending)setTimeout(()=>resumeApp(),100)}
}
window.addEventListener('focus',()=>resumeApp());
window.addEventListener('pageshow',()=>resumeApp());
window.addEventListener('online',()=>resumeApp());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resumeApp()});
if(window.visualViewport){
 let frame=0;const fitDialog=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const v=window.visualViewport;document.documentElement.style.setProperty('--usable-height',Math.round(v.height)+'px');document.documentElement.style.setProperty('--viewport-top',Math.round(v.offsetTop||0)+'px')})};
 window.visualViewport.addEventListener('resize',fitDialog);window.visualViewport.addEventListener('scroll',fitDialog);fitDialog();
}
function setupPWA(){
 if(!('serviceWorker' in navigator))return;
 const sw=navigator.serviceWorker,ask=worker=>worker?.postMessage({type:'MONEDERO_RELEASE'});
 sw.addEventListener('message',e=>{
  if(e.data?.type!=='MONEDERO_RELEASE')return;
  if(e.data.version===EXPECTED_RELEASE){offlineReady=true;if(page==='settings'&&!$('#modal')?.open&&!drawer)render();return}
  // Only announce a verified, newer active worker, not a stale controller in a transition.
  if(e.data.version&&e.data.release>document.documentElement.dataset.release){updateReady=true;if(!$('#modal')?.open&&!drawer&&!saveBusy&&!locked)render();}
 });
 sw.addEventListener('controllerchange',()=>ask(sw.controller));
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{pwaRegistration=reg;lastUpdateCheck=0;checkUpdate();ask(sw.controller);return sw.ready}).then(reg=>ask(reg.active)).catch(err=>console.warn('PWA sin caché offline',err));
}
async function init(){
 if(C.VERSION!==EXPECTED_RELEASE||typeof C.moneyText!=='function'){$('#app').innerHTML='<div class="lockscreen"><div class="lock-card"><h1>MONEDERO</h1><p>Hay una actualización pendiente. Recarga con conexión para sincronizar los archivos. Tus datos locales no se han borrado.</p><button class="button primary" data-action="reload">Recargar</button></div></div>';return}
 let data;
 try{
  data=await read();real=data?C.validateBackup(data):C.empty();s=real;locked=!!s.settings.pin;ready=true;setupLocalSync();render();runAutomatic();
  try{setupPWA()}catch(err){console.warn('PWA sin caché offline',err)}
  if(navigator.storage?.persisted)navigator.storage.persisted().then(persisted=>{if(!persisted)return navigator.storage.persist?.()}).catch(()=>{});
 }catch(err){
  ready=false;recoveryData=data??null;
  $('#app').innerHTML='<div class="lockscreen"><div class="lock-card"><h1>MONEDERO</h1><p>No se pudo abrir la base de datos. No se han borrado tus datos.</p><p class="smalltext muted">'+esc(err.message)+'</p><button class="button primary" data-action="reload">Reintentar</button>'+(recoveryData&&!recoveryData.settings?.pin?btn('Exportar copia de recuperación','recovery-export','download','small'):'')+'</div></div>'
 }
}

init();
// Exports for non-browser render smoke tests. The UI does not expose them globally.
export {handle,render,bindEntry,moneyControl,validateMoneyField,editableConcepts,payrollBreakdown};

// Keep the calculation separate from the form until the user accepts it.
function openCalculator(field){
 if(field.disabled||field.readOnly||document.querySelector('dialog.calc-pad'))return;
 const pad=document.createElement('dialog');
 const rate=field.hasAttribute('data-rate'),day=field.hasAttribute('data-day'),precision=rate?3:2;
 const title=rate?'IRPF (%)':day?'Día de cargo':'Importe';
 const format=n=>rate?(n/1000).toFixed(3).replace('.',','):day?String(n/100):C.moneyText(n);
 pad.className='calc-pad';
 pad.setAttribute('aria-label','Calculadora de importes');
 const keys=calculationKeys;
 pad.innerHTML='<header><strong>'+title+'</strong><button type="button" class="button ghost">Cancelar</button></header><div class="calc-display"><div></div><output aria-live="polite"></output></div><div class="calc-grid">'+keys.map(k=>'<button type="button" data-key="'+k+'" '+(k==='⌫'?'aria-label="Borrar cifra"':k==='='?'aria-label="Aplicar importe"':'')+'>'+k+'</button>').join('')+'</div>';
 document.body.append(pad);
 const expression=pad.querySelector('.calc-display div'),out=pad.querySelector('output');
 let raw=field.value.trim(),fresh=true;
 try{if(raw&&!day&&!rate)raw=C.moneyText(C.cents(raw),false)}catch{raw=''}
 function preview(){
  expression.textContent=raw||'0';expression.scrollLeft=expression.scrollWidth;
  try{const n=raw?C.calculate(raw,precision):null;out.textContent=n===null?'—':rate?format(n)+' %':day?format(n):C.euros(n)}
  catch(err){out.textContent=/[+−×÷,]$/.test(raw)?'…':err.message}
 }
 function press(k){
  const original=raw;
  if(k==='='){
   const before=field.value;
   try{
    const n=raw?C.calculate(raw,precision):null;
    if(n!==null&&day&&(n%100||n<100||n>3100))throw Error('Indica un día del 1 al 31.');
    if(n!==null&&rate&&(n<0||n>100000))throw Error('Indica un porcentaje del 0 al 100.');
    field.value=n===null?'':format(n);
    if(!day&&!rate&&!validateMoneyField(field,true)){
     out.textContent=field.validationMessage;field.value=before;validateMoneyField(field);return;
    }
    pad.close();
    for(const event of ['input','change'])field.dispatchEvent(new Event(event,{bubbles:true}));
   }catch(err){out.textContent=err.message}
   return;
  }
  if(k==='AC')raw='';
  else if(k==='⌫')raw=raw.slice(0,-1);
  else if(/^[0-9,]$/.test(k)){
   if(fresh)raw='';
   const current=raw.split(/[+−×÷-]/).pop();
   if(current.endsWith('%')||current.includes(',')&&(k===','||current.split(',')[1].length>=precision))return;
   if(k===','&&!current)raw+='0';
   raw+=k;
  }else if(k==='%'){if(!/\d$/.test(raw))return;raw+=k}
  else if(!raw){if(k==='−')raw=k}
  else if(/[+−×÷]$/.test(raw)){if(raw.length>1)raw=raw.slice(0,-1)+k}
  else if(!raw.endsWith(','))raw+=k;
  if(raw.length>96){raw=original;out.textContent='Operación demasiado larga';return}
  fresh=false;preview();
 }
 pad.querySelector('header button').onclick=()=>pad.close();
 pad.querySelector('.calc-grid').onclick=e=>{if(e.target.dataset.key)press(e.target.dataset.key)};
 pad.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=({Enter:'=',Backspace:'⌫',Delete:'AC','.':',','/':'÷','*':'×','-':'−'})[e.key]||e.key;
  if(keys.includes(k)){e.preventDefault();press(k)}
 };
 pad.onclose=()=>pad.remove();
 preview();pad.showModal();
}
document.addEventListener('click',e=>{
 const field=e.target.closest?.(':is([data-money],[data-rate],[data-day])[inputmode="none"]');
 if(field)openCalculator(field);
});

