// RELEASE:072 — load the bundled, pinned PDF.js only when requested.
import {parsePayrollText,parseMadridPayroll} from './payroll.mjs?v=072';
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
  const rows=[],pages=[],rawPages=[];
  for(let i=1;i<=doc.numPages;i++){const page=await doc.getPage(i);const content=await page.getTextContent();rawPages.push(content.items);const pageRows=positionedRows(content.items);pages.push(pageRows);rows.push(...pageRows.map(r=>r.text));page.cleanup()}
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
  return {...(best||parsePayrollText(rows)),pages:doc.numPages};
 }catch(err){
  if(err.name==='PasswordException')throw Error('El PDF está protegido por contraseña. Adjúntalo y transcribe los datos, o usa una copia desbloqueada.');
  throw err;
 }finally{try{await task.destroy()}catch{}}
}
