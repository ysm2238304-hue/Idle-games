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
| `pets.js S BASE seedskill.json` | 寵物完整流程：召喚（精華不足鎖定、稀有度分佈）、出戰／卸下、強化到 +10、單隻／一鍵分解、圖鑑（分解後仍保留）、帶寵物戰鬥 |
| `skilltree.js S BASE seedgear資料夾 [職業,…]` | 技能樹：洗點、100 點逐次投點、等級上限 10、手動「裝」、關鍵被動切換、再洗點校準、配點後戰鬥 |
| `achieve.js` / `bounty.js` / `rebirth.js` / `tower.js` / `allskills.js` / `fresh.js` | 成就領獎、討伐令 10 章、輪迴 3–4 輪、無盡塔、全技能施放次數統計、全新玩家流程（共用 `lib.js` 的 `boot`） |
| `gearsweep.js S BASE seedgear_職業.json` | 角色與裝備視窗：逐一點擊已穿戴欄位與檢視面板按鈕、14 次換裝後「穿戴＋背包」總件數不變 |
| `worldmap.js S BASE seed.json` | 世界地圖 10 章×（第 1／5／10 關）共 30 次傳送，驗證 stage 與戰鬥場景；再驗證「回本章主城」 |
| `settings.js S BASE seed.json` | 設定視窗五個分頁：聲音、畫面、玩法開關、HUD 13 個面板顯示／縮放、改鍵／衝突交換／恢復預設、BGM 熱鍵、刪除進度防呆 |
| `playstats.js S BASE seed.json` | V329 遊玩統計：舊檔補齊 saveVersion／playStats、戰鬥 40 秒後遊玩時間／總金幣／總經驗／掉落累計、存檔寫入 |
| `phase1.js S BASE seedgear.json` | V330 輪迴：魂晶商店購買／花費不降戰力／起始等級金幣、巔峰點投點／重置、Lv.100 以上經驗不受等級差懲罰、輪迴里程碑成就 |
| `tier.js S BASE seedgear.json` | V331 深淵階級：解鎖／降階、怪物與掉落倍率、世界地圖步進器與小地圖徽章、輪迴魂晶 ×(1+0.25·階級)、存檔版本 |
| `forge.js S BASE seedgear.json` | V333 鐵匠鍛造台真實點擊：強化／突破（+10 以上）、單條詞綴重擲（費用遞增）、鎖定後全部洗鍊、重鑄；件數守恆、資源扣除、無 NaN |
| `autocast.js S BASE seedskill資料夾 [職業]` | V334 自動施放條件：面板下拉選單寫入存檔、「只手動」不自動施放但手動可放、改回「隨時」恢復、「首領／精英在場」沒首領時不放 |
| `runes.js S BASE seedskill資料夾 [職業]` | V336 符文：下拉裝備、背包扣除、輔助符文限制、合成、實戰施放帶符文異常、擊殺首領掉落、寫入存檔 |
| `stack.mjs 專案根 版本號` | V343 戰力疊加檢查：每職業疊上最強關鍵被動＋秘傳＋4 件完美神話，各項屬性倍率不得超過警示線、吸血 ≤ 60%、全部有限值（純邏輯，不開瀏覽器） |
| `inst7.js S BASE seedgear檔` | V342 後期內容：圖鑑解鎖（含被過濾的裝備）、外觀配戴／名片外框／光環、限時挑戰規則嘗試違規被擋、週首領護盾／狂暴／召喚／回復機制、通關獎勵與失敗返回、存檔 |
| `growth6.js S BASE seedgear檔` | V340 成長回饋：成就分類／一鍵領取、每日每週任務領取與全勤、紅點、成長紀錄頁、離線掉落箱領取與統計、掉落演出與設定開關 |
| `loot5.js S BASE seedgear檔 [職業]` | V338 掉寶深度：撿取過濾面板（3 組規則）、規則生效、神話重複掉落升級／轉換、保底計數與統計、提示框完美詞綴 |
| `second.js S BASE seedskill資料夾 [職業]` | V335/V337：關鍵被動 12 個可列出可切換且生效；職業第二機制依輪迴次數解鎖／啟用／關閉、施放觸發計數 |
| `savesize.mjs 專案根 版本號` | 最壞情況存檔大小（Firestore 1 MiB 上限）與 `compactForCloud` 瘦身效果，瘦身後需 < 700 KB |
| `balance_equiv.mjs 舊src上層 新專案根 舊版號 新版號 [seedgear…]` | 平衡參數重構的等價性：舊新兩份程式的經驗／強化／輪迴公式與 `recalcPlayerStats` 輸出必須逐項相同 |
| `oldsave.mjs 專案根 版本號 [variants.json]` | 22 種舊檔／壞檔（缺欄位、錯型別、已移除技能、關卡 0／負數…）讀檔後算屬性，不得拋錯、不得非有限值；第三參數可輸出變形存檔給 `oldsave_boot.js` |
| `resist.mjs 專案根 版本號` | V365 元素抗性與階級詞綴純邏輯（36 項）：抗性累計與上限、元素傷害（T0 不變、T16 ×1.8、滿抗 ×0.45）、怪物元素對應、詞綴池與配發規則、狂暴／再生、裝備詞綴與 `stats.res` |
| `resist_ui.js S BASE seedgear.json` | V365 真實瀏覽器：T8 菁英／稀有配發詞綴、護盾吸收、狂暴／再生、元素傷害吃抗性（0／50／75%）、元素強襲、T0 完全不變 |
| `story_r7.mjs 專案根 版本號` | V366 職業個人篇（六職業各走完）＋回聲篇：職業門檻、先決章節、換職業、T1～T16 依序完成、外觀旗標、存檔往返、壞 id 清除（42 項） |
| `story_ui3.js S BASE` | V366 真實瀏覽器：日誌只顯示自己職業的個人篇與兩個回聲篇、解鎖 T1 後殘影對白在城裡自動播放、A 完成 B 開放 |
| `story_ui4.js S BASE` | V368 劇情美術：第 1 章無標題卡直接進對白、第 2 章標題卡（只播一次）、揭露圖背景、奧倫專屬立繪、日誌圖片全部載入 |
| `story_ui5.js S BASE` | V370 新增美術：見證者／設施 NPC 專屬立繪、賽勒斯影子→揭露姿態切換、終章揭露圖、名片外框圖、元素圖示 |
| `plaza_edge.js S BASE seedgear.json [點數]` | V367 沿廣場可走區邊界逐段截圖（輸出 `S/edge/NN.png`），檢查英雄站得穩、無錯誤；人工看拼圖找黑洞／穿模 |
| `plaza_soak.js S BASE seedgear.json 分鐘` | V367 廣場長掛機：隨機走位＋開關設施，取樣記憶體／物件／補間／計時器／紋理／DOM 趨勢與錯誤 |
| `oldsave_boot.js S BASE variants.json` | 把上述每種存檔實際載入遊戲，不得有 pageerror／console 錯誤，且能進入主城或戰鬥 |
| `soak.js S BASE seed.json 章 分鐘` | 戰鬥與主城來回切換長時間掛機，每 15 秒取樣記憶體、FPS、場景物件數、補間數、貼圖數；結尾輸出記憶體前後段差異 |
| `login_real.js S BASE fbemu資料夾 [瀏覽器]` | 官方 Firebase SDK 10.8.0 + 本機 Auth／Firestore 模擬器（見 `fbemu/README.md`）：登入／註冊／忘記密碼／雲端存檔／安全規則／世界頻道／換帳號，可指定 chromium／firefox／webkit |
| `compat.js S BASE seed.json 輸出資料夾 [瀏覽器,…]` | Chromium／Firefox／WebKit 相容：載入、主城、戰鬥、視窗、存檔、HUD 重疊、渲染器，並各截圖（需先 `playwright install firefox webkit` 與 `install-deps`） |
| `townsweep.js S BASE seed.json [章,…]` | 每章主城對每個設施觸發互動（onTownAction），檢查彈窗開啟是否拋錯／404（10 章共約 155 次） |
| `townclick.js S BASE seed.json [章,…]` | 每個設施彈窗內逐一點擊前幾顆按鈕（每窗最多 30 顆，跳過傳送／出城／關閉），自動接受確認（10 章約 700 次） |
| `travel.js S BASE seed.json` | 跨章傳送（第 1 章→10 章主城）、傳送陣出城打關、G 鍵來回切換、進出實戰演武場 |
| `drawerclick.js S BASE seed.json` | 背包／裝備／強化／技能樹／技能／轉生／寵物／成就塔／商店／設定／世界地圖 11 個視窗內按鈕全點，並檢查狀態無 NaN |
| `townnav.mjs` | V344 導航核心單元測試（純邏輯）：A*、路徑平滑、泛洪、淨空、幾何、3072×1920 大地圖效能 |
| `townlayout.mjs [章號]` | V344 主城版面資料檢查（純邏輯）：格式、錨點、全點對可達、走廊寬度、門前空地、地基重疊；內含 5 個故意弄壞的自我檢驗 |
| `council.js S BASE seedgear.json [截圖資料夾]` | 議事廳離線實測（不連 Firebase）：點議事廳／議事官開同一視窗、公告 5 則、組隊頁顯示離線並禁止發布、頁籤切換、關閉 |
| `party.mjs` | 組隊布告欄規則單元測試（純邏輯）：欄位收斂、過期過濾、排序、冷卻、時間文字 |
| `townbgm.mjs` | 主城配樂引擎單元測試（純邏輯、假 Web Audio）：廣場（index 10）有自己的主題與速度、不再夾回第 10 章；章節 0～9 的音符不變 |
| `townbgm_render.js BASE [版本]` | 配樂離線渲染（Chromium OfflineAudioContext）：量峰值與 RMS，廣場主題不得削波、音量與章節相近 |
| `mp_real.js S BASE /tmp/fbemu` | 真實 Firebase SDK＋模擬器，兩位真人同時在廣場：正式規則下的降級、新規則下互相看得到／移動／隱藏／心跳 75 秒／組隊布告欄全流程／9 項安全規則（見 `fbemu/README.md`） |
| `crowd.js S BASE seedgear.json [截圖資料夾]` | 人多時找自己（V354）：在廣場餵 150 位假玩家（不需 Firebase）→ 星星與光環、⭐ 開關、只畫最近 40 位、名牌 12 位、近身半透明不吃點擊、0.56 倍、👥 隱藏／顯示、小地圖點、人群移動後名單更新 |
| `mpcrowd.mjs` | 人多時顯示規則單元測試（純邏輯）：最近 N 位、名牌名單、心跳與移動才送出位置 |
| `plaza.js S BASE seedgear.json` | 王都廣場端到端：開機落在廣場、23 個互動點、方向動畫、地面圖塊串流（四角傳送／縮放 0.4／圖塊上限）、十道章節門進各章再由傳送陣視窗回廣場、`G` 廣場↔戰鬥 |
| `login.mjs <專案根> <版號>` | V360 每日簽到純邏輯：領取／同日不可重領／連續 7 天／漏簽與寬限／時鐘往回調／里程碑（小的可重複、大的只領一次）／獎勵預算（簽到魂晶佔任務魂晶 ≤ 12%）／存檔往返／成就與外框掛鉤 |
| `login_ui.js S BASE seedgear.json` | V360 每日簽到真實畫面：新帳號開局彈窗、七格、領取入帳、成就視窗簽到面板、隔天紅點、在面板領第 2 天 |
| `guide.mjs <專案根> <版號>` | V360 新手引導狀態機＋「下一步」顧問純邏輯：12 步走完、已達成步驟自動略過、老帳號不教、略過、重看不重領獎、壞資料；顧問排序與各條件 |
| `guide_ui.js S BASE` | V360 新手引導真實瀏覽器（全新帳號從頭走完 12 步）：大對話框與引路人頭像、金色路線＋光圈、按「帶我去」英雄自動走到星門／鍛造所並開啟、高亮介面按鈕、視窗開著時縮成頂端單行、完成獎勵、「下一步」提示列與選單 |
| `leaderboard.mjs <專案根> <版號>` | V360 榜單純邏輯：個人最佳只增不減（輪迴不掉）、上限截斷、待送出、排名（同分／黑名單）、存檔往返，以及 `firestore.rules.proposed` 的數字與 `src/data/leaderboard.js` 一致 |
| `lb_real.js S BASE /tmp/fbemu` | V360 榜單真實 SDK＋模擬器：正式規則下安靜降級；新規則下兩人自動上榜、榜單頁名次、11 種作弊寫入被擋、站長封鎖、退出榜單（約 4 分鐘） |
| `death.mjs <專案根> <版號>` | V362 死亡邏輯純測試：記錄、同一關連續 3 次自動退關、過關歸零、隔 10 分鐘不算連續、關閉自動退關、第 1 關不再退、診斷建議、存檔往返與壞資料 |
| `death_ui.js S BASE seedgear.json` | V362 死亡真實瀏覽器：真的讓怪物（performMonsterAttack）打死英雄 → 死因面板、建議按鈕、連續 3 次退關、「回去再試」、取消自動退關、無盡塔不套用 |
| `bossphase.mjs <專案根> <版號>` | V364 首領階段純測試：章節機制換算、護盾吸收／穿透、手動獎勵（無傷／閃避數／5 分鐘冷卻／每日上限／隔天重置）、壞資料與存檔往返 |
| `bossphase_ui.js S BASE seedgear.json` | V364 首領階段真實瀏覽器：升格首領 → 二階段護盾（奇數章）／震波（偶數章）、三階段狂怒、護盾吸收傷害、站著被震波打中 vs 跑開算閃避、擊殺結算粉塵 |
| `story.mjs <專案根> <版號>` | V363 主線狀態機純測試：序章→第 1 章走完、先決條件、metric 基準、stageBest 只增不減、老玩家靜默回填、重複領獎被擋、佇列順序、壞資料、存檔往返、旗標變體文字 |
| `story_ui.js S BASE` | V363 主線真實瀏覽器：全新帳號 → 追蹤列／❗標記／巡路光圈 → 打字機對白框（點擊、空白鍵、Esc）→ 議事官／章節門／哈特 → 自動完成與對白佇列 → 回報 → 日誌與存檔；並確認按 F 互動不會同時開商城 |
| `story_ui2.js S BASE` | V364 主線後段真實瀏覽器：第 2 章奇普出現並可對話、終章走到廣場正中央、賽勒斯二選一（Esc 不能略過選擇）、虛位之證解鎖、日誌區塊數 |
| `../story/validate.mjs <專案根>` | V363 主線資料檢查器：id、requires 無環、對白存在、說話者、mood、每則 ≤3 句／單句 ≤40 字、禁用詞、碎片長度、NPC 圖集、獎勵預算 |
| `townnav_live.js S BASE seedgear.json [章,…] [--legacy]` | V344 十章主城真實場景全點對點擊移動（逐幀驅動，不用等即時）；`--legacy` 關閉 A* 對照舊版直線硬走（舊版 73.5%，新版 100%） |
| `townnav_stuck.js S BASE seedgear.json` | V344 卡住保險：路徑規劃後憑空放一堵牆，英雄須在合理時間內放棄 |
| `town_editor.js BASE [截圖資料夾]` | V344 版面編輯器真實瀏覽器操作：載入、拖曳、即時檢查、復原、測試路徑、切章、畫牆切斷後報錯 |
| `townlayout_click.js S BASE seedgear.json [章,…]` | V345 新版主城（版面模式）真實滑鼠：點每棟建築本體→走到門口並觸發對應互動、點禁區→走到最近可站處（預設第 1、4 章） |
| `respec.mjs <專案根> <版號>` | V371 換流派退點純測試：6 職業 96 組流派切換、點數守恆（退還＋已花＝不變）、重複套用、點數不足、舊存檔無 `schoolSkills` |
| `respec_ui.js S BASE seedgear.json` | V371 換流派真實瀏覽器：真的按一鍵流派鈕，驗證 `點數 ≤ 等級 − 已花`、日誌出現「🔁 流派換套」 |
| `skilltier.mjs <專案根> <版號>` | V371 技能檔位（起手／核心／輔助／重型／大招）與冷卻公式（檔位加值×冷卻縮減，聖騎少加）純測試 |
| `skill_econ.js S BASE <種子目錄\|-> [職業,…] [秒數] [專案根]` | V371 技能經濟量測：真的按每套一鍵流派鈕，掛機 N 秒統計施放次數、冷卻利用率、被擋次數、魔力平均、平均命中數、傷害占比。種子目錄填 `-` 用 `tools/qa/seeds/`（各職業獨立種子） |

