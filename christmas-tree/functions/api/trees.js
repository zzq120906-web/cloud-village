export async function onRequestGet({request,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  const rows = await env.DB.prepare("SELECT id,title,owner,updated_at,(SELECT COUNT(*) FROM cards WHERE cards.tree_id=trees.id) AS card_count FROM trees ORDER BY updated_at DESC LIMIT 60").all();
  return Response.json(rows.results || []);
}
export async function onRequestPost({request,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  const body = await request.json();
  const id = String(body.id || crypto.randomUUID().slice(0,8));
  const key = crypto.randomUUID()+crypto.randomUUID();
  await env.DB.prepare("INSERT INTO trees (id,title,owner,owner_key,decorations_json,updated_at) VALUES (?,?,?,?,?,?)")
    .bind(id,String(body.title||"我的圣诞树").slice(0,28),String(body.owner||"访客").slice(0,20),key,JSON.stringify(body.decorations||[]),Date.now()).run();
  return Response.json({id,ownerKey:key});
}