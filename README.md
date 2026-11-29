# AsiaTrip AI — Render 部署版

這是已整理成「專案根目錄直接包含 `package.json`、`server.js`、`public/`」的版本，使用 Render Node.js Web Service，不使用 Docker。

## Render 設定
- Runtime: Node
- Root Directory: 留空（或 `.`）
- Build Command: `npm install`
- Start Command: `npm start`
- Instance Type: Free

在 Render → Environment 加入：
- `GEMINI_API_KEY`：你在 Google AI Studio 建立的 API Key（只放在 Render，不要放 GitHub）
- `GEMINI_MODEL`：`gemini-2.5-flash`

部署成功後，Render 會提供 `https://你的服務名稱.onrender.com` 網址。

## 本機測試
需要 Node.js 20 或更新版本：

```bash
npm test
npm start
```

開啟 `http://localhost:3000`。健康檢查：`/api/health`；AI 狀態：`/api/ai-status`。

## 注意
- Gemini 免費額度受 Google 的模型、地區、速率及每日配額限制，並非無限使用。
- 不要把 `.env` 或 API Key 上傳到 GitHub。
- 住宿、價格、評分及景點是示範資料，不代表即時房價或庫存。
- Render 免費服務可能在閒置後休眠，首次開啟需要等待喚醒。
