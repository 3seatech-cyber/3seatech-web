import {nacho} from './nacho.js';
import {operations} from './operations.js';
import {master} from './master.js';
import {login,session} from './auth.js';
import {vote} from './vote.js';
import {criteria} from './rubric.js';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export default {async fetch(req,env){
 const p=new URL(req.url).pathname,m=req.method;
 try{
 if(p==='/healthz'&&m==='GET'){await env.DB.prepare('SELECT 1').first();return json({status:'ok',version:30});}
 if(p==='/api/login'&&m==='POST'){const a=await login(env,await req.json());return a?json(a):json({error:'Credenciales inválidas'},401);}
 if(!p.startsWith('/api/'))return new Response('Staging V30',{status:503});
 const j=await session(req,env);if(!j)return json({error:'No autorizado'},401);
 if(p==='/api/me'&&m==='GET')return json(j);
 if(p==='/api/projects'&&m==='GET'){
 const sql=j.role==='master'?'SELECT id,title,career,description,finalist FROM projects':j.role==='scaleup'?'SELECT id,title,career,description,finalist FROM projects WHERE finalist=1':'SELECT p.id,p.title,p.career,p.description,p.finalist FROM projects p JOIN assignments a ON a.project_id=p.id WHERE a.juror_id=?';
 const q=env.DB.prepare(sql);return json((await (j.role==='capstone'?q.bind(j.id):q).all()).results);}
 if(p==='/api/rounds'&&m==='GET'){const q=env.DB.prepare(j.role==='master'?'SELECT * FROM rounds':'SELECT * FROM rounds WHERE phase=? AND status=\'open\'');return json((await (j.role==='master'?q:q.bind(j.role)).all()).results);}
 if(p==='/api/rubric'&&m==='GET')return json(criteria);
 if(p==='/api/vote'&&m==='POST'&&j.role!=='master')return vote(env.DB,j.id,await req.json());
 if(j.role!=='master')return json({error:'Prohibido'},403);
 if(p==='/api/master/ranking'&&m==='GET')return json((await env.DB.prepare("SELECT r.id round_id,r.phase,p.id,p.title,p.career,COUNT(*) votes,AVG(v.score) score FROM votes v JOIN rounds r ON r.id=v.round_id JOIN projects p ON p.id=v.project_id WHERE r.mode='official' GROUP BY r.id,p.id ORDER BY r.id,score DESC").all()).results);
 if(p==='/api/master/close'&&m==='POST'){const {roundId}=await req.json();const r=await env.DB.prepare("UPDATE rounds SET status='closed' WHERE id=? AND status='open'").bind(roundId).run();return json({closed:r.meta.changes===1});}
 const ai=await nacho(req.clone(),env);if(ai)return ai;
 const op=await operations(req.clone(),env.DB);if(op)return op;
 const response=await master(req,env.DB);if(response)return response;
 return json({error:'Ruta no disponible'},404);
 }catch(e){return json({error:'Error de servicio'},503);}
}};
