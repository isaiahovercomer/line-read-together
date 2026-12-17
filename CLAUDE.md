# 規則

- `index.html` 和 `functions/api.js` 都由 `build.sh` 產生：改 `src/`（shared.js 前後端共用、api.js 後端（Cloudflare Pages Function＋D1）、app.js 前端、demo.js 預覽、style.css），再執行 `sh build.sh`
- 部署：Cloudflare Pages 專案 line-read-together（`wrangler pages deploy .`），D1 資料庫 line-read-together-db。沒有 wrangler 登入時：`sh scripts/pack-upload.sh` 產生 site.zip，用 Chrome 到 Cloudflare 網頁 Create deployment 上傳（functions 會編成 _worker.js）
- 版本號 vX.Y.Z 顯示在每頁最下面。改版（commit 前）：在 `src/app.js` 的 `CHANGELOG` 最上面加一筆，執行 `sh scripts/bump-version.sh`（新功能）或 `patch`（修正）
- 用詞：「共同追求」「讀完了」「補讀」；平台配色米白 #FAF6EE、海軍藍 #2F3343、金 #C49356，計畫可選色調
- 預覽：`index.html?demo=plan&notour` 等（見 src/demo.js 最上面）
