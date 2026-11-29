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

`firestore.rules` 是**遊戲目前需要的最小規則**（本人讀寫 `idle_arpg_saves/{uid}`、登入者可讀寫世界頻道 `idle_arpg_chat`）。
正式專案的規則請與它比對；若正式規則更嚴，雲端存檔或世界頻道會被 `permission-denied`，遊戲會自動退回本機存檔。
