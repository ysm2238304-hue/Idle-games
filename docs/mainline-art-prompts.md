# 主線任務美術：清單與 Gemini 提示詞（規劃，尚未出圖）

> 對應：`docs/mainline-worldview-plan.md`（人物與場景設定）、`docs/mainline-architecture.md`（用在哪裡）。
> 風格：與全遊戲同一調性——**暗黑寫實、低調光、沒有黑描邊、沒有卡通平塗**（見 `docs/town-style-bible.md` 第零節）。
> 格式沿用 `docs/plaza-prompts-ready.md`：每張一段可整段複製的英文提示詞，開頭兩段是**共用前言**，貼在每張提示詞最前面。

## 0. 使用方法

> ⚠️ **外觀以現有 NPC 定稿為準**（`art/npc_raw/plaza/`、`art/npc_raw/chN/` 已經是遊戲裡的 NPC）：引路人＝黑髮少年；議事官＝女、單片眼鏡；輪迴祭司＝女、蒙眼＋橘色光環；星門領航員＝男、兜帽＋星空披風；第 1 章見證者＝哈特（鬍鬚中年老兵）。
> **第 2～10 章見證者已逐一對照既有 NPC 原圖定案**（ch2 smuggler、ch3 chronicler、ch4 forgemaster、ch5 contractor、ch6 shaman、ch7 witchdoctor、ch8 engineer、ch9 nun、ch10 scholar），名字與性別已隨定稿調整。第 10 章尼奧＝引路人的臉（少年，三百年沒變老）。

1. **每一張提示詞 = 〔共用前言 A 或 B 或 C〕＋〔該張專屬段落〕**。共用前言在第 1 節，複製貼上即可。
2. **一定要附參考圖**（Gemini 才會抓到同一個畫風與同一個角色）：
   - 立繪：附該角色既有的 NPC 原圖（`art/npc_raw/plaza/<角色>_front.png`、`art/npc_raw/chN/…`），提示詞裡寫「保持同樣的臉、服裝、配色」。
   - 章節相關的圖：另附該章主城主圖 `assets/towns/new/chN/master.webp`（只學色盤與光線，不學構圖）。
3. **綠幕**：立繪一律出在純綠背景（`#00FF00`），後處理用既有的 `key_out(…, 'green')` 去背（與 NPC 圖同一條線）。標題卡、揭露圖是全幅畫面，不去背。
4. **同一章的圖一起出**（見證者、錨守揭露、標題卡），一次附同一組參考圖，色調才會一致。
5. 出完圖放 `art/story/<檔名>.png`（原圖，不進遊戲）→ 轉 webp 放 `assets/story/`。**檔名固定**（程式用 key 找圖）。

## 1. 共用前言（每張都要貼在最前面）

### 前言 A：立繪（對話框頭像）
```
Use the attached image(s) as references. Image 1 shows this character's existing in-game look: KEEP the same face shape, hair, costume design, materials and color scheme, but repaint it as a detailed half-body portrait. The remaining images are STYLE references from the same game: copy only the painting style, lighting and material rendering, not their composition.

Photographic-quality dark fantasy character portrait, painted like concept art of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, chibi, vector illustration or mobile-game asset: NO black ink outlines, NO cel shading, NO smooth clean gradients; visible brush grain, skin pores, fabric weave, metal scratches, dirt and subtle color variation.
Framing: half-body (head to waist), the character faces slightly to the right (three-quarter view), neutral standing pose, hands relaxed or holding one signature prop. 3:4 portrait aspect ratio, the head is in the upper third of the frame with a little space above it.
Lighting: low-key. One warm key light from the upper left, a faint cool rim light from the right, deep soft shadows. Expression is restrained: dark fantasy characters rarely smile.
Background: a perfectly flat solid chroma-key green (#00FF00) with no gradient, no shadow on the background, no floor line, no glow spilling onto it. Keep hair, cloth edges and props crisp against the green. No green anywhere on the character itself.
No text, no letters, no UI, no watermark, no frame, no signature.
```

### 前言 B：全幅畫面（標題卡、首領揭露、地圖）
```
Use the attached image(s) as STYLE references from the same game: copy the painting style, color palette, lighting and material rendering, not the composition.

Cinematic dark fantasy key art, painted like a screenshot-quality matte painting for a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, vector illustration, isometric asset sheet or mobile-game asset: NO black ink outlines, NO cel shading, NO flat color areas; visible brush grain, atmospheric haze, dirt, soot and subtle color variation.
16:9 wide aspect ratio. Low-key lighting: overall dark (average brightness about 15 percent), with one strong motivated light source and a few small warm or colored accents; deep shadows, volumetric fog, drifting particles.
Composition: a clear focal point in the center-left or center-right third, the rest of the image calm enough that a title can be placed over the lower third later. Leave the bottom 25 percent of the image visually quiet.
No text, no letters, no numbers, no UI, no logo, no watermark, no frame, no border.
```

### 前言 C：UI 小圖（印章、圖示）
```
Dark fantasy game UI icon, painted in the style of a dark realistic action RPG (Diablo IV, Path of Exile): aged gold and dark iron, engraved details, slight wear and soot, soft inner shadow. NOT flat vector, NOT cartoon, NO black ink outline, NOT glossy plastic.
Single object centered on a perfectly flat solid chroma-key green (#00FF00) background with no shadow on the background and no green on the object. Square 1:1, the object fills about 80 percent of the frame. No text, no letters, no numbers, no watermark.
```

---

## 2. 優先序與清單

| 級 | 內容 | 張數 | 何時需要 |
|---|---|---|---|
| **P0** | 引路人、議事官、哈特的立繪；督軍揭露；序章與第 1 章標題卡 | 6 | M1（沒有它們功能也能上線，用 NPC 圖集裁切當備案） |
| **P1** | 輪迴祭司、星門領航員立繪；各章見證者立繪（第 2～10 章）；各章錨守揭露（第 2～10 章）；賽勒斯兩版、終星揭露 | 2＋9＋9＋3 = 23 | 隨章節進度（M2、M3） |
| **P2** | 章節標題卡（第 2～10 章、終章、回聲）；世界地圖；UI 套組（章節印章 10、任務圖示 4、日誌背景 1） | 11＋1＋15 = 27 | M2～M5 |
| **P3** | 傳說碎片插圖 30 張（512×512） | 30 | M5 之後，可分批 |

