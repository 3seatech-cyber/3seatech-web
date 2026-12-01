export default { async fetch(request, env) {
 const url = new URL(request.url);
 if (url.pathname === '/healthz') {
 try { await env.DB.prepare('SELECT 1').first(); return Response.json({status:'ok',version:30}); } catch { return Response.json({status:'database unavailable'},{status:503}); }
 }
 return new Response('3SeaTech Events V30 — staging only', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
}};
