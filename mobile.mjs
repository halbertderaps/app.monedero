// RELEASE:086
// Mobile interaction helpers. No financial operation is triggered by a gesture.
export function classifySwipe({dx,dy,elapsed,zone,atEdge=false}){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||elapsed>1100||elapsed<0)return null;
 const x=Math.abs(dx),y=Math.abs(dy);
 if(zone==='modal-head'||zone==='drawer-head')return dy>=76&&y>x*1.6?(zone==='modal-head'?'close-modal':'close-drawer'):null;
 if(x<55||x<y*1.65)return null;
 if(atEdge&&dx>72&&zone==='main')return 'open-drawer';
 if(zone==='month')return dx<0?'next-month':'prev-month';
 if(zone==='year')return dx<0?'next-year':'prev-year';
 if(zone==='movement-tabs')return dx<0?'next-movement-tab':'prev-movement-tab';
 if(zone==='payroll-tabs')return dx<0?'next-payroll-tab':'prev-payroll-tab';
 return null;
}
export function stepTab(current,tabs,delta){
 const index=tabs.indexOf(current);
 return tabs[Math.max(0,Math.min(tabs.length-1,Math.max(0,index)+delta))];
}
// Fixed-body scroll locking works on iOS even where overscroll-behavior does not.
export function createScrollLock({root,body,readY,restoreY}){
 let y=null;
 return {
  get locked(){return y!==null},
  set(active){
   if(active&&y===null){y=Math.max(0,readY()||0);body.style.setProperty('--locked-scroll-y',(-y)+'px');root.classList.add('overlay-locked');return;}
   if(!active&&y!==null){const previous=y;y=null;root.classList.remove('overlay-locked');body.style.removeProperty('--locked-scroll-y');restoreY(previous);}
  }
 };
}
export function standalone(window,navigator){return navigator.standalone===true||window.matchMedia?.('(display-mode: standalone)').matches===true}
export function isAppleMobile(navigator){return /iPhone|iPad|iPod/i.test(navigator.userAgent||'')||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1}
export function canScrollInDirection(element,dy){
 return element&&element.scrollHeight>element.clientHeight+1&&(dy>0?element.scrollTop>1:dy<0?element.scrollTop+element.clientHeight<element.scrollHeight-1:true);
}
