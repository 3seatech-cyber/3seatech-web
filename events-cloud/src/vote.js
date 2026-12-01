import {score} from './rubric.js';
export async function vote(db, jurorId, body) {
 const {projectId,roundId,qr,values}=body;
 if (![projectId,roundId,qr].every(v=>typeof v==='string'&&v.length>0&&v.length<=512)) return Response.json({error:'Datos inválidos'},{status:400});
 let total; try {total=score(values)} catch {return Response.json({error:'Rúbrica inválida'},{status:400})}
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(qr))),x=>x.toString(16).padStart(2,'0')).join('');
 const result=await db.prepare(`INSERT INTO votes(juror_id,project_id,round_id,score,rubric)
 SELECT j.id,p.id,r.id,?,? FROM jurors j,projects p,rounds r
 WHERE j.id=? AND p.id=? AND r.id=? AND j.enabled=1 AND r.status='open'
 AND j.role=r.phase AND p.qr_hash=?
 AND ((r.phase='capstone' AND EXISTS(SELECT 1 FROM assignments a WHERE a.juror_id=j.id AND a.project_id=p.id))
 OR (r.phase='scaleup' AND p.finalist=1))
 ON CONFLICT(juror_id,project_id,round_id) DO NOTHING`).bind(total,JSON.stringify(values),jurorId,projectId,roundId,hash).run();
 if(result.meta.changes!==1) return Response.json({error:'QR no autorizado, ronda cerrada o voto existente'},{status:409});
 return Response.json({ok:true,score:total},{status:201});
}
