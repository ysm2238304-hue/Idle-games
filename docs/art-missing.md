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

## 主線第 2～10 章與終章（R4 / V364）

| 項目 | 目前備案 | 要放的位置／要改的欄位 | 優先 |
|---|---|---|---|
| 九位見證者立繪（奇普、瑪蒂爾達、布隆、伊札克、席格瓦、阿魯瓦、奧倫、瑪格麗特、尼奧） | 各章 NPC 圖集待機第 0 幀裁切（`ch2_npc_miner`、`ch3_npc_chronicler`、`ch4_npc_forgemaster`、`ch5_npc_contractor`、`ch6_npc_shaman`、`ch7_npc_witchdoctor`、`ch8_npc_engineer`、`ch9_npc_nun`、`ch10_npc_scholar`） | `src/data/story/npcs.js` 各自 `portrait` | P1 |
| 九位錨守＋終星＋賽勒斯（對白頭像） | 符號（💰💀🔥😈❄️🐍⚡🌹⭐👁️） | 同上 | P1 |
| 輪迴祭司／星門領航員／六位設施 NPC 立繪 | 廣場 NPC 圖集裁切 | 同上 | P2 |
| 虛位之環／虛位之證外框 | 純色光環與外框（`cosmetics.js`：`aura_voidseat`、`frame_voidseat`） | 換成專屬圖 | P2 |
| 章節標題卡、首領揭露圖 | 尚未做演出（現為對白） | `assets/story/cards/` | P2 |
| 傳說碎片插圖（30 張） | 無圖，只有文字 | 碎片資料 `art` 欄位 | P3 |

## 元素抗性與階級詞綴（R6 / V365）

| 項目 | 目前備案 | 說明 | 優先 |
|---|---|---|---|
| 四元素圖示（火／冰／雷／毒）與抗性詞綴小圖 | 表情符號 🔥❄️⚡☠️ | 見 `logic/resist.js` `ELEM_META`；可替換成 `assets/ui/elem_*.png` | P2 |
| 階級詞綴怪物名稱列圖示（護盾／狂暴／再生／元素強襲） | 文字加表情 | `TIER_AFFIXES` | P3 |

## 職業個人篇與回聲篇（R7 / V366）

| 項目 | 目前備案 | 說明 | 優先 |
|---|---|---|---|
| 六個職業外觀（無名老兵外框、改寫的誓約光環、刻度之環光環、不眠者外框、收刃外框、無聲的腳印光環） | 純色光環與外框（`cosmetics.js`） | 旗標 `cls_*` | P2 |
| 回聲篇外觀（第八刻度光環、十六刻度外框） | 純色 | 旗標 `echo_t8`／`echo_t16` | P2 |
| 「回聲」說話者頭像（半透明歷代歸來者剪影） | 👥 符號 | `npcs.js` `echo` | P1 |
| 回聲篇標題卡 `story_card_echo` | 尚未做演出 | `mainline-art-prompts.md` | P2 |

## 之後的階段會新增
- R3：章首領揭露圖、階段機制提示圖示
- R4：第 2～10 章見證者立繪、錨守揭露圖、標題卡
- R7：職業個人篇外框／光環、回聲篇外框
