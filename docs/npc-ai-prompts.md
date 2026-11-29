# 主城 NPC 走路圖：AI 出圖完整提示詞

搭配 `docs/npc-art-spec.md`（規格）與 `tools/npc/`（驗證、合圖）使用。提示詞用英文（各家模型對英文最穩），每段附中文說明。

---

## 0. 建議流程（為什麼這樣做）

AI 最難的是「同一個角色、不同方向、不同動作都長得一樣」。所以**一定要用現有的正面圖當角色參考**，不要純文字生成。

| 步驟 | 做什麼 | 工具 |
|---|---|---|
| 1 | 取該角色現有圖（`assets/towns/atlas_town_npc_chN.png` 裡的 `<角色>_idle_0`）當**角色參考圖** | 本專案圖集 |
| 2 | 用「第 3 節」提示詞＋參考圖，生出 **側面（朝右）／背面** 的角色定稿各 1 張（turnaround） | Midjourney `--cref`、Flux Kontext、GPT-image、Gemini 圖像編輯、SD＋IP-Adapter |
| 3 | 用定稿圖生**走路循環**：**方案 A（推薦）圖生影片**，或 **方案 B 逐格生圖** | 方案 A：Kling／Runway／Luma／Veo／Sora；方案 B：SD＋ControlNet OpenPose |
| 4 | 去背、裁切、縮放、對齊腳底 | `tools/npc/prep_npc_frames.py`（見 `tools/npc/README.md`） |
| 5 | 驗證並合圖 | `tools/npc/pack_npc_dir.py` |

**建議做法**：先用 1 個角色（例如第 1 章 `guard`）跑完整條流程，確認風格與動作都合格，再批次做其餘角色。

---

## 1. 全域提示詞區塊（每次都貼）

### 1-1 風格區塊 STYLE（貼在每個提示詞最前面）
```
dark fantasy painterly game character sprite, Diablo 4 style, semi-realistic hand-painted illustration,
detailed materials (worn leather, hammered metal, rough cloth), muted desaturated palette with one accent color,
subtle rim light from the upper left, soft ambient occlusion, crisp readable silhouette,
full body visible from head to feet, isometric 2.5D action-RPG town NPC, camera slightly above (about 25 degrees down),
character fills about 85% of the frame height, feet clearly visible
```
中文：暗黑奇幻、手繪寫實、材質細節、低飽和＋單一重點色、左上輪廓光、全身（頭到腳都在畫面內）、俯視約 25 度、角色約占畫面高度 85%。

### 1-2 背景區塊 BG（**必加**，方便去背；不要用白色背景）
```
flat solid chroma key background, pure #00FF00 green, perfectly uniform, no gradient, no floor, no ground,
no cast shadow, no drop shadow, no ground contact shadow, no vignette, no text, no watermark, no frame
```
- **第 2 章與第 7 章（綠皮膚、苔蘚）改用洋紅**：把 `#00FF00 green` 換成 `#FF00FF magenta`。
- 其他章節用綠幕即可。
- ⚠️ **絕對不要白底或帶白色光暈**：現有圖在武器旁（弩、戟、長弓、盾）有白色楔形殘留，新圖不能再有。遊戲會自己加腳下陰影，所以圖內不要畫地面陰影。

### 1-3 負面提示詞 NEG（SD／Flux 類填在 negative；MJ 用 `--no`）
```
text, watermark, signature, background scenery, floor, ground shadow, cast shadow, white outline, white halo, glow outline,
extra limbs, extra fingers, missing limbs, deformed hands, cropped head, cropped feet, out of frame, blurry, low resolution,
photo, 3d render, anime, chibi, cartoon, multiple characters, duplicate, mirrored twice
```
MJ 版：`--no text, watermark, background, shadow, white outline, extra limbs, cropped, multiple characters`

