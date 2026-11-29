# 主城 NPC 走路圖：方向與規格清單

> 目的：讓 NPC 走路時「臉朝行進方向」，不再像倒退或滑行。程式端已經有步態（上下起伏／微擺／前傾）與朝向規則，新圖到位後再接上方向切換。

## 現況（要補的原因）
- 10 章 × 11 個角色 = **110 組**，每組 8 張：`idle_0..3`、`walk_0..3`。
- **只有正面圖**；走路的 4 張姿勢幾乎相同；程式以水平翻轉表示往左。
- 圖集：`assets/towns/atlas_town_npc_ch1..10.(png|json)`；**每個角色有自己固定的單張尺寸**（高度 199～242 px，多數 224 px；寬度 148～253 px），完整清單見文末附錄。
- 動畫：`<角色>_idle`（5 fps）、`<角色>_walk`（11 fps），精靈原點在畫面 (0.5, 0.92)；現有圖的腳底實際落在畫面高度約 **94%**（91%～96.4%）。

## 需要的方向（由必要到加分）

| 優先 | 方向／動作 | 張數 | 說明 |
|---|---|---|---|
| **A1（必要）** | `walk_side`：朝**右**走的側面 | 6 張循環 | 往左走由程式水平翻轉，所以只畫朝右。主城設施 NPC 的散步目前**只走水平方向**，光這一項就能解決大部分「倒著走」 |
| **A2（必要，巡邏角色）** | `walk_front`：朝畫面下方（朝向玩家）走 | 6 張循環 | 巡邏守衛會往任意方向走 |
| **A3（必要，巡邏角色）** | `walk_back`：朝畫面上方（背對玩家）走 | 6 張循環 | 同上 |
| B1 | `idle_side`：側面待機（朝右） | 4 張 | 停下來時不用轉回正面 |
| B2 | `idle_back`：背面待機 | 4 張 | 工作中背對玩家的姿勢 |
| B3 | 斜 45°：`walk_front_side`、`walk_back_side`（朝右） | 各 6 張 | 8 方向，路徑轉彎更自然 |
| C | `work_*`：依工作類型的動作（鍛造、煉金、祈禱、收購、公會） | 各 4–6 張 | 目前工作中只是正面待機＋縮放呼吸 |
| C | `greet`：打招呼揮手 | 4 張 | 玩家靠近時 |

**數量估算**
- 只做 A1：110 角色 × 6 = **660 張**。
- A1 ＋ 巡邏角色的 A2、A3：660 ＋ 20 角色 × 12 = **900 張**。
- A1～A3 ＋ B1、B2 全角色：110 × 26 = **2,860 張**。
- 建議順序：**A1（全部）→ 巡邏角色的 A2/A3（20 組）→ B1/B2**。

## 巡邏角色（會朝任意方向走，優先補 A2、A3）
每章 2～3 個，共 20 種：`guard`（每章都有）＋ 第 1 章 `bounty`、第 2 章 `miner`、第 3 章 `monk`、第 4 章 `worker`、第 5 章 `imp`、第 6 章 `hunter`、第 7 章 `fisher`、第 8 章 `mechanic`、第 9 章 `nun`、第 10 章 `scholar`。

## 各章角色清單（每章 11 個，名稱為圖集內的角色代號）

| 章節 | 守衛單張尺寸（各角色不同，見附錄） | 巡邏角色 | 角色代號 |
|---|---|---|---|
| 第 1 章 | 231×242 | guard, bounty | guard、villager、smith、alchemy、guild、temple、bounty、market、portal、scout、altar |
| 第 2 章 | 253×242 | guard, miner | guard、miner、smith、alchemy、guild、temple、bounty、market、altar、portal、smuggler |
| 第 3 章 | 249×242 | guard, monk | guard、monk、smith、guild、bounty、market、altar、portal、alchemy、chronicler、temple |
| 第 4 章 | 240×242 | guard, worker | guard、worker、smith、alchemy、guild、bounty、altar、portal、forgemaster、market、temple |
| 第 5 章 | 240×242 | guard, imp | guard、imp、alchemy、guild、temple、market、altar、portal、contractor、smith、bounty |
| 第 6 章 | 188×242 | guard, hunter | guard、hunter、smith、alchemy、guild、temple、bounty、market、altar、shaman、portal |
| 第 7 章 | 198×242 | guard, fisher | guard、fisher、smith、alchemy、guild、temple、bounty、market、altar、witchdoctor、portal |
| 第 8 章 | 187×242 | guard, mechanic | guard、mechanic、smith、alchemy、guild、temple、bounty、market、altar、portal、engineer |
| 第 9 章 | 182×242 | guard, nun | guard、nun、smith、alchemy、guild、temple、bounty、market、altar、portal、penitent |
| 第 10 章 | 240×242 | guard, scholar | guard、scholar、smith、guild、temple、bounty、market、altar、portal、weaver、alchemy |

