# 主城 NPC 走路圖：方向與規格清單

> 目的：讓 NPC 走路時「臉朝行進方向」，不再像倒退或滑行。程式端已經有步態（上下起伏／微擺／前傾）與朝向規則，新圖到位後再接上方向切換。

## 現況（要補的原因）
- 10 章 × 11 個角色 = **110 組**，每組 8 張：`idle_0..3`、`walk_0..3`。
- **只有正面圖**；走路的 4 張姿勢幾乎相同；程式以水平翻轉表示往左。
- 圖集：`assets/towns/atlas_town_npc_ch1..10.(png|json)`，單張約 182–253 × 242 px。
- 動畫：`<角色>_idle`（5 fps）、`<角色>_walk`（11 fps），腳底錨點在畫面高度 92% 處（原點 0.5 / 0.92）。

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

| 章節 | 單張尺寸 | 巡邏角色 | 角色代號 |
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
- **尺寸**：與該章現有單張**同高 242 px**；寬度可沿用該章現有寬度。
- **腳底基準線**：所有方向、所有幀的腳底都落在畫面高度 **92%（約第 223 列）**，左右置中，否則角色走動時會上下抖動。
- **光源**：與該章場景一致（左上為主光），側面圖朝右時暗面在左側。
- **風格**：延續現有 NPC 的筆觸與色盤，同一角色各方向的服飾、配件、髮型必須一致。
- **走路循環**：6 張首尾相接；第 1、4 張為兩腳交會的站立姿勢，第 2、5 張為最大跨步，身體上下起伏不用畫太大（程式會再疊加起伏）。
- **檔名**：`<角色代號>_walk_side_0..5`、`<角色代號>_walk_front_0..5`、`<角色代號>_walk_back_0..5`、`<角色代號>_idle_side_0..3`、`<角色代號>_idle_back_0..3`。
- **交付**：每章一個圖集，沿用 Phaser 圖集 JSON（TexturePacker 格式），檔名 `atlas_town_npc_chN.png/.json`；舊的 `idle_*`、`walk_*` 保留不刪。

## 圖到位後，程式端要做的事（約 3～5 小時）
1. `registerNpcAnims` 依圖集內有的幀自動註冊 `walk_side/front/back`、`idle_side/back` 動畫（沒有就退回舊動畫，圖可以分批交付）。
2. 依行進向量選方向：水平分量大 → `side`（往左翻轉）；往下 → `front`；往上 → `back`。
3. 把 `npcFacing.js` 的原圖朝向表維持「全部朝右」，新圖不需要再設定例外。
4. 逐章 10 章抽樣驗證：動畫有播、腳底不抖、沒有穿建築。
