// Cloudflare Pages Function：計畫封面圖 /cover?p=<計畫代碼>&v=<版本>（存在 D1 covers 表；沒有就用預設圖）
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const p = (u.searchParams.get('p') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const row = p && env.DB ? await env.DB.prepare('SELECT mime, data FROM covers WHERE plan_id = ?').bind(p).first() : null;
  if (!row) return Response.redirect(new URL('/img/cover-brick.jpg', u).href, 302);
  const bin = atob(row.data), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Response(bytes, { headers: { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable' } });
}
