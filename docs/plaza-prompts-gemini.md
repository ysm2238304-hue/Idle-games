# 王都廣場「深淵環形大廣場」：可直接貼給 Gemini 的指令（v2，5 張）

> 原則和章節主城一樣：**Gemini 只要「附圖＋下面這段英文指令」**。廣場由 **5 張 2000×1250** 拼成（中央蓋圖＋四象限），先出中央、再出四象限。構圖、座標與拼法見 `docs/plaza-art-plan.md`。尺寸要 **8:5（16:10）**。

## v2 修訂（P0 第一次出圖後）
第一版中央圖構圖很好（9 座設施位置都對；環形石台與中央裂隙已在 V3～V5 取消，中央改成純開闊廣場），但**畫風不像遊戲**。與第 3、4 章主圖並排比較，差異是：

| 問題 | 第一版廣場 | 遊戲現有（第 3、4 章） | v2 怎麼修 |
|---|---|---|---|
| 地板 | 大片乾淨平滑的**大石板**（單塊 ~250px），平坦區塊 **38%**（基準 ≤31%，第 4 章 10%） | **密集小碎石、裂紋、苔、積水、灰燼、碎礫**，每處都有材質變化 | 明寫「不得有大石板、不得有平坦區」，石塊大小改用「約半個角色高」這種相對說法（像素數 AI 會忽略） |
| 質感 | 乾淨、平滑漸層、像手遊資產圖／插畫 | 有筆觸顆粒、髒污、風化 | 加「不是插畫、不是向量、不是資產圖；無黑色描邊、無賽璐璐、無平滑漸層」 |
| 建築與地面 | 一棟棟乾淨的模型擺在空地上 | 建築底部有煤灰、碎石、積水，和地面是同一套光影 | 加「接地」規則：底部必須有煤灰、碎礫、木箱、鎖鏈、暗角 |
| 視角 | 偏嚴格等角（我給的灰階方塊是等角稜柱，AI 照著畫） | 約 50° 輕微透視 | 說明方塊只是位置與大小，並寫明「不是嚴格等角、有透視」 |
| 亮度 | 平均亮度 0.21（偏亮），環形步道是亮灰色，很突出 | 0.12–0.16，低調光 | 目標 12–15%；V3 已拿掉環形石台，整片都是同一種地板 |
| 邊緣 | 議事廳被上邊緣切掉、設施貼近左右邊緣 | — | 佈局圖已把整圈設施內縮；指令寫明「所有物件離邊緣 ≥150px、議事廳屋頂離上緣 ≥100px」 |

**驗收標準（出完把圖傳給我，我會跑檢查並做並排圖）**：平坦區塊 ≤ 20%、平均亮度 0.10–0.16、亮部面積 ≤ 2.4%。

---

## 0. 準備附圖

灰階佈局圖在 `docs/town-ref/`（**已更新**，設施環往內縮，請重新取用）：

| 張 | 佈局圖（只用來定位置與大小） | 另外附上 |
|---|---|---|
| P0 中央 | `plaza_center_clean.png` | 風格參考：第 4、3 章主圖（**一定要附**） |
| P1 NW | `plaza_nw_clean.png` | **P0 的成果**＋第 4 章主圖 |
| P2 NE | `plaza_ne_clean.png` | 同上（選用：P1 的右邊緣） |
| P3 SW | `plaza_sw_clean.png` | 同上（選用：P1 的下邊緣） |
| P4 SE | `plaza_se_clean.png` | 同上（選用：P2 的下邊緣、P3 的右邊緣） |

風格參考圖轉成 PNG（webp 有些介面不收）：
```bash
mkdir -p refs/plaza
python3 - <<'EOF'
from PIL import Image
for n in (3, 4):
    Image.open(f'assets/towns/new/ch{n}/master.webp').convert('RGB').resize((2048, 1280)).save(f'refs/plaza/style_ch{n}.png')
EOF
```

---

## 共用區塊（五張都包含，已寫進下面各段；給你和我對照）

**RENDERING（畫法，最重要）**
```
Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows; only the braziers, forge and cauldron fire, lanterns and portal glow are bright.
```

**FLOOR（地板，五張必須一模一樣）**
```
FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water reflecting the brazier glow; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange #FF7A2F appears ONLY at braziers, forge and cauldron fire, lanterns and gate lights.
```

**GROUNDING（接地）**
```
GROUNDING: every structure is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface. Buildings and floor share one lighting and one level of grime.
```