### 1-4 各章色調標籤 CHAPTER（接在 STYLE 後面）
| 章 | 標籤 |
|---|---|
| 1 | `grimdark medieval human town, desaturated earth browns and olive greens, iron and leather` |
| 2 | `goblin underground market, sickly green skin, rusty metal, mushrooms, dim cave palette` |
| 3 | `undead graveyard, ghostly teal and slate grey glow, black funeral cloth, bone` |
| 4 | `volcanic dwarven forge, black basalt armor with glowing orange lava cracks, embers` |
| 5 | `infernal gothic court, crimson, black and antique gold, horns, brimstone` |
| 6 | `frozen nordic village, icy blue and white fur, rune carvings, frost` |
| 7 | `swamp tribal village, moss green, wood, bone, feathers, murky water` |
| 8 | `steampunk city, brass, white and gold plate, copper pipes, electric blue sparks` |
| 9 | `holy crusader cathedral, crimson, white and gold, church vestments, sacred light` |
| 10 | `cosmic arcane observatory, deep purple and indigo, gold trim, starfield cloth, glowing stars` |

---

## 2. 角色參考圖用法（每個角色都要）

- **Midjourney**：貼上參考圖網址，提示詞後加 `--cref <圖網址> --cw 100`；畫風另放 `--sref <同章其他角色圖網址>`。
- **Flux Kontext／GPT-image／Gemini（圖像編輯類）**：上傳參考圖，提示詞開頭寫  
  `Keep the exact same character, costume, colors, props and painting style as the reference image. Only change the viewpoint/pose as described.`
- **Stable Diffusion**：IP-Adapter（Plus／FaceID 皆可）餵參考圖，權重 0.8～1.0；姿勢用 ControlNet OpenPose 另給（見第 5 節）。

---

## 3. 方向定稿提示詞（每個角色各生 2 張：側面朝右、背面）

把 `{ROLE}` 換成第 6 節該角色的描述句。

### 3-1 側面（朝右，剖面）
```
{STYLE}, {CHAPTER}. {ROLE}.
Strict side profile view, the character faces RIGHT, body in perfect profile, standing in a relaxed neutral idle pose,
both feet on the same horizontal line, weapon and props shown on the visible side.
Same character design, outfit, colors and proportions as the reference image. {BG}
```
### 3-2 背面
```
{STYLE}, {CHAPTER}. {ROLE}.
Back view, the character faces AWAY from the camera, seen from directly behind, standing in a relaxed neutral idle pose,
back details visible (cloak back, backpack, straps, wings if any), both feet on the same horizontal line.
Same character design, outfit, colors and proportions as the reference image. {BG}
```
### 3-3 正面（現有圖已有，通常不用重做；只有「想重做走路」時才用）
```
{STYLE}, {CHAPTER}. {ROLE}.
Front view, the character faces the camera, relaxed neutral idle pose, both feet on the same horizontal line.
Same character design as the reference image. {BG}
```

---

## 4. 走路循環：方案 A（圖生影片，推薦）

用定稿圖當首幀，影片模型比逐格生圖更能保持一致與動作連貫。

### 4-1 影片提示詞（側面朝右）
```
{ROLE}. Locked-off static camera, no zoom, no pan, no camera shake. The character performs a smooth seamless looping
walk cycle in place, like walking on a treadmill, profile view facing right, the body does not travel across the frame
and stays centered, steady relaxed walking pace, alternating legs, natural arm swing, slight up-and-down body bob,
cloth and cape swaying gently. Painterly dark fantasy game sprite style, identical to the first frame.
Flat solid pure #00FF00 green background, no ground, no shadow, no scenery, no text.
```
正面走路：把 `profile view facing right` 換成 `walking straight toward the camera, front view`  
背面走路：換成 `walking straight away from the camera, back view`

要點：
- 時長 4～5 秒、解析度越高越好；背景用綠幕（第 2、7 章用洋紅）。
- 選「在原地走」的結果（角色沒有位移到畫面外）；若角色一直往前走，在提示詞加 `in place, on a treadmill`。
- 一次走路循環 = 左右各一步。取其中**剛好一整個循環**的 6 個等距畫面（見 `tools/npc/README.md` 的 ffmpeg 指令）。