**檔名與尺寸**

| 類 | 檔名 | 出圖尺寸 | 遊戲內尺寸 |
|---|---|---|---|
| 立繪 | `story_portrait_<npc>.png` | 768×1024（綠幕） | 對話框 160×220（縮小後仍清楚） |
| 錨守揭露 | `story_reveal_ch<N>.png` | 1920×1080 | 全螢幕 |
| 標題卡 | `story_card_<prologue｜chN｜finale｜echo>.png` | 1920×1080 | 全螢幕 |
| 地圖 | `story_map_ring.png` | 2048×1280 | 日誌／世界之書背景 |
| 印章 | `story_stamp_ch<N>.png` | 256×256（綠幕） | 64×64 |
| 圖示 | `story_icon_<main｜class｜echo｜lore>.png` | 256×256（綠幕） | 32×32 |
| 碎片 | `story_frag_<id>.png` | 512×512 | 120×120 縮圖 |

---

## 3. P0：M1 必要的六張

### 3.1 引路人（`story_portrait_herald`）
> **外觀以定稿為準**（`art/npc_raw/plaza/herald_front.png`）：一位**黑色凌亂短髮的少年**（約 16～18 歲），淺灰色短披肩外套，領口與袖口深藍灰滾邊，胸前橘色閃電圓徽，交叉皮帶與棕色郵差包，腰間鐵製工具袋，左手持掛著橘色提燈的長杖，右手拿著一卷地圖。表情溫和、微微帶笑。
附圖：`herald_front.png`（Image 1）、`herald_side_ref.png`、`assets/towns/new/plaza/master.webp`（風格）
```
〔前言 A〕
Character: "the Herald", a young guide, a slim teenage boy of about sixteen to eighteen. KEEP exactly the face, hair and costume of Image 1: messy short black hair, calm friendly eyes and a faint gentle smile; a light grey short-caped tunic with blue-grey trim and a high collar, a round orange lightning emblem on the chest, crossed leather straps, a brown satchel, an iron tool pouch at the belt. In his left hand a long wooden staff with a small hooded lantern glowing warm orange; in his right a rolled map. Do NOT make him older, do NOT add a beard, scars or a different coat.
Expression: steady and kind, a little too calm for his age, as if he has done this many times before.
Color: light grey and blue-grey cloth, brown leather, the orange lantern and emblem are the only bright accents.
```

### 3.2 議事官（`story_portrait_steward`）
> **定稿**（`steward_front.png`）：**女性**，約 40 歲，黑髮盤成髮髻，**右眼戴單片眼鏡**，表情冷峻；黑色高領長外套，橘色盤扣，肩帶與皮帶，胸前橘色閃電徽章；左手夾著金屬包角的厚帳冊，右手持一支黑色羽毛筆。
附圖：`steward_front.png`（Image 1）、`assets/towns/new/plaza/master.webp`
```
〔前言 A〕
Character: "the Council Steward", a stern woman of about forty. KEEP exactly the face and costume of Image 1: dark hair in a tight bun, a monocle over one eye, a cold, composed expression with thin pressed lips; a black high-collared long coat with orange frog-button closures, leather shoulder straps and belt, a round orange lightning badge on the chest. She holds a thick ledger with metal-cornered cover against her side in one arm and a black feather quill in the other hand. Do NOT change her gender, age or coat.
Expression: precise, calm, slightly too composed, as if reading from a script she did not write.
Color: charcoal black coat, orange buttons and badge as the only warm accents, brown leather, cream ledger edges.
```

### 3.3 哈特·晨哨（`story_portrait_hart`，第 1 章見證者）
> **定稿**（`art/npc_raw/ch1/guard_*.png`）：**中年男性**，戴鉚釘鐵盔與鎖子甲頭巾，留短鬍，臉上有風霜；棕色皮甲、肩甲與護臂，暗橄欖綠破舊披風，背著圓木盾，手持長矛。
附圖：`art/npc_raw/ch1/guard_side_ref.png`（Image 1）、`assets/towns/new/ch1/master.webp`
```
〔前言 A〕
Character: "Hart Dawnwatch", the old sergeant of a frontier outpost, a weathered man of about fifty. KEEP exactly the face and gear of Image 1: a riveted iron helmet with nose guard over a mail coif, a short grizzled beard, tired steady eyes with deep lines; brown leather cuirass with riveted shoulder plates and bracers, a torn dark olive cloak, a round wooden shield on his back, a long spear held upright at his side. Do NOT make him young or female. Expression: exhausted determination, the look of the last man still answering the horn.
Color: leather brown, olive green, dull iron; amber only from a small ember pot hung at his belt.
```

### 3.4 邊境督軍勞倫·霍克：揭露圖（`story_reveal_ch1`）
> **定稿**（`assets/monsters/atlas_ch1`：`ch1_warlord`）：**暗紅色黑鐵全身重甲**的劍士，戴全罩頭盔，雙手把一把**巨大的厚重大劍**扛在肩上，甲縫透出暗紅腐化光。（**不是**披苔綠斗篷的灰鋼騎士。）
附圖：怪物圖（裁出 `mob_ch1_warlord_walk_0`，Image 1）、`assets/towns/new/ch1/master.webp`（色盤與光線）
```
〔前言 B〕
Scene: the final reveal of the corrupted frontier warlord Laurent Hawke. Image 1 is the in-game monster: KEEP his design: a tall figure in dark crimson-black full plate armor with a closed helm, carrying an enormous heavy slab sword on his shoulder with both hands, faint red corruption light leaking through the armor seams. He stands alone at the top of a ruined stone beacon tower in the cold grey pre-dawn, the iron brazier beside him cold and unlit, thin amber line on the horizon, dying embers drifting up. Below, an empty frontier fortress in fog.
Mood: tragic, not monstrous: a loyal soldier who burned himself out keeping a light alive for three hundred years. Subject center-right, quiet fog in the lower third.
Palette: dark crimson-black armor, stone grey-brown #8B7B6B, cold blue-grey sky, a single thin amber #F59E0B line on the horizon.
```

