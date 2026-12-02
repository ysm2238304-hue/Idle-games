#!/usr/bin/env python3
"""產生法師 12 向的生圖提示詞：docs/mage-12dir/prompts.md（內容固定，改規格請改這支再重跑）"""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'mage-12dir', 'prompts.md')

CHAR = ("A male dark-fantasy mage: shoulder-length messy black hair, stern lean face, ornate bronze-gold pauldrons with round studs on both shoulders, "
        "long dark navy-blue coat with blue embroidered trim and a vertical embroidered panel down the front, a long dark cape that flows behind him, "
        "black trousers, BROWN leather boots with gold buckles and straps (not plain black), and a gnarled wooden staff topped with a glowing cyan ice crystal held in his RIGHT hand. "
        "Hold the staff DIAGONALLY in front of the body: the butt end low near his feet and the glowing crystal head up at shoulder/neck height beside his body (NOT held low at the waist).")
STYLE = ("Painterly dark-fantasy ARPG character sprite (Diablo-like), rich detail, slightly elevated fixed camera (about 25 degrees above eye level). "
         "LIGHTING: soft, neutral, even studio-style lighting with NO strong directional light, NO strong cast shadows on the body and NO colored environment light, so the sprite can be tinted by the game scene later. "
         "EDGES: a very thin dark outline around the whole silhouette (about 1 px at 224 px height) so it stays readable when shrunk to half size. "
         "TEXTURE: keep visible fabric weave, metal scratches, leather wear and grime; do not make it smooth, airbrushed or plastic. Keep natural warm skin tones (not grey). "
         "Match the attached reference EXACTLY in face, hair, armor, colors, proportions and painting style. Do not redesign anything.")
SHEET = ("OUTPUT FORMAT: ONE image containing {n} frames in ONE horizontal row, equal spacing, each frame a square cell with the full body inside and at least 10% empty margin, "
         "all frames the SAME scale, feet on the SAME baseline, character centered in its cell and staying in place (no travelling across the cell). "
         "Solid flat #FF00FF magenta background everywhere, no ground, no cast shadow, no text, no labels, no grid lines, no frame borders. "
         "Do not use magenta, pink or purple on the character.")
