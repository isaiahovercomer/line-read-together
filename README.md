# 聖經書報共同追求打卡平台

在 LINE 裡一起讀經、讀書報：建立計畫（聖經範圍／書報篇目／自訂每天內容、讀幾遍、期間或每天固定量、休息日），發邀請圖卡到群組，大家每天按「我讀完了」，進度卡發回群組互相激勵。和 full-time-growing 共用同一張 LINE 通行證，在那裡也能看進度、直接打卡、邀請。

沿用「LINE簡易活動登記建立平台」的做法：LINE LIFF＋Google Apps Script＋Google 試算表＋GitHub Pages（另可放 Cloudflare Pages）。免費、不用官方帳號。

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

## 檔案

- `src/shared.js`：書卷、日程分段、進度統計（前後端共用）
- `src/gas.js`：Apps Script 後端；`src/app.js`：前端；`src/demo.js`：預覽資料；`src/style.css`
- `build.sh` 產生 `index.html` 和 `Code.gs`（不要直接改這兩個）
- `manifest.webmanifest`、`sw.js`、`icons/`、`functions/app-manifest.js`（Cloudflare 版單一計畫加到主畫面）

## 試算表工作表

`使用者`、`計畫`（設定存 JSON）、`成員`、`打卡`（補讀欄 TRUE＝不是當天打的）、`管理員`、隱藏的 `登入`（60 天通行證＋full-time-growing 交接碼）

## 第一次設定

1. **LINE**：在 LINE Developers 的 LINE Login channel「活動報名」（2012412693，和 full-time-growing 同一個，LINE userId 才一樣）新增 LIFF：Size Full、Endpoint `https://isaiahovercomer.github.io/line-read-together/`、scopes 勾 openid、profile、chat_message.write、開啟 Share target picker
2. **Google**：新建試算表「共同追求打卡」→ 擴充功能 → Apps Script，貼上 `Code.gs` → 執行 `setup()` → 部署為網頁應用程式（執行身分：我；存取權：所有人）
3. 把 LIFF ID 和 Apps Script 網址填到 `src/app.js` 最上面兩行、`src/gas.js` 的 `LIFF_URL`，執行 `sh build.sh`，推上 GitHub（再把 Code.gs 更新到 Apps Script）
4. full-time-growing：`src/services/readTogetherService.ts` 的 `RT_LIFF_ID`、`RT_GAS_URL` 填同樣兩個值（或設環境變數 `VITE_READ_TOGETHER_LIFF_ID`、`VITE_READ_TOGETHER_GAS_URL`）
5. 從 LINE 打開平台登入一次，再到 Apps Script 執行 `addFirstAdmin()`，把自己設為平台管理員

## 更新

- 改 `src/` → `src/app.js` 的 `CHANGELOG` 最上面加一筆 → `sh scripts/bump-version.sh`（或 `patch`）→ push
- 後端：Apps Script 換成新的 `Code.gs` → 有新工作表或欄位時執行 `setup()` → 部署 → 管理部署作業 → 鉛筆 → 建立新版本
