# Firebase 模擬器測試（官方 SDK，不連正式後端）

`tools/qa/login.js` 用的是手寫的 Firebase 模擬模組；這裡改用**官方 SDK 10.8.0** 連**本機 Auth／Firestore 模擬器**，
能驗證真實 SDK 行為、錯誤代碼，以及 Firestore 安全規則是否允許遊戲的存取方式。

```bash
# 1. 在暫存資料夾安裝（不要裝在專案內）
mkdir /tmp/fbemu && cp -r tools/qa/fbemu/* /tmp/fbemu/ && cd /tmp/fbemu && npm i
# 2. 把 SDK 打包成可替換 gstatic CDN 的檔案（共用 chunk，避免兩份 @firebase/app）
npx esbuild entry/firebase-app.js entry/firebase-auth.js entry/firebase-firestore.js --bundle --splitting --format=esm --platform=browser --outdir=dist
# 3. 啟動模擬器（需要 Java；第一次會下載模擬器 jar）
npx firebase emulators:start --only auth,firestore --project hoshino-game &
# 4. 專案根目錄 python3 -m http.server 8080 &；然後
node tools/qa/login_real.js <S> http://localhost:8080 /tmp/fbemu
```

`firestore.rules` 是**使用者提供的正式規則原文**（2026-11-29）；`firestore.rules.proposed` 是在它之外**多加主城多人同步 `town_presence_chN` 的規則**。
測試結果：正式規則下，雲端存檔、世界頻道（含 1～200 字限制）都正常；但 `town_presence_ch0～9` 沒有對應規則，
主城多人即時同步會被 `permission-denied` 並在該次連線中停用。加上 proposed 的規則後，寫入與訂閱都通過。
換規則測試：把要測的規則檔複製成模擬器使用的 `firestore.rules`（模擬器會自動重新載入）。