### 4-2 待機（側面／背面，4 張）
```
{ROLE}. Locked-off static camera. The character stands still in an idle pose and breathes gently, subtle shoulder rise
and fall, tiny cloth and hair movement, occasional small weight shift, perfectly looping, in place, profile view facing right
(or back view). Painterly dark fantasy game sprite style, identical to the first frame. Flat solid #00FF00 green background, no shadow, no text.
```

---

## 5. 走路循環：方案 B（逐格生圖，需要 ControlNet）

6 格走路循環的姿勢說明（側面朝右）。每格用 OpenPose 骨架圖固定姿勢，再用參考圖固定角色。

| 格 | 姿勢（側面朝右） |
|---|---|
| 0 | **接觸**：右腳在前腳跟著地、左腳在後腳尖點地；左手在前、右手在後 |
| 1 | **下沉**：右腳全腳著地承重，身體最低，左腳離地向前擺 |
| 2 | **經過**：左腳經過支撐腿（兩腿交會），身體最高 |
| 3 | **接觸（換腳）**：左腳在前腳跟著地、右腳在後腳尖點地；右手在前、左手在後 |
| 4 | **下沉（換腳）**：左腳全腳著地承重，身體最低，右腳離地向前擺 |
| 5 | **經過（換腳）**：右腳經過支撐腿，身體最高 → 接回第 0 格 |

逐格提示詞（把 `{POSE}` 換成上表對應的英文）：
```
{STYLE}, {CHAPTER}. {ROLE}. Profile view facing right, mid-stride walking pose: {POSE}.
Same character as the reference image, same scale and same ground line. {BG}
```
`{POSE}` 英文版：
- 0：`right heel striking the ground in front, left toe pushing off behind, left arm forward, right arm back`
- 1：`right foot flat on the ground bearing weight, body at its lowest point, left leg lifting and swinging forward`
- 2：`left leg passing the standing right leg, body at its highest point, knees close together`
- 3：`left heel striking the ground in front, right toe pushing off behind, right arm forward, left arm back`
- 4：`left foot flat on the ground bearing weight, body at its lowest point, right leg lifting and swinging forward`
- 5：`right leg passing the standing left leg, body at its highest point, knees close together`

正面／背面走路：把 `Profile view facing right` 換成 `Front view facing the camera` 或 `Back view facing away`，腿的交替與手臂擺動方向相同。

---

## 6. 各角色描述句 `{ROLE}`（共 110 個，依現有圖整理；風格貼合現有設計）

> 使用方式：`{ROLE}` = 下表「描述」欄；`{CHAPTER}` 用第 1-4 節該章標籤。★ = 會在街上巡邏（優先做走路正面／背面）。

### 第 1 章
| 代號 | 描述 |
|---|---|
| guard ★ | a human town guard in a steel kettle helmet, brown leather and chainmail armor, olive green cloak, round wooden shield with iron boss, holding a long spear |
| villager | a poor human villager in a tattered hooded tunic carrying a wooden crate full of goods, patched trousers, worn boots |
| smith | a muscular shirtless human blacksmith with a leather apron, a huge forging hammer resting on his shoulder, tongs on his belt |
| alchemy | a human alchemist in a ragged dark-green hooded cloak, holding a glowing green potion, bottles and pouches on his belt |
| guild | an elderly human guild clerk in a long layered green-grey robe and cloak, holding a large open book, a ring of keys at his belt |
| temple | a human knight in full plate armor, bare-headed with short grey hair, a greatsword planted tip-down in front of him, both hands on the hilt |
| bounty | a human bounty hunter in a brown leather coat and feathered hat, holding a loaded crossbow, bandolier and quiver |
| market | a hooded masked human merchant in layered ragged black robes, holding a small coin pouch, potion vials hanging from the belt |
| portal | a human gate knight in full dark plate armor with closed great helm, holding an upright halberd |
| scout | a hooded human scout in an olive cloak, bow on his back, holding a brass spyglass to one eye |
| altar | an old bearded human wizard in layered purple robes and hood, holding a gnarled staff topped with a dark swirling purple orb |

