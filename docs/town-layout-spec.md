# 主城版面資料格式與工具（V344）

主城重製的「資料層」。每章一個檔：`assets/towns/layouts/chN.json`。編輯器、引擎、測試都讀同一份。
十章（V349 起）狀態皆為 `aligned`＝已對齊你的主圖（`blockout`＝佈局草稿，`final`＝連 AI 乾淨地面圖也到位）。啟用清單由 `tools/town/gen_layout_index.mjs` 產生到 `src/data/towns/layoutIndex.js`。

## 座標與單位

- 世界尺寸統一 **4096 × 2560**（`world.w/h`，V346 起；V349 起十章全部是此尺寸）。所有座標是世界像素。
- 英雄位置＝精靈中心；腳底＝`(x, y + hero.footOff)`，預設 `footOff = 24`、`radius = 20`。
- 地形、地基、門、NPC 站位、巡邏路點都寫在**地面座標**上（腳底碰到的那個平面）。
- 建築的錨點 `(x, y)`＝地基**最前面（畫面下方）的角**。

## 檔案結構

```jsonc
{
  "version": 1, "chapter": 4, "name": "黑曜石熔爐要塞", "status": "blockout",   // blockout＝草稿，final＝已對齊主圖
  "world": { "w": 3072, "h": 1920 },
  "art": { "master": null, "ground": null },            // 融合主圖、乾淨地面圖（出圖後填）
  "atmosphere": {                                         // 每章獨立的氣氛
    "ambient": "#f97316", "particle": "#fb923c",
    "light": { "angle": 90, "shadowLen": 0.15, "shadowAlpha": 0.55 },
    "fog": { "color": "#7c2d12", "alpha": 0.08 },
    "fx": [ { "type": "embers", "x": 1536, "y": 1270, "w": 2000, "h": 120 } ]
  },
  "hero": { "radius": 20, "footOff": 24 },
  "spawn": { "x": 1700, "y": 1720 },
  "terrain": {
    "walkable": [ { "id": "fortress", "poly": [[x,y],...] } ],            // 整座城的外框
    "blocked":  [ { "id": "lava_river", "kind": "lava", "poly": [...] } ],// 禁區：wall/water/lava/abyss/cliff/decor
    "bridges":  [ { "id": "iron_bridge_W", "kind": "bridge", "poly": [...] } ] // 橋、階梯：蓋過禁區、可通行
  },
  "buildings": [ {
    "id": "smith", "role": "facility",       // facility / landmark / arena / waypoint / decor
    "function": "drawer_upgrade",             // 對應現有 action
    "tier": "M",                              // S / M / L / XL（地基與外觀大小見風格設定書）
    "module": "ch4_smith", "skin": "default", // 外觀模組與目前外觀（之後可單獨換）
    "x": 760, "y": 640,                       // 地基最前面的角
    "footprint": [[...]],                     // 選填：自訂地基多邊形；沒填就依檔次畫等角菱形
    "outline": [[...]],                       // 選填：建築外觀輪廓（含屋頂，拆解主圖用；編輯器「建立外觀輪廓」）
    "sprite": { "file": "...", "ox": 0, "oy": 0, "w": 0, "h": 0 }, // 拆解後的模組圖與錨點（拆解工具寫入）
    "door": { "x": 760, "y": 706, "facing": "S" },   // 英雄站在這裡互動
    "interact": { "radius": 140 },
    "label": { "x": 760, "y": 320, "text": "巨龍吐息岩漿鍛造巨砧" },
    "collide": true,                          // 選填，false＝不擋路
    "pad": true                                // 選填：waypoint 專用。主圖沒有傳送陣建築時，引擎用程式在 door 前畫地面法陣（不需要 outline／模組圖）
  } ],
  "covers": [],                               // 只擋視線、不擋路的物件（樹冠、拱門、柱廊）
  "props": [],                                // 小型圓形障礙 { id, x, y, radius }
  "patrols": [ { "id": "guard", "npc": "dwarf_guard", "path": [[x,y],...] } ],
  "npcSpots": [ { "id": "hephaestus", "x": 1100, "y": 700 } ],
  "exits": [ { "id": "gate", "x": 1700, "y": 1780, "to": "battle" } ]
}
```

**可站規則**：腳底在 `walkable` 內，且不在 `blocked` 內（`bridges` 內除外），且離所有建築地基與 `props` 至少 `radius`。

## 工具

