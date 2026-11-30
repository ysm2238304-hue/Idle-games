# 王都廣場 11 位新 NPC：設計與 Gemini 出圖提示詞

> 廣場的通用設施（背包、強化、技能、輪迴、市集、煉金、懸賞、星門）與議事廳，需要**專屬於廣場的新 NPC**；十座章節門前則直接沿用各章既有的 `guard` 圖（不需要新圖）。
> 沿用章節 NPC 的製作管線：先出**正面定稿**（本文件），定稿後再走 ①側面 ②背面 ③～⑤走路圖（照 `docs/npc-prompts-ch1-gemini.md` 的步驟，我會用 `tools/npc/gen_gemini_prompts.py` 為這 11 位產生完整提示詞）。

## 設計總則
- **世界觀**：廣場是各章節冒險者共用的「深淵之都」中樞，NPC 是**裂隙守望者**（Rift Wardens）：都市居民與工匠，受裂隙之力庇護。
- **統一識別（讓 11 人一看就是「廣場的人」）**：全員身上有一枚小徽記——**圓圈中間一道鋸齒裂縫，裂縫透出餘燼橘光**——在胸口、肩帶、腰帶或配件上。
- **色盤**：黑曜黑藍、板岩藍灰、灰燼白布；餘燼橘 `#FF7A2F` 只能是小面積重點（徽記、爐火、燈火、發光物）；**不使用白金色**（那是玩家腳下光環專用）。
- **輪廓互不相同**：有人高、有人壯、有人戴帽、有人背大包、有人拿長物，遠看就分得出誰是誰。
- **尺寸**：與章節 NPC 相同。巡邏角色單張高 242 px，設施 NPC 高 224 px（我會在打包時縮放與對齊腳底線）。
- **種族與性別**：混合，不要全是同一種人；不要寫實人臉特寫，保持與章節 NPC 一致的遊戲角色比例（全身、約 2.5 頭身到 3 頭身寫實比例）。

## 11 位角色

| 代號 | 名字 | 位置／功能 | 巡邏 | 外觀重點（輪廓） | 招呼語（遊戲內對話草稿） |
|---|---|---|---|---|---|
| `warden` ★ | 裂隙守望者 | 廣場全域巡邏 | ✔ 全方向 | 高大、黑鋼板甲、窄縫橘光面甲、背大盾、長戟 | 「裂隙今晚很安靜。別讓它聽見你的名字。」 |
| `herald` ★ | 引路人 | 登入落點附近 | ✔ 全方向 | 年輕、短版灰白外套、提燈杖、捲起的地圖 | 「新來的？十道門通往十個世界，從哪一道開始都行。」 |
| `steward` | 議事官 | 深淵議事廳 | | 修長、高領長大衣、單片眼鏡、帳冊與羽毛筆、飄著幾點餘燼 | 「公告在這裡，組隊也在這裡。想站多久都行。」 |
| `master` | 技能導師 | 技能神殿 | | 疤痕老戰士、素色深袍、腰間掛六枚職業小徽、木練習劍 | 「招式不是背的，是流過汗才記得住。」 |
| `forger` | 裂隙鍛造師 | 裂隙鍛造所 | | 粗壯手臂、黑曜皮圍裙、額頭上推的護目鏡、鉗著發光餘燼錠 | 「把裝備交給火，別交給運氣。」 |
| `mixer` | 餘燼煉金師 | 餘燼煉金坊 | | 瘦長、黃銅圓鏡面罩、斜背藥瓶帶、長手套、手握橘紫發光瓶 | 「一滴就夠，兩滴就要負責清理。」 |
| `merchant` | 萬界商人 | 萬界市集 | | 圓潤、毛領大衣、背著堆滿貨品的大背包（燈、卷軸、鍋）、手持秤 | 「十個世界的貨，只有這裡湊得齊！」 |
| `marshal` | 懸賞官 | 懸賞公告碑 | | 精瘦、兜帽、斜背十字弩、披風上別滿紙條 | 「名字、價碼、死活。你挑一個。」 |
| `keeper` | 金庫管事 | 深淵金庫 | | 壯碩長者、眼鏡、腰帶掛滿大小鑰匙、背著鐵箍帳冊與小箱 | 「放進來的東西，我連你自己都不讓碰。」 |
| `seer` | 輪迴祭司 | 輪迴祭壇 | | 蒙眼、灰燼白多層長袍、頭後一圈細橘光環、沙漏杖 | 「結束不是終點，只是下一次的起點。」 |
| `navigator` | 星門領航員 | 星門傳送陣 | | 兜帽旅者、黃銅星盤杖、披風內裡有發光小星點 | 「報上目的地，剩下的路我來走。」 |

★ 巡邏角色要做完整 ①～⑤；其他角色先做 ①③。

## 共用提示詞區塊

**STYLE（每個提示詞最前面）**
```
dark fantasy painterly game character sprite, Diablo 4 style, semi-realistic hand-painted illustration, detailed materials (worn leather, hammered metal, rough cloth), muted desaturated palette with one accent color, subtle rim light from the upper left, soft ambient occlusion, crisp readable silhouette, full body visible from head to feet, isometric 2.5D action-RPG town NPC, camera slightly above (about 25 degrees down), character fills about 85% of the frame height, feet clearly visible
```