### 第 2 章
| 代號 | 描述 |
|---|---|
| guard ★ | a goblin guard with green skin, wearing a spiked iron helmet and scrap armor, round dented shield, holding a long crude spear, crouched aggressive stance |
| miner ★ | a hunched green goblin miner in torn clothes with a leather satchel, carrying a heavy pickaxe over one shoulder |
| smith | a goblin blacksmith with welding goggles, soot-stained leather apron, holding a big wrench, steam venting from a pipe on his shoulder |
| alchemy | a tiny goblin alchemist wearing a giant mushroom as a hat, colorful potion flasks hanging all over his belt, holding a glowing purple flask |
| guild | a goblin clerk with a monocle, wearing a purple vest and dark coat, holding a huge brass key and a thick ledger |
| temple | a huge muscular orc-like brute with brown skin, spiked shoulder armor and belt, holding a heavy spiked club |
| bounty | a hooded dark-skinned elf-like assassin in a black cloak, holding two curved daggers, low crouched stance |
| market | a fat goblin merchant in a purple velvet coat and waistcoat, holding a cane topped with a glowing gem, sly grin |
| altar | a blind old goblin shaman with bandaged eyes, mushrooms growing on his back, leaning on a gnarled staff with trinkets |
| portal | a goblin station worker in a flat cap and denim overalls, holding a glowing oil lantern and a wrench |
| smuggler | a hooded goblin smuggler with an enormous bedroll backpack and two bulging sacks, face hidden in shadow |

### 第 3 章
| 代號 | 描述 |
|---|---|
| guard ★ | an undead-realm guard knight in dark steel armor with a closed helm, tower shield, long spear, a spectral teal lantern hanging at his hip |
| monk ★ | a hooded monk in layered black robes, holding a chained incense censer that trails pale smoke |
| smith | a ghostly pale-blue undead blacksmith with an apron, holding a huge hammer with glowing cyan runes, drifting embers |
| guild | an elderly clerk in a long grey-black robe holding a thick leather book, ring of iron keys |
| bounty | a monster hunter in a long brown leather coat and wide-brim hat, holding a crossbow, bandolier of bolts |
| market | a hooded scavenger merchant in layered rags with a big backpack, carrying a shovel and a small lantern |
| altar | a solemn bishop in dark blue and gold vestments with a tall mitre, holding an ornate staff topped with a star-shaped cross |
| portal | a translucent ghost knight made of pale teal mist, torn spectral cloak, holding a long spear |
| alchemy | a pale nun in a black habit holding a glowing teal potion flask, herb bundles hanging from her belt |
| chronicler | a skeletal hooded scribe in tattered robes holding a scroll and a glowing cyan quill, scrolls tied at the belt |
| temple | a death knight in skeletal black armor with bone details and a cloak, holding a huge jagged greatsword |

### 第 4 章
| 代號 | 描述 |
|---|---|
| guard ★ | a dwarf guard in blackened armor with glowing orange lava cracks, horned helm, huge tower shield, holding a lava-forged halberd |
| worker ★ | a stocky bearded dwarf worker in a heavy apron carrying a big cauldron full of glowing coals |
| smith | a fire-spirit dwarf smith with a flaming head and burning beard, leather apron, holding a glowing lava hammer |
| alchemy | a bearded dwarf alchemist with round glasses and a leather apron, holding a glowing orange potion, flasks on his belt |
| guild | a white-bearded dwarf in ornate brass-and-leather armor holding a large open book and a ring of keys |
| bounty | a dark-armored dwarf with a long black beard and a cloak, a heavy rifle slung over his shoulder |
| altar | a hooded figure in a charcoal robe with an orange-glowing hem and a face veil, holding a staff topped with a flaming orb |
| portal | a massive dwarf in black lava-cracked plate armor holding a giant door-like iron shield |
| forgemaster | a golden-armored dwarf with a crown of flames, holding glowing forging tongs |
| market | a small red imp demon with horns and bat wings sitting inside an open treasure chest overflowing with gold coins |
| temple | a red-bearded dwarf in spiked dark armor holding a giant warhammer with glowing cracks |