靜態掃描：`npm i eslint@9 globals@15`（裝在暫存資料夾），把 `src/` 複製到 `eslint.config.mjs` 所在資料夾底下後執行 `eslint -c eslint.config.mjs src_copy`；任何 `no-undef` 都是真實的執行期 ReferenceError。

## 成長模擬器（tools/sim）
純公式模擬 1000 小時的成長曲線，直接呼叫遊戲本身的函式；詳見 `docs/sim-baseline-v329.md`。
- `node tools/sim/growth.mjs --root <專案根> --ver <版本號> [--class warrior] [--hours 1000] [--every 25] [--rebirth 100] [--stall 20] [--out run.csv]`
- `node tools/sim/run_all.mjs --root <專案根> --ver <版本號>`：六職業總表與警示（每個階段改版後與基準線對照）

> 2026-11-30（V353）：遊戲開機預設落在王都廣場。舊的章節主城測試（`lib.js` 的 `boot`、`townsweep`、`townclick`、`travel`、`dirtest`、`soak`）已固定加 `?plaza=0` 維持原行為；要測廣場請用 `boot({ plaza: true })`，或 `townnav_live.js … plaza`、`townsweep.js … plaza`、`plaza.js`。

> 2026-12-01（V360）：`lib.js` 的 `boot` 預設把「今天已簽到」「新手引導已結束」寫進種子存檔，避免簽到彈窗與引導對話框蓋住舊測試的點擊；簽到與引導自己的測試（`login_ui.js`、`guide_ui.js`）傳 `fresh: true` 用全新帳號。議事廳測試現在是 6 則公告、3 個頁籤；成就視窗 8 個分頁（多了榜單）。

> 2026-12-01（V371）：**測試 BASE 網址結尾不可加斜線**（寫 `http://127.0.0.1:8080`，不要 `.../8080/`）。多一條斜線會讓模組路徑變成 `//src/...`，同一個模組被載入兩份，產生「掉落帶 tier 失敗」之類的假失敗。量測技能經濟請用各職業自己的種子（`tools/qa/seeds/`）；共用戰士種子含死靈專屬 `killEssence`，會灌高魔力。
