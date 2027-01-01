# 圖書室 iPad 互動「書裡住著誰」（測試版）

學生在 iPad 自己掃借書證，送禮物給書裡的生物、玩六種接力玩法，電視牆跟著演。還沒接櫃台，也沒放進電視牆。

| 檔案 | 做什麼 |
|---|---|
| `core.js`、`story.js` | 玩法規則、故事內容。雲端和試玩頁共用 |
| `art.js` | 所有的圖（只用 ES5） |
| `pad.html`、`pad.js` | iPad 畫面（iOS 12，只用 ES5） |
| `tv.html`、`tv.js` | 電視畫面（Chromium 53：不用 grid、gap、inset，只用 ES5） |
| `net.js` | 跟雲端連線；放在試玩頁裡時改跟外層連線 |
| `worker.js` | 雲端（Cloudflare Worker＋D1） |
| `index.html` | 試玩頁：iPad 和電視並排，學生是假的 |

- 在本機試玩：`python3 -m http.server` 後開 `index.html`
- 測試：`node test.mjs`（規則）、`node test-worker.mjs`（雲端，用到櫃台專案裡的 miniflare 與 esbuild）
- 資料：只存 16 碼匿名代號，60 天沒來就刪。證號只在 iPad 上換成代號，不送出去。