| 工具 | 用途 | 指令 |
|---|---|---|
| 版面檢查 | 格式、錨點站得住、全點對可達、走廊寬度、門前空地、地基重疊；內含 5 個「故意弄壞」的自我檢驗 | `node tools/qa/townlayout.mjs [章號]` |
| 導航核心測試 | A*、路徑平滑、泛洪、淨空、幾何 | `node tools/qa/townnav.mjs` |
| 十章實測 | 真實 TownScene、逐幀驅動，全部互動點兩兩點擊移動 | `node tools/qa/townnav_live.js <S> <BASE> <seed> [章…] [--legacy]` |
| 版面編輯器 | 瀏覽器內拖曳建築／頂點、畫禁區／橋／巡邏、即時檢查、測試路徑、復原、下載 JSON | 開 `http://localhost:8080/tools/town-editor/index.html?ch=1` |
| 編輯器實測 | 真實瀏覽器操作編輯器 | `node tools/qa/town_editor.js <BASE>` |
| 主圖拆解 | 融合主圖 → 乾淨地面圖＋每棟建築獨立 RGBA 模組，並做合成還原檢查；`--selftest` 用灰階佈局圖當假主圖驗證整條流程 | `python3 tools/town/decompose.py --selftest`；正式：`--layout ... --master ... [--ground ...]` |
| 暗黑風格檢查 | 量主圖是否落在遊戲現有暗黑美術（戰鬥地圖、區域背景）的範圍：亮度、亮部、飽和度、平坦區塊（卡通平塗代理）；`--sheet` 產生與遊戲現有美術的並排圖。出圖後、對齊前先跑 | `python3 tools/town/style_check.py 主圖… [--sheet 並排圖.png]` |
| 主圖座標對齊（V347 起正式流程） | 用 `overlay_grid.py 主圖 out.png --world 2000x1250 --step 50 [--crop …]` 讀出建築地基、外觀輪廓、門、牆線等「主圖像素座標」，寫進 `tools/town/align_data/chN.mjs`；`align_v2.mjs` 乘以 2.048 換成世界座標寫成 `chN.json`（舊檔不覆蓋 `--next`）。之後 `decompose.py` 切模組、`gen_layout_index.mjs` 更新清單 | `node tools/town/align_v2.mjs N [--next]` |
| 其餘章佈局產生器 | 產生第 2、3、5–10 章（4096×2560、含民宅）與第 1、4 章重出圖用的 `layouts/next/` 草稿；`townlayout.mjs --dir next` 可檢查 next/ | `node tools/town/gen_layouts_rest.mjs` |
| 灰階佈局圖 | 由版面 JSON 畫出構圖參考（給出圖 AI） | `python3 tools/town/render_blockout.py 1 4` |
| 試點版面產生器 | 重新產生第 1、4 章草稿（會覆蓋手改！編輯器改完後別再跑） | `node tools/town/gen_pilot_layouts.mjs` |
| 資源清單產生 | 由版面檔產生引擎的預載清單；`--check` 比對是否同步（版面檢查會自動跑） | `node tools/town/gen_layout_index.mjs` |
| 主圖疊格線 | 把主圖縮放到世界座標並疊上座標格線（可疊版面、可裁切放大），讀座標與驗證對齊用 | `python3 tools/town/overlay_grid.py 主圖 輸出.png [--layout ...] [--crop x1,y1,x2,y2]` |
| 遊戲內除錯疊圖 | 按 **F9**（或主控台 `__townDebug(true)`）：導航格不可站區、碰撞、可走／禁區、互動範圍、目前路徑 | — |

## 編輯器操作

滾輪縮放、空白鍵或滑鼠中鍵拖曳平移。選取工具：點建築或多邊形選取、拖曳移動（門與標籤跟著動）、拖頂點改形狀、雙擊邊加頂點、右鍵頂點刪頂點、Delete 刪除選取物、Ctrl+Z／Ctrl+Y 復原重做、Ctrl+S 下載 JSON。「畫新多邊形」點出頂點後雙擊或按 Enter 完成並選類型。「測試路徑」點兩點，畫出引擎會走的路。右側檢查結果會即時更新（紅＝錯誤、黃＝警告）。

## 出圖與拆解流程（每章）

