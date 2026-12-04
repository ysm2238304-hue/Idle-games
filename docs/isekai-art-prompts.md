# 穿越重構：下一批美術的生圖提示詞（自動產生，請勿手改；改 `tools/art/make_prompts_isekai.py` 後重跑）

> 風格：與既有遊戲同一調性（暗黑寫實、低調光、無黑描邊、無卡通平塗）。

## 0. 先看這裡

| 順序 | 內容 | 張數 | 為什麼要 | 交付位置 |
|---|---|---|---|---|
| **A** | 男女主角走路重生 | 6 | 品檢發現腿部動作量不足，遊戲裡會貼地滑 | 覆蓋 `art/protagonist/` 內對應資料夾、**同檔名** |
| **B** | 三位導師立繪（老布朗、凱菈、塞拉斯） | 3 | S5 戰／遊／法專屬線 45 個任務的主要對話者，沒圖就只能用文字 | `art/story/portraits/` |
| C | 次要角色立繪 | 8 | S5 內各線的反派、見證者；可以晚一點，先用文字框也能上線 | `art/story/portraits/` |
| D | 場景插畫（Lv.2／4／6 強制劇本、三職覺醒） | 6 | 讓開局流程有畫面；非必要，可最後做 | `art/story/isekai_scenes/` |

**建議順序：A → B → C → D。** A、B 做完我就能接上 S5；C、D 不影響上線。

### 通用規則

1. **同一組一次出**，同時附同一批參考圖，畫風才一致。每張多生幾張挑最穩的。
2. 立繪一律純綠背景 `#00FF00`（和既有 NPC 立繪同一條去背線）；走路圖是洋紅 `#FF00FF`；場景插畫是滿版不去背。
3. 傳**原圖**，不要自己去背或縮放。檔名固定（程式用檔名找圖）。
4. **角色外觀是我依文案推定的**（文案只提到幾個特徵，如老布朗的瘸腿與斷劍旗、凱菈的貓頭鷹羽毛暗銀幣、塞拉斯裂角單片鏡）。你有想法直接改提示詞裡的描述，改了告訴我就行。
5. 立繪的「參考圖」只拿來學畫風，不是要它畫同一個人：附 `art/story/portraits/story_portrait_hart.png`（既有 NPC 立繪）和 `art/protagonist/01_A1_A2_lock_and_portraits/novice_m_portrait_neutral.png`（主角）即可。

---

## A. 男女主角走路重生（6 份）

每份都是「8 格、一整排、洋紅背景」，和上一批同格式。**上傳參考圖**（都在 `art/protagonist/` 裡）依下表；檢查點：**8 格的腿每一格都要不一樣、左右腳要交換、第 8 格接回第 1 格**。

### novice_f_a00_walk.png　（0°・走路・8 格）　上次問題：腿部動作量 6.1／8

**上傳參考圖**：`novice_f_a00_idle.png`、`novice_f_lock_sheet.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/06_A7_novice_f_walk/novice_f_a00_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young woman in her mid-twenties, slim athletic build, deep black hair in a neat low ponytail with a few loose strands; a short hip-length paneled dark moss-green and charcoal-grey technical windbreaker with stand-up collar, dark slim-fit trousers, worn brown lace-up short boots, a small utility bag on her waist belt with a tiny faintly glowing cyan amulet charm, and a short crude steel dagger (about 30 cm) held low in her RIGHT hand in a relaxed grip.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: FRONT view: facing straight toward the camera.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The ponytail and the jacket hem sway gently, the free arm swings naturally, the dagger hand moves only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

### novice_f_a60_walk.png　（60°・走路・8 格）　上次問題：腿部動作量 6.6／8，且第 2→3 格輪廓跳變

**上傳參考圖**：`novice_f_a00_idle.png`、`novice_f_a90_idle.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/06_A7_novice_f_walk/novice_f_a60_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young woman in her mid-twenties, slim athletic build, deep black hair in a neat low ponytail with a few loose strands; a short hip-length paneled dark moss-green and charcoal-grey technical windbreaker with stand-up collar, dark slim-fit trousers, worn brown lace-up short boots, a small utility bag on her waist belt with a tiny faintly glowing cyan amulet charm, and a short crude steel dagger (about 30 cm) held low in her RIGHT hand in a relaxed grip.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: Turned 60 degrees from the FRONT toward the VIEWER'S RIGHT: a clear three-quarter front view, moving toward the lower-right of the screen.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The ponytail and the jacket hem sway gently, the free arm swings naturally, the dagger hand moves only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

