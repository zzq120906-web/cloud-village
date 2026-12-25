export async function onRequestGet({params,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  const id = params.id;
  const row = await env.DB.prepare("SELECT id,title,owner,decorations_json,updated_at FROM trees WHERE id=?").bind(id).first();
  if (!row) return Response.json({error:"not found"}, {status:404});
  const cards = await env.DB.prepare("SELECT id,author,text,color,drawing,x,y,created_at FROM cards WHERE tree_id=? ORDER BY created_at ASC LIMIT 300").bind(id).all();
  return Response.json({id:row.id,title:row.title,owner:row.owner,decorations:JSON.parse(row.decorations_json||"[]"),cards:(cards.results||[]).map(c=>({...c,createdAt:c.created_at}))});
}
export async function onRequestPut({request,params,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  const id=params.id, key=request.headers.get("x-owner-key")||"", body=await request.json();
  const row=await env.DB.prepare("SELECT owner_key FROM trees WHERE id=?").bind(id).first();
  if (!row || row.owner_key!==key) return Response.json({error:"owner key invalid"}, {status:403});
  await env.DB.prepare("UPDATE trees SET title=?,owner=?,decorations_json=?,updated_at=? WHERE id=?")
    .bind(String(body.title||"我的圣诞树").slice(0,28),String(body.owner||"访客").slice(0,20),JSON.stringify(body.decorations||[]),Date.now(),id).run();
  return Response.json({ok:true});
}\n