## 製作規格
- **格式**：透明背景 PNG，不要預乘白邊（現有腳底有白色邊緣疑慮，新圖請在透明邊緣用角色底色，不要用白色）。
- **尺寸**：高度必須與**該角色現有單張相同**（附錄有每個角色的寬×高；工具會檢查，不符會拒收）；寬度可與現有相近，側面圖可以較窄。
- **腳底基準線**：所有方向、所有幀的腳底都落在畫面高度 **91%～96%**（目標 94%），左右大致置中，否則角色走動時會上下抖動。工具會逐張檢查。
- **光源**：與該章場景一致（左上為主光），側面圖朝右時暗面在左側。
- **風格**：延續現有 NPC 的筆觸與色盤，同一角色各方向的服飾、配件、髮型必須一致。
- **走路循環**：6 張首尾相接；第 1、4 張為兩腳交會的站立姿勢，第 2、5 張為最大跨步，身體上下起伏不用畫太大（程式會再疊加起伏）。
- **檔名**：`<角色代號>_walk_side_0..5`、`<角色代號>_walk_front_0..5`、`<角色代號>_walk_back_0..5`、`<角色代號>_idle_side_0..3`、`<角色代號>_idle_back_0..3`。
- **交付**：單張 PNG，放同一個資料夾（例如 `art/npc_dir/ch2/`），不需要自己合圖；執行 `python3 tools/npc/pack_npc_dir.py --chapter 2 --src art/npc_dir/ch2` 會驗證、合成方向圖集 `atlas_town_npc_dir_ch2.png/.json`，並自動啟用該章。可分批交付、重複執行（新圖與既有的合併，同名覆蓋）；舊的 idle／walk 圖完全不動。

## 程式端與工具（V323 已完成，圖交付後不需再改程式）
- `src/town/npcDirAnim.js`：依方向圖集內實際存在的幀註冊 `walk_side/front/back`、`idle_side/front/back` 動畫；巡邏、設施 NPC 與靠近玩家時都依移動／面向向量選方向（水平為主 → 側面，往左自動翻轉；往下 → 正面；往上 → 背面）。**沒有新圖的角色或方向自動退回舊動畫與舊翻轉規則**，所以可以分批交付。
- `src/town/npcDirConfig.js`：有方向圖集的章節清單，由合圖工具自動更新（目前為空）。
- `tools/npc/pack_npc_dir.py`：驗證並合圖。檢查項目：檔名格式、角色是否存在、序號是否從 0 連續、至少張數（走路 4 張、待機 2 張）、單張高度是否與該角色現有圖相同、腳底位置、是否置中、半透明邊緣是否有白邊。`--check-only` 只驗證不寫檔；`--sizes --chapter N` 列出該章各角色尺寸。
- 已用「由現有正面圖粗略處理出的假圖」走完整條管線驗證（假圖未放進遊戲）：方向動畫正確註冊、巡邏角色依行進方向切換側面／正面／背面並正確翻轉、沒有新圖的 NPC 退回舊動畫、沒有錯誤。

## 附錄：各角色現有單張尺寸（寬×高）

| 章節 | 角色 寬×高 |
|---|---|
| 第 1 章 | guard 231×242、villager 153×242、smith 162×224、alchemy 148×224、guild 166×224、temple 167×224、bounty 154×224、market 162×224、portal 164×224、scout 182×224、altar 187×222 |
| 第 2 章 | guard 253×242、miner 254×242、smith 226×224、alchemy 203×224、guild 186×224、temple 188×224、bounty 206×224、market 190×224、altar 183×224、portal 196×224、smuggler 207×224 |
| 第 3 章 | guard 249×242、monk 201×242、smith 202×224、guild 141×224、bounty 172×224、market 177×224、altar 181×224、portal 227×224、alchemy 153×223、chronicler 180×223、temple 236×217 |
| 第 4 章 | guard 240×242、worker 173×242、smith 218×224、alchemy 189×224、guild 204×224、bounty 211×224、altar 167×224、portal 232×224、forgemaster 190×224、market 236×222、temple 236×212 |
| 第 5 章 | guard 240×242、imp 197×242、alchemy 216×224、guild 167×224、temple 176×224、market 210×224、altar 179×224、portal 233×224、contractor 202×224、smith 190×223、bounty 236×199 |
| 第 6 章 | guard 188×242、hunter 207×242、smith 201×224、alchemy 151×224、guild 151×224、temple 162×224、bounty 204×224、market 159×224、altar 168×224、shaman 176×224、portal 236×223 |
| 第 7 章 | guard 198×242、fisher 161×242、smith 234×224、alchemy 179×224、guild 157×224、temple 217×224、bounty 195×224、market 175×224、altar 179×224、witchdoctor 205×224、portal 236×217 |
| 第 8 章 | guard 187×242、mechanic 158×242、smith 192×224、alchemy 144×224、guild 152×224、temple 218×224、bounty 195×224、market 195×224、altar 192×224、portal 209×224、engineer 188×224 |
| 第 9 章 | guard 182×242、nun 150×242、smith 174×224、alchemy 114×224、guild 166×224、temple 191×224、bounty 198×224、market 151×224、altar 196×224、portal 212×224、penitent 132×224 |
| 第 10 章 | guard 240×242、scholar 199×242、smith 223×224、guild 179×224、temple 231×224、bounty 202×224、market 214×224、altar 210×224、portal 221×224、weaver 220×224、alchemy 211×223 |

## 相關文件與工具
- AI 出圖提示詞（風格、背景、方向、走路循環、110 個角色描述）：`docs/npc-ai-prompts.md`
- 從原始畫面整理成規格單張：`tools/npc/prep_npc_frames.py`
- 驗證並合圖：`tools/npc/pack_npc_dir.py`；使用說明：`tools/npc/README.md`
