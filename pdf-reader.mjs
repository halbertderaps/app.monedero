// RELEASE:086 — load the bundled, pinned PDF.js only when requested.
import {parsePayrollText,parseMadridPayroll} from './payroll.mjs?v=086';
import {dissect} from './universal.mjs?v=086';
const VENDOR='./vendor/pdfjs-5.6.205/';
export function positionedRows(items,tolerance=3){
 const positioned=items.filter(x=>typeof x.str==='string'&&x.str.trim()).map(x=>({text:x.str,x:x.transform?.[4]??0,y:x.transform?.[5]??0,width:x.width??0})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const rows=[];
 for(const item of positioned){
  let row=rows.at(-1);
  if(!row||Math.abs(row.y-item.y)>tolerance){row={y:item.y,items:[]};rows.push(row)}
  row.items.push(item);
 }
 return rows.map(r=>{const items=r.items.sort((a,b)=>a.x-b.x);return {y:r.y,items,text:items.map(i=>i.text).join(' ').trim()}}).filter(r=>r.text);
}
export function textRows(items){return positionedRows(items).map(r=>r.text);
}
export async function inspectPayrollPDF(data,{recognize,forceOCR=false,universal=false,signal}={}){
 const bytes=data instanceof Uint8Array?new Uint8Array(data):new Uint8Array(data);
 if(bytes.length>10*1024*1024||String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Selecciona un documento PDF válido de hasta 10 MB.');
 const lib=await import('./vendor/pdfjs-5.6.205/pdf.min.mjs');
 lib.GlobalWorkerOptions.workerSrc=new URL(VENDOR+'pdf.worker.min.mjs',import.meta.url).href;
 const task=lib.getDocument({data:bytes,disableFontFace:true,useSystemFonts:true,isEvalSupported:false,useWasm:false,stopAtErrors:false,cMapUrl:new URL(VENDOR+'cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL(VENDOR+'standard_fonts/',import.meta.url).href});
 let doc;
 try{
  doc=await task.promise;
  if(doc.numPages>30)throw Error('El documento tiene más de 30 páginas. Selecciona solo la nómina que quieres registrar.');
  const rows=[],pages=[],rawPages=[];
  let scanned=0;
  for(let i=1;i<=doc.numPages;i++){
   signal?.throwIfAborted();
   const page=await doc.getPage(i);
   try{
    const viewport=page.getViewport({scale:1}),content=await page.getTextContent();
    let pageRows=positionedRows(content.items).map(r=>({...r,pageWidth:viewport.width}));
    const text=pageRows.map(r=>r.text).join(' ');
    if(recognize&&(forceOCR||!/[0-9][.,]\d{2}/.test(text))){
     if(++scanned>6)throw Error('Máximo 6 páginas con OCR por recibo. Selecciona solo las páginas necesarias.');
     const {canvas,ctx,scale}=surface(viewport.width,viewport.height);
     await page.render({canvasContext:ctx,viewport:page.getViewport({scale})}).promise;
     pageRows=await recognize(canvas,i);
    }
    rawPages.push(content.items);pages.push(pageRows);rows.push(...pageRows.map(r=>r.text));
   }finally{page.cleanup()}
  }
  if(scanned)return {...dissect(pages,true),pages:doc.numPages};
  const primary=parseMadridPayroll(pages);
  // Different PDF generators split a baseline differently. If the normal
  // grouping fails, retry from the original positioned text, not from guessed
  // amounts. Never override evidence of multiple receipts.
  if(primary&&!primary.canApply&&!primary.canReview&&primary.warnings.some(w=>/más de un recibo|otra tabla/.test(w)))return {...primary,pages:doc.numPages};
  if(primary?.canApply)return {...primary,pages:doc.numPages};
  const alternatives=[primary,...[1.4,5].map(t=>parseMadridPayroll(rawPages.map(items=>positionedRows(items,t))))].filter(Boolean);
  if(alternatives.some(x=>!x.canApply&&!x.canReview&&x.warnings.some(w=>/más de un recibo|otra tabla/.test(w))))return {...alternatives.find(x=>x.warnings.some(w=>/más de un recibo|otra tabla/.test(w))),pages:doc.numPages};
  const verified=alternatives.filter(x=>x.canApply);
  const signature=p=>JSON.stringify([p.period,p.gross,p.deductions,p.net,p.earnings,p.deductionLines,p.employerContributions]);
  if(verified.length){const best=verified[0];if(verified.every(p=>signature(p)===signature(best)))return {...best,pages:doc.numPages};return {...best,canApply:false,canReview:true,warnings:[...best.warnings,'Dos reconstrucciones posibles; confirma el desglose con el documento.'],pages:doc.numPages}}
  const best=alternatives.sort((a,b)=>(b.earnings.length+b.deductionLines.length)-(a.earnings.length+a.deductionLines.length))[0];
  if(universal&&!best?.canReview)return {...dissect(pages),pages:doc.numPages};
  return {...(best||parsePayrollText(rows)),pages:doc.numPages};
 }catch(err){
  if(err.name==='PasswordException')throw Error('El PDF está protegido por contraseña. Adjúntalo y transcribe los datos, o usa una copia desbloqueada.');
  throw err;
 }finally{try{await task.destroy()}catch{}}
}

export function documentMime(data){
 const b=new Uint8Array(data),prefix=String.fromCharCode(...b.slice(0,12));
 if(prefix.startsWith('%PDF-'))return 'application/pdf';
 if(b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';
 if(prefix.startsWith('\x89PNG\r\n\x1a\n'))return 'image/png';
 if(prefix.startsWith('RIFF')&&prefix.slice(8)==='WEBP')return 'image/webp';
 throw Error('Selecciona un PDF o una imagen JPG, PNG o WebP. Convierte las fotos HEIC antes de adjuntarlas.');
}
export function ocrRows(data,width){
 const lines=(data.blocks||[]).flatMap(b=>b.paragraphs||[]).flatMap(p=>p.lines||[]);
 if(!lines.length)return (data.text||'').split(/\r?\n/).filter(t=>t.trim()).map(text=>({text,items:[],confidence:0,pageWidth:width}));
 const rows=[];
 for(const l of lines.sort((a,b)=>a.bbox.y0-b.bbox.y0)){
  const y=(l.bbox.y0+l.bbox.y1)/2;
  let row=rows.at(-1);
  if(!row||Math.abs(row.y-y)>Math.max(4,(l.bbox.y1-l.bbox.y0)*.55)){row={y,items:[],confidence:100,pageWidth:width};rows.push(row)}
  for(const w of l.words?.length?l.words:[l]){
   row.items.push({text:w.text.trim(),x:w.bbox.x0,width:w.bbox.x1-w.bbox.x0});
   row.confidence=Math.min(row.confidence,w.confidence??0);
  }
 }
 return rows.map(r=>({...r,items:r.items.sort((a,b)=>a.x-b.x),text:r.items.map(c=>c.text).join(' ')}));
}
async function startOCR(progress){
 const {default:T}=await import('./vendor/ocr/tesseract.esm.min.js');
 const asset=f=>new URL('./vendor/ocr/'+f,import.meta.url).href;
 const worker=await T.createWorker('spa',1,{workerPath:asset('worker.min.js'),workerBlobURL:false,corePath:asset('tesseract-core-lstm.js'),langPath:asset('').replace(/\/$/,''),gzip:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress(Math.round(m.progress*100))},errorHandler:()=>{}});
 try{await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1',user_defined_dpi:'220'});return worker}catch(e){await worker.terminate();throw e}
}
function surface(w,h){
 const canvas=document.createElement('canvas'),scale=Math.min(2400/Math.max(w,h),Math.sqrt(4200000/(w*h)),3);
 canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
 const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 return {canvas,ctx,scale};
}
async function recognizeSurface(canvas,worker){
 try{
  const {data}=await worker.recognize(canvas,{}, {text:true,blocks:true});
  return ocrRows(data,canvas.width);
 }finally{canvas.width=canvas.height=1}
}
export async function inspectDocument(data,{onProgress=()=>{},signal,forceOCR=false}={}){
 const mime=documentMime(data);
 if(data.byteLength>10*1024*1024)throw Error('Máximo 10 MB por documento.');
 let worker,pageNumber=1;
 const cancel=()=>{worker?.terminate().catch(()=>{})};
 signal?.addEventListener('abort',cancel,{once:true});
 async function recognize(canvas,i){
  pageNumber=i;signal?.throwIfAborted();onProgress('Preparando OCR local · página '+i);
  worker??=await startOCR(n=>onProgress('OCR · página '+pageNumber+' · '+n+' %'));
  signal?.throwIfAborted();
  const result=await recognizeSurface(canvas,worker);
  signal?.throwIfAborted();return result;
 }
 try{
  if(mime==='application/pdf')return await inspectPayrollPDF(data,{recognize,forceOCR,universal:true,signal});
  const blob=new Blob([data],{type:mime}),url=URL.createObjectURL(blob);
  try{
   const img=new Image();img.src=url;await img.decode();
   const {canvas,ctx}=surface(img.naturalWidth,img.naturalHeight);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const lines=await recognize(canvas,1);
   return {...dissect([lines],true),pages:1};
  }finally{URL.revokeObjectURL(url)}
 }finally{signal?.removeEventListener('abort',cancel);if(worker)await worker.terminate().catch(()=>{})}
}
