# 美術缺口清單（目前用備案的項目）

> 原則：**程式不等美術**。每一項都有備案，美術放到指定路徑、填上資料欄位就會自動換掉。提示詞見 `mainline-art-prompts.md`。
> 本檔隨每個階段更新；`tools/story/validate.mjs` 會把尚未提供的立繪列成警告。

## 主線（R2 / V363 起）

| 項目 | 目前備案 | 要放的位置／要改的欄位 | 優先 | 提示詞 |
|---|---|---|---|---|
| 引路人立繪 | 廣場 NPC 圖集待機第 0 幀裁切 | `src/data/story/npcs.js` → `herald.portrait`（圖放 `assets/story/portraits/herald.webp`） | P0 | `mainline-art-prompts.md` §8 |
| 議事官立繪 | 同上（`plaza_npc_steward_idle_0`） | `steward.portrait` | P0 | 同上 |
| 哈特·晨哨立繪 | 第 1 章 NPC 圖集 `ch1_npc_guard_idle_0` | `hart.portrait` | P0 | 同上 |
| 邊境督軍（遺言用） | 🔥 符號 | `lauren.portrait`（對應第 1 章首領揭露圖） | P1 | 見「錨守揭露」 |
| 章節標題卡（序章、第 1 章） | 尚未做（R3 之後才有標題卡演出；現用提示條與對白） | `assets/story/cards/ch0.webp`、`ch1.webp` | P2 | §標題卡 |
| 傳說碎片插圖（第 1 章 3 張） | 無圖，只顯示文字 | 碎片資料 `art` 欄位 | P3 | §碎片 |
| ❗／❓標記 | 文字表情符號 | 可換成 `assets/story/ui/mark_quest.png`／`mark_turnin.png` | P2 | §UI 套組 |

## 之後的階段會新增
- R3：章首領揭露圖、階段機制提示圖示
- R4：第 2～10 章見證者立繪、錨守揭露圖、標題卡
- R7：職業個人篇外框／光環、回聲篇外框
