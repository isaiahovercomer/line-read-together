#!/bin/sh
# 不用 wrangler 登入也能部署：把 functions/ 編成 _worker.js，打包成 site.zip，
# 到 Cloudflare 網頁「Workers & Pages → line-read-together → Create deployment」上傳 zip，按 Save and deploy。
# （D1、AI 綁定沿用專案設定；資料庫有新 migration 時仍要另外套用）
set -e
cd "$(dirname "$0")/.."
OUT=${1:-../deploy}
rm -rf "$OUT" && mkdir -p "$OUT/site"
git archive HEAD | tar -x -C "$OUT/site"
npx --yes wrangler pages functions build functions --outdir "$OUT/wout" --minify
cp "$OUT/wout/index.js" "$OUT/site/_worker.js"
cd "$OUT/site" && rm -rf functions migrations scripts src tests tools .github .pr-quality-gate.json wrangler.toml README.md CLAUDE.md build.sh VERSION .gitignore
rm -f ../site.zip && zip -qr ../site.zip . && echo "→ $OUT/site.zip"
