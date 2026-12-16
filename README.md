# 聖經書報共同追求打卡平台

在 LINE 裡一起讀經、讀書報：建立計畫（聖經範圍／書報篇目／自訂每天內容、讀幾遍、期間或每天固定量、休息日），發邀請圖卡到群組，大家每天按「我讀完了」，進度卡發回群組互相激勵。和 full-time-growing 共用同一張 LINE 通行證，在那裡也能看進度、直接打卡、邀請。

沿用其他 LINE 平台的做法（LINE LIFF、個人帳號發圖卡、不用官方帳號），放在 Cloudflare Pages：前端 `index.html`，後端是同一個網站的 `/api`（Pages Functions＋D1 資料庫）。網址 https://line-read-together.pages.dev/

- 預覽（範例資料）：`?demo`（首頁）、`?demo=plan`（今天還沒讀）、`?demo=done`（讀完了）、`?demo=join`、`?demo=roster`（點名單加入）、`?demo=week`、`?demo=sched`、`?demo=members`、`?demo=new`（建立）、`?demo=edit`、`?demo=mydata`、`?demo=linked`；加 `&notour` 跳過教學

## 功能

1. **建立計畫**（任何人都能建立，建立者可修改、關閉加入、移除成員、刪除）
   - 聖經：選範圍（可多段、可跨書卷，常用：彼得前後書、新約、舊約、全本、四福音、保羅書信、詩篇、箴言）
   - 書報：書名＋篇目（一行一篇，後面可接網址，打卡頁會有連結）
   - 自訂：一行一天的內容
   - 讀幾遍、在一段期間內讀完（自動平均分配；遍數多時每一遍分到整數天）或每天固定幾章／幾篇、休息日（例如主日不排）
   - 群組名稱、每天約多久、說明、讀的內容網址、色調、預先名單（加入時點自己的名字）、打卡後自動發卡方式
2. **邀請圖卡**：shareTargetPicker 發到群組或朋友（在群組裡打開就直接發到那個群組），點「一起讀 🙌」加入
3. **今天**：今天讀的範圍、我讀完了／取消、今天誰讀完了（🥇第一個）、還在路上、再 N 人全員到齊、我的進度（連續天數、已讀天數、讀完遍數、徽章）、補讀
4. **進度卡**（Flex）：和群組裡的卡片一樣；自動發卡預設「第一個讀完和全員到齊時才發」，避免洗版
5. **本週**表格、**日程**（全部日子，可補讀）、**成員**（每人進度、改名字、退出）
6. **full-time-growing 整合**（v2.5.0）：首頁「共同追求打卡」卡片（連結 LINE、看今天、直接打卡、發進度卡）、讀經區「邀請一起讀」（帶入目前書卷）、自訂書報「邀請一起讀」（直接建立書報計畫，篇目與網址帶入）
7. 我的個人資料（查看與刪除）、使用說明、每頁最下面版本號與更新紀錄
8. **快速建立**（v1.2）：貼文字、網址或上傳圖片，Workers AI 辨識後填好表單（沒有 AI 時用文字規則）
9. **v1.3**：英文介面（右上角切換，依手機語言自動選；圖卡跟著發送者的語言）；打卡留一句「今天的享受」（顯示在名單、進度卡，可另發享受卡）；📣 提醒還在路上的人；📖 讀經文連結（原文聖經網頁）；📋 複製文字版進度；用舊計畫當範本；全部讀完的 🏆 慶祝卡
11. **v1.4**：每個人讀完都自動把最新進度卡發回群組（預設；可改成只在第一個和全員到齊時發，或不自動發）；精簡進度卡（封面圖、讀完的人一行標🔥、還在路上前 8 位、看完整名單）；計畫可上傳封面圖（存 D1 `covers`，`/cover?p=` 讀出；預設圖 `img/cover-<色調>.jpg`，`python3 scripts/covers.py` 產生）
10. **速度**：有通行證就不等 LINE 元件、直接顯示；首頁與計畫頁先顯示上次的畫面再背景更新；首頁背景先抓前幾個計畫；打卡樂觀更新；後端用 D1 batch 一次往返

## 檔案

- `src/shared.js`：書卷、日程分段、進度統計（前後端共用）
- `src/api.js`：後端（Cloudflare Pages Function `/api`）；`src/app.js`：前端；`src/demo.js`：預覽資料；`src/style.css`
- `build.sh` 產生 `index.html` 和 `functions/api.js`（不要直接改這兩個）
- `migrations/`：D1 資料表；`wrangler.toml`：Pages 專案與 D1 綁定（`DB`）
- `img/og-image.png`：連結預覽縮圖 1200×630（`python3 scripts/og-image.py` 產生）
- `manifest.webmanifest`、`sw.js`、`icons/`、`functions/app-manifest.js`（單一計畫加到主畫面）

## 資料表（D1）

`people`、`plans`（設定存 JSON）、`members`、`checks`（late＝補讀）、`sessions`（60 天通行證）、`handoffs`（full-time-growing 交接碼，15 分鐘）、`admins`

## 環境變數

- `LINE_CHANNEL_ID`：預設 2012412693（LINE Login channel「活動報名」，和 full-time-growing 同一個，LINE userId 才一樣）
- `ADMIN_LINE_USER_IDS`：平台管理員 LINE userId（逗號分隔），也可以加在 D1 的 `admins` 表
- `ALLOWED_ORIGINS`：額外允許跨站呼叫 `/api` 的網址（full-time-growing.pages.dev 已內建）

## 第一次部署

1. `wrangler d1 create line-read-together-db`，把 id 填進 `wrangler.toml`；`wrangler d1 migrations apply line-read-together-db --remote`
2. `wrangler pages project create line-read-together --production-branch main`；`wrangler pages deploy .`
3. LINE：channel 2012412693 新增 LIFF（Full、Endpoint `https://line-read-together.pages.dev/`、scopes openid／profile／chat_message.write；Share target picker 在這個 channel 已開）。可以用 LIFF API：先用 channel ID＋secret 取得 channel access token，再 `POST https://api.line.me/liff/v1/apps`
4. LIFF ID 填到 `src/app.js` 最上面，`sh build.sh` 後再部署一次
5. full-time-growing：`src/services/readTogetherService.ts` 的 `RT_LIFF_ID` 填同一個 LIFF ID（API 網址已是 https://line-read-together.pages.dev/api）

## 更新

- 改 `src/` → `src/app.js` 的 `CHANGELOG` 最上面加一筆 → `sh scripts/bump-version.sh`（或 `patch`）→ push → `wrangler pages deploy .`
- 新資料表或欄位：在 `migrations/` 加一個新的 sql 檔，`wrangler d1 migrations apply line-read-together-db --remote`
