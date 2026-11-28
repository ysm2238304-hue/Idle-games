# QA 自動化腳本（Playwright，無頭）

這些腳本是排查時實際使用、已驗證可行的測試。**不會被遊戲載入**，只給開發／排程使用。

## 共同前置
1. 專案根目錄 `python3 -m http.server 8080 &`
2. `npm pack phaser@3.70.0`，解開後得到 `package/dist/phaser.min.js`；腳本的第一個參數 `S` 是「含 `ph/package/dist/phaser.min.js` 的資料夾」（沙盒擋外網，用 `page.route` 替換 CDN 的 Phaser）。
3. Playwright Chromium 已預裝（`NODE_PATH=$(npm root -g)`）。
4. Firebase／gstatic／googleapis 一律 abort（遊戲會切離線模式），這些 Console 訊息可忽略。
5. 存檔要在頁面載入前用 `addInitScript` 寫入 `desk_diablo_idle_save_v1`，且只寫一次（sessionStorage 旗標），不要 reload（`beforeunload` 會用記憶體狀態覆蓋存檔）。

## 腳本
| 檔案 | 用途 |
|---|---|
| `audit.js S 職業,職業…` | 六職業冒煙測試（載入→進城→戰鬥→15 個快捷鍵→掛機）。每個職業約 4 分鐘，請背景執行。`PORT` 環境變數可換連接埠 |
| `logic.mjs 專案根 版本號` | 純邏輯：存檔往返、技能點補算、離線收益有限值、強化機率與保護石規則、盲盒裝備完整性 |
| `loot_nan.mjs 專案根 版本號` | 一般與神話掉落的數值是否為有限值 |
| `mkseed.mjs 專案根 版本號 輸出.json` | 產生含寵物、裝備、資源的法師存檔（給 `sys.js`、`shop.js`） |
| `sys.js S BASE seed.json` | 離線收益視窗、寵物／裝備強化、套裝裝備詳情、法師 arcane_orb（UI 層） |
| `shop.js S BASE seed.json` | 商店 19 項商品逐一購買、零資源鎖定、存檔與重新載入一致 |
| `login.js S BASE` | Firebase 模擬（`fb/`）：登入、註冊、忘記密碼、雲端存檔載入、登出、換帳號 |
| `welcome.js S BASE 標籤` | 以模擬登入進入選角畫面，檢查各尺寸是否溢出並截圖 |
| `layout.js S BASE seed.json` | 6 種視窗尺寸（含手機）的橫向捲軸、彈窗與 HUD 是否超出畫面 |
| `overlap.js S BASE seed.json 標籤` | 桌機常見尺寸 HUD 模組互相重疊量測 |
| `mkgear.mjs 專案根 版本號 輸出.json 職業` | 產生等級 100、六件 +10 傳奇／套裝的強裝存檔 |
| `dirtest.js S BASE` | 驗證主城 NPC 方向動畫（需先用 `tools/npc/pack_npc_dir.py` 合出第 2 章方向圖集；測完要還原）：動畫註冊、依移動方向切換、翻轉、舊動畫退回 |
| `mkloadout.mjs 專案根 版本號 職業` | 讀取 `seedgear_<職業>.json`，補上 6 招技能組合與技能等級，輸出 `seedskill_<職業>.json`（在工作目錄產生）。**首領測試務必用它**：只裝預設 1 招（死靈是召喚骷髏）時傷害極低，會誤判成首領打不死 |
| `probe.js S BASE seed.json 章 秒數` | 每 3 秒取樣首領血量、詞綴、血圖騰與英雄屬性，用來判斷是真的卡關還是輸出不足 |
| `boss.js S BASE seed.json 章節,… 秒數` | 進入指定章節戰鬥，取樣首領是否出現、能否擊殺、是否卡住或出現 NaN |

靜態掃描：`npm i eslint@9 globals@15`（裝在暫存資料夾），把 `src/` 複製到 `eslint.config.mjs` 所在資料夾底下後執行 `eslint -c eslint.config.mjs src_copy`；任何 `no-undef` 都是真實的執行期 ReferenceError。