1. 你用該章風格設定書＋佈局圖（`docs/town-ref/layout_chN_clean.png`）請出圖 AI 畫**融合主圖**（2048×1280，放大 ×1.5 → 3072×1920）。
2. **另外請 AI 畫第二張「移除所有建築與道具、只留地面與地基台座」的地面圖**（同構圖）。內建補洞只能做到模糊填色（已實測），正式請用這張。
3. 我在編輯器把建築、路、地形、輪廓對齊你的主圖（`status` 從 `blockout` 改成 `final`）。
4. 跑 `decompose.py`：切出每棟建築模組、合成還原檢查（建築內部差異平均應 < 2）。
5. 之後單獨換某棟建築外觀：只要換該棟的模組圖與 `skin`，不影響碰撞與其他建築（碰撞由 `footprint`、不由圖決定）。

限制：建築互相遮擋的部分（後面那棟被前面那棟蓋住的區域）主圖裡本來就沒有，換膚時也不會被看到，只要相對位置不變。

## 目前引擎狀態（V350）

- **所有 10 章**：點擊移動走 A* 路徑（導航格、路徑平滑、被擋或 0.5 秒沒進展重新規劃、連續 3 次無效才放棄、走不到就走到最近可到達處）。實測十章 1864 組互動點兩兩點擊：舊版直線 73.5% → 新版 100%。
- **第 1、4 章（版面模式，預設啟用）**：
  - 地面＝你的融合主圖；每棟建築是獨立模組圖（由外觀輪廓切出），依「地基前緣線」與角色前後遮擋，走在建築後面會被擋住、走在前面不會。
  - 碰撞＝版面資料的地基多邊形與地形多邊形（禁區、橋、階梯），不再用貼圖像素估碰撞盒。腳底碰撞半徑 16。
  - 點建築本體（外觀輪廓內）→ 走到門口 → 觸發互動；NPC 站在門前；巡邏、環境特效（餘燼、炊煙、光暈）讀版面資料。
  - 退路（已移除）：舊版主城美術、`?town=legacy` 開關、「版面載入失敗就退回舊版」都已刪除（V350～V351）。版面載入失敗時會先重試一次，再失敗就顯示「主城載入失敗，請重新整理頁面」。
- 2026-11-30：第 1、3、6、10 章已換成新版暗黑主圖（4096×2560，V346–V348）。
- 2026-11-30（V352）：`TownScene.js` 舊版繪製與碰撞分支、舊版專用方法（`placeBuilding`、貼圖地基量測、舊地形區判斷等）全部移除（2142 → 1405 行）；`src/data/towns/chN.js` 去掉舊版專用欄位（`bgKey/bgUrl`、`imgKey/imgUrl`、`walkableZones/blockedZones/bridgeZones`、`modularBuildings/integratedBuildings`）。
- 2026-11-30（V351）：拔掉 `TownScene` 的舊版退路與舊版專用的資源載入；版面載入失敗改成重試一次＋顯示錯誤，並修掉重啟後 `update` 碰到已銷毀英雄的錯誤。
- 2026-11-30（V350）：清掉舊版主城美術（`chN_bld_*`、`chN_b_*`、`chN_lm_*`、`chN_arena/waypoint`、`bg/town_chN.webp`、`town_dummy`）、舊的英雄／怪物逐幀資料夾與零散英雄圖共 1290 個檔案（約 80MB，仍在 git 歷史裡）；`?town=legacy` 開關與 `townlayout_modes.js` 測試一併移除。
- 2026-11-30（V349）：第 2、4、5、7、8、9 章也換成新版暗黑主圖，**十章全部是新版面**（融合主圖＋建築模組）。第 4 章取代舊的 3072×1920 版本。
- 工具（V349）：`tools/town/overlay_layout.py`（把版面多邊形疊在主圖上檢查對位）、`tools/town/promote.sh N 主圖`（next → 線上＋縮放主圖＋切模組＋更新清單）、`tools/town/water_mask.py`（依顏色抽水面多邊形，實測只適合高對比的岩漿，暗色河道還是手描）。
- 路徑取樣（V348）：線段是否可走的精確檢查由 10px 改 5px（兩個多邊形之間的細縫 <10px 會漏判）。
- 移動修正（V347）：中途路點一步最多走到路點為止（低幀率時一步可能大於 4px 到點判定，會在路點兩側來回衝過頭而卡住）。
- **尚未做**：
  - 建築換膚（資料與模組結構已備好；缺的是「AI 乾淨地面圖」，沒有它換成較小的建築時，露出的地面會是模糊補洞）。
  - 動態陰影（主圖已烘焙貼地暗角，先不疊加）。
  - 第 2、3、5–10 章的新版面（等你出圖）。

