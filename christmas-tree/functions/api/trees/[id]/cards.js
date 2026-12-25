export async function onRequestPost({request,params,env}) {
  if (!env.DB) return Response.json({error:"DB not configured"}, {status:503});
  let body;
  try { body = await request.json(); } catch { return Response.json({error:"invalid JSON"}, {status:400}); }
  const id = String(params.id || "");
  const exists = await env.DB.prepare("SELECT id FROM trees WHERE id=?").bind(id).first();
  if (!exists) return Response.json({error:"tree not found"}, {status:404});

  const text = String(body.text || "").slice(0,180);
  const author = String(body.author || "匿名").trim().slice(0,24) || "匿名";
  const drawing = String(body.drawing || "");
  if (drawing.length > 350000) return Response.json({error:"drawing too large"}, {status:413});
  if (!text && !drawing) return Response.json({error:"card cannot be empty"}, {status:400});

  // Cloudflare supplies this header at the edge. Store only a one-way hash, never the raw IP.
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + ":" + id));
  const bucketKey = [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,"0")).join("");
  const now = Date.now();
  const bucketStart = Math.floor(now / 600000) * 600000;
  await env.DB.prepare("INSERT INTO card_rate_limits (bucket_key,bucket_start,hits) VALUES (?,?,1) ON CONFLICT(bucket_key,bucket_start) DO UPDATE SET hits=hits+1")
    .bind(bucketKey,bucketStart).run();
  const limit = await env.DB.prepare("SELECT hits FROM card_rate_limits WHERE bucket_key=? AND bucket_start=?").bind(bucketKey,bucketStart).first();
  if (Number(limit?.hits || 0) > 8) return Response.json({error:"留言太频繁，请稍后再试"}, {status:429});

  const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM cards WHERE tree_id=?").bind(id).first();
  if (Number(count?.total || 0) >= 500) return Response.json({error:"这棵树的卡片已达到上限"}, {status:409});

  const cardId = String(body.id || crypto.randomUUID()).slice(0,80);
  const color = /^#[0-9a-fA-F]{6}$/.test(String(body.color || "")) ? String(body.color) : "#ffe7a8";
  const x = Number.isFinite(Number(body.x)) ? Math.max(5,Math.min(95,Number(body.x))) : 50;
  const y = Number.isFinite(Number(body.y)) ? Math.max(8,Math.min(88,Number(body.y))) : 50;
  await env.DB.prepare("INSERT INTO cards (id,tree_id,author,text,color,drawing,x,y,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(cardId,id,author,text,color,drawing,x,y,now).run();
  await env.DB.prepare("UPDATE trees SET updated_at=? WHERE id=?").bind(now,id).run();
  // Opportunistically remove expired rate-limit buckets.
  await env.DB.prepare("DELETE FROM card_rate_limits WHERE bucket_start < ?").bind(now - 86400000).run();
  return Response.json({ok:true});
}