### novice_f_a90_walk.png　（90°・走路・8 格）　上次問題：腿部動作量 3.8／8（最嚴重，幾乎是貼地滑）

**上傳參考圖**：`novice_f_a90_idle.png`、`novice_f_a00_idle.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/06_A7_novice_f_walk/novice_f_a90_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young woman in her mid-twenties, slim athletic build, deep black hair in a neat low ponytail with a few loose strands; a short hip-length paneled dark moss-green and charcoal-grey technical windbreaker with stand-up collar, dark slim-fit trousers, worn brown lace-up short boots, a small utility bag on her waist belt with a tiny faintly glowing cyan amulet charm, and a short crude steel dagger (about 30 cm) held low in her RIGHT hand in a relaxed grip.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: Pure SIDE profile facing the VIEWER'S RIGHT.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The ponytail and the jacket hem sway gently, the free arm swings naturally, the dagger hand moves only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

### novice_f_a120_walk.png　（120°・走路・8 格）　上次問題：腿部動作量 7.3／8，且第 1 格重複

**上傳參考圖**：`novice_f_a90_idle.png`、`novice_f_a180_idle.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/06_A7_novice_f_walk/novice_f_a120_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young woman in her mid-twenties, slim athletic build, deep black hair in a neat low ponytail with a few loose strands; a short hip-length paneled dark moss-green and charcoal-grey technical windbreaker with stand-up collar, dark slim-fit trousers, worn brown lace-up short boots, a small utility bag on her waist belt with a tiny faintly glowing cyan amulet charm, and a short crude steel dagger (about 30 cm) held low in her RIGHT hand in a relaxed grip.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: Turned 120 degrees from the FRONT toward the VIEWER'S RIGHT: halfway between a SIDE profile and a BACK view. We see the character's BACK and also clearly see the RIGHT side: the right shoulder, the right arm and the side of the clothing are turned toward the viewer's right, the back of the head is visible with part of the side of the face/jaw line and nose edge in profile, and the two shoulders are NOT lined up flat to the camera. The character walks toward the upper-right of the screen. It must NOT be a straight back view and NOT a pure side view.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The ponytail and the jacket hem sway gently, the free arm swings naturally, the dagger hand moves only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

### novice_f_a180_walk.png　（180°・走路・8 格）　上次問題：腿部動作量 4.1／8，且第 1、8 格重複

