# 無限深淵：暗黑風掛機 ARPG

網頁遊戲（Phaser 3.70、純 ES Modules，不需要打包），部署在 GitHub Pages。六職業（狂戰士、聖騎士、秘法師、死靈法師、影刃刺客、暗影遊俠）、十個章節、輪迴與深淵階級、掉寶與裝備深度、每日任務、週首領、主城（NPC 與設施）。

目前版本：**V362**（版號統一寫在 `index.html` 與各檔案的 `?v=` 後面，用來讓瀏覽器重抓檔案）。

## 目前進度

| 項目 | 狀態 |
|---|---|
| 長線更新清單階段 0～8（模擬器、輪迴、深淵階級、金幣去處、技能深度、掉寶、成長回饋、後期內容、收尾驗證） | 完成；7.6 榜單依決定表延後。詳見 `docs/roadmap-1000h.md` |
| 主城重做（V344～V351） | **十章全部換成新版暗黑寫實主城**：每章一張 4096×2560 融合主圖＋每棟建築獨立模組（遮擋用）＋多邊形碰撞＋A* 導航。格式與工具見 `docs/town-layout-spec.md` |
| 王都廣場（V353 起，可試玩） | 登入即進入的共用大廣場「深淵環形大廣場」：世界 8192×5120（地面圖塊串流）、10 道章節門（點擊進該章主城）、9 座通用設施（鍛造、強化、技能、輪迴、市集、煉金、懸賞、金庫、星門）、11 位新 NPC（2 位巡邏）。按 `G` 在廣場與戰鬥間切換；廣場有專屬配樂（V357：d 小調慢板＋和弦長音墊＋遠鐘）；網址加 `?plaza=0` 可退回章節主城。議事廳（V355）：公告頁＋組隊布告欄（Firestore `party_board`，每人一則、30 分鐘失效，回應走世界頻道；**目前線上的 Firebase 規則沒有 `party_board` 與 `town_presence_chN` 兩段，要到後台套用 `tools/qa/fbemu/firestore.rules.proposed` 才會連線（已用模擬器完整驗證，見 `mp_real.js`）**）。章節門守衛（V356）：10 道門旁各站一位沿用該章 guard 圖的守衛，點守衛也進該章。規劃與流程見 `docs/plaza-art-plan.md`、`docs/town-layout-spec.md`（廣場一節）。 |
| 人多時找自己（V354） | 不靠時裝、不靠按鍵：自己頭上有一顆浮動的金色星星＋腳下白金光環（進場 5 秒另有擴散脈衝），名牌金黃色。同屏只畫「離我最近」的 40 位玩家，只有最近 12 位顯示名牌（其餘滑鼠移上去才顯示），近身玩家半透明且不吃點擊，其他玩家與自己同為 0.56 倍並依版面遮擋排序；站著不動每 20 秒送心跳；小地圖顯示其他玩家的點。主城左上角社交列有 👥（顯示／隱藏其他玩家）與 ⭐（星星標記）兩顆開關。**沒有 `F` 找我**（2026-11-30 決定改用頭上星星）。 |
| 留存系統（V360） | **每日簽到**：七天循環（第 7 天大禮），連續簽到里程碑（3／7／14／30／60／100／200／365 天），每累積 7 次領取有 1 次「寬限」（漏 1 天不中斷）；魂晶只佔每日＋每週任務的 ≈ 8%（`tools/qa/login.mjs` 有預算檢查）。**新手引導**：新帳號由「引路人」帶 12 步（出城 → 擊殺 → 穿裝備 → 技能點 → 通關 → 回城 → 強化 → 簽到 → 懸賞），大對話框＋金色路線與光圈，按「帶我去」英雄**自動巡路**走到設施並開啟；視窗開著時縮成頂端單行；老帳號不教、可略過、可在「下一步」選單重看。**下一步提示列**：畫面上方一行告訴你現在最值得做的事（簽到 → 領獎 → 技能點 → 更強裝備 → 強化 → 週首領／挑戰 → 輪迴 → 近完成成就 → 每日任務），點「前往」自動巡路或開視窗。**榜單**：獎盃視窗與議事廳的「🏆 榜單」，五個榜（深淵塔／階級／等級／輪迴／神話），個人最佳只增不減；線上榜單要登入＋發布規則，軟防作弊與站長封鎖見 `docs/leaderboard.md`。 |
| 死亡與卡關（V362） | 英雄陣亡：不扣金幣與裝備，回到本關第 1 波；跳出**死因面板**（被誰打死、是否首領、等級差、護甲減傷）並給 1～4 個一鍵建議（去地圖、技能樹、背包、強化）。**關卡不會自動前進**，所以同一關連續死亡 3 次會**自動退一關並停在那裡刷**（面板有「回第 N 關」按鈕；可取消勾選關閉）。過關、手動選關會歸零連續死亡。無盡塔與副本維持各自的「安全返回」。新手引導新增一步「用世界地圖選下一關」。邏輯 `logic/deathLogic.js`、介面 `ui/DeathUI.js`、測試 `tools/qa/death.mjs`／`death_ui.js`。 |
| 英雄美術 | 六職業皆為暗黑寫實的 v307 圖集（待機、走路、攻擊、技能） |
| NPC 美術 | 十章每章 10 位 NPC，暗黑寫實，有側面／正面／背面走路圖 |
| 戰鬥地圖、怪物 | 十章、約 100 種怪物圖集 |

