import {passwordHash} from './auth.js';
const out=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}});
const valid=x=>typeof x==='string'&&x.length>0&&x.length<=200;
export async function master(req,db){
 const p=new URL(req.url).pathname,m=req.method;
 if(p==='/api/master/jurors'&&m==='GET')return out((await db.prepare('SELECT id,username,role,enabled FROM jurors ORDER BY role,username').all()).results);
 if(p==='/api/master/podium'&&m==='GET')return out((await db.prepare("SELECT r.id round_id,p.id,p.title,AVG(v.score) score,COUNT(*) votes FROM votes v JOIN rounds r ON r.id=v.round_id JOIN projects p ON p.id=v.project_id WHERE r.phase='scaleup' AND r.mode='official' AND r.status='closed' GROUP BY r.id,p.id ORDER BY r.id,score DESC,p.id").all()).results);
 if(m!=='POST')return null;
 const b=await req.json();
 if(p==='/api/master/jurors'){
 if(!valid(b.username)||!['capstone','scaleup'].includes(b.role)||typeof b.password!=='string'||b.password.length<16||b.password.length>128)return out({error:'Datos inválidos'},400);
 const id=crypto.randomUUID();await db.prepare('INSERT INTO jurors(id,username,password_hash,role) VALUES(?,?,?,?)').bind(id,b.username.trim().toLowerCase(),await passwordHash(b.password),b.role).run();return out({id},201);}
 if(p==='/api/master/jurors/enabled'){
 if(!valid(b.id)||typeof b.enabled!=='boolean')return out({error:'Datos inválidos'},400);
 await db.prepare("UPDATE jurors SET enabled=? WHERE id=? AND role!='master'").bind(Number(b.enabled),b.id).run();return out({ok:true});}
 if(p==='/api/master/assign'){
 if(!valid(b.jurorId)||!valid(b.projectId))return out({error:'Datos inválidos'},400);
 const r=await db.prepare("INSERT INTO assignments(juror_id,project_id) SELECT j.id,p.id FROM jurors j,projects p WHERE j.id=? AND p.id=? AND j.role='capstone' AND j.enabled=1 AND (SELECT COUNT(*) FROM assignments WHERE juror_id=j.id)<3 AND NOT EXISTS(SELECT 1 FROM rounds WHERE phase='capstone' AND status='open') ON CONFLICT DO NOTHING").bind(b.jurorId,b.projectId).run();return out({assigned:r.meta.changes===1});}
 if(p==='/api/master/finalist'){
 if(!valid(b.projectId)||typeof b.finalist!=='boolean')return out({error:'Datos inválidos'},400);
 const r=await db.prepare("UPDATE projects SET finalist=? WHERE id=? AND NOT EXISTS(SELECT 1 FROM rounds WHERE phase='scaleup' AND status='open') AND NOT EXISTS(SELECT 1 FROM votes v JOIN rounds r ON r.id=v.round_id WHERE r.phase='scaleup' AND r.mode='official')").bind(Number(b.finalist),b.projectId).run();return out({updated:r.meta.changes===1});}
 if(p==='/api/master/import'){
 if(!Array.isArray(b.projects)||b.projects.length<1||b.projects.length>100||b.projects.some(x=>!valid(x.id)||!valid(x.title)||!valid(x.career)||typeof x.qr!=='string'||x.qr.length<16||x.qr.length>512))return out({error:'Datos inválidos'},400);
 const statements=[];for(const x of b.projects){const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x.qr))),v=>v.toString(16).padStart(2,'0')).join('');statements.push(db.prepare('INSERT INTO projects(id,title,career,description,qr_hash) VALUES(?,?,?,?,?)').bind(x.id,x.title,x.career,String(x.description||'').slice(0,4000),h));}await db.batch(statements);return out({imported:statements.length},201);}
 return null;
}
