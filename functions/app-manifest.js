// Cloudflare Pages Function：每個讀經計畫自己的「加到手機主畫面」設定（名字是計畫名稱，點圖示直接打開這個計畫）
// 網址：/app-manifest?p=<計畫代碼>&n=<計畫名稱>
export function onRequestGet({ request }) {
  const u = new URL(request.url);
  const p = (u.searchParams.get('p') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const n = (u.searchParams.get('n') || '一同讀經').replace(/[\u0000-\u001f]/g, '').slice(0, 40) || '一同讀經';
  const m = {
    id: p ? `./?p=${p}` : './', name: n, short_name: n.slice(0, 12), description: `${n}：一同讀經、每日打卡`, lang: 'zh-Hant',
    start_url: p ? `./?p=${p}&pwa=1` : './?pwa=1', scope: './', display: 'standalone', background_color: '#FAF6EE', theme_color: '#B5563C',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(m), { headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
