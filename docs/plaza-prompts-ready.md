# 王都廣場：已填好、可直接整段複製的提示詞（自動產生，請勿手改）

> 由 `python3 tools/town/plaza_prompts_gen.py` 從 `docs/plaza-prompts-gemini.md` 產生。**依序出：P0 → P1 → P2 → P3 → P4**；P0 通過檢查後，P1～P4 都要附上 P0 的成果。
> 風格參考圖轉檔指令見 `docs/plaza-prompts-gemini.md` 第 0 節（`refs/plaza/style_ch4.png`、`style_ch3.png`）。

## P0　中央蓋圖
附圖：`docs/town-ref/plaza_center_clean.png`、`refs/plaza/style_ch4.png`、`refs/plaza/style_ch3.png`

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

### P0 備案（還是偏卡通時：上傳第一版成果＋第 4 章主圖）

```
Repaint this image in the exact rendering style of the second image (a dark realistic action RPG environment, painterly matte painting). Keep the composition and every structure in the same place, EXCEPT: remove the central fissure, the raised circular platform, its balustrade and its stairs, and replace them with the same flat cobbled plaza floor, so the center is one huge, completely empty open floor. Change the rendering: remove all black outlines and cartoon shading; replace the large smooth floor slabs with dense small irregular cobblestones, cracks, ash dust, puddles and rubble; add soot, rubble, crates and chains at the base of every structure; darken the overall image to a low-key look (average brightness about 13 percent), lit by many small braziers, fires and lanterns instead of one central light. Keep at least 150 px of plain textured floor along every edge, and keep the roof of the council hall at least 100 px below the top edge.
```

## P0b　外擴（P0 建築被畫面邊切掉時用：上傳 P0 成果，不用其他附圖）
縮小到約 70% 放中央、外圍延伸、補完被切的屋頂與牆。**這張的成果才是 P1～P4 要附的「P0 成果」。**

```
Zoom out and extend this image. Keep the existing painting exactly as it is (same buildings, same objects, same lighting, same rendering, same colors), but shrink it to about 70 percent of its size and place it in the exact center of a new canvas with the same 16:10 aspect ratio. Fill the new border around it (about 15 percent of the width on the left and right, and 15 percent of the height at the top and bottom) by continuing the scene naturally outward: the same dense small cobblestones, cracks, soot, puddles and drifting ground fog, fading to deep dark only at the far corners.
Finish the parts of structures that were cut off by the original frame: the roofs of the council hall and the pillared hall at the top, the left part of the iron vault and its stacked crates, the right part of the forge and its pipes, the bottom of the market stall and its barrels, and the crates in the bottom-left corner.
Do NOT add any new building, structure, tower, statue, fountain, gate or character. The new border area is plain open cobbled floor only, with no objects, no walls and no strong glow. Do NOT change the position, size or look of anything already painted. No text, no UI, no outlines, no cartoon look, no bright glow.
```

## P1　NW 象限
附圖：`docs/town-ref/plaza_nw_clean.png`、**P0 的成果**、`refs/plaza/style_ch4.png`

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The oval light-grey area is open plaza floor; the dark brown area outside it is scenery (the colossal retaining wall and abyssal cliffs), NOT void; tall blue-grey boxes are chapter gates; small brown boxes are small pavilions. Image 2 is the center of the same plaza: copy its floor material, stone size, colors, grime level and lighting exactly. Image 3 is a STYLE reference from the same game: copy its rendering, not its composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows.