ANGLE = {
 0:   "FRONT view: facing straight toward the camera.",
 30:  "Turned only 30 degrees from the FRONT toward the VIEWER'S RIGHT: this must look MUCH closer to the FRONT reference than to a side view. Chest, belly and both shoulders still clearly face the camera, the face looks almost straight at the camera with the nose just slightly to the viewer's right, and the character's left shoulder is only slightly nearer to the camera. It must NOT be a three-quarter or side view.",
 60:  "Turned 60 degrees from the FRONT toward the VIEWER'S RIGHT: a clear three-quarter front view, moving toward the lower-right of the screen.",
 90:  "Pure SIDE profile facing the VIEWER'S RIGHT.",
 120: "Turned 120 degrees from the FRONT toward the VIEWER'S RIGHT: halfway between a SIDE profile and a BACK view. The body is rotated so that we see his BACK and also clearly see his RIGHT side: the right shoulder pauldron, the right arm and the side of the coat are turned toward the viewer's right, the back of his head is visible with part of the side of his face/jaw line and nose edge in profile, and both of his shoulders are NOT lined up flat to the camera (the left shoulder is hidden behind the body). He walks toward the upper-right of the screen. It must NOT be a straight back view and NOT a pure side view.",
 150: "Turned 150 degrees from the FRONT toward the VIEWER'S RIGHT: almost a BACK view, slightly rotated so the right side of his back is toward the viewer's right.",
 180: "BACK view: facing directly away from the camera.",
}
ACT = {
 'idle': (4, "STANDING IDLE loop, 4 frames. The character STANDS STILL: both feet are FLAT on the ground in exactly the SAME position and the same stance in all 4 frames (feet apart about shoulder width, like the attached idle reference) - NOT walking, NOT mid-step, no heel lifted, legs and boots do not move at all. Only the upper body animates, very subtly: slow breathing (chest and shoulders rise and fall by 2-3 px), the cape and coat hem hang naturally at rest and sway only very slightly (NO wind, NOT billowing), and the staff crystal glow pulses softly. The attached WALK reference (if any) is ONLY for the face, armor and viewing angle, NOT for the pose or the legs. Frame 4 must lead smoothly back into frame 1."),
 'walk': (8, "NATURAL WALK cycle (NOT a run, NOT a sprint, NOT a leap, and NOT a stiff shuffle), 8 frames, seamless loop, in place (no travelling). Ordinary human walking steps: the distance between the front foot and the back foot at full stride is about 45% of the character's height. In the passing phase the lifted foot CLEARLY leaves the ground (heel and toes lifted, knee bent, about 10% of the character's height above the ground), and the other foot is flat on the ground; at most ONE foot is in the air at a time, never both. LEFT and RIGHT feet clearly swap forward and back positions between the first half and the second half of the cycle. The legs MUST look visibly different in EVERY frame (different foot positions, knee angles), with 8 evenly spaced phases (contact, down, passing, up for each leg) and NO duplicated or near-identical frames, and the torso bobs up and down slightly with each step. Cape and coat hem sway gently behind, the staff is held steadily with only a small natural swing. Use the attached images ONLY for appearance and viewing angle, NOT for the stride size. Frame 8 must lead smoothly back into frame 1."),
 'atk1': (4, "BASIC ATTACK, 4 frames: wind-up with the staff pulled back, a fast forward thrust, fully extended thrust with a small cyan spark at the crystal, then recover to a ready stance. The thrust goes in the direction he is facing."),
}
# 需要新做的工作（角度, 動作, 參考圖, 備註）
JOBS = [
 (30, 'walk', ['mage_ref_a00_idle.png', 'mage_ref_a00_atk1.png'], '★重做：小步快走、角度要接近正面'),
 (0,  'walk', ['mage_ref_a00_idle.png', 'mage_ref_a00_atk1.png'], ''),
 (120,'walk', ['mage_ref_a90_idle.png', 'mage_ref_a180_idle.png'], '★重做：要看得到側面輪廓（上一張太像正背面，已改成 150°）'),
 (60, 'walk', ['mage_ref_a00_idle.png', 'mage_ref_a90_idle.png'], '現有 60° 走路只有 2 種姿勢，需重做'),
 (90, 'walk', ['mage_ref_a90_idle.png', 'mage_ref_a00_idle.png'], '現有側面走路只有 2 種姿勢，需重做'),
 (180,'walk', ['mage_ref_a180_idle.png', 'mage_ref_a90_idle.png'], '現有背面走路只有 2 種姿勢，需重做'),
 (150,'walk', ['mage_ref_a180_idle.png', 'mage_ref_a90_idle.png'], '參考用待機圖（現有走路圖只有 2 種姿勢，不要拿來學步伐）'),
 (30, 'idle', ['mage_ref_a00_idle.png', 'mage_ref_a00_atk1.png'], ''),
 (60, 'idle', ['mage_new_a60_walk_f0.png', 'mage_ref_a00_idle.png'], '外觀與角度參考：新做的 60° 走路第 0 格'),
 (120,'idle', ['mage_new_a120_walk_f0.png', 'mage_ref_a90_idle.png'], '外觀與角度參考：新做的 120° 走路第 0 格'),
 (150,'idle', ['mage_new_a150_walk_f0.png', 'mage_ref_a180_idle.png'], '外觀與角度參考：新做的 150° 走路第 0 格'),
 (30, 'atk1', ['mage_ref_a00_atk1.png', 'mage_new_a30_walk_f0.png'], ''),
 (60, 'atk1', ['mage_ref_a90_atk1.png', 'mage_new_a60_walk_f0.png'], ''),
 (120,'atk1', ['mage_ref_a90_atk1.png', 'mage_new_a120_walk_f0.png'], ''),
 (150,'atk1', ['mage_ref_a180_atk1.png', 'mage_new_a150_walk_f0.png'], ''),
]

def main():
    L = ['# 法師 12 向：生圖提示詞（自動產生，請勿手改；改 `tools/art/make_prompts_mage.py` 後重跑）', '',
         '**怎麼用**：每份工作一段。上傳該段列出的「參考圖」（在 `docs/mage-12dir/ref/`），把「提示詞」整段貼上，產出後存成指定檔名傳給我。',
         '同一份工作請多生幾張挑最穩的；挑圖標準見 README。', '',
         '> 角度說明：0°＝正面朝向鏡頭，90°＝側面朝畫面右邊，180°＝背面。往左的方向（330°、300°…）由程式把圖左右翻轉得到，所以只需要畫 0°～180°。', '']
    for ang, act, refs, note in JOBS:
        n, adesc = ACT[act]
        name = f'mage_{ {0:"a00",30:"a30",60:"a60",90:"a90",120:"a120",150:"a150",180:"a180"}[ang] }_{act}'
        L += [f'## {name}.png　（{ang}°・{ {"idle":"待機","walk":"走路","atk1":"普攻1"}[act] }・{n} 格）{("　" + note) if note else ""}', '',
              '**上傳參考圖**：' + '、'.join(f'`{r}`' for r in refs) + '（另可附 `mage_ref_lock_sheet.png` 鎖定外觀）', '',
              '```text',
              'Use the attached images as the exact character design and painting style reference. ' + CHAR,
              STYLE,
              'VIEW ANGLE: ' + ANGLE[ang],
              'ANIMATION: ' + adesc,
              SHEET.format(n=n),
              '```', '']
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write('\n'.join(L))
    print('wrote', os.path.normpath(OUT), len(JOBS), 'jobs')

main()