**WORLD（接在 STYLE 後）**
```
abyssal capital hub, obsidian black-blue and slate blue-grey armor and coats, ash-white cloth, a small emblem (a circle with a jagged crack glowing ember orange) visible on the chest, shoulder strap, belt or an accessory; ember orange #FF7A2F only as a small accent (emblem, forge fire, lantern, glowing object); no white-gold, no bright gold
```

**BG（必加）**
```
flat solid chroma key background, pure #00FF00 green, perfectly uniform, no gradient, no floor, no ground, no cast shadow, no drop shadow, no ground contact shadow, no vignette, no text, no watermark, no frame
```
不要白底或帶白色光暈；遊戲會自己加腳下陰影，圖內不要有地面陰影。

**NEG**
```
text, watermark, signature, background scenery, floor, ground shadow, cast shadow, white outline, white halo, glow outline, extra limbs, extra fingers, missing limbs, deformed hands, cropped head, cropped feet, out of frame, blurry, low resolution, photo, 3d render, anime, chibi, cartoon, multiple characters, duplicate
```

## 附圖（風格參考，選用但建議）
每個角色都附 1～2 張既有章節 NPC 的正面圖，讓筆觸與比例一致（只學畫法，不學外觀）：
```bash
python3 tools/npc/export_refs.py --chapter 4 --out refs/ch4   # 第 4 章（暗色、金屬）
python3 tools/npc/export_refs.py --chapter 5 --out refs/ch5   # 第 5 章（深色、華麗）
```
附 `refs/ch4/smith_front.png` 與 `refs/ch5/guard_front.png` 即可。

## 正面定稿提示詞（每個角色開新對話；完整獨立，整段貼上）

> 模板：把【角色描述】換成下表英文。輸出存成 `raw/plaza/<代號>_front.png`。

```
Attached images are style references only (match the painting style, proportions and level of detail; do NOT copy their characters). Create a NEW character: 【角色描述】. Stand facing the camera in a relaxed neutral idle pose, full body from head to feet fully visible with both feet on one horizontal line, filling about 85% of the image height. 【STYLE】 【WORLD】 Background: 【BG】 Generate exactly one character in a single image. Aspect ratio 3:4. 【NEG】
```

### 角色描述（英文，直接代入）

**`warden` 裂隙守望者（巡邏）**
a tall human soldier in blackened steel plate armor with slate-blue cloth tabard bearing the cracked-circle emblem, a closed helmet with a narrow ember-orange visor slit, a large kite shield slung on the back, holding a halberd upright, heavy boots

**`herald` 引路人（巡邏）**
a young slim guide with short messy hair, an ash-white short coat with slate-blue trim, leather satchel, boots, holding a long pole with an ember-lit hanging lantern in one hand and a rolled map in the other, friendly open posture

**`steward` 議事官**
a tall elegant woman in a long charcoal high-collar coat with small ember-orange clasps, a monocle, holding a thick ledger in one arm and a quill in the other hand, a few tiny embers floating near her shoulder

**`master` 技能導師**
a scarred grey-bearded veteran warrior-monk in plain dark robes, six small different weapon-shaped charms hanging from his belt, a wooden practice sword in one hand, calm stern expression, wrapped forearms

**`forger` 裂隙鍛造師**
a broad-shouldered muscular blacksmith with thick bare forearms, a black obsidian-plated leather apron, goggles pushed up on the forehead, holding tongs gripping a glowing ember-orange ingot and a heavy hammer, soot on the skin

**`mixer` 餘燼煉金師**
a lean tall alchemist in a long coat and long gloves, a brass respirator mask with round lenses, a bandolier of small glass vials across the chest, holding a flask glowing orange-violet, a satchel of herbs

**`merchant` 萬界商人**
a plump jovial merchant in a fur-collared coat and a soft cap, a huge backpack piled high with wares (lanterns, scroll tubes, pots, rolled cloth), holding a brass hand scale, many rings on the fingers

**`marshal` 懸賞官**
a lean hooded bounty hunter with a scarred jaw, a long dark cloak with many pinned parchment scraps, a crossbow slung across the back, a belt of bolts, fingerless gloves

**`keeper` 金庫管事**
a heavyset elderly vaultkeeper with round spectacles, a belt hung with dozens of keys of different sizes, a small iron-banded chest and a thick iron-bound ledger strapped on the back, thick gloves, a heavy long coat

**`seer` 輪迴祭司**
a blindfolded priestess in layered ash-white robes with slate-blue trim, a thin ember-orange halo ring floating behind the head, an hourglass pendant, holding a tall staff topped with a small hourglass

**`navigator` 星門領航員**
a hooded traveler in a long cloak whose inner lining glows with tiny violet and gold stars, a brass astrolabe on top of a staff, a compass pendant on the chest, sturdy boots

## 出圖後我做什麼
1. 你傳 11 張正面定稿給我；我檢查輪廓差異、色盤（有沒有白金、橘色是否過多）、徽記是否出現。
2. 我為通過的角色產生 ①～⑤ 完整提示詞（沿用章節 NPC 的做法）。
3. 工具加入 `plaza` 這一章：`tools/npc/prep_npc_frames.py`、`pack_npc_dir.py` 與 `gen_gemini_prompts.py`，產生 `atlas_town_npc_plaza.*` 與 `atlas_town_npc_dir_plaza.*`。
4. 新增 `src/data/towns/plaza.js`（NPC 名稱、對話、站位、巡邏路線）並接上各設施。
