# AsiaTrip AI — 免費 Gemini API 版

Node.js 全端示範網站，支援 Google Gemini API 免費層級（受 Google 配額與政策限制）。沒有設定金鑰時，行程功能會使用內建示範資料。

## 本機啟動
需要 Node.js 20+。複製 `.env.example` 為 `.env`，填入 Google AI Studio 建立的 Gemini API Key：

```env
GEMINI_API_KEY=你的Gemini金鑰
GEMINI_MODEL=gemini-2.5-flash
PORT=3000
```

執行 `npm start`，開啟 http://localhost:3000。狀態檢查：`/api/ai-status`。

## 免費部署（Render）
1. 將此資料夾推送到你自己的 GitHub repository。不要上傳 `.env` 或任何 API Key。
2. 在 Render 建立 New → Web Service，連結該 GitHub repository。
3. Build Command 可留空或填 `npm install`；Start Command 填 `npm start`；選 Free。
4. 在 Render 的 Environment 設定 `GEMINI_API_KEY` 和 `GEMINI_MODEL=gemini-2.5-flash`。
5. Deploy 完成後 Render 會提供 `https://....onrender.com` 網址。免費服務閒置約 15 分鐘會休眠，再次開啟可能需要等候喚醒。

## 注意
- Gemini 免費層級有模型、速率與每日用量限制，政策可能調整；請在 Google AI Studio / Gemini API Pricing 查看專案實際可用額度。
- 免費層級的資料使用政策與付費層級不同，請勿傳送個資或機密。
- 住宿、價格、評分與景點仍是示範資料，不是即時房價或真實庫存。
- API Key 只放在 Render Environment，不可放在前端程式或公開 GitHub。