### 還沒做、等你決定的事
- **主線任務與世界觀**：方案已寫好（142 個任務，含 36 個支線、十章大綱、系統架構、約 85 張圖的清單與提示詞），等你確認方向（`docs/mainline-architecture.md` 第 13 節 D1～D8）後才開始做。
- **建築換膚**：暫不做，需要時再請 Gemini 出「只有地面、沒有建築」的圖。
- **動態陰影**：暫不排；英雄與 NPC 目前沒有跟著場景光線的接地影，會跟這一項一起做。
- **線上榜單的嚴格防作弊**：V360 只做到軟防作弊（上限、只增不減、成長速度、伺服器時間、站長封鎖），第一次寫入仍可填上限內的假數字；要更嚴格需要伺服器端驗證，見 `docs/leaderboard.md`。線上榜單要等你在 Firebase 後台發布 `firestore.rules.proposed` 才會連線。
- **正式環境驗證**（只有你能做）：Firebase 設定與 Firestore 規則發布、兩個真人同時連線、真機 Safari、等級／階級節奏的實玩校準（見 `docs/sim-calibration-v343.md`）。
- **多人即時同步新服務**：廣場要撐 100 人以上，Firestore 在線資料撐不住；等遊戲要上架時再討論（設計見 `docs/superpowers/specs/2026-11-30-plaza-design.md`）。
- **舊英雄圖集**：主城其他玩家已改用 v307（V354）；但 `BattleScene.js`、`SpriteWhiteCleaner.js` 仍有引用舊圖集 `atlas_<職業>.png` 的程式，確認沒有人用之前不要刪。

## 專案結構
- `index.html`、`style.css`：電腦版雙欄介面（左側 Phaser 戰鬥舞台、右側裝備／背包／強化／日誌面板）
- `src/data/`：職業、技能、裝備詞條、怪物與關卡波次、任務、成就；`src/data/towns/` 是十章主城的設施、NPC、啟用清單（`layoutIndex.js` 由工具產生，請勿手改）
- `src/logic/`：裝備生成、屬性重算、存檔與離線收益、主城版面／碰撞／導航（`townLayout.js`、`townNav.js`）
- `src/scenes/`：戰鬥場景 `BattleScene.js`、主城場景 `TownScene.js`
- `src/combat/`、`src/ui/`、`src/town/`、`src/net/`、`src/auth/`、`src/audio/`、`src/vfx/`：戰鬥引擎、介面、主城動畫、多人同步、登入、音效、特效
- `assets/`：`heroes/`（英雄圖集）、`monsters/`（怪物圖集）、`towns/`（`new/chN/` 是新版主城主圖與建築模組、`layouts/chN.json` 是版面資料、其餘是 NPC 圖集）、`bg/`、`ui/`、`skills/`、`fx/` 等
- `art/npc_raw/`：NPC 的原始生成圖（只是素材來源，遊戲不會載入）
- `tools/town/`：主城製作工具（對齊、切模組、疊圖檢查、一鍵上線）；`tools/npc/`：NPC 圖處理；`tools/qa/`：自動化測試；`tools/sim/`：戰力模擬器；`tools/town-editor/`：版面編輯器
- `docs/`：路線圖、主城版面規格與風格設定書、NPC 規格與 Gemini 提示詞、數值校準報告、榜單與防作弊（`leaderboard.md`）、**主線任務與世界觀規劃**（`mainline-worldview-plan.md` 世界觀與任務總表、`mainline-architecture.md` 系統架構、`mainline-art-prompts.md` 美術清單與提示詞；V360 時只有規劃，尚未實作）

## 部署與測試
1. 推到 GitHub 儲存庫的 `main`，GitHub Pages 會自動發布。
2. 本機執行需要簡單的網頁伺服器（因為用了 ES Modules，不能直接雙擊 `index.html`）：
   ```bash
   python3 -m http.server 8080
   ```
   然後開 `http://localhost:8080`。
3. 自動化測試放在 `tools/qa/`，用法見 `tools/qa/README.md`。主城相關最常用的是：
   - `node tools/qa/townlayout.mjs`：十章版面資料檢查（門站得住、全點對走得到、走廊寬度）。
   - `node tools/qa/townnav_live.js <暫存資料夾> http://localhost:8080 <存檔.json> [章,…]`：真實場景裡所有互動點兩兩點擊移動。
   - `node tools/qa/townlayout_click.js <暫存資料夾> http://localhost:8080 <存檔.json> [章,…]`：真實滑鼠點每棟建築。
   - `node tools/qa/logic.mjs <專案根> <版號>`：遊戲邏輯。

## 新增一章主城（工作流程）
1. 把融合主圖（2000×1250）放進 `assets/towns/_incoming/`（這個資料夾不進版控）。
2. 用 `python3 tools/town/overlay_grid.py 主圖 out.png --world 2000x1250 --step 50 [--crop …]` 讀座標，寫進 `tools/town/align_data/chN.mjs`。
3. `node tools/town/align_v2.mjs N --next` → `python3 tools/town/overlay_layout.py` 疊圖檢查 → `node tools/qa/townlayout.mjs --dir next N`。
4. `tools/town/promote.sh N 主圖` 一鍵上線（寫版面、縮放主圖、切建築模組、更新啟用清單）。
5. 跑上面的導航與點擊測試，升版號後推上去。
