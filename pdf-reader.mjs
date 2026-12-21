// RELEASE:030 — load the bundled, pinned PDF.js only when requested.
import {parsePayrollText} from './payroll.mjs?v=030';
const VENDOR='./vendor/pdfjs-5.6.205/';
export function textRows(items){
 const positioned=items.filter(x=>typeof x.str==='string'&&x.str.trim()).map(x=>({text:x.str,x:x.transform?.[4]??0,y:x.transform?.[5]??0})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const rows=[];
 for(const item of positioned){
  let row=rows.at(-1);
  if(!row||Math.abs(row.y-item.y)>3){row={y:item.y,items:[]};rows.push(row)}
  row.items.push(item);
 }
 return rows.map(r=>r.items.sort((a,b)=>a.x-b.x).map(i=>i.text).join(' ').trim()).filter(Boolean);
}
export async function inspectPayrollPDF(data){
 const bytes=data instanceof Uint8Array?new Uint8Array(data):new Uint8Array(data);
 if(bytes.length>10*1024*1024||String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('Selecciona un documento PDF válido de hasta 10 MB.');
 const lib=await import('./vendor/pdfjs-5.6.205/pdf.min.mjs');
 lib.GlobalWorkerOptions.workerSrc=new URL(VENDOR+'pdf.worker.min.mjs',import.meta.url).href;
 const task=lib.getDocument({data:bytes,disableFontFace:true,useSystemFonts:true,isEvalSupported:false,useWasm:false,stopAtErrors:false,cMapUrl:new URL(VENDOR+'cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL(VENDOR+'standard_fonts/',import.meta.url).href});
 let doc;
 try{
  doc=await task.promise;
  if(doc.numPages>30)throw Error('El documento tiene más de 30 páginas. Selecciona solo la nómina que quieres registrar.');
  const rows=[];
  for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);const content=await page.getTextContent();rows.push(...textRows(content.items));page.cleanup()}
  return {...parsePayrollText(rows),pages:doc.numPages};
 }catch(err){
  if(err.name==='PasswordException')throw Error('El PDF está protegido por contraseña. Adjúntalo y transcribe los datos, o usa una copia desbloqueada.');
  throw err;
 }finally{try{await task.destroy()}catch{}}
}