Setting: the outer ring of a vast abyssal capital plaza, the north-west (upper-left) quarter of the plaza. A huge oval of dark cobbled floor; at its edge a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers, beyond it abyssal cliffs and distant dark spires fading into mist (fills the frame, NOT void). Chapter gates stand along the rim of the plaza, each a freestanding gate about as tall as the Abyss Council Hall in image 2 (a little taller) with a swirling vertical portal surface, each casting a soft pool of its own colored light about 150 px radius on the floor:
- far left edge, middle height (about x=280, y=990 of this image): the Chapter 3 gate: gothic pointed arch of bone ribs and spires, black iron fence and tombstone motifs; light color ghostly blue fire #38BDF8 and bone white.
- upper left (about x=640, y=610 of this image): the Chapter 4 gate: squat trapezoid black basalt gate with riveted iron plates, brass gears and a chimney; light color lava orange #F97316.
- top, left of center (about x=1250, y=345 of this image): the Chapter 5 gate: baroque arch with spikes, gilded ornaments, skull reliefs and hanging chains; light color crimson #B91C3C with magenta rune light #E879F9 and gold.
Small open-air pavilions (each about half as wide as the Market of Worlds stall in image 2, dark canvas canopy, hanging lanterns, benches or stall counters) stand where the blockout shows brown boxes: two pavilions: top, about x=1560 y=440; left, about x=780 y=760.
The part of the image toward the center of the whole plaza (the area marked by the plain floor in the blockout) must be PLAIN open floor with the same dense cobblestone texture, no objects, no strong light, no walls, because another image will be blended over it.
IMPORTANT: along the image edges that touch another quadrant (the right edge and the bottom edge), the outer 250 px must be a wide, plain, open avenue of the same cobbled floor: no structures, no walls, no light pools, no strong glow.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange only at braziers and gate lights.
GROUNDING: every gate and pavilion is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface.
SCALE: exactly the same scale as image 2. A brazier, a door, a crate, a cobblestone and a human character must be the same size as in image 2. A gate is about as tall as the Abyss Council Hall in image 2.

Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

## P2　NE 象限
附圖：`docs/town-ref/plaza_ne_clean.png`、**P0 的成果**、`refs/plaza/style_ch4.png`

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The oval light-grey area is open plaza floor; the dark brown area outside it is scenery (the colossal retaining wall and abyssal cliffs), NOT void; tall blue-grey boxes are chapter gates; small brown boxes are small pavilions. Image 2 is the center of the same plaza: copy its floor material, stone size, colors, grime level and lighting exactly. Image 3 is a STYLE reference from the same game: copy its rendering, not its composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows.

Setting: the outer ring of a vast abyssal capital plaza, the north-east (upper-right) quarter of the plaza. A huge oval of dark cobbled floor; at its edge a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers, beyond it abyssal cliffs and distant dark spires fading into mist (fills the frame, NOT void). Chapter gates stand along the rim of the plaza, each a freestanding gate about as tall as the Abyss Council Hall in image 2 (a little taller) with a swirling vertical portal surface, each casting a soft pool of its own colored light about 150 px radius on the floor:
- upper right, near the top (about x=750, y=345 of this image): the Chapter 6 gate: ice crystal clusters with a carved viking dragon-prow wooden frame, rune stones and snow; light color ice blue-white #E0F2FE with aurora green #34D399.
- upper right (about x=1365, y=610 of this image): the Chapter 7 gate: arch woven from living tree roots and bamboo, vines, palm leaves and carved totems; light color toxic glowing green #86EFAC.
- far right edge, middle height (about x=1720, y=990 of this image): the Chapter 8 gate: dark grey-gold marble classical columns with brass pipes, lightning rods and electric arcs; light color electric yellow #FACC15 and sky blue #38BDF8.
Small open-air pavilions (each about half as wide as the Market of Worlds stall in image 2, dark canvas canopy, hanging lanterns, benches or stall counters) stand where the blockout shows brown boxes: two pavilions: top, about x=440 y=440; right, about x=1220 y=760.
The part of the image toward the center of the whole plaza (the area marked by the plain floor in the blockout) must be PLAIN open floor with the same dense cobblestone texture, no objects, no strong light, no walls, because another image will be blended over it.
IMPORTANT: along the image edges that touch another quadrant (the left edge and the bottom edge), the outer 250 px must be a wide, plain, open avenue of the same cobbled floor: no structures, no walls, no light pools, no strong glow.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange only at braziers and gate lights.
GROUNDING: every gate and pavilion is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface.
SCALE: exactly the same scale as image 2. A brazier, a door, a crate, a cobblestone and a human character must be the same size as in image 2. A gate is about as tall as the Abyss Council Hall in image 2.

Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

