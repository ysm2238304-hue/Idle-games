# 第 1、4 章重出圖：可直接貼給 Gemini 的指令

> 不要把整份 `town-style-bible.md` 丟給 Gemini（太長，它會漏看，也不會看懂「給 Claude 的工程規格」）。
> 風格設定書留著給你和我對照用；**Gemini 只要「附圖＋下面這段英文指令」**。

## 每章要附的圖（共 4 張）

| 順序 | 檔案 | 用途 |
|---|---|---|
| 1 | `docs/town-ref/layout_chN_clean.png` | 構圖：灰階佈局圖（棕色方塊是民宅，圖外是景觀不是虛空） |
| 2 | `assets/bg/town_chN.jpg` | **風格**參考：舊版主城（只學畫法、光線、材質） |
| 3 | `assets/bg/map_{N-1}.jpg` | **風格**參考：該章戰鬥地圖 |
| 4 | `assets/bg/zone_0.jpg`（任一張暗黑背景皆可） | 選用，壓暗調性 |

第 1 章＝`layout_ch1_clean.png`＋`town_ch1.jpg`＋`map_0.jpg`；第 4 章＝`layout_ch4_clean.png`＋`town_ch4.jpg`＋`map_3.jpg`。

尺寸：要 **8:5（16:10）**，2048×1280。Gemini 如果只給 16:9，請照出，不要自己裁；跟我說一聲，我會依實際比例調整。

---

## 第 1 章　主圖（貼這段）

```
Use the attached images as references: the first image is a GREY BLOCKOUT for composition only (follow its layout; brown boxes are ordinary houses; the area outside the walkable ground is scenery such as stone walls and forest, NOT void). The other images are STYLE references: match their rendering style, lighting, and material treatment, but do not copy their composition.

Dark fantasy town environment concept art, Diablo IV style, realistic painterly rendering with gritty material texture, low-key lighting with dramatic local light sources, atmospheric fog and smoke, desaturated palette.
FULL-BLEED scene: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders, no thick cartoon outlines, no flat cel shading.
Camera: about 50 degree top-down view with mild perspective. Single image, 16:10 aspect ratio, wide shot: buildings are small relative to the frame, mostly streets, plazas and surroundings.

Setting: a frontier outpost fortress, an L-shaped paved stone courtyard enclosed by thick stone walls on the north and west sides (walls continue outward as scenery), a gate exit at the south-east; a tall stone beacon tower with a fire brazier on top on the central axis; a fenced training yard with straw dummies and weapon racks.
Palette: overcast pre-dawn grey-blue sky light, rough grey-brown stone, dark oak brown, muted moss green; warm amber appears ONLY at fire sources (beacon brazier, forge fire, lit windows).
Materials: rough-cut grey stone, oak beams and planks, wooden shingle and thatch roofs, iron bands, linen banners, worn cobblestones with moss and puddles.
Architecture: thick walls, boxy and sturdy, slanted roofs, wooden balconies and ladders, restrained decoration.
Lighting: dim overcast pre-dawn, soft grey-blue ambient light, low-key; a light mist near the ground.
Buildings as in the blockout: blacksmith (anvil + chimney), alchemy workshop (big cauldron), guild barracks (weapon rack + banner), chapel (stained glass + altar), black market tent, bounty notice board; plus about 8 small ordinary houses.

Leave wide open walkways: at least three character-widths of clear floor between every two buildings and between buildings and the edge. Each building has a clear stone or wooden foundation and an open area in front of the door.
No characters, no text, no UI, no icons, no watermark, no long cast shadows (only soft contact shadow at building bases).
```

## 第 4 章　主圖（貼這段）

```
Use the attached images as references: the first image is a GREY BLOCKOUT for composition only (follow its layout; brown boxes are ordinary houses; the area outside the walkable ground is scenery such as volcanic rock and cliffs, NOT void). The other images are STYLE references: match their rendering style, lighting, and material treatment, but do not copy their composition.

Dark fantasy town environment concept art, Diablo IV style, realistic painterly rendering with gritty material texture, low-key lighting with dramatic local light sources, atmospheric fog and smoke, desaturated palette.
FULL-BLEED scene: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders, no thick cartoon outlines, no flat cel shading, NO flat uniform color areas: every rock surface has realistic fractured texture.
Camera: about 50 degree top-down view with mild perspective. Single image, 16:10 aspect ratio, wide shot: buildings are small relative to the frame, mostly streets, plazas and surroundings.

Setting: a dwarven volcanic heavy-industry fortress built on three terraced levels. A lava river fills the lower valley (not walkable; iron bridges cross it), the middle and upper terraces are connected by stone stairs and iron ladders, iron railings along cliff edges; a twin-headed dragon lava fountain as the landmark on the central axis; a circular cast-iron obsidian arena.
Palette: basalt black, ash grey, rust red, aged brass; lava orange ONLY at lava and forge fire, everything else pushed dark.
Materials: obsidian, fractured basalt columns, thick iron plates, rivets, gears, glowing lava with cooled crust.
Architecture: squat and heavy, trapezoid walls, huge chimneys and pipes, iron doors, gears.
Lighting: the lava is the main light source (orange upward light), smoky dim red sky, hard black shadows, orange rim light on wall faces toward the lava; embers and smoke in the air.
Buildings as in the blockout: dragon-breath forge with anvil, obsidian vault, war-merit iron stele, volcanic-ash rebirth altar, sulfur alchemy boiler house, lava hammer arena, smuggler arms tent, obsidian teleport gate; plus about 8 small ordinary houses.

Leave wide open walkways: at least three character-widths of clear floor between every two buildings and between buildings and the edge. Each building has a clear stone or iron foundation and an open area in front of the door.
No characters, no text, no UI, no icons, no watermark, no long cast shadows (only soft contact shadow at building bases).
```

---

## 第二張「地面圖」（建築換膚用；兩章各一張）

主圖滿意後，**不要重新生成**，在同一個對話裡上傳該主圖，貼這段（用編輯，不是重畫，這樣構圖才會一模一樣）：

```
Edit this image: keep the exact same composition, camera, ground, terrain, lighting, fog and style. Remove ALL buildings, houses, towers, tents, signs, fountains, machines, props and any glowing objects. Where each building stood, leave only an empty stone foundation plinth (flat paved platform) of the same footprint. Keep walls, cliffs, water, lava and bridges as scenery. Do not add anything new. No characters, no text, no watermark.
```

## 交給我之前（自己檢查）

```bash
python3 tools/town/style_check.py 你的主圖.png --sheet 並排圖.png
```

- 全部 PASS 才交給我；有項目不過就退回重畫（常見：第 1 章太亮→指令強調 dim / overcast / low-key；第 4 章太平→強調 fractured texture）。
- 並排圖要用眼睛看：放在遊戲現有的暗黑地圖旁邊不突兀才算過。

## 出圖後你要傳給我

1. 融合主圖（放大 ×2 後的 4096×2560，或原圖也行，我會統一縮放）
2. 地面圖（第二張）
3. 如果有哪一棟建築你想換造型，告訴我是哪棟，我之後單獨換膚

收到後我會：對齊佈局（建築、門、地形、碰撞）→ 切出每棟建築模組 → 跑完整回歸測試 → 上線。
