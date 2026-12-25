export async function onRequestPost({request,params,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  const id=params.id, body=await request.json();
  const exists=await env.DB.prepare("SELECT id FROM trees WHERE id=?").bind(id).first();
  if (!exists) return Response.json({error:"tree not found"}, {status:404});
  const text=String(body.text||"").slice(0,180), drawing=String(body.drawing||"");
  if (drawing.length>350000) return Response.json({error:"drawing too large"}, {status:413});
  await env.DB.prepare("INSERT INTO cards (id,tree_id,author,text,color,drawing,x,y,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(String(body.id||crypto.randomUUID()),id,String(body.author||"匿名").slice(0,24),text,String(body.color||"#ffe7a8"),drawing,Math.max(5,Math.min(95,Number(body.x)||50)),Math.max(8,Math.min(88,Number(body.y)||50)),Date.now()).run();
  await env.DB.prepare("UPDATE trees SET updated_at=? WHERE id=?").bind(Date.now(),id).run();
  return Response.json({ok:true});
}