## P3　SW 象限
附圖：`docs/town-ref/plaza_sw_clean.png`、**P0 的成果**、`refs/plaza/style_ch4.png`

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The oval light-grey area is open plaza floor; the dark brown area outside it is scenery (the colossal retaining wall and abyssal cliffs), NOT void; tall blue-grey boxes are chapter gates; small brown boxes are small pavilions. Image 2 is the center of the same plaza: copy its floor material, stone size, colors, grime level and lighting exactly. Image 3 is a STYLE reference from the same game: copy its rendering, not its composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows.

Setting: the outer ring of a vast abyssal capital plaza, the south-west (lower-left) quarter of the plaza. A huge oval of dark cobbled floor; at its edge a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers, beyond it abyssal cliffs and distant dark spires fading into mist (fills the frame, NOT void). Chapter gates stand along the rim of the plaza, each a freestanding gate about as tall as the Abyss Council Hall in image 2 (a little taller) with a swirling vertical portal surface, each casting a soft pool of its own colored light about 150 px radius on the floor:
- left (about x=460, y=525 of this image): the Chapter 2 gate: wet rock arch with giant mushroom caps growing on top, copper pipes and steam valves; light color glowing teal-green #34D399 with violet #A855F7 accents.
- bottom, left of center (about x=1110, y=940 of this image): the Chapter 1 gate: coarse-cut grey stone arch with oak beams, iron bands and a linen banner, an iron fire brazier on top; light color warm amber #F59E0B.
Small open-air pavilions (each about half as wide as the Market of Worlds stall in image 2, dark canvas canopy, hanging lanterns, benches or stall counters) stand where the blockout shows brown boxes: two pavilions: left, about x=780 y=490; bottom, about x=1500 y=810.
The part of the image toward the center of the whole plaza (the area marked by the plain floor in the blockout) must be PLAIN open floor with the same dense cobblestone texture, no objects, no strong light, no walls, because another image will be blended over it.
IMPORTANT: along the image edges that touch another quadrant (the right edge and the top edge; the middle of the right edge is the wide arrival avenue and must be plain open cobbled floor, without any dais, circle or rune), the outer 250 px must be a wide, plain, open avenue of the same cobbled floor: no structures, no walls, no light pools, no strong glow.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange only at braziers and gate lights.
GROUNDING: every gate and pavilion is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface.
SCALE: exactly the same scale as image 2. A brazier, a door, a crate, a cobblestone and a human character must be the same size as in image 2. A gate is about as tall as the Abyss Council Hall in image 2.

Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

## P4　SE 象限
附圖：`docs/town-ref/plaza_se_clean.png`、**P0 的成果**、`refs/plaza/style_ch4.png`

