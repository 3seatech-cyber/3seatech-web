const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
function equal(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
export async function passwordHash(password,salt=hex(crypto.getRandomValues(new Uint8Array(16)))) {
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return salt+':'+hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:unhex(salt),iterations:100000,hash:'SHA-256'},key,256));
}
async function sign(secret,payload){if(!secret||secret.length<32)throw Error('Missing session secret');const k=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,enc.encode(payload)));}
export async function login(env,body){
 if(typeof body.username!=='string'||typeof body.password!=='string'||body.password.length>256||body.username.length>254)return null;
 const j=await env.DB.prepare('SELECT * FROM jurors WHERE username=? AND enabled=1').bind(body.username.trim().toLowerCase()).first();
 const stored=j?.password_hash||'0'.repeat(32)+':'+ '0'.repeat(64);
 const computed=await passwordHash(body.password,stored.split(':')[0]);
 if(!j||!equal(computed,stored))return null;
 const token=hex(enc.encode(JSON.stringify({id:j.id,exp:Date.now()+3600000,nonce:crypto.randomUUID()})));
 return {token:token+'.'+await sign(env.SESSION_SECRET,token),role:j.role};
}
export async function session(request,env){
 const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]+\.[a-f0-9]+)$/)?.[1];
 if(!token||token.length>2048)return null;
 const [p,s]=token.split('.');
 if(!equal(await sign(env.SESSION_SECRET,p),s))return null;
 try{const data=JSON.parse(new TextDecoder().decode(unhex(p)));if(data.exp<=Date.now())return null;
 return await env.DB.prepare('SELECT id,role FROM jurors WHERE id=? AND enabled=1').bind(data.id).first();}catch{return null;}
}
