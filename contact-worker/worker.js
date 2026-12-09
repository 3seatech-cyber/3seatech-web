import { EmailMessage } from "cloudflare:email";
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname!=="/api/contact")return new Response("Not found",{status:404});
 if(request.method!=="POST")return json({ok:false},405);
 if(request.headers.get("Origin")!=="https://3seatech.com")return json({ok:false},403);
 try{
 if(!env.CONTACT_LIMITER)return json({ok:false},503);
 const limit=await env.CONTACT_LIMITER.limit({key:request.headers.get("CF-Connecting-IP")||"unknown"});if(!limit.success)return json({ok:false},429);
 if(!request.headers.get("Content-Type")?.startsWith("application/json"))return json({ok:false},415);
 const raw=await request.text();if(raw.length>12000)return json({ok:false},413);
 const d=JSON.parse(raw);const n=String(d.Nombre||"").trim(),e=String(d.email||"").trim(),m=String(d.Mensaje||"").trim();
 if(d.website||d.Consentimiento!=="Aceptado"||!n||n.length>120||!m||m.length>3000||e.length>160||!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(e))return json({ok:false},400);
 const from="contact@3seatech.com",to="3.seatech@gmail.com";
 const body="Nombre: "+n+"\nCorreo: "+e+"\n\n"+m;
 const bytes=new TextEncoder().encode(body);const encoded=btoa(String.fromCharCode(...bytes)).match(/.{1,76}/g).join("\r\n");
 const mime=["From: "+from,"To: "+to,"Reply-To: "+e,"Subject: Nueva consulta comercial SEATECH","MIME-Version: 1.0","Content-Type: text/plain; charset=UTF-8","Content-Transfer-Encoding: base64","",encoded].join("\r\n");
 await env.CONTACT_EMAIL.send(new EmailMessage(from,to,mime));return json({ok:true});
 }catch(err){console.error("Contact email failed",err?.name);return json({ok:false},502);}
}};