**SCALE / EDGE**
```
SCALE: a human character would be about 60 px tall in this image; a medium building is about 140 px wide; a gate is about 270 px tall.
EDGE OF THE PLAZA: a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers; beyond it, abyssal cliffs and distant dark spires fading into mist. This is scenery that fills the frame, NOT void.
```

**RULES（每張都附）**
```
Buildings and gates are small relative to the frame; most of the image is open plaza floor, but that floor is richly textured (see FLOOR). Leave wide open walkways: at least three character-widths of clear floor between any two objects. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

---

## P0　中央蓋圖（重出這張）

附圖：① `plaza_center_clean.png`（定位用）　② `refs/plaza/style_ch4.png`、③ `refs/plaza/style_ch3.png`（風格）

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The grey boxes are buildings, the purple box is a standing gate. The middle of the image is empty on purpose. Everything else is flat open plaza floor. Images 2 and 3 are STYLE references from the same game: copy their rendering exactly (realistic painterly matte painting, dense gritty stone texture, dirt, grime, moss and puddles, dark low-key lighting); do NOT copy their composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows; only the braziers, forge and cauldron fire, lanterns and portal glow are bright.

Setting: the heart of a vast abyssal capital plaza. The center of the image is one huge, completely empty, flat and open plaza floor: NO fissure, NO fountain, NO statue, NO platform, NO dais, NO stairs, NO railing, NO marking or object of any kind in the middle, so that a very large crowd can stand and walk there. Nine structures are arranged in a wide ring around this empty center, as in the blockout, with a large empty open floor between them. Structures are dark obsidian, blackened iron and old stone with faded ash-grey banners and small ember-lit braziers, each with ONE unmistakable function marker:
- top center (yellow box, medium): "Abyss Council Hall", a compact brutalist-gothic hall with a wide front stair, big notice boards and hanging banners at its foot. Its highest point must stay at least 100 px below the top edge of the image.
- upper right, large: "Hall of Arts", an open pavilion with weapon racks, six carved pillars each with a different weapon emblem, banners, straw training dummies in front.
- right, medium: "Obsidian Forge", a forge with a big anvil, a chimney and a glowing furnace mouth.
- lower right, medium: "Ember Alchemist", a large cauldron, shelves of glass vials and rising steam.
- bottom right, medium: "Market of Worlds", a stall with a dark canvas canopy, scales, shelves of goods and hanging lanterns.
- bottom left, small: a bounty stele covered with pinned paper scraps (no legible text).
- left lower, large: "Abyss Vault", a heavy iron-banded door, chained crates stacked beside it, a banner.
- left, medium: "Reincarnation Altar", a circular stone altar with an upright obsidian ring and an hourglass-shaped glowing core (a real physical object, not a floating icon).
- upper left, small (purple box): "Star Gate", a freestanding stone arch holding a swirling violet-white energy vortex.
Lighting: there is no single central light source. The light comes from many small warm points: a brazier beside every structure, the forge furnace, the cauldron fire, hanging lanterns and the portal glow, each casting a soft pool of warm light with a dark falloff between them; cold violet-grey ambient light from a stormy sky; ground fog and drifting embers in the air.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water reflecting the brazier glow; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange #FF7A2F appears ONLY at braziers, forge and cauldron fire, lanterns and gate lights.
GROUNDING: every structure is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface. Buildings and floor share one lighting and one level of grime.
SCALE: a human character would be about 60 px tall in this image; a medium building is about 140 px wide.
IMPORTANT, this image will be blended over a larger plaza: every structure, prop and light must stay at least 150 px inside the frame on every side. The outer 150 px on every side is plain open floor with the same dense cobblestone texture, no objects, no walls, no strong glow.

Buildings are small relative to the frame; most of the image is open plaza floor, but that floor is richly textured. Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

**如果還是偏卡通（備案：修圖指令）**：上傳第一版成果＋第 4 章主圖，貼：
```
Repaint this image in the exact rendering style of the second image (a dark realistic action RPG environment, painterly matte painting). Keep the composition and every structure in the same place, EXCEPT: remove the central fissure, the raised circular platform, its balustrade and its stairs, and replace them with the same flat cobbled plaza floor, so the center is one huge, completely empty open floor. Change the rendering: remove all black outlines and cartoon shading; replace the large smooth floor slabs with dense small irregular cobblestones, cracks, ash dust, puddles and rubble; add soot, rubble, crates and chains at the base of every structure; darken the overall image to a low-key look (average brightness about 13 percent), lit by many small braziers, fires and lanterns instead of one central light. Keep at least 150 px of plain textured floor along every edge, and keep the roof of the council hall at least 100 px below the top edge.
```

### P0b　外擴（P0 的建築碰到畫面邊或太大時：上傳 P0 成果，縮小並向外延伸）
> 2026-11-30 實測：P0 v2 畫風已過（亮度 0.17、平坦 15%），但建築比藍圖大很多（AI 不照像素尺寸），
> 議事廳與技能神殿屋頂、金庫左側、鍛造所右側、市集下緣都被畫面邊切掉，無法與四象限接縫。
> 解法：不重出，直接把 P0 縮到約 70% 放在新畫布中央，外圍延伸，並補完被切掉的部分。
```
Zoom out and extend this image. Keep the existing painting exactly as it is (same buildings, same objects, same lighting, same rendering, same colors), but shrink it to about 70 percent of its size and place it in the exact center of a new canvas with the same 16:10 aspect ratio. Fill the new border around it (about 15 percent of the width on the left and right, and 15 percent of the height at the top and bottom) by continuing the scene naturally outward: the same dense small cobblestones, cracks, soot, puddles and drifting ground fog, fading to deep dark only at the far corners.
Finish the parts of structures that were cut off by the original frame: the roofs of the council hall and the pillared hall at the top, the left part of the iron vault and its stacked crates, the right part of the forge and its pipes, the bottom of the market stall and its barrels, and the crates in the bottom-left corner.
Do NOT add any new building, structure, tower, statue, fountain, gate or character. The new border area is plain open cobbled floor only, with no objects, no walls and no strong glow. Do NOT change the position, size or look of anything already painted. No text, no UI, no outlines, no cartoon look, no bright glow.
```

---

## P1～P4　四象限（共用骨架；每張替換【】）

附圖：① 該象限灰階佈局圖　② **P0 的成果**（照它的地板材質、石塊大小、顏色、光線）　③ `refs/plaza/style_ch4.png`

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The oval light-grey area is open plaza floor; the dark brown area outside it is scenery (the colossal retaining wall and abyssal cliffs), NOT void; tall blue-grey boxes are chapter gates; small brown boxes are small pavilions. Image 2 is the center of the same plaza: copy its floor material, stone size, colors, grime level and lighting exactly. Image 3 is a STYLE reference from the same game: copy its rendering, not its composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows.

Setting: the outer ring of a vast abyssal capital plaza, 【QUADRANT】. A huge oval of dark cobbled floor; at its edge a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers, beyond it abyssal cliffs and distant dark spires fading into mist (fills the frame, NOT void). Chapter gates stand along the rim of the plaza, each a freestanding gate about as tall as the Abyss Council Hall in image 2 (a little taller) with a swirling vertical portal surface, each casting a soft pool of its own colored light about 150 px radius on the floor:
【GATES】
Small open-air pavilions (each about half as wide as the Market of Worlds stall in image 2, dark canvas canopy, hanging lanterns, benches or stall counters) stand where the blockout shows brown boxes:【PAVILIONS】
The part of the image toward the center of the whole plaza (the area marked by the plain floor in the blockout) must be PLAIN open floor with the same dense cobblestone texture, no objects, no strong light, no walls, because another image will be blended over it.
IMPORTANT: along the image edges that touch another quadrant (【SEAMS】), the outer 250 px must be a wide, plain, open avenue of the same cobbled floor: no structures, no walls, no light pools, no strong glow.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange only at braziers and gate lights.
GROUNDING: every gate and pavilion is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface.
SCALE: exactly the same scale as image 2. A brazier, a door, a crate, a cobblestone and a human character must be the same size as in image 2. A gate is about as tall as the Abyss Council Hall in image 2.

Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

### 十道章節門的設計（貼進各象限的【GATES】）
所有門的輪廓同一家族：**一座黑曜石基座＋高約 270px 的拱門，門內是垂直漩渦光面**；材質與光色隨章節。

| 章 | 門的材質與造型 | 光色 |
|---|---|---|
| 1 曙光哨站 | 粗鑿灰岩拱門、橡木樑與鐵箍、麻布旗，頂端鐵火盆 | 琥珀 #F59E0B |
| 2 菌菇黑市 | 濕岩拱門，頂上長出巨大菇傘，銅管與蒸汽閥 | 螢光青綠 #34D399，點綴紫 #A855F7 |
| 3 聖骨禮拜堂 | 哥德尖拱、骨肋與尖塔、黑鐵欄與墓碑紋 | 幽藍火 #38BDF8、骨白 |
| 4 熔爐要塞 | 矮胖梯形黑玄武岩門、鉚釘鐵板、黃銅齒輪、煙囪 | 熔岩橘 #F97316 |
| 5 魔獄王庭 | 巴洛克拱門、尖刺、鎏金雕飾、骷髏浮雕、鎖鏈 | 緋紅 #B91C3C、魔紫 #E879F9、金 |
| 6 極光冰晶 | 冰晶簇與維京龍首木雕、符文石、積雪 | 冰藍白 #E0F2FE、極光綠 #34D399 |
| 7 翠玉水寨 | 活樹根與竹編成的拱門、藤蔓、棕櫚葉、圖騰木雕 | 毒液螢光綠 #86EFAC |
| 8 蒼穹浮空城 | 暗灰金大理石古典柱式、黃銅管、避雷針與電弧 | 電弧黃 #FACC15、天空藍 #38BDF8 |
| 9 聖血薔薇 | 象牙大理石圓拱、玫瑰花窗、酒紅蠟燭、薔薇藤、金飾 | 燭光暖金、酒紅 #7F1D1D、薔薇粉 #E8A0A8 |
| 10 星辰聖域 | 懸浮星環拱門、水晶尖塔、星座刻紋 | 星紫 #7C3AED、金 #FDE047 |

### 各象限要替換的內容

**P1　NW（左上）**
- 【QUADRANT】the north-west (upper-left) quarter of the plaza
- 【GATES】three gates: far left, middle height (about x=280, y=990 of this image): Chapter 3 gate; upper left (about x=640, y=610): Chapter 4 gate; top, left of center (about x=1250, y=345): Chapter 5 gate. Use the design and light color from the table.
- 【PAVILIONS】about (1560, 440) and (780, 760)
- 【SEAMS】the right edge and the bottom edge
- 右下四分之一（約 x 1000–2000、y 625–1250）是素面地板（中央蓋圖會蓋上去）。

**P2　NE（右上）**
- 【QUADRANT】the north-east (upper-right) quarter
- 【GATES】upper right (about x=750, y=345): Chapter 6; (about x=1365, y=610): Chapter 7; far right, middle height (about x=1720, y=990): Chapter 8
- 【PAVILIONS】about (440, 440) and (1220, 760)
- 【SEAMS】the left edge and the bottom edge
- 左下四分之一是素面地板。
- 接縫（選用）：多附 P1 的右邊緣，加一句：`The left edge of this image must continue the right edge of the attached strip: same floor, same lighting, same plain avenue.`

**P3　SW（左下）**
- 【QUADRANT】the south-west (lower-left) quarter
- 【GATES】left (about x=460, y=525): Chapter 2; bottom, left of center (about x=1110, y=940): Chapter 1
- 【PAVILIONS】about (780, 490) and (1500, 810)
- 【SEAMS】the right edge and the top edge；**右邊緣中段是登入落點的大道，必須是素面地板，不要畫任何圓台或符文**
- 右上四分之一是素面地板。

**P4　SE（右下）**
- 【QUADRANT】the south-east (lower-right) quarter
- 【GATES】right (about x=1540, y=525): Chapter 9; bottom, right of center (about x=890, y=940): Chapter 10
- 【PAVILIONS】about (1220, 490) and (500, 810)
- 【SEAMS】the left edge and the top edge；左邊緣同樣是素面大道
- 左上四分之一是素面地板。

---

## 出圖後的接縫補強（選用，我會先試著用程式混合；不夠自然才需要）

**延伸補畫**：把相鄰兩張已完成的圖，各取 300px 寬的邊緣拼成一張，中間留空白，上傳後貼：
```
Continue and complete this painting: fill the empty middle band so that the floor, lighting, fog and materials flow seamlessly between the two sides. Keep both sides exactly as they are. Plain open cobbled avenue, no objects, no text.
```

## 備案：如果 v2 連續兩次還是偏卡通
改成「地板由我來做」：你只出**可無縫重複的小石磚地板貼圖**（4 款）與**單棟的建築／章節門**（綠幕背景，與 NPC 同流程），我用程式把地板鋪滿 8192×5120 並加上髒污、積水、裂紋、接地暗角，再把建築放上去。優點：地板質感完全由我控制、沒有 5 張圖的縫線；缺點：建築與地板的光影要靠我後製整合，單棟出圖張數較多（9 設施＋10 門）。到時我會另寫提示詞。

## 你傳給我的東西
1. 每出一張就傳給我（原尺寸），我先跑 `style_check.py` 並排比較，通過再出下一張。
2. 哪一張你不滿意、想單獨重畫，告訴我是哪一區。
3. 有想換造型的建築或門，告訴我是哪一座。

收到 5 張後我會：拼接與羽化 → 對齊座標、寫版面資料 → 切建築與章節門模組 → 跑完整檢查 → 接進引擎。