### 3.5 標題卡：序章「環都的第一天」（`story_card_prologue`）
附圖：`assets/towns/new/plaza/master.webp`
```
〔前言 B〕
Scene: the royal plaza seen from its edge at night: a vast ring-shaped plaza of dark cobblestone, ten tall gates standing around the rim like teeth, small warm brazier lights around the buildings. The center of the plaza is a huge, completely empty round floor, bare dark stone with a single faint circular worn track in it, like an empty seat waiting for someone; it is the visual focus. A tiny lone figure with a lantern stands far away at the center-left edge, giving the scale. Storm-grey violet sky, low fog hugging the stones, a few embers. Quiet, expectant and slightly ominous.
Palette: dark slate blue-grey stone, warm amber brazier points, cold violet-grey sky, a very faint pale glow in the empty center.
```

### 3.6 標題卡：第 1 章「曙光哨站堡壘」（`story_card_ch1`）
附圖：`assets/towns/new/ch1/master.webp`
```
〔前言 B〕
Scene: a frontier stone fortress on a grey moor just before dawn, seen from the approach road. A tall stone beacon tower rises at the right, its iron brazier cold and dark, a thin line of smoke still rising from it. Thick rough grey stone walls, oak-timber roofs, torn moss-green banners hanging motionless, a narrow muddy road with wolf tracks leading to a half-open gate. Faint amber on the horizon, the rest of the sky a cold grey-blue; fog on the ground, a few crows. Feels abandoned but not destroyed: as if everyone just stopped answering.
Palette: stone grey-brown #8B7B6B, oak brown #6B4A2B, moss green #5E7A3A, a single thin dawn amber #F59E0B line.
```

---

## 4. P1：常駐角色與各章人物

> **角色外觀一律以 `art/npc_raw/` 的定稿圖為準（它們已經是遊戲裡的 NPC）；本文件提示詞若與定稿不同，以定稿為準。** 每張＝前言 A（立繪）或 B（揭露）＋下面的專屬段落。附圖：該角色既有 NPC 原圖（若有）＋該章主圖。

### 4.1 常駐角色（立繪，前言 A）

**輪迴祭司**（`story_portrait_seer`；附 `art/npc_raw/plaza/seer_front.png`）
> **定稿**：**女性**，頭罩下**用灰布蒙住雙眼**，頭後有一圈**細橘色光環**；灰白色長袍藍灰滾邊，破舊下擺，胸前橘色破裂太陽圖騰，寬皮腰帶；左手持頂端有沙漏的長杖，腰間再掛一個小沙漏。
```
Character: "the Reincarnation Priest", a woman. KEEP exactly Image 1: a grey cloth blindfold over both eyes under a grey hood, a thin orange halo ring behind the head, a worn grey-white robe with blue-grey trim and tattered hem, a cracked orange sun emblem on the chest, wide leather belt, a long staff topped with an hourglass in one hand and a small hourglass hanging at the waist. Face calm and quietly sorrowful (the eyes stay covered). Do NOT remove the blindfold, do NOT change gender or robe color. Palette: ash grey-white, blue-grey trim, orange halo and emblem as the only bright accents.
```
**星門領航員**（`story_portrait_navigator`；附 `art/npc_raw/plaza/navigator_front.png`）
> **定稿**：**男性**，頭戴深灰**兜帽**、面容半隱；灰黑破舊披風，**內裡是繁星紫色夜空**；藍灰鉚釘胸甲與護臂，胸前橘色閃電徽章與銅製羅盤項鍊；手持頂端為銅製星盤（渾天儀）的長杖。
```
Character: "the Star-Gate Navigator", a man. KEEP exactly Image 1: a deep grey hood shading the upper face, a worn grey-black cloak whose lining is a purple starry night sky, blue-grey riveted breastplate and bracer, a brass compass medallion on a chain, an orange lightning emblem, many leather belts and pouches, and a long staff topped with a brass armillary sphere. Expression: quiet, reserved, observant, trustworthy. Do NOT make him female, do NOT remove the hood. Palette: ash grey, blue-grey steel, brass, starry violet lining as the main accent.
```
**空座王賽勒斯·曙環：影子版**（`story_portrait_cyrus_shadow`；無既有圖，不附 Image 1）
```
Character: "King Cyrus Dawnring", seen only as a silhouette: a tall crowned figure in a heavy long cloak, seen from the front, but his face and body are almost entirely a dark void with faint pale-gold outlines of an ancient ornate crown and cloak edges. Two faint pale-gold points of light where the eyes would be. A faint ring-shaped halo of dust floats behind his head. He stands very still, arms at his sides, as if waiting. Palette: near-black, pale ash gold, a hint of cold violet.
(Note: on the green background this figure must stay dark with crisp pale-gold edges so that keying works.)
```
**空座王賽勒斯·曙環：揭露版**（`story_portrait_cyrus`；附上一張當 Image 1）
```
Same character and same crown and cloak as Image 1, but now revealed: an old, kind, extremely tired man in his sixties, face drawn, grey beard, deep lines, eyes warm and ancient and full of apology. The cloak is the same heavy dark cloak with a worn gold ring-shaped clasp. A faint pale-gold ring of light floats behind his head like a halo made of dust. Expression: gentle, regretful, the face of a man who has been waiting for three hundred years to say sorry. Palette: aged gold, ash grey, cream skin, deep shadow.
```

### 4.2 各章見證者（立繪，前言 A；各章附該章主圖與既有 NPC 原圖）

| 章 | 檔名 | 角色專屬段落 |
|---|---|---|
| 2 | `story_portrait_chip` | **附 `art/npc_raw/ch2/smuggler_side_ref.png`**。"Chip", a goblin broker. KEEP exactly Image 1: a hunched goblin with olive-grey leathery skin, a deep dark hood shadowing the face, a huge patched rucksack stuffed with rusty tools and a rolled blanket, two heavy cloth sacks tied at the sides, small mushrooms growing from the pack, torn grey-brown rags, bandaged hands and bare clawed feet. Face mostly in shadow with a sly glint; seen in three-quarter view. Palette: deep brown-purple #2A1F2E, grey-olive rags, rust, faint teal glow from the mushrooms. |
| 3 | `story_portrait_mathilda` | **附 `art/npc_raw/ch3/chronicler_side_ref.png`**。"Mathilda", the Night Watch record-keeper, now a skeleton. KEEP exactly Image 1: a skeleton in a tattered teal-grey hooded robe, a glowing cyan quill in one hand and a long parchment scroll in the other, bundles of scrolls and a book hanging at the belt. No flesh, no nun habit. Gentle, patient posture. Palette: midnight indigo, bone white, ghost-cyan #38BDF8 glow from the quill. |
| 4 | `story_portrait_bron` | **附 `art/npc_raw/ch4/forgemaster_side_ref.png`**。"Bron Anvil", the dwarf forge-master. KEEP exactly Image 1: a broad stout dwarf with a flaming spiked crown (real fire on top), a braided dark beard with glowing lava veins, heavy brass-and-black-basalt plate armor with orange lava cracks, large tongs in his hand. Grim, direct stare. Palette: basalt black #1C1917, lava orange #F97316, brass #B45309. |
| 5 | `story_portrait_izak` | **附 `art/npc_raw/ch5/contractor_side_ref.png`**。"Izak", a defected demon clerk, male. KEEP exactly Image 1: grey-violet skin, long curved black horns, pointed ears, a stern narrow face, a high-collared black coat with gold filigree and crimson lining, pauldrons, a scroll sealed with black wax that burns at the edges but never turns to ash. Tense, wary eyes. Palette: crimson #B91C3C, obsidian #0F0A14, gold #D4A017, ember orange glow from the scroll. |
| 6 | `story_portrait_sigvar` | **附 `art/npc_raw/ch6/shaman_side_ref.png`**。"Sigvar", an elderly Norse shaman, male. KEEP exactly Image 1: a wolf-pelt hood with the wolf head on top, a long white braided beard, frost-covered fur mantle, rune-engraved bracers, bone and claw necklaces, a twisted wooden staff topped with a pale blue ice crystal. Calm, singing-quiet expression. Palette: ice blue-white #E0F2FE, wolf grey, aurora-cyan crystal glow. |
| 7 | `story_portrait_aruwa` | **附 `art/npc_raw/ch7/witchdoctor_side_ref.png`**。"Aruwa", a swamp-tribe witch doctor. KEEP exactly Image 1: a tall feather headdress with an animal skull, a carved green wooden mask hiding the face (do NOT show a face), bone necklaces, a mossy fur cloak and moss-green rags, bare chest with painted wear, a staff topped with a horned skull. Palette: moss green #2F7D3A, swamp green #1F4D3A, bone, clay red accents. |
| 8 | `story_portrait_oren` | **附 `art/npc_raw/ch8/engineer_side_ref.png`**。"Dr. Oren", chief engineer of the sky-city, male. KEEP exactly Image 1: tousled grey hair, brass goggles on the forehead, a lined, tired but eager face, a long brown leather coat with a high collar, one white-and-gold plate pauldron and bracer, a copper-pipe steam backpack with a gear and a small blue-green arc of electricity, a brass measuring tool in one hand and a rolled blue blueprint in the other. Palette: leather brown, white-gold #F5F1E6, brass #C9A227, arc blue-white. |
| 9 | `story_portrait_margaret` | **附 `art/npc_raw/ch9/nun_side_ref.png`**。"Mother Margaret", the abbess (she looks about thirty-five but is a hundred and ten). KEEP exactly Image 1: a red-and-gold hooded habit over a white gown with gold embroidered trim, worn and stained at the hem, a rosary of beads with a cross, a wicker basket of red and white roses in her hands. Serene, kind, unsettling in her calm. Palette: wine red #7F1D1D, ivory #F3EDE2, gold #D4A94A, rose red and white. |
| 10 | `story_portrait_neo` | **附 `art/npc_raw/ch10/scholar_side_ref.png`（服裝）與 `art/npc_raw/plaza/herald_front.png`（臉）**。"Neo", a stargazer. KEEP the costume of the scholar reference: a deep-indigo constellation-patterned hooded robe with gold trim, a satchel with scrolls, a small brass armillary sphere floating above his open palm. **But the hood is pulled back and the face is the Herald's face from the second image: the same young teenage boy, messy black hair, calm eyes, NOT older.** Add a very small orange lightning emblem on the chest as the tell. (Lore: the first Returner never aged.) Warm, patient expression with a hint of old guilt. Palette: night indigo #0F0A2E, star purple #7C3AED, gold #FDE047. |

### 4.3 各章錨守揭露圖（前言 B；附該章主圖＋該章首領怪物圖）

> **外觀已對照 `assets/monsters/` 的首領怪物圖**（裁出該首領的 `mob_<id>_walk_0` 當 Image 1，提示詞要求保留牠的造型，只放大成全幅場景）。統一構圖：**錨守本人是悲劇的中心**，周圍是他守護了三百年的東西；畫面下方 25% 留空放標題。

