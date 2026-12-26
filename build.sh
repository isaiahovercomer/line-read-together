#!/bin/sh
# 把 src/ 組成單一的 index.html 和 Cloudflare Pages Function 後端 functions/api.js
cd "$(dirname "$0")"
VER=$(sed -n 1p VERSION 2>/dev/null); VDATE=$(sed -n 2p VERSION 2>/dev/null)
ESB=$(command -v esbuild || ls /opt/npm-tools/node_modules/.bin/esbuild 2>/dev/null || ls node_modules/.bin/esbuild 2>/dev/null)
js() { if [ -n "$ESB" ]; then cat src/shared.js src/app.js src/extra.js src/demo.js src/en.js | "$ESB" --loader=js --minify --charset=utf8 --target=es2017 --legal-comments=none --log-level=error; else cat src/shared.js src/app.js src/extra.js src/demo.js src/en.js; fi; echo; echo 'boot();'; }
css() { if [ -n "$ESB" ]; then "$ESB" --loader=css --minify --charset=utf8 --log-level=error < src/style.css; else cat src/style.css; fi; }
{
cat <<'H'
<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#B5563C">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="icon" href="icons/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png" sizes="180x180">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="共同追求">
<meta property="og:title" content="聖經書報共同追求打卡平台">
<meta property="og:description" content="在 LINE 裏一起讀經、讀書報，每天打卡互相激勵">
<meta name="description" content="在 LINE 裏一起讀經、讀書報，每天打卡互相激勵">
<meta property="og:type" content="website">
<meta property="og:url" content="https://line-read-together.pages.dev/">
<meta property="og:image" content="https://line-read-together.pages.dev/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="zh_TW">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://line-read-together.pages.dev/img/og-image.png">
<script>/* 把單一計畫加到手機主畫面：換成這個計畫自己的名字和起始頁（Cloudflare Pages 版才有 app-manifest） */(function(){var q=new URLSearchParams(location.search),p=q.get('p');if(!q.has('install')||!p||!/pages\.dev$/.test(location.hostname))return;var n=(q.get('n')||'共同追求').slice(0,40);document.querySelector('link[rel=manifest]').href='app-manifest?p='+encodeURIComponent(p)+'&n='+encodeURIComponent(n);document.querySelector('meta[name=apple-mobile-web-app-title]').content=n.slice(0,12);document.title=n})()</script>
<title>聖經書報共同追求打卡平台</title>
<link rel="preconnect" href="https://api.line.me">
<link rel="preconnect" href="https://static.line-scdn.net" crossorigin>
<link rel="preload" href="icons/icon-192.png" as="image">
<style>
H
css
cat <<'H'
</style>
</head>
<body>
<main id="app"><div class="loading" role="status"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></main>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
H
js
cat <<'H'
</script>
</body>
</html>
H
} > index.html
# 版本號同步到前端的 CHANGELOG 由人工維護；這裡只檢查一致
grep -q "\['${VER#v}'" src/app.js || echo "⚠️ src/app.js 的 CHANGELOG 最上面不是 ${VER}，請補一筆更新紀錄"
printf '{"v":"%s"}\n' "$VER" > version.json
# 後端：共用的日程程式＋API（Cloudflare Pages Function，路徑 /api）
{ echo '/* 由 build.sh 產生：請改 src/shared.js、src/api.js */'; cat src/shared.js; echo; cat src/api.js; } > functions/api.js
echo "built index.html ($(wc -c < index.html) bytes), functions/api.js ($(wc -l < functions/api.js) lines) $VER"