```
Use the attached images as references. Image 1 is a GREY BLOCKOUT used ONLY for the positions and sizes of things: ignore its isometric box style, do not draw boxes or isometric cubes. The oval light-grey area is open plaza floor; the dark brown area outside it is scenery (the colossal retaining wall and abyssal cliffs), NOT void; tall blue-grey boxes are chapter gates; small brown boxes are small pavilions. Image 2 is the center of the same plaza: copy its floor material, stone size, colors, grime level and lighting exactly. Image 3 is a STYLE reference from the same game: copy its rendering, not its composition.

Photographic-quality dark fantasy environment concept art, painted like a screenshot of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, a vector illustration, a mobile-game asset or an isometric asset sheet: NO black ink outlines, NO cel shading, NO smooth clean gradients, NO flat color areas; show visible brush grain, noise, dirt and subtle color variation everywhere.
Camera: about 50 degree top-down view with real perspective (vertical lines converge slightly), NOT strict isometric, NOT orthographic. Single image, 16:10 aspect ratio, wide shot.
FULL-BLEED: the ground fills the entire frame, no floating platform, no diorama or miniature look, no black void borders.
Overall darkness: low-key, average brightness about 12 to 15 percent, deep shadows.

Setting: the outer ring of a vast abyssal capital plaza, the south-east (lower-right) quarter of the plaza. A huge oval of dark cobbled floor; at its edge a colossal curved black-iron and obsidian retaining wall with buttresses, arcades and braziers, beyond it abyssal cliffs and distant dark spires fading into mist (fills the frame, NOT void). Chapter gates stand along the rim of the plaza, each a freestanding gate about as tall as the Abyss Council Hall in image 2 (a little taller) with a swirling vertical portal surface, each casting a soft pool of its own colored light about 150 px radius on the floor:
- right (about x=1540, y=525 of this image): the Chapter 9 gate: ivory marble round arch with a rose window, wine-red candles, rose vines and gold trim; light color warm candlelight gold, wine red #7F1D1D and rose pink #E8A0A8.
- bottom, right of center (about x=890, y=940 of this image): the Chapter 10 gate: floating star-ring arch with crystal spires and constellation engravings; light color violet #7C3AED and gold #FDE047 starlight.
Small open-air pavilions (each about half as wide as the Market of Worlds stall in image 2, dark canvas canopy, hanging lanterns, benches or stall counters) stand where the blockout shows brown boxes: two pavilions: right, about x=1220 y=490; bottom, about x=500 y=810.
The part of the image toward the center of the whole plaza (the area marked by the plain floor in the blockout) must be PLAIN open floor with the same dense cobblestone texture, no objects, no strong light, no walls, because another image will be blended over it.
IMPORTANT: along the image edges that touch another quadrant (the left edge and the top edge; the middle of the left edge is the wide arrival avenue and must be plain open cobbled floor, without any dais, circle or rune), the outer 250 px must be a wide, plain, open avenue of the same cobbled floor: no structures, no walls, no light pools, no strong glow.

FLOOR (very important): the whole floor is covered with dense, small, irregular cobblestones and cracked flagstones in dark slate-blue-grey, each stone only about one third to one half of a standing character's height wide, every stone with its own tone, chips and wear; ash dust and soot in the seams; cracks; shallow puddles of black water; scattered rubble, drifts of bone-ash, scorch marks and worn footpaths. The texture is rich and varied EVERYWHERE: no large smooth slab and no clean flat area anywhere. The floor is never white, never gold, never bright. Palette: obsidian black-blue #12141C, slate #2A2F3B, cold steel grey #4A5262; ember orange only at braziers and gate lights.
GROUNDING: every gate and pavilion is dirty and weathered and sits IN the ground: soot, dirt, rubble, spilled ash, broken stones, chains, crates and barrels at its base, and a dark contact shadow (ambient occlusion). Nothing looks clean, new, or placed on top of a clean surface.
SCALE: exactly the same scale as image 2. A brazier, a door, a crate, a cobblestone and a human character must be the same size as in image 2. A gate is about as tall as the Abyss Council Hall in image 2.

Leave wide open walkways: at least three character-widths of clear floor between any two structures. Each structure has a clear stone foundation and an open area in front of its door; doors face the bottom of the image.
No characters, no text, no letters, no UI, no icons, no glowing round markers on the floor, no watermark, no long cast shadows (only soft contact shadow at the base of structures).
```

## 接縫補強（選用）
把相鄰兩張已完成的圖各取 300px 寬的邊緣拼成一張、中間留空，上傳後貼：

```
Continue and complete this painting: fill the empty middle band so that the floor, lighting, fog and materials flow seamlessly between the two sides. Keep both sides exactly as they are. Plain open cobbled avenue, no objects, no text.
```