**上傳參考圖**：`novice_f_a180_idle.png`、`novice_f_lock_sheet.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/06_A7_novice_f_walk/novice_f_a180_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young woman in her mid-twenties, slim athletic build, deep black hair in a neat low ponytail with a few loose strands; a short hip-length paneled dark moss-green and charcoal-grey technical windbreaker with stand-up collar, dark slim-fit trousers, worn brown lace-up short boots, a small utility bag on her waist belt with a tiny faintly glowing cyan amulet charm, and a short crude steel dagger (about 30 cm) held low in her RIGHT hand in a relaxed grip.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: BACK view: facing directly away from the camera.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The ponytail and the jacket hem sway gently, the free arm swings naturally, the dagger hand moves only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

### novice_m_a180_walk.png　（180°・走路・8 格）　上次問題：腿部動作量 4.6／8，且第 8 格重複

**上傳參考圖**：`novice_m_a180_idle.png`、`novice_m_lock_sheet.png`（也可附同角色已通過的走路圖，只學外觀不學步幅）　**覆蓋位置**：`art/protagonist/03_A4_novice_m_walk/novice_m_a180_walk.png`

```text
Use the attached images as the exact character design and painting style reference. A young man in his mid-twenties, lean build, short messy black hair, clean-shaven stern face; a long dark charcoal-grey modern technical trench-style coat to the knee with high collar and a dust-stained torn hem, dark cargo trousers, worn brown lace-up leather boots, a matte black modern waterproof backpack on his back, and a short rusty pitted iron sword (about 70 cm) held low and relaxed in his RIGHT hand.
Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). Match the attached reference EXACTLY in face, hair, clothes, colors, proportions and painting style. Do not redesign anything.
VIEW ANGLE: BACK view: facing directly away from the camera.
ANIMATION: NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps, a clearly READABLE stride: the distance between the front foot and the back foot at full stride is about 50% of the character's height (the previous attempt had legs that barely moved, so make the leg motion obvious). In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 12% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. The coat hem sways gently behind, the backpack bobs slightly, the sword hand swings only a little. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1.
OUTPUT FORMAT: ONE image containing 8 frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. Do not use magenta, pink or purple on the character.
```

---

## B. 三位導師立繪

**共用前言（每張都貼在最前面）**

```text
Use the attached image(s) ONLY as STYLE references from the same game: copy the painting style, lighting and material rendering, NOT the characters and NOT the composition. Design the NEW character described below from scratch.