### 第 5 章
| 代號 | 描述 |
|---|---|
| guard ★ | a horned demon guard in dark red spiked armor with a horned helm, holding a long halberd |
| imp ★ | a small red imp with bat wings and horns, floating in the air, holding a rolled scroll |
| alchemy | a winged demoness alchemist with large dark wings and horns, black-and-crimson gown, holding a bubbling red potion |
| guild | a horned noble demon in a black coat with gold embroidery, ruffled collar, holding a golden scroll |
| temple | a horned grey demon knight in heavy iron armor holding a huge broad sword point-down |
| market | a fat horned demon merchant in a purple-and-gold robe, holding a wooden gavel, coins and gems at his feet |
| altar | a horned demoness priestess in a crimson ornate gown holding a staff topped with a glowing red orb |
| portal | a demon knight in black spiked armor with glowing red eyes, holding a long glaive |
| contractor | a horned demon in a black-and-gold ornate long coat holding a glowing contract scroll |
| smith | an orange-skinned horned demon blacksmith in dark armor with a glowing chest, holding a hammer wreathed in purple flame |
| bounty | a pale vampire hunter in a torn red-black cape, holding two curved crimson blades in a low stance |

### 第 6 章
| 代號 | 描述 |
|---|---|
| guard ★ | a nordic warrior with blond hair in fur-trimmed blue-grey armor and cloak, a round rune-carved shield and an axe |
| hunter ★ | a fur-hooded arctic hunter with a heavy backpack, a short bow, wearing snowshoes |
| smith | a bearded nordic smith in a horned iron helm and fur cloak, holding a hammer with glowing frost runes |
| alchemy | a frosted hooded alchemist in a pale blue cloak, holding cyan glowing flasks, bottles on a belt |
| guild | a bearded man in a thick fur-collared coat holding an open book and a pen, keys at his belt |
| temple | a valkyrie in a winged helm and chainmail, round rune shield and a tall spear |
| bounty | a fur-clad archer holding a long bow, quiver on his back |
| market | a heavily bundled fur-wrapped merchant with a hood and big backpack, holding glowing blue ice crystals |
| altar | an antlered shamaness in a rune-embroidered dress and furs, holding a staff topped with a shimmering aurora crystal |
| shaman | an old white-bearded shaman in a wolf-fur cloak, holding a twisted staff with a frost-blue crystal |
| portal | a knight in ice-blue plate armor holding a halberd with an icy blade |

### 第 7 章
| 代號 | 描述 |
|---|---|
| guard ★ | a tribal swamp warrior wearing a carved wooden mask, moss and leaf armor, holding a spear and a wooden shield |
| fisher ★ | a hunched old swamp woman in tattered robes with a huge woven basket on her back full of herbs and glowing flowers |
| smith | a giant turtle-man with a mossy shell on his back, holding a big bone club |
| alchemy | an old feathered shamaness in black feather cloak, holding a glowing green potion and an herb basket |
| guild | a clerk in a straw conical hat and a woven reed coat, holding a book |
| temple | a tattooed tribal hunter with a mohawk, a blowpipe and a spear, quiver on the back |
| bounty | a hooded swamp hunter in a leaf cloak holding two curved blades |
| market | a green-scaled lizardman merchant with bone trinkets, holding a small curio |
| altar | a moss-covered old swamp druid with a long grey beard, holding a staff with a swirling green wisp |
| witchdoctor | a tribal witch doctor with a huge feathered mask headdress, skull staff and bone necklaces, one fist raised |
| portal | a hooded swamp boatman in tattered dark robes holding a long oar and a glowing green lantern |