| 章 | 檔名 | 場景專屬段落 |
|---|---|---|
| 2 | `story_reveal_ch2` | **附 `ch2_chieftain` 怪物圖（Image 1）**。KEEP his design: a heavily built green-skinned orc-goblin chieftain wearing a horned beast-skull helmet, spiked dark iron armor, a huge notched cleaver. Place him on a throne made of stacked brass-bound ledgers and heaps of glowing crystal shards in a vast underground mushroom cavern market, one hand clutching a leaking sack of glowing soul-crystal shards. Teal bioluminescent river below, hundreds of tiny goblin stalls blurred behind. Tragic-comic: the king of a market that never closes. Palette: brown-purple #2A1F2E, teal #34D399, mushroom purple #A855F7. |
| 3 | `story_reveal_ch3` | **附 `ch3_lord` 怪物圖**。KEEP: a skeleton king with a tall spiked crown, a tattered purple cape, dark bone armor, a huge greatsword with glowing cyan runes. He stands guard in an endless gothic cathedral crypt, an enormous open ledger floating beside him with names slowly vanishing from its pages, ghost-blue flames in the sconces, a thousand empty candle stands. A lone sentinel who never sleeps. Palette: midnight indigo #1B2340, bone white, ghost-cyan #38BDF8, purple cape accent. |
| 4 | `story_reveal_ch4` | **附 `ch4_ifrit` 怪物圖**。KEEP: a muscular efreet with curved horns, a burning beard and hair of living flame, orange-gold plate armor, a flaming scimitar and a trail of fire. He is chained into the heart of a colossal dwarven forge that is also a giant ring-shaped machine of gears with an empty circular socket visible behind him; lava rivers, glowing chains, sparks. Overloaded and straining, one hand reaching out of the chains. Palette: basalt black #1C1917, lava orange #F97316, rust red #9A3412, brass #B45309. |
| 5 | `story_reveal_ch5` | **附 `ch5_archfiend` 怪物圖**。KEEP: a winged horned demon with dark crimson skin, large bat-like wings, black-purple armor and a dark violet orb held in one hand (slender, a little youthful). Seated on a ruined baroque blood-court throne under a cracked chandelier, a long scroll with its last line scratched out in black ink across her knees. Crimson light, floating embers, a faint violet glow from the orb. Regal, proud, ashamed. Palette: crimson #B91C3C, obsidian #0F0A14, gold #D4A017, violet #E879F9. |
| 6 | `story_reveal_ch6` | **附 `ch6_titan` 怪物圖**。KEEP: a frost giant in jagged blue ice-crystal armor, a horned Viking helm, a braided beard, a frost battle-axe. Frozen solid mid-stride inside a great pillar of blue ice at the heart of a Norse ice fortress, one hand raised in a gesture of "stop" toward the viewer. Green aurora ribbons across a black-blue sky, cracks of pale light running through the ice. Silent, protective, immense. Palette: ice blue-white #E0F2FE, aurora green #34D399, deep sea blue #0C4A6E. |
| 7 | `story_reveal_ch7` | **附 `ch7_hydra` 怪物圖**。KEEP: a green swamp hydra with several serpent heads (three large heads prominent, more necks disappearing under the water: the "nine heads" of legend), purple glowing veins, scales slick with toxic slime. Rising out of a glowing toxic swamp among giant tree-top stilt houses, rope bridges and tribal lanterns in the canopy, fireflies. Ancient, maternal, overgrown. Palette: moss green #2F7D3A, swamp green #1F4D3A, toxic glow #86EFAC, purple veins. |
| 8 | `story_reveal_ch8` | **附 `ch8_titan` 怪物圖**。KEEP: an armored thunder titan in dark blue-and-gold plate with glowing blue lightning cracks, a crowned horned helm, a giant hammer crackling with lightning on his shoulder. Standing on the edge of a floating sky-city platform in a storm, arcs of lightning leaping between lightning rods, cloud sea far below. A tool that became a god and does not know how to stop. Palette: white-gold marble #F5F1E6, brass #C9A227, arc yellow #FACC15, storm blue-slate. |
| 9 | `story_reveal_ch9` | **附 `ch9_lord` 怪物圖**。KEEP: a pale vampire lord with wild black hair, glowing red eyes, a small red-and-black crown, large bat wings and a high-collared crimson-black cape, clawed hands. In a candlelit marble cloister at night beside a blood-red fountain, a black rose vine climbing the marble columns, rose petals drifting. He looks at the viewer with tired, grateful, ancient eyes: a volunteer who stayed too long. Palette: ivory marble #F3EDE2, wine red #7F1D1D, rose pink #E8A0A8, gold candle light. |
| 10 | `story_reveal_ch10` | **附 `ch10_titan` 怪物圖**。KEEP: a titan in ornate gold-and-indigo armor with a horned crown helm, huge wings made of a living galaxy of stars and violet nebula, a long sword with a starry blade. Hovering over an enormous glowing orrery in a violet-indigo starfield, behind him a circular empty seat-shaped black emptiness at the center of the orrery ("The Last Star": hunger, not evil). A tiny lone figure (the player's silhouette) at the bottom center. Palette: deep indigo #0F0A2E, star-disc purple #7C3AED, gold #FDE047, star white. |

---

## 5. P2：標題卡、地圖、UI 套組

### 5.1 章節標題卡 2～10 章（前言 B；附該章主圖）
每章同一格式：**該章主城的全景遠眺，黎明／黃昏／夜晚各有不同，焦點是「該章最特別的東西」，下方留白放章名**。

| 章 | 檔名 | 焦點 |
|---|---|---|
| 2 | `story_card_ch2` | Vast underground mushroom cavern, a bioluminescent teal river, hundreds of tiny market lanterns and stalls, giant glowing mushroom caps like umbrellas, copper pipes and steam. |
| 3 | `story_card_ch3` | An endless gothic cathedral graveyard under a pale moon, tall cold-blue candle flames, rows of weathered tombstones into fog, one lit window in the cathedral. |
| 4 | `story_card_ch4` | A volcanic dwarven fortress carved into a basalt cliff, rivers of lava, giant chimneys and gears, one enormous ring-shaped machine with an empty socket glowing in the center. |
| 5 | `story_card_ch5` | A baroque blood-court palace of black stone and gold, symmetrical crimson halls, crystal chandeliers, violet magic circles on the floor, towering red banners. |
| 6 | `story_card_ch6` | A Norse longhouse village and an ice fortress under a green aurora in a black-blue polar night, smoke from chimneys, a frozen fjord. |
| 7 | `story_card_ch7` | A swamp archipelago of stilt tree-houses connected by rope bridges, toxic glowing waterfalls, fireflies, mist, giant roots. |
| 8 | `story_card_ch8` | A floating sky-city of white-gold marble and brass in a thunderstorm, lightning rods firing arcs, cloud sea below. |
| 9 | `story_card_ch9` | A Renaissance marble monastery cloister at night, candles in every arch, stained glass light, a garden of dark red roses. |
| 10 | `story_card_ch10` | A floating sanctuary shaped like a giant orrery in a violet-indigo starfield, golden rings turning, a circular empty seat in the center. |
| 終章 | `story_card_finale` | The empty center of the royal plaza from the prologue card, but now a single pale-gold ring of light lies on the bare stone and the ten gates around the rim are all lit; the tiny lantern figure stands at the exact center. Quiet and sacred. |
| 回聲 | `story_card_echo` | The same empty plaza center, translucent ghostly after-images of many different people standing in a circle looking inward, each faintly different in clothing and era, all fading. |

### 5.2 世界地圖：十道錨門（`story_map_ring`；前言 B，不附章節圖，附 `assets/towns/new/plaza/master.webp`）
```
〔前言 B〕
Scene: an old, stained parchment map in a dark fantasy style, top-down: a large perfect ring in the center (the royal plaza) with a completely empty circle in the middle, and ten gate markers evenly placed around the ring, each connected by a faint road to a small illustrated region outside the ring: 1 a stone outpost with a beacon tower, 2 an underground cave with mushrooms, 3 a gothic cathedral and graveyard, 4 a volcano forge, 5 a baroque red palace, 6 an ice fortress under aurora, 7 a swamp with stilt houses, 8 a floating sky-city, 9 a marble monastery with roses, 10 a star-shaped orrery. Ink and wash illustration on aged paper with burnt edges, tiny hand-drawn symbols, compass rose, no text labels at all, no letters, no numbers.
Palette: aged parchment brown, dark iron-gall ink, a few small accents of each region's color (amber, teal, indigo, orange, crimson, ice blue, green, gold, rose, violet).
```

### 5.3 UI 套組（前言 C）
| 檔名 | 提示詞專屬段落 |
|---|---|
| `story_stamp_ch1` … `story_stamp_ch10` | A round wax-seal stamp in aged gold on dark iron, with the engraved emblem of chapter N: 1 beacon tower, 2 mushroom, 3 bone cross and candle, 4 anvil and flame, 5 horned crown, 6 snowflake and aurora, 7 hydra head, 8 lightning bolt, 9 rose, 10 star. A ring border of fine engraved lines. (one prompt per chapter) |
| `story_icon_main` | A gold-bordered dark iron shield with an engraved ring emblem and a small flame (main quest icon). |
| `story_icon_class` | A crossed dagger and quill on a dark iron round plate with gold rim (class story icon). |
| `story_icon_echo` | A translucent pale-gold ring with ripples spreading from it on a dark iron round plate (echo story icon). |
| `story_icon_lore` | An open ancient book with a faint pale-gold glow on its pages, dark leather cover with gold corners (lore fragment icon). |
| `story_journal_bg` | (前言 B 改直式 3:4) A dark, softly stained parchment texture with faint engraved gold ring watermark in the center and subtle burnt corners, very low contrast so text can be read on top, no text, no pictures, no border. |

---

## 6. P3：傳說碎片插圖（30 張，512×512，前言 B 改為 1:1）

> 每章 3 片，**小插圖風格**：像舊書裡的銅版畫上色，單一物件或小場景，邊緣自然暈開（不要邊框），顏色克制。
> 共用句（貼在每張專屬描述之前）：`Small dark fantasy book illustration, painted like an aged engraving with muted colors, 1:1 square, a single object or tiny scene centered, edges fading softly into dark parchment, no text, no border, no outlines on the main object.`

| 章 | 碎片 | 圖 |
|---|---|---|
| 1 | 烽火的燃料／督軍的最後一份日誌／第一道錨門 | a cold iron beacon brazier with one tiny ember／a worn leather journal with a burnt edge／a stone gate with a faint ring etched into the arch |
| 2 | 利息／黑市的規矩／哥布林的契約 | a small pile of glowing crystal shards in a goblin's palm／a brass scale weighing a glowing shard against a coin／a rolled contract sealed with a copper stamp |
| 3 | 名冊／長夜／不眠者的誓言 | an open ledger of names with one blank last line／a lit candle among thousands of unlit candles／a skeletal hand holding a candle |
| 4 | 設計圖／熔心／插槽 | a blueprint of a large ring with ten nodes and an empty center／a glowing molten core in chains／an empty circular socket in a machine |
| 5 | 契約／塗掉的一頁／十一 | a black-wax-sealed scroll burning without ash／a page with one line scratched out in ink／a single drop of blood forming the number eleven |
| 6 | 極光／凍結的守夜／學你走路 | aurora ribbons above a frozen fjord／a giant figure frozen in ice with a raised hand／a line of footprints in snow that stops at a black crack |
| 7 | 借貸／九個頭／死亡的位置 | a clay bowl holding glowing green water and a tally of notches／nine serpent heads rising from dark water／a marked empty spot on a swamp altar |
| 8 | 刻度／神與工具／加固的代價 | a brass dial with many ticks and one needle at zero／a titan statue with a lightning bolt in its chest and tools at its feet／a tightening iron ring with a hairline crack |
| 9 | 血薔薇／教育／最後的志願者 | a dark red rose growing from a white marble stone／rows of children's small white habits hanging in a cloister／an open stone doorway with a single candle |
| 10 | 星象儀／第一位歸來者／十一 | an armillary sphere with a missing ring／a lantern and a walking staff leaning on an empty throne／a ring with eleven marks, the last one glowing |

---

## 7. 出圖後的檢查清單（我會用工具做的部分）
1. 立繪：去綠幕（`key_out`）→ 檢查邊緣白邊（`white_fringe`）→ 縮到 384×512 與 160×220 兩個尺寸 → 打包成 `atlas_story_portraits`（單一圖集，一次載入）。
2. 全幅圖：轉 webp（q=85）、1920×1080；標題卡下 25% 的亮度檢查（文字可讀）。
3. 風格：用 `tools/town/style_check.py` 的亮度、平坦區塊、飽和度門檻抽查（立繪另設門檻）。
4. 命名與路徑：放進 `assets/story/`，由 `src/data/story/npcs.js` 與各章資料引用；缺圖時程式走備案（NPC 圖集裁切／純色卡）。

---

## 8. P0 六張：已展開、可整段直接複製（自動由第 1、3 節組合，改了前言或專屬段落後請重新組合）

### 引路人（`story_portrait_herald`）
附圖：`herald_front.png`（Image 1）、`herald_side_ref.png`、`assets/towns/new/plaza/master.webp`（風格）

```
Use the attached image(s) as references. Image 1 shows this character's existing in-game look: KEEP the same face shape, hair, costume design, materials and color scheme, but repaint it as a detailed half-body portrait. The remaining images are STYLE references from the same game: copy only the painting style, lighting and material rendering, not their composition.

Photographic-quality dark fantasy character portrait, painted like concept art of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, chibi, vector illustration or mobile-game asset: NO black ink outlines, NO cel shading, NO smooth clean gradients; visible brush grain, skin pores, fabric weave, metal scratches, dirt and subtle color variation.
Framing: half-body (head to waist), the character faces slightly to the right (three-quarter view), neutral standing pose, hands relaxed or holding one signature prop. 3:4 portrait aspect ratio, the head is in the upper third of the frame with a little space above it.
Lighting: low-key. One warm key light from the upper left, a faint cool rim light from the right, deep soft shadows. Expression is restrained: dark fantasy characters rarely smile.
Background: a perfectly flat solid chroma-key green (#00FF00) with no gradient, no shadow on the background, no floor line, no glow spilling onto it. Keep hair, cloth edges and props crisp against the green. No green anywhere on the character itself.
No text, no letters, no UI, no watermark, no frame, no signature.
Character: "the Herald", a young guide, a slim teenage boy of about sixteen to eighteen. KEEP exactly the face, hair and costume of Image 1: messy short black hair, calm friendly eyes and a faint gentle smile; a light grey short-caped tunic with blue-grey trim and a high collar, a round orange lightning emblem on the chest, crossed leather straps, a brown satchel, an iron tool pouch at the belt. In his left hand a long wooden staff with a small hooded lantern glowing warm orange; in his right a rolled map. Do NOT make him older, do NOT add a beard, scars or a different coat.
Expression: steady and kind, a little too calm for his age, as if he has done this many times before.
Color: light grey and blue-grey cloth, brown leather, the orange lantern and emblem are the only bright accents.
```

### 議事官（`story_portrait_steward`）
附圖：`steward_front.png`（Image 1）、`assets/towns/new/plaza/master.webp`

```
Use the attached image(s) as references. Image 1 shows this character's existing in-game look: KEEP the same face shape, hair, costume design, materials and color scheme, but repaint it as a detailed half-body portrait. The remaining images are STYLE references from the same game: copy only the painting style, lighting and material rendering, not their composition.

Photographic-quality dark fantasy character portrait, painted like concept art of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, chibi, vector illustration or mobile-game asset: NO black ink outlines, NO cel shading, NO smooth clean gradients; visible brush grain, skin pores, fabric weave, metal scratches, dirt and subtle color variation.
Framing: half-body (head to waist), the character faces slightly to the right (three-quarter view), neutral standing pose, hands relaxed or holding one signature prop. 3:4 portrait aspect ratio, the head is in the upper third of the frame with a little space above it.
Lighting: low-key. One warm key light from the upper left, a faint cool rim light from the right, deep soft shadows. Expression is restrained: dark fantasy characters rarely smile.
Background: a perfectly flat solid chroma-key green (#00FF00) with no gradient, no shadow on the background, no floor line, no glow spilling onto it. Keep hair, cloth edges and props crisp against the green. No green anywhere on the character itself.
No text, no letters, no UI, no watermark, no frame, no signature.
Character: "the Council Steward", a stern woman of about forty. KEEP exactly the face and costume of Image 1: dark hair in a tight bun, a monocle over one eye, a cold, composed expression with thin pressed lips; a black high-collared long coat with orange frog-button closures, leather shoulder straps and belt, a round orange lightning badge on the chest. She holds a thick ledger with metal-cornered cover against her side in one arm and a black feather quill in the other hand. Do NOT change her gender, age or coat.
Expression: precise, calm, slightly too composed, as if reading from a script she did not write.
Color: charcoal black coat, orange buttons and badge as the only warm accents, brown leather, cream ledger edges.
```

### 哈特·晨哨（`story_portrait_hart`，第 1 章見證者）
附圖：`art/npc_raw/ch1/guard_side_ref.png`（Image 1）、`assets/towns/new/ch1/master.webp`

```
Use the attached image(s) as references. Image 1 shows this character's existing in-game look: KEEP the same face shape, hair, costume design, materials and color scheme, but repaint it as a detailed half-body portrait. The remaining images are STYLE references from the same game: copy only the painting style, lighting and material rendering, not their composition.

Photographic-quality dark fantasy character portrait, painted like concept art of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, chibi, vector illustration or mobile-game asset: NO black ink outlines, NO cel shading, NO smooth clean gradients; visible brush grain, skin pores, fabric weave, metal scratches, dirt and subtle color variation.
Framing: half-body (head to waist), the character faces slightly to the right (three-quarter view), neutral standing pose, hands relaxed or holding one signature prop. 3:4 portrait aspect ratio, the head is in the upper third of the frame with a little space above it.
Lighting: low-key. One warm key light from the upper left, a faint cool rim light from the right, deep soft shadows. Expression is restrained: dark fantasy characters rarely smile.
Background: a perfectly flat solid chroma-key green (#00FF00) with no gradient, no shadow on the background, no floor line, no glow spilling onto it. Keep hair, cloth edges and props crisp against the green. No green anywhere on the character itself.
No text, no letters, no UI, no watermark, no frame, no signature.
Character: "Hart Dawnwatch", the old sergeant of a frontier outpost, a weathered man of about fifty. KEEP exactly the face and gear of Image 1: a riveted iron helmet with nose guard over a mail coif, a short grizzled beard, tired steady eyes with deep lines; brown leather cuirass with riveted shoulder plates and bracers, a torn dark olive cloak, a round wooden shield on his back, a long spear held upright at his side. Do NOT make him young or female. Expression: exhausted determination, the look of the last man still answering the horn.
Color: leather brown, olive green, dull iron; amber only from a small ember pot hung at his belt.
```

### 邊境督軍勞倫·霍克：揭露圖（`story_reveal_ch1`）
附圖：怪物圖（裁出 `mob_ch1_warlord_walk_0`，Image 1）、`assets/towns/new/ch1/master.webp`（色盤與光線）

```
Use the attached image(s) as STYLE references from the same game: copy the painting style, color palette, lighting and material rendering, not the composition.

Cinematic dark fantasy key art, painted like a screenshot-quality matte painting for a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, vector illustration, isometric asset sheet or mobile-game asset: NO black ink outlines, NO cel shading, NO flat color areas; visible brush grain, atmospheric haze, dirt, soot and subtle color variation.
16:9 wide aspect ratio. Low-key lighting: overall dark (average brightness about 15 percent), with one strong motivated light source and a few small warm or colored accents; deep shadows, volumetric fog, drifting particles.
Composition: a clear focal point in the center-left or center-right third, the rest of the image calm enough that a title can be placed over the lower third later. Leave the bottom 25 percent of the image visually quiet.
No text, no letters, no numbers, no UI, no logo, no watermark, no frame, no border.
Scene: the final reveal of the corrupted frontier warlord Laurent Hawke. Image 1 is the in-game monster: KEEP his design: a tall figure in dark crimson-black full plate armor with a closed helm, carrying an enormous heavy slab sword on his shoulder with both hands, faint red corruption light leaking through the armor seams. He stands alone at the top of a ruined stone beacon tower in the cold grey pre-dawn, the iron brazier beside him cold and unlit, thin amber line on the horizon, dying embers drifting up. Below, an empty frontier fortress in fog.
Mood: tragic, not monstrous: a loyal soldier who burned himself out keeping a light alive for three hundred years. Subject center-right, quiet fog in the lower third.
Palette: dark crimson-black armor, stone grey-brown #8B7B6B, cold blue-grey sky, a single thin amber #F59E0B line on the horizon.
```

### 標題卡：序章「環都的第一天」（`story_card_prologue`）
附圖：`assets/towns/new/plaza/master.webp`

```
Use the attached image(s) as STYLE references from the same game: copy the painting style, color palette, lighting and material rendering, not the composition.

Cinematic dark fantasy key art, painted like a screenshot-quality matte painting for a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, vector illustration, isometric asset sheet or mobile-game asset: NO black ink outlines, NO cel shading, NO flat color areas; visible brush grain, atmospheric haze, dirt, soot and subtle color variation.
16:9 wide aspect ratio. Low-key lighting: overall dark (average brightness about 15 percent), with one strong motivated light source and a few small warm or colored accents; deep shadows, volumetric fog, drifting particles.
Composition: a clear focal point in the center-left or center-right third, the rest of the image calm enough that a title can be placed over the lower third later. Leave the bottom 25 percent of the image visually quiet.
No text, no letters, no numbers, no UI, no logo, no watermark, no frame, no border.
Scene: the royal plaza seen from its edge at night: a vast ring-shaped plaza of dark cobblestone, ten tall gates standing around the rim like teeth, small warm brazier lights around the buildings. The center of the plaza is a huge, completely empty round floor, bare dark stone with a single faint circular worn track in it, like an empty seat waiting for someone; it is the visual focus. A tiny lone figure with a lantern stands far away at the center-left edge, giving the scale. Storm-grey violet sky, low fog hugging the stones, a few embers. Quiet, expectant and slightly ominous.
Palette: dark slate blue-grey stone, warm amber brazier points, cold violet-grey sky, a very faint pale glow in the empty center.
```

### 標題卡：第 1 章「曙光哨站堡壘」（`story_card_ch1`）
附圖：`assets/towns/new/ch1/master.webp`

```
Use the attached image(s) as STYLE references from the same game: copy the painting style, color palette, lighting and material rendering, not the composition.

Cinematic dark fantasy key art, painted like a screenshot-quality matte painting for a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, vector illustration, isometric asset sheet or mobile-game asset: NO black ink outlines, NO cel shading, NO flat color areas; visible brush grain, atmospheric haze, dirt, soot and subtle color variation.
16:9 wide aspect ratio. Low-key lighting: overall dark (average brightness about 15 percent), with one strong motivated light source and a few small warm or colored accents; deep shadows, volumetric fog, drifting particles.
Composition: a clear focal point in the center-left or center-right third, the rest of the image calm enough that a title can be placed over the lower third later. Leave the bottom 25 percent of the image visually quiet.
No text, no letters, no numbers, no UI, no logo, no watermark, no frame, no border.
Scene: a frontier stone fortress on a grey moor just before dawn, seen from the approach road. A tall stone beacon tower rises at the right, its iron brazier cold and dark, a thin line of smoke still rising from it. Thick rough grey stone walls, oak-timber roofs, torn moss-green banners hanging motionless, a narrow muddy road with wolf tracks leading to a half-open gate. Faint amber on the horizon, the rest of the sky a cold grey-blue; fog on the ground, a few crows. Feels abandoned but not destroyed: as if everyone just stopped answering.
Palette: stone grey-brown #8B7B6B, oak brown #6B4A2B, moss green #5E7A3A, a single thin dawn amber #F59E0B line.
```