Photographic-quality dark fantasy character portrait, painted like concept art of a dark realistic action RPG (Diablo IV, Path of Exile). It must NOT look like a cartoon, anime, chibi, vector illustration or mobile-game asset: NO black ink outlines, NO cel shading, NO smooth clean gradients; visible brush grain, skin pores, fabric weave, metal scratches, dirt and subtle color variation.
Framing: half-body (head to waist), the character faces slightly to the right (three-quarter view), neutral standing pose, hands relaxed or holding one signature prop. 3:4 portrait aspect ratio, the head is in the upper third of the frame with a little space above it.
Lighting: low-key. One warm key light from the upper left, a faint cool rim light from the right, deep soft shadows. Expression is restrained: dark fantasy characters rarely smile.
Background: a perfectly flat solid chroma-key green (#00FF00) with no gradient, no shadow on the background, no floor line, no glow spilling onto it. Keep hair, cloth edges and props crisp against the green. No green anywhere on the character itself.
No text, no letters, no UI, no watermark, no frame, no signature.
```

**上傳參考圖（三張共用）**：`story_portrait_hart.png`、`novice_m_portrait_neutral.png`。輸出 768×1024 以上、3:4、綠幕。

### 老布朗　`story_portrait_brown.png`

用在：戰士導師（覺醒：斷劍誓約；戰士線 C-01～C-15 的主要對話者）

```text
〔共用前言〕
"Old Brown", a veteran warrior mentor, male, about 60. A broad, weathered, heavily lined face with a short grey-white beard, a healed scar through the left eyebrow, tired but unbroken eyes, stern expression. He is the last survivor of the First Garrison Army and walks with a limp: he leans on a crude iron-shod wooden crutch under his right arm. Dented, scratched grey iron plate on the shoulders and chest over a faded leather jerkin and a ragged grey tabard whose faded emblem is a SNAPPED LONGSWORD broken in two. A scorched, tattered iron-grey banner with the same broken-sword emblem is rolled and slung over his left shoulder. Heavy leather bracers, a thick belt with a worn sheathed short sword. Palette: iron grey, soot black, faded brown leather, a little rust and dull steel; no bright colors.
```

### 凱菈　`story_portrait_kaila.png`

用在：遊俠導師（覺醒：無影獵場；遊俠線 C-01～C-15 的主要對話者）

```text
〔共用前言〕
"Kaila", a ranger mentor, female, about mid-thirties. A lean, sharp, calm face half in the shadow of a deep hood, sharp amber eyes, a thin scar on the chin, a streak of ash-grey in her dark hair escaping the hood, tired and watchful, not smiling. A cold charcoal-grey-brown hooded cloak (dark ash grey with warm umber-brown wear, NO green anywhere because the background is a green chroma key) over fitted dark leather hunting gear, fingerless leather gloves, a quiver strap across the chest, a small barn-owl feather tied to the edge of the hood. Between two fingers of her raised right hand she holds a small dark-silver coin engraved with an owl feather. Her bow is NOT visible. Palette: cold charcoal grey, umber brown, dark leather brown, a faint silver glint from the coin; muted and cold, no green.
```

### 塞拉斯　`story_portrait_silas.png`

用在：法師導師（覺醒：禁忌星錨；法師線 C-01～C-15 的主要對話者）

```text
〔共用前言〕
"Silas", a mage mentor and renegade scholar of the Star-Anchor Council, male, about mid-fifties. A thin, angular, intelligent face, silver-streaked dark hair swept back, a trimmed grey goatee, a monocle with a CRACKED corner on his left eye that catches a faint cold blue glint, wry tired expression with a hint of dangerous curiosity. A wide dark navy-blue hooded robe (hood down) embroidered with dark-blue runes along the collar and cuffs, a worn leather shoulder satchel stuffed with scrolls, ink-stained long fingers; in his raised hand a small floating shard of ice-blue crystal. Palette: deep navy, charcoal, aged parchment, ice blue accents only on the monocle glint and the shard.
```

---

## C. 次要角色立繪

前言與參考圖同 B。**先把 B 的導師出完、風格確定後，再把其中一張導師立繪也加進參考圖**，這 8 位才會和導師同一個畫風。

### 加文（負傷斥候）　`story_portrait_gavin.png`

用在：Lv.4 強制劇本

```text
〔共用前言〕
"Gavin", a wounded scout, male, about early thirties. A pale, sweat-slick, unshaven, exhausted but wary face, bloodshot eyes. Torn dark leather scout armor, the LEFT forearm missing below the elbow with the stump wrapped in a blood-soaked cloth bandage, a small hand crossbow aimed low in his right hand, a sealed letter tucked in his belt, grey mist clinging to his shoulders. Palette: dirty brown leather, dried-blood red, ash grey.
```

### 鐵面霍克（背叛者）　`story_portrait_hawk.png`

用在：戰士線 C-04、C-09

```text
〔共用前言〕
"Iron-Face Hawk", a traitor knight, male, about forty. A black-iron half-faceplate covers his forehead and eyes down to the cheekbones (only the stern mouth and jaw are visible), heavy dented black iron plate armor with the same snapped-longsword emblem scratched out on the chest, a two-metre serrated greatsword resting on his shoulder with thin black mist curling around the blade; the blade shows a broken-sword engraving. Menacing, disciplined stillness. Palette: black iron, soot, dull red rust, a hint of dark mist.
```

### 腐化副官・格雷　`story_portrait_grey.png`

用在：戰士線

```text
〔共用前言〕
"Lieutenant Grey", a corrupted garrison lieutenant, male, about thirty-five. Once a proud officer: a torn grey officer's coat and a cracked pauldron, now black corruption veins crawling up the neck and across half of the face, one eye clouded dull black-violet, ragged short hair, a hollow tormented half-smile. A broken officer's sabre at his hip. Palette: grey cloth, sickly pale skin, black veins, a faint dull violet glow in one eye.
```

### 偽裝刺客・無面者　`story_portrait_faceless.png`

用在：遊俠線 C-04

```text
〔共用前言〕
"The Faceless", a disguised assassin, gender ambiguous. The head is covered by a smooth blank pale-grey porcelain-like mask with NO features except two thin eye slits; the clothes are deliberately ordinary townsperson clothes (a plain brown wool jacket, patched scarf) so the figure looks like a normal citizen from the neck down, but a thin dagger blade glints just out of the right sleeve. Unsettlingly still. Palette: plain browns and greys, pale mask, one cold steel glint.
```

### 影鴉・雷恩　`story_portrait_ren.png`

用在：遊俠線 C-06

```text
〔共用前言〕
"Ren the Shadow Crow", a rival hunter, male, about early thirties. A lean cold angular face with a thin beard stubble, long black hair tied back, dark eyes, a faint contemptuous expression. A black cloak trimmed at the shoulders with glossy crow feathers, a small crow skull fastened to the left shoulder strap, dark fitted leather armor, a black-fletched arrow held between two fingers. Palette: black, dark charcoal, glossy blue-black feather highlights, bone white of the skull.
```

### 異端審判官・維克多　`story_portrait_victor.png`

用在：法師線 C-04

```text
〔共用前言〕
"Inquisitor Victor", a council heretic-hunter, male, about forty-five. A severe, clean-shaven, pale face with a shaved or very closely cropped head, pale ice-blue eyes, thin lips, utterly merciless calm. A high-collared white-and-silver ceremonial inquisitor robe trimmed with dark grey, a silver Star-Anchor insignia (a stylised star pierced by a chain) on the chest, black leather gloves, holding a short brass-and-silver inquisitor's rod. Palette: cold white, silver, charcoal, ice blue; the cleanest, least dirty character in the set.
```

### 大賢者奧爾　`story_portrait_orr.png`

用在：法師線 C-09

```text
〔共用前言〕
"Grand Sage Orr", the ancient head of the Star-Anchor Council, male, very old (over ninety). A deeply lined, calm, almost gentle face with a long white beard and long white hair, eyes clouded pale blue as if filled with starlight, serene but ominous. A heavy layered midnight-blue robe embroidered with small silver constellation patterns, tiny crystal fragments floating slowly around his shoulders, a thin silver circlet. Palette: midnight blue, silver, white, faint star-blue glow.
```

### 初代空座王殘響　`story_portrait_firstking.png`

用在：法師線 C-06 / Lv.6 殘碑

```text
〔共用前言〕
"Echo of the First Empty-Throne King", a spectral echo made of solid cracked obsidian fragments, not a living person. A tall crowned figure in cracked black obsidian armor and a broken obsidian crown, the face stern and ancient but partly dissolving into drifting fragments, thin pale-cyan geometric system-pattern lines (the same kind of lines as a game system UI) glowing across the body, edges fragmenting into floating solid pieces; the body is fully OPAQUE (do NOT make it transparent or see-through, because the green-screen key would eat it; the game will adjust transparency later), shown as a solid shattered spirit made of cracked obsidian-grey pieces. NOTE: this is a different, much older ruler than the existing King Cyrus portraits; use them only as the dynasty/style hint. Palette: obsidian black, pale cyan lines, ghostly grey.
```

---

## D. 場景插畫（6 張，16:9）

**共用前言（每張都貼在最前面）**

```text
Use the attached image(s) ONLY as STYLE references from the same game: copy the painting style, lighting and color grading, NOT the composition.

Photographic-quality dark fantasy environment concept art, painted like key art of a dark realistic action RPG (Diablo IV, Path of Exile). NOT a cartoon, NOT anime, NO black ink outlines, NO cel shading; visible brush grain, weathered stone, dust, mist and subtle color variation. Low-key lighting, muted desaturated palette with ONE small accent color.
16:9 landscape aspect ratio, full-frame scene (no chroma-key background). The player character must NOT show their face: if a person is needed, show only a hand, or a small silhouette seen from behind, gender-neutral clothing in dark modern technical fabric.
No text, no letters, no UI, no watermark, no frame, no signature.
```

**上傳參考圖**：`art/story/reveals/story_reveal_ch1.png` 與 `assets/towns/new/ch1/master.webp`（只學畫風與色調，不學構圖）。輸出 1920×1080 以上。

### Lv.2 強制劇本：裂隙邊緣的生鏽軍牌　`story_scene_lv02.png`

```text
〔共用前言〕
Close-up of scorched black flagstones in a ruined border road. In a crack between the stones lies a corroded bronze military tag stamped with a town crest, half wiped clean of blood by a gloved thumb entering from the frame edge. Beside it: a half-broken longsword, a rolled leather map covered in hand-drawn route marks, and a cracked magic crystal shard glowing a faint warm orange. Dead corrupted hound silhouette blurred in the far background, a thin teal crack in the sky. Accent colour: the orange crystal glow.
```

### Lv.4 強制劇本：霧中求救的斷臂斥候　`story_scene_lv04.png`

```text
〔共用前言〕
A cliff edge swallowed by grey-white miasma rolling up from below. A wounded scout in torn leather armor slumps against a toppled stone pillar, his left forearm missing and wrapped in a blood-soaked cloth, aiming a small hand crossbow straight toward the viewer. Mist, broken stones, a dead thin tree. Cold desaturated greys with the dried-blood red as the only accent.
```

### Lv.6 強制劇本：廢棄聖壇的空座殘碑　`story_scene_lv06.png`

```text
〔共用前言〕
A circular stone altar half sunken in swamp mud under heavy fog. At its centre, instead of a statue, a gigantic obsidian throne cut cleanly in two halves, its base carved with precise glowing pale-cyan geometric system patterns. Above the split throne float three translucent weapon silhouettes: a burning greatsword (left), a silent longbow with twin blades (centre), and a hovering frost-and-flame spellbook (right). A tiny silhouette seen from behind stands at the altar steps for scale. Accent colour: pale cyan lines.
```

### 戰士覺醒：斷劍誓約　`story_scene_awk_warrior.png`

```text
〔共用前言〕
A ruined battlefield front line at dusk. The ground glows with a dark-gold war sigil circle. Ranks of translucent soldier ghosts in battered iron armor stand in formation all around, each pressing a ghostly heavy pauldron, helmet or greatsword toward the centre. In the foreground a gloved hand holds a rusty short blade that is being reforged into a thick steel longsword in a burst of gold light; a tattered iron-grey banner with a broken-sword emblem flies at the far left. Accent colour: dark gold.
```

### 遊俠覺醒：無影獵場　`story_scene_awk_ranger.png`

```text
〔共用前言〕
A moonlit ruined forest-city at night. Thin pale lines of sight and hearing radiate across the scene to show a predator's awareness: faint ripple rings where monsters tread on bones far away, narrow beams marking blind spots. In the foreground, seen from behind, a small silhouette in a dark hunting hood and light armor lifts a dark wooden hunting bow with a frost-iron arrow; a quiver glints at the hip. Accent colour: cold moonlight silver-blue.
```

### 法師覺醒：禁忌星錨　`story_scene_awk_mage.png`

```text
〔共用前言〕
A collapsed stone observatory under a crack in the sky. Chaotic abyssal magic hangs in the air as readable glowing lines, equations and rune-like code streams that are slowly aligning into clean geometry around a small silhouette seen from behind. A deep-blue embroidered robe and hood settle over the silhouette, and a gnarled dead-wood staff topped with an ice-blue crystal ignites in its hand. Floating shards of a star-shaped anchor structure in the background. Accent colour: ice blue.
```

---

## 收到圖之後我會做

- A：重跑去背切格＋品檢，通過後重新打包圖集（`tools/art/pack_novice_atlas.py`）。
- B／C：去背、縮成對話框尺寸、轉 webp 放 `assets/story/portraits/`，接上 S5 的對話框與導師 NPC。
- D：轉 webp，接上 Lv.2／4／6 強制劇本與三職覺醒的場景背景。
