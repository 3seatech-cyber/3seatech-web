/* Offline snapshots and pending reports are encrypted per user and browser. */
window.Vault=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder(),buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b64=a=>{let b=new Uint8Array(a),s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
 const open=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('dataai-private',1);r.onupgradeneeded=()=>r.result.createObjectStore('vault');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
 async function op(mode,key,value){const d=await open();return new Promise((resolve,reject)=>{const t=d.transaction('vault',mode),s=t.objectStore('vault'),r=mode==='readwrite'?s.put(value,key):s.get(key);t.oncomplete=()=>{d.close();resolve(r.result)};t.onerror=()=>{d.close();reject(t.error)};t.onabort=()=>{d.close();reject(t.error)}})}
 const get=u=>op('readonly',u), put=(u,v)=>op('readwrite',u,v);
 async function derive(password,salt){const p=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},p,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])}
 async function encrypt(key,data,user){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(user)},key,enc.encode(JSON.stringify(data)));return {iv:b64(iv),ct:b64(ct)}}
 async function decrypt(key,r,user){return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf(r.iv),additionalData:enc.encode(user)},key,buf(r.ct))))}
 async function establish(user,password,role,online,qr=""){let r=await get(user),key,data,salt;
  if(r){salt=buf(r.salt);key=await derive(password,salt);try{data=await decrypt(key,r,user)}catch(e){if(!online)throw Error('Credenciales offline no válidas');throw Error('La contraseña local cambió. Use otro perfil del navegador o recupere la clave anterior antes de reemplazar el caché pendiente.')}}
  else {if(!online)throw Error('No hay una sesión anterior guardada en este dispositivo');salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(password,salt);data={reports:[],pending:[],lastSync:null,demo:null}}
  if(!online && (!data.verifiedAt||Date.now()-data.verifiedAt>7*86400000))throw Error('Acceso offline vencido. Ingrese con el servidor online.');
  if(!online && data.role==='user' && (!qr||qr!==data.qr))throw Error('Escanee su QR personal para ingresar offline.');
  if(online&&role==='user'&&!qr)throw Error('Ingrese desde su QR personal.');
  if(online){if(data.role&&data.role!==role){data.reports=[];data.demo=null;data.pending=[]}data.role=role;if(role==='user'){data.qr=qr;data.reports=[];data.receipts=data.receipts||[]}else delete data.qr;data.verifiedAt=Date.now();await put(user,{salt:b64(salt),...await encrypt(key,data,user)})}
  sessionStorage.setItem('dataai-unlocked',JSON.stringify({user,key:b64(await crypto.subtle.exportKey('raw',key))}));return data;
 }
 async function context(){const session=JSON.parse(sessionStorage.getItem('dataai-unlocked')||'null');if(!session)throw Error('Ingrese nuevamente');const r=await get(session.user);if(!r)throw Error('No hay caché');const key=await crypto.subtle.importKey('raw',buf(session.key),{name:'AES-GCM'},false,['encrypt','decrypt']);const data=await decrypt(key,r,session.user);return {user:session.user,key,r,data}}
 let chain=Promise.resolve();function change(fn){const work=async()=>{const c=await context();await fn(c.data);await put(c.user,{salt:c.r.salt,...await encrypt(c.key,c.data,c.user)});return c.data};const task=chain.then(()=>navigator.locks?navigator.locks.request('dataai-vault-write',work):work());chain=task.catch(()=>{});return task}
 // Persist only encrypted snapshots. A tab unlock key is removed on logout.
 function lock(){sessionStorage.removeItem('dataai-unlocked')}
 return {establish,context,change,lock};
})();
