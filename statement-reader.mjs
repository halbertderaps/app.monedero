// RELEASE:096
// Local, bounded reader of bank statements. No network, formulas/macros or embedded objects are executed.
import {cents,validDate} from './core.mjs?v=096';
const MAX_FILE=15*1024*1024,MAX_EXPANDED=40*1024*1024,MAX_ROWS=5000,MAX_COLS=128,MAX_CELLS=250000;
const bad=(message='El archivo Excel está dañado o utiliza un formato no compatible.')=>{throw Error(message)};
const dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u16=(b,p)=>dv(b).getUint16(p,true),u32=(b,p)=>dv(b).getUint32(p,true),i32=(b,p)=>dv(b).getInt32(p,true),f64=(b,p)=>dv(b).getFloat64(p,true);
const UTF8=new TextDecoder('utf-8'),UTF16=new TextDecoder('utf-16le'),LATIN=new TextDecoder('windows-1252');
const concat=parts=>{const n=parts.reduce((a,b)=>a+b.length,0);if(n>MAX_EXPANDED)bad('El extracto descomprimido es demasiado grande.');const o=new Uint8Array(n);let p=0;for(const b of parts){o.set(b,p);p+=b.length}return o};
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const asBytes=b=>b instanceof Uint8Array?b:new Uint8Array(b);
function limitCell(rows,r,c,v){if(r>=MAX_ROWS+100||c>=MAX_COLS||r<0||c<0)bad('El extracto supera el límite de filas o columnas.');(rows[r]??=[])[c]=v}
function readCFB(b){
 if(b.length<512||![9,12].includes(u16(b,30))||u16(b,32)!==6)bad();
 const size=2**u16(b,30),miniSize=64,cutoff=u32(b,56),count=u32(b,44),numMini=u32(b,64),numDif=u32(b,72),last=Math.floor(b.length/size)-1;
 if(count>last||numDif>last||numMini>last)bad();
 const sector=id=>{if(id<0||id>=last||!Number.isInteger(id))bad();return b.subarray((id+1)*size,(id+2)*size)};
 const fatIds=[];for(let i=0;i<109;i++){const id=i32(b,76+i*4);if(id>=0)fatIds.push(id)}
 let dif=i32(b,68);const seenDif=new Set();
 for(let i=0;i<numDif;i++){if(seenDif.has(dif))bad();seenDif.add(dif);const a=sector(dif);for(let j=0;j<size/4-1;j++){const id=i32(a,j*4);if(id>=0)fatIds.push(id)}dif=i32(a,size-4)}
 if(fatIds.length<count||new Set(fatIds.slice(0,count)).size!==count)bad();
 const fat=[];for(const id of fatIds.slice(0,count)){const s=sector(id);for(let j=0;j<size;j+=4)fat.push(i32(s,j))}
 function chain(start,table,read,bytes=null){const parts=[],seen=new Set();let id=start,length=0;while(id>=0){if(seen.has(id)||id>=table.length||parts.length>MAX_EXPANDED/64)bad();seen.add(id);const part=read(id);parts.push(part);length+=part.length;if(length>MAX_EXPANDED)bad();id=table[id];if(id===-2)break;if(id<0)bad();if(bytes!==null&&length>bytes+size)bad()}
  const out=concat(parts);if(bytes!==null&&out.length<bytes)bad();return bytes===null?out:out.subarray(0,bytes)}
 const dir=chain(i32(b,48),fat,sector);let root,book;
 for(let p=0;p+128<=dir.length;p+=128){const n=u16(dir,p+64),type=dir[p+66];if(n<2||n>64||n%2)continue;const name=UTF16.decode(dir.subarray(p,p+n-2)),entry={start:i32(dir,p+116),size:u32(dir,p+120)};if(type===5)root=entry;if(type===2&&/^(Workbook|Book)$/i.test(name))book=entry}
 if(!book||book.size>MAX_EXPANDED||book.size<8)bad('No se encuentra una hoja Excel BIFF8 válida.');
 if(book.size>=cutoff)return chain(book.start,fat,sector,book.size);
 if(!root||root.size>MAX_EXPANDED||!numMini)bad();const mf=chain(i32(b,60),fat,sector,numMini*size),mt=[];for(let j=0;j<mf.length;j+=4)mt.push(i32(mf,j));const mini=chain(root.start,fat,sector,root.size);
 return chain(book.start,mt,id=>{if((id+1)*miniSize>mini.length)bad();return mini.subarray(id*miniSize,(id+1)*miniSize)},book.size);
}
function records(b,start=0){const out=[];for(let p=start;p+4<=b.length;){const id=u16(b,p),len=u16(b,p+2);if(p+4+len>b.length)bad();out.push({id,data:b.subarray(p+4,p+4+len),pos:p});p+=4+len;if(id===0x000a)break;if(out.length>MAX_CELLS*2)bad()}return out}
function readSST(parts){
 if(!parts.length)return [];let seg=0,p=8;
 const count=u32(parts[0],4);if(count>MAX_CELLS)bad('Demasiadas cadenas en el Excel.');
 const next=()=>{seg++;p=0;if(!parts[seg])bad()};
 function byte(){if(p>=parts[seg].length)next();return parts[seg][p++]}
 const word=()=>byte()|byte()<<8, dword=()=>((byte()|byte()<<8|byte()<<16|byte()<<24)>>>0);
 function skip(n){if(n>MAX_EXPANDED)bad();for(let i=0;i<n;i++)byte()}
 const result=[];
 for(let i=0;i<count;i++){
  const n=word(),flags=byte();let wide=!!(flags&1),rich=flags&8?word():0,ext=flags&4?dword():0;
  if(n>32767||rich>32767||ext>MAX_EXPANDED)bad();let s='';
  for(let k=0;k<n;k++){
   if(p>=parts[seg].length){next();wide=!!(byte()&1)}
   if(wide&&p+1>=parts[seg].length)bad();const a=parts[seg][p++],v=wide?a|parts[seg][p++]<<8:a;s+=String.fromCharCode(v);
  }
  skip(rich*4+ext);result.push(s);
 }
 return result;
}
function rk(n){let v;if(n&2)v=n>>2;else{const b=new ArrayBuffer(8),d=new DataView(b);d.setInt32(4,n&~3,true);v=d.getFloat64(0,true)}return n&1?v/100:v}
function readBIFF(b){
 const global=records(b);if(global[0]?.id!==0x0809||u16(global[0].data,0)!==0x0600)bad('Solo se admite Excel XLS BIFF8 (Excel 97–2003).');
 if(global.some(r=>r.id===0x002f))bad('El Excel está protegido con contraseña.');
 const sheets=global.filter(r=>r.id===0x0085&&r.data.length>=8&&r.data[5]===0),date1904=global.some(r=>r.id===0x0022&&u16(r.data,0)===1);
 const si=global.findIndex(r=>r.id===0x00fc);let strings=[];if(si>=0){const parts=[global[si].data];for(let i=si+1;global[i]?.id===0x003c;i++)parts.push(global[i].data);strings=readSST(parts)}
 const result=[];for(const sh of sheets.slice(0,12)){
  const start=u32(sh.data,0);if(start>=b.length)bad();const rows=[];
  for(const {id,data:a} of records(b,start)){
   if([0x00fd,0x0203,0x027e,0x00bd,0x0204,0x0006].includes(id)){
    if(a.length<6)bad();const r=u16(a,0),c=u16(a,2);
    if(id===0x00fd){if(a.length<10||u32(a,6)>=strings.length)bad();limitCell(rows,r,c,strings[u32(a,6)])}
    else if(id===0x0203){if(a.length<14)bad();limitCell(rows,r,c,f64(a,6))}
    else if(id===0x027e){if(a.length<10)bad();limitCell(rows,r,c,rk(i32(a,6)))}
    else if(id===0x00bd){if(a.length<12||(a.length-6)%6)bad();for(let p=4,j=c;p+6<=a.length-2;p+=6,j++)limitCell(rows,r,j,rk(i32(a,p+2)))}
    else if(id===0x0204){if(a.length<9)bad();const n=u16(a,6),wide=!!(a[8]&1);if(9+n*(wide?2:1)>a.length)bad();limitCell(rows,r,c,wide?UTF16.decode(a.subarray(9,9+n*2)):String.fromCharCode(...a.subarray(9,9+n)))}
    else if(id===0x0006){if(a.length<14)bad();if(u16(a,12)!==0xffff)limitCell(rows,r,c,f64(a,6));else limitCell(rows,r,c,'')}
   }
  }
  result.push({rows,date1904});
 }
 if(!result.length)bad('No se encuentra ninguna hoja de cálculo.');return result;
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
function crc32(b){let c=0xffffffff;for(const x of b)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
async function unzipEntries(b){
 let end=-1;for(let p=b.length-22;p>=Math.max(0,b.length-65557);p--)if(u32(b,p)===0x06054b50&&p+22+u16(b,p+20)===b.length){end=p;break}
 if(end<0||u16(b,end+4)||u16(b,end+6))bad('ZIP de Excel no válido.');const count=u16(b,end+10),off=u32(b,end+16);if(count>1000||off>end)bad();
 let p=off,total=0;const entries=new Map();for(let i=0;i<count;i++){if(p+46>b.length||u32(b,p)!==0x02014b50)bad();const flags=u16(b,p+8),method=u16(b,p+10),crc=u32(b,p+16),cs=u32(b,p+20),us=u32(b,p+24),n=u16(b,p+28),x=u16(b,p+30),c=u16(b,p+32),start=u32(b,p+42);if(p+46+n+x+c>b.length||start+30>b.length||u32(b,start)!==0x04034b50)bad();
  const name=UTF8.decode(b.subarray(p+46,p+46+n));p+=46+n+x+c;
  if(flags&1)bad('El Excel está protegido.');if(!/^xl\/(?:workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[a-zA-Z0-9_.-]+\.xml)$/.test(name))continue;
  const from=start+30+u16(b,start+26)+u16(b,start+28);if(from+cs>b.length||us>MAX_EXPANDED||total+us>MAX_EXPANDED||entries.has(name))bad();total+=us;
  let content;if(method===0)content=b.subarray(from,from+cs);else if(method===8){if(typeof DecompressionStream==='undefined')bad('Tu navegador no puede abrir XLSX. Exporta el extracto en CSV o XLS.');const reader=new Blob([b.subarray(from,from+cs)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let nout=0;try{for(;;){const {done,value}=await reader.read();if(done)break;nout+=value.length;if(nout>us||nout>MAX_EXPANDED)bad();parts.push(value)}}finally{await reader.cancel().catch(()=>{})}content=concat(parts)}else bad('Compresión de Excel no admitida.');
  if(content.length!==us||crc32(content)!==crc)bad('El archivo XLSX está dañado.');entries.set(name,UTF8.decode(content));
 }
 return entries;
}
const xmlText=s=>s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,v)=>v[0]==='#'?(()=>{const n=v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):+v.slice(1);return n<=0x10ffff&&n>0?String.fromCodePoint(n):''})():({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[v]||''));
const attr=(s,k)=>xmlText(s.match(new RegExp('(?:^|\\s)'+k+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')'))?.slice(1).find(x=>x!==undefined)||'');
const texts=s=>[...s.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map(x=>xmlText(x[1])).join('');
async function readXLSX(b){
 const e=await unzipEntries(b),strings=[],s=e.get('xl/sharedStrings.xml')||'',wb=e.get('xl/workbook.xml')||'';if(!wb)bad();
 for(const x of s.matchAll(/<(?:\w+:)?si(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?si>/g)){strings.push(texts(x[1]));if(strings.length>MAX_CELLS)bad()}
 const result=[],date1904=/<(?:\w+:)?workbookPr\b[^>]*date1904=["'](?:1|true)["']/i.test(wb);
 for(const [name,xml] of e){if(!name.startsWith('xl/worksheets/'))continue;if(result.length>=12)break;const rows=[];let cells=0;
  for(const m of xml.matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)){
   if(++cells>MAX_CELLS)bad();const ref=attr(m[1],'r'),a=ref.match(/^([A-Z]+)(\d+)$/);if(!a)continue;let c=0;for(const char of a[1])c=c*26+char.charCodeAt(0)-64;const r=+a[2]-1;const type=attr(m[1],'t'),body=m[2]||'',raw=xmlText(body.match(/<(?:\w+:)?v(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?v>/)?.[1]||'');
   let v=type==='s'?strings[+raw]:type==='inlineStr'?texts(body):type==='str'?raw:raw!==''&&Number.isFinite(Number(raw))?Number(raw):raw;
   if(v===undefined)bad();limitCell(rows,r,c-1,v);
  }result.push({rows,date1904});
 }if(!result.length)bad('No se encuentra ninguna hoja de cálculo.');return result;
}
function readCSV(b){
 let source=new TextDecoder('utf-8',{fatal:false}).decode(b);if(source.includes('\ufffd'))source=LATIN.decode(b);source=source.replace(/^\ufeff/,'');
 function parse(delimiter){const rows=[];let row=[],v='',quoted=false;
  for(let i=0;i<source.length;i++){const ch=source[i];if(quoted){if(ch==='"'&&source[i+1]==='"'){v+='"';i++}else if(ch==='"')quoted=false;else v+=ch}
   else if(ch==='"'&&!v.length)quoted=true;else if(ch===delimiter){row.push(v);v=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&source[i+1]==='\n')i++;row.push(v);if(row.some(x=>x.trim()))rows.push(row);row=[];v=''}else v+=ch;
   if(v.length>10000||row.length>MAX_COLS||rows.length>MAX_ROWS+100)bad('El CSV supera los límites admitidos.');}
  if(quoted)bad('El CSV contiene comillas sin cerrar.');row.push(v);if(row.some(x=>x.trim()))rows.push(row);return rows}
 const candidates=[];for(const d of [';','\t',',']){try{const rows=parse(d);if(rows.some((r,i)=>i<100&&header(r)))candidates.push({rows,date1904:false})}catch{}}
 if(!candidates.length)bad('No se reconocen las columnas del CSV. Necesitas fecha, concepto e importe.');return candidates;
}
const choices={time:['hora','hora operacion','hora movimiento','time'],date:['fecha y hora','fecha hora','fecha operacion','fecha movimiento','fecha','date','booking date','transaction date','fecha contabilizacion','fecha contable'],valueDate:['fecha valor','value date'],description:['concepto','descripcion','movimiento','detalle','description','concept','beneficiario comercio','comercio'],amount:['importe eur','importe','amount','cantidad','importe euros','importe e','importe moneda eur'],debit:['cargo','cargos','debe','debit','importe cargo'],credit:['abono','abonos','haber','credit','importe abono'],balance:['saldo','saldo eur','saldo disponible','balance']};
function header(row){const n=Array.from(row||[],norm),map={};for(const [k,vs] of Object.entries(choices))map[k]=n.findIndex(x=>vs.includes(x));
 return map.date>=0&&map.description>=0&&(map.amount>=0||map.debit>=0&&map.credit>=0)?map:null}
function statementTime(d,clock){
 const separate=clock!=null&&String(clock).trim()!=='';
 const raw=separate?clock:d;
 if(typeof raw==='number'){
  if(!separate&&Number.isInteger(raw))return '';
  if(raw<0||separate&&raw>=1)bad('Hora no válida.');
  const seconds=Math.min(86399,Math.round((raw%1)*86400));
  return new Date(seconds*1000).toISOString().slice(11,19);
 }
 const m=String(raw).trim().match(/(?:^|[ T])(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/);
 if(!m&&!separate)return '';
 if(!m||+m[1]>23)bad('Hora no válida.');
 return m[1].padStart(2,'0')+':'+m[2]+(m[3]?':'+m[3]:'');
}
function parseDate(v,date1904=false){
 if(typeof v==='number'){if(!Number.isFinite(v)||v<1||v>2958465)bad('Fecha Excel no válida.');const days=Math.floor(v),base=date1904?Date.UTC(1904,0,1):Date.UTC(1899,11,30),d=new Date(base+(days+(!date1904&&days<60?1:0))*86400000).toISOString().slice(0,10);if(validDate(d))return d}
 const s=String(v??'').trim().replace(/[ T](?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/,'');if(validDate(s))return s;const m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);if(m){const d=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');if(validDate(d))return d}bad('Fecha no válida: utiliza dd/mm/aaaa o aaaa-mm-dd.');
}
function parseMoney(v,optional=false){if(v===undefined||v===null||String(v).trim()===''){if(optional)return 0;bad('Hay un importe vacío.')}if(typeof v==='number'){const n=Math.round(v*100);if(!Number.isFinite(v)||!Number.isSafeInteger(n)||Math.abs(v*100-n)>0.0001)bad('Importe con más de dos decimales.');return n}return cents(String(v).replace(/\bEUR\b|€/gi,'').trim())}
function scrub(text){return String(text??'').replace(/\b[A-Z]{2}\d{2}(?:[ -]?\d){12,30}\b/gi,'[IBAN]').replace(/\b(?:\d[ -]?){13,19}\b/g,'[referencia]').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,500)}
function interpret(sheets,format){
 for(const sheet of sheets){
  const at=sheet.rows.findIndex((r,i)=>i<100&&header(r));if(at<0)continue;const map=header(sheet.rows[at]);const rows=[];let skipped=0;
  const meta=sheet.rows.slice(0,at).flat().map(x=>norm(x));const isCredit=meta.includes('credito')||meta.includes('tarjeta credito');
  const kind=isCredit?'credit':map.valueDate>=0&&map.balance>=0?'account':'unknown';
  for(let i=at+1;i<sheet.rows.length;i++){const data=sheet.rows[i]||[];if(!data.some(x=>String(x??'').trim()))continue;const d=data[map.date],desc=scrub(data[map.description]);
   if(!d&&(!desc||/^(total|saldo|saldo final|totales)$/i.test(desc))){skipped++;continue}
   try{const date=parseDate(d,sheet.date1904),valueDate=map.valueDate>=0&&data[map.valueDate]!==undefined&&String(data[map.valueDate]).trim()?parseDate(data[map.valueDate],sheet.date1904):'';
    let amount;if(map.amount>=0)amount=parseMoney(data[map.amount]);else{const credit=Math.abs(parseMoney(data[map.credit],true)),debit=Math.abs(parseMoney(data[map.debit],true));if(credit&&debit)bad('La fila contiene simultáneamente cargo y abono.');amount=credit-debit}
    const balance=map.balance>=0&&data[map.balance]!==undefined&&String(data[map.balance]).trim()!==''?parseMoney(data[map.balance]):null;
    if(!desc)bad('Falta el concepto.');if(!amount){skipped++;continue}const time=statementTime(d,data[map.time]);rows.push({index:i+1,date,...(time?{time}:{}),valueDate,description:desc,amount,balance});
   }catch(e){bad('Fila '+(i+1)+': '+e.message)}
  }
  if(!rows.length)bad('No hay movimientos en el archivo.');if(rows.length>MAX_ROWS)bad('Máximo '+MAX_ROWS+' movimientos por importación.');
  // Source order for same-day rows is preserved. Choose a valid newest/oldest chain, not a balance guessed from sorting.
  const chron=(a)=>a.every((r,i)=>!i||a[i-1].date<=r.date),chain=(a)=>chron(a)&&a.every((r,i)=>i===0||r.balance===a[i-1].balance+r.amount);
  const known=rows.every(r=>r.balance!==null),forward=rows.slice(),reverse=rows.slice().reverse();let ordered=null;
  if(known)ordered=chain(forward)?forward:chain(reverse)?reverse:null;
  const dates=rows.map(r=>r.date).sort(),start=dates[0],end=dates.at(-1),first=ordered?.[0],last=ordered?.at(-1);
  return {format,kind,rows,start,end,opening:first?first.balance-first.amount:null,closing:last?last.balance:null,balanceState:known?(ordered?'verified':'inconsistent'):'unavailable',skipped};
 }
 bad('No se encontró una tabla con las columnas fecha, concepto e importe. No se ha importado nada.');
}
export async function inspectStatement(input,name=''){
 const b=asBytes(input);if(!b.length||b.length>MAX_FILE)bad('El archivo está vacío o supera los 15 MB.');
 if(b.length>=8&&b[0]===0xd0&&b[1]===0xcf&&b[2]===0x11&&b[3]===0xe0)return interpret(readBIFF(readCFB(b)),'XLS');
 if(b[0]===0x50&&b[1]===0x4b)return interpret(await readXLSX(b),'XLSX');
 if(/\.csv$|\.tsv$|\.txt$/i.test(name))return interpret(readCSV(b),'CSV');
 bad('Formato no reconocido. Exporta un archivo XLS, XLSX o CSV.');
}
