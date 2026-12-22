// RELEASE:071
const DB='monedero-local-v1';
let connection;
function open(){
 if(connection)return connection;
 let attempt;
 attempt=new Promise((resolve,reject)=>{
  const r=indexedDB.open(DB,1);let failed=false;
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('state'))r.result.createObjectStore('state')};
  function fail(err){failed=true;reject(err||Error('No se pudo abrir la base local.'))}
  r.onsuccess=()=>{const db=r.result;if(failed){db.close();return}const invalidate=()=>{if(connection===attempt)connection=null;db.close()};db.onversionchange=invalidate;db.onclose=()=>{if(connection===attempt)connection=null};resolve(db)};
  r.onerror=()=>fail(r.error);
  r.onblocked=()=>fail(Error('Cierra otras pestañas de MONEDERO.'));
 });
 connection=attempt;
 attempt.catch(()=>{if(connection===attempt)connection=null});
 return attempt;
}
export async function read(){const db=await open();return new Promise((resolve,reject)=>{
 const t=db.transaction('state','readonly'),r=t.objectStore('state').get('main');let result;
 r.onsuccess=()=>{result=r.result};r.onerror=()=>reject(r.error);
 t.oncomplete=()=>resolve(result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('No se pudo leer la base local.'));
})}
export async function write(state,expected=0){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction('state','readwrite'),store=t.objectStore('state');let conflict=false;
  const r=store.get('main');r.onsuccess=()=>{
   if((r.result?.revision??0)!==expected){conflict=true;t.abort();return}
   store.put({...state,revision:expected+1},'main');
  };
  t.oncomplete=()=>{state.revision=expected+1;resolve()};
  t.onerror=()=>reject(t.error||Error('No se pudo guardar en el dispositivo.'));
  t.onabort=()=>reject(conflict?Error('Los datos cambiaron en otra pestaña. Cierra el formulario y recarga MONEDERO antes de guardar.'):t.error||Error('No se pudo guardar'));
 });
}
export async function pinHash(pin,salt){const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:150000,hash:'SHA-256'},key,256);return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('')}
export function salt(){return [...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('')}