## 已知的畫作限制（第 1、4 章）

- 畫作裡部分走道比規格窄：第 1 章右下演武場與城牆之間、第 4 章上層平台前緣與中層平台攤位前，約 64–96 px（規格建議 ≥ 160）。腳底半徑 16、導航格 16px 下全部通得過，但視覺上會貼著建築走。若想更寬，下次出圖請在這些位置多留空地。
- 第 4 章上層與中層平台被噴泉、攤位橫向擋住，同層左右互走要繞階梯（最大繞路比約 3.2），這是畫作的地形決定的。

## 王都廣場（plaza，2026-11-30 起；規劃見 `docs/plaza-art-plan.md`）

- 檔案：`assets/towns/layouts/plaza.json`（`chapter` 欄位為字串 `"plaza"`，引擎索引 `TOWN_LAYOUTS[10]`）。世界 **8192×5120**，主圖 `assets/towns/new/plaza/master.webp`（由 `art/plaza/stitched_master.png`＝`tools/town/plaza_stitch.py` 拼出的 4000×2500 放大 ×2.048），27 個模組 `mod_*.webp`。
- 新角色 `role: "gate"`（章節門）：`function: "enter_chapter"`、`chapter: N`（通往哪一章）。中央設施 `hall` 為 `landmark`（`function: "town_board"`，尚未實作）。涼亭／攤位 `pav_*` 為 `decor`（有輪廓與地基，擋路）。
- 可走區 = 橢圓（沿城牆內緣）＋ `gate1_front`／`gate10_front`／`gate2_foot` 三塊小凹地（門前地板落在橢圓外）。沒有南邊出口：登入落點在 (4096, 4482)，離開靠 `G` 鍵、星門傳送陣與十道章節門。
- 資料來源：`tools/town/align_data/plaza.mjs`（座標 = 主圖像素 4000×2500）。重新產生：`node tools/town/align_v2.mjs plaza（會覆蓋 plaza.json 的模組欄位，之後要重跑 decompose.py）`；切模組：`python3 tools/town/decompose.py --layout assets/towns/layouts/plaza.json --master assets/towns/new/plaza/master.webp`；檢查：`node tools/qa/townlayout.mjs plaza`；實測：`node tools/qa/plaza.js`、`townnav_live.js … plaza`（點擊移動全點對）、`townsweep.js … plaza`。
- 讀座標：`python3 tools/town/crop_grid.py 主圖 out.png --step 50 --cellw 1000 --box x1,y1,x2,y2`（可並排多個 `--box`，格線直接標座標；`--poly "x,y;x,y;…"` 疊畫多邊形驗證）。
- 目前檢查結果：錯誤 0、警告 0、可走 54.8%、最窄走廊 192px、全點對 380/380 找得到路、最大繞路比 1.64。
- 修掉的 bug：`analyzeLayout` 用 `Math.max(...陣列)` 算最大淨空，世界 8192×5120（16 萬格）會爆呼叫堆疊；改成迴圈。
- **引擎（V353）**：世界 8192×5120 的地面不整張載入——`tools/town/make_tiles.py` 切成 8×5 個 1024 圖塊（右／下多 2px 重疊）＋1024×640 低解析底圖；`src/town/TileGround.js` 依鏡頭範圍載入、離開視野 5 秒後（且超過 24 塊上限時）卸載，同時在記憶體的圖塊約 14～24 塊（約 60～100MB，整張貼圖要 168MB）。資料 `src/data/towns/plaza.js`（`chapterIdx` 10）、`plazaNpcs.js`；開機與 `G` 回城落點是廣場（`main.js` 的 `homeTownIdx()`；網址 `?plaza=0` 退回章節主城）；章節門 → `onTownAction('enter_chapter')` → 該章主城；傳送陣視窗多一顆「王都廣場」；設施彈窗的章節倍率改用玩家目前進度章節（`townModalChapterIdx`）。
- **尚未做**：議事廳功能（`town_board` 目前只顯示一行提示）、章節門守衛（沿用各章 guard 圖）、廣場專屬 BGM（目前沿用第 10 章曲）、廣場多人同步（沿用 Firestore `town_presence_ch10`；100 人以上要等同步服務）、找自己機制（階段 0）。
