# 美術缺口清單（目前用備案的項目）

> 原則：**程式不等美術**。每一項都有備案，美術放到指定路徑、填上資料欄位就會自動換掉。提示詞見 `mainline-art-prompts.md`。
> 本檔隨每個階段更新；`tools/story/validate.mjs` 會把尚未提供的立繪列成警告。

## 已接上的美術（V368）

你提供的 72 張（`art/story/`，原圖）已用 `python3 tools/story/pack_art.py` 縮成 `assets/story/*.webp` 並接上：
- **專屬立繪**：奧倫、伊札克、席格瓦、阿魯瓦、瑪格麗特嬤嬤、尼奧（對白框改用專屬立繪）
- **章節標題卡**：第 2～10 章、終章、回聲篇（每章第一次開場對白前全螢幕播放，只播一次，點擊／空白鍵可略過，4 秒自動關）
- **錨守揭露圖**：第 2～10 章（首領揭露對白期間當背景）
- **傳說碎片插圖** 30 張（世界之書）、**章節印章** 10 張、**圖示** 4 張（職業篇／回聲篇／世界之書）、日誌背景、世界之書地圖
- 啟用清單在 `src/data/story/art.js`；之後補圖只要放進 `art/story/` → 執行 pack_art.py → 把 id 加進 `art.js`

## 還缺（程式已留好備案，補圖就換）

| 項目 | 目前備案 | 要放的位置 | 優先 |
|---|---|---|---|
| 引路人立繪 | 廣場 NPC 圖集裁切 | `art/story/portraits/story_portrait_herald.png`；然後 `npcs.js` 的 `herald.portrait` 填 `./assets/story/portraits/herald.webp` | P0 |
| 議事官立繪 | 同上 | `story_portrait_steward.png` → `steward.portrait` | P0 |
| 哈特·晨哨立繪 | 第 1 章 NPC 圖集 | `story_portrait_hart.png` → `hart.portrait` | P0 |
| 督軍揭露圖（第 1 章） | 只有對白 | `art/story/reveals/story_reveal_ch1.png`，`art.js` 的 `reveals` 加 `'ch1'` | P1 |
| 序章標題卡 | 直接進對白 | `art/story/cards/story_card_prologue.png`，`art.js` 的 `cards` 加 `'prologue'`（還要在 `StoryUI._cardFor` 加序章對應） | P1 |
| 第 1 章標題卡 | 直接進對白 | `story_card_ch1.png`，`cards` 加 `'ch1'` | P1 |
| 其餘 NPC／錨守／賽勒斯／輪迴祭司／領航員／設施 NPC 立繪、賽勒斯揭露 | 圖集裁切或符號 | `npcs.js` 各 `portrait` | P2 |
| 外觀：虛位之環／證外框、職業篇光環與外框、回聲外觀 | 純色 | `cosmetics.js` | P2 |
| 四元素圖示（火／冰／雷／毒） | 表情符號 | `resist.js` `ELEM_META` | P2 |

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