### 第 8 章
| 代號 | 描述 |
|---|---|
| guard ★ | a steampunk guard knight in white-and-gold plate armor with a closed helm, shield and a long halberd, steam wisps |
| mechanic ★ | a mechanic in a grey coverall and aviator cap with goggles on his forehead, carrying a metal toolbox |
| smith | a bearded smith with brass goggles and a leather apron, holding a hammer crackling with electric-blue sparks, tools on his back |
| alchemy | an alchemist in a long white-and-gold coat holding a glowing blue flask, small bottles on a belt |
| guild | an officer in a black military coat with epaulettes and a peaked cap, holding a rolled map and a brass pocket watch |
| temple | a winged valkyrie in silver armor with large golden wings, holding a spear crackling with lightning |
| bounty | a hooded hunter in a green cloak holding a crossbow, a mechanical hawk perched on his arm |
| market | a goblin trader hunched under a huge brass-and-leather backpack, holding a glowing swirling orb |
| altar | an elderly white-robed priest with gold trim holding a staff topped with crackling electric energy |
| portal | a brass steam-powered armored golem knight with exposed pipes, holding a big wrench and a tesla staff |
| engineer | an inventor in a long brown coat with goggles on his forehead, holding a blue blueprint and a small tool |

### 第 9 章
| 代號 | 描述 |
|---|---|
| guard ★ | a crusader knight in plate armor with a white tabard bearing a red cross, kite shield with a red cross, holding a spear with a pennant |
| nun ★ | a nun in a red-and-white habit holding a basket of red and white roses |
| smith | a bearded blacksmith in a red tunic and leather apron, a huge hammer on his shoulder |
| alchemy | a young nun in a dark red dress and white veil with a flower crown, holding a glowing red potion |
| guild | an elderly priest in ornate red-and-gold vestments holding a thick holy book |
| temple | a templar in golden-red ornate plate armor with a long red cape, holding a greatsword |
| bounty | a red-hooded hunter in a long crimson cloak, holding a heavy crossbow |
| market | a well-dressed merchant in a fur-trimmed maroon coat holding a golden goblet, scrolls at the belt |
| altar | a bishop in a tall red-and-gold mitre and ornate vestments, holding a jeweled cross scepter |
| portal | a golden angel knight in full gold plate armor with large feathered wings, holding a halberd |
| penitent | a blindfolded barefoot woman in a tattered white robe with chains and a rosary, head bowed |

### 第 10 章
| 代號 | 描述 |
|---|---|
| guard ★ | a cosmic guard knight in indigo-and-gold armor with large starry wings, a star-emblem shield and a double-bladed glaive |
| scholar ★ | a hooded scholar in a purple star-patterned robe holding a floating golden astrolabe |
| smith | a heavy gold-trimmed armored smith with a horned helm holding a huge hammer glowing with a star |
| guild | a hooded scholar in a deep blue star-patterned robe holding an open book with glowing pages |
| temple | a golden-winged armored angel knight holding a huge crystal greatsword |
| bounty | a hooded archer in a dark starry cloak holding a bow of glowing violet energy |
| market | a masked hooded merchant in layered purple-and-gold robes holding a glowing crystal ball |
| altar | an old bearded wizard in golden robes holding a staff topped with a glowing hourglass |
| portal | a dark-blue starry plate knight holding a double-headed glaive |
| weaver | an elegant sorceress with long hair in a galaxy-patterned purple gown holding a golden staff |
| alchemy | a hooded sorceress in a swirling galaxy robe holding a glowing spiral orb, small orbiting lights |

---

## 7. 每張圖的檢查清單（出圖後先自己看）
- [ ] 全身都在畫面內，腳沒有被切掉
- [ ] 同一角色各方向、各格的服裝、配件、顏色一致
- [ ] 背景是純綠（或洋紅），沒有地面、沒有陰影
- [ ] 沒有白邊、白色楔形、光暈
- [ ] 走路循環首尾能接上（第 5 格接回第 0 格）
- [ ] 側面一律**朝右**
