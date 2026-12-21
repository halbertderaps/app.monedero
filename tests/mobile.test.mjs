import test from 'node:test';
import assert from 'node:assert/strict';
import {classifySwipe,stepTab,createScrollLock,canScrollInDirection,standalone,isAppleMobile} from '../mobile.mjs';
test('swipes horizontales deliberados navegan periodos y pestañas, nunca registran dinero',()=>{
 for(const [zone,left,right] of [['month','next-month','prev-month'],['year','next-year','prev-year'],['movement-tabs','next-movement-tab','prev-movement-tab'],['payroll-tabs','next-payroll-tab','prev-payroll-tab']]){
  assert.equal(classifySwipe({dx:-110,dy:15,elapsed:300,zone}),left);
  assert.equal(classifySwipe({dx:110,dy:15,elapsed:300,zone}),right);
  assert.equal(classifySwipe({dx:70,dy:90,elapsed:200,zone}),null);
  assert.equal(classifySwipe({dx:20,dy:0,elapsed:200,zone}),null);
 }
 assert.equal(classifySwipe({dx:120,dy:0,elapsed:200,zone:'control'}),null);
 assert.equal(classifySwipe({dx:120,dy:0,elapsed:1300,zone:'month'}),null);
});
test('apertura del menú desde el borde interior y cierre desde el tirador',()=>{
 assert.equal(classifySwipe({dx:110,dy:9,elapsed:200,zone:'main',atEdge:true}),'open-drawer');
 assert.equal(classifySwipe({dx:-110,dy:9,elapsed:200,zone:'main',atEdge:true}),null);
 assert.equal(classifySwipe({dx:10,dy:100,elapsed:300,zone:'drawer-head'}),'close-drawer');
 assert.equal(classifySwipe({dx:10,dy:100,elapsed:300,zone:'modal-head'}),'close-modal');
 assert.equal(classifySwipe({dx:10,dy:100,elapsed:300,zone:'modal-scroll'}),null);
});
test('las pestañas no desbordan sus límites',()=>{
 const tabs=['history','recurring','templates'];
 assert.equal(stepTab('history',tabs,-1),'history');
 assert.equal(stepTab('history',tabs,1),'recurring');
 assert.equal(stepTab('templates',tabs,1),'templates');
});
test('el fondo queda fijo durante overlays encadenados y recupera la posición exacta una sola vez',()=>{
 const classes=new Set(),css=new Map(),positions=[];
 const lock=createScrollLock({root:{classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)}},body:{style:{setProperty:(k,v)=>css.set(k,v),removeProperty:k=>css.delete(k)}},readY:()=>987,restoreY:y=>positions.push(y)});
 lock.set(true);lock.set(true);assert.equal(css.get('--locked-scroll-y'),'-987px');assert.equal(classes.has('overlay-locked'),true);
 lock.set(false); lock.set(false);assert.deepEqual(positions,[987]);assert.equal(classes.has('overlay-locked'),false);assert.equal(css.size,0);
});
test('el desplazamiento interior no encadena scroll al llegar al límite',()=>{
 assert.equal(canScrollInDirection({scrollHeight:900,clientHeight:300,scrollTop:0},20),false);
 assert.equal(canScrollInDirection({scrollHeight:900,clientHeight:300,scrollTop:10},20),true);
 assert.equal(canScrollInDirection({scrollHeight:900,clientHeight:300,scrollTop:600},-20),false);
 assert.equal(canScrollInDirection({scrollHeight:900,clientHeight:300,scrollTop:500},-20),true);
});
test('detección de PWA independiente y dispositivos Apple sin inferir almacenamiento compartido',()=>{
 assert.equal(standalone({}, {standalone:true}),true);
 assert.equal(standalone({matchMedia:()=>({matches:true})}, {}),true);
 assert.equal(standalone({},{}),false);
 assert.equal(isAppleMobile({userAgent:'Mozilla iPhone'}),true);
 assert.equal(isAppleMobile({platform:'MacIntel',maxTouchPoints:5}),true);
 assert.equal(isAppleMobile({platform:'MacIntel',maxTouchPoints:0}),false);
});
