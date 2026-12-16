# 規則

- `index.html` 和 `Code.gs` 都由 `build.sh` 產生：改 `src/`（shared.js 前後端共用、gas.js 後端、app.js 前端、demo.js 預覽、style.css），再執行 `sh build.sh`
- 版本號 vX.Y.Z 顯示在每頁最下面。改版（commit 前）：在 `src/app.js` 的 `CHANGELOG` 最上面加一筆，執行 `sh scripts/bump-version.sh`（新功能）或 `patch`（修正）
- 用詞：「一同讀經」「讀完了」「補讀」；平台配色米白 #FAF6EE、海軍藍 #2F3343、金 #C49356，計畫可選色調
- 預覽：`index.html?demo=plan&notour` 等（見 src/demo.js 最上面）
