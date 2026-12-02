#!/usr/bin/env python3
"""產生法師 12 向「其他技能動作」（atk2／cast／buff／dash／special）的生圖提示詞：docs/mage-12dir/prompts_skills.md
每個動作 × 4 個新視角（30／60／120／150）＝ 20 份，每份 4 格。0／90／180 沿用現有 4 向圖。"""
import os, sys, importlib.util
HERE = os.path.dirname(__file__)
spec = importlib.util.spec_from_file_location('mp', os.path.join(HERE, 'make_prompts_mage.py'))
mp = importlib.util.module_from_spec(spec); spec.loader.exec_module(mp)
OUT = os.path.join(HERE, '..', '..', 'docs', 'mage-12dir', 'prompts_skills.md')

LEAD = ("Use the attached images as the exact character design and painting style reference. "
        "The FIRST attached image is the POSE-SEQUENCE reference: it shows the same 4 animation poses from a DIFFERENT view angle; redraw the SAME 4 poses (same order, same energy) rotated to the NEW view angle described below. "
        "The LAST attached image shows the exact appearance and the exact new view angle (use it for face, armor, colors and for how far the body is turned). ")
ACT = {
 'atk2': ('重攻擊（普攻 2）', "HEAVY ATTACK, 4 frames, same poses as the first reference: (1) a low wide crouch with the staff pulled back low, (2) the staff raised high overhead with both hands, (3) a powerful forward/downward slam with the staff swung diagonally in the direction he faces and a cyan flash at the crystal, (4) recover with the staff held across the body. The character stays in place."),
 'cast': ('施法', "SPELL CAST, 4 frames, same poses as the first reference: (1) ready stance holding the staff, (2) the staff swung out to one side while the free left hand rises, (3) both arms spread wide, staff raised, crystal glowing brightly, (4) settle back to the ready stance. The character stays in place."),
 'buff': ('自我增益', "SELF-BUFF, 4 frames, same poses as the first reference: (1) staff held upright at his side, (2) staff planted upright in front of him while the free hand is pulled to the chest, (3) both arms spread wide in a power-up pose with the cape billowing and a faint cyan glow, (4) settle back. The character stays in place."),
 'dash': ('衝刺／閃現', "DASH / BLINK, 4 frames, same poses as the first reference: (1) deep forward-leaning crouch with the cape streaming backward and the staff held low, (2) an explosive lunge leaning strongly in the direction he faces, (3) stretched-out airborne pose with the free hand reaching forward and the cape flying behind (feet may lift slightly off the ground), (4) landing in a low crouch. The character stays inside the cell (no travelling across it): the body lean and the flying cape show the motion."),
 'special': ('大招／特殊', "ULTIMATE CHANNEL, 4 frames, same poses as the first reference: (1) lean forward with the free hand thrust out and the staff pointing ahead, (2) deep stance with the free hand outstretched and the cape flaring, (3) a dramatic peak pose with coat and cape flaring wide and a strong cyan glow at the crystal, (4) settle into a stable stance holding the staff. The character stays in place."),
}
ANGLES = [30, 60, 120, 150]
# 動作參考圖（現有 4 向：a00 正面／a90 側面／a180 背面）
POSE_REF = {30: ['a00'], 60: ['a00', 'a90'], 120: ['a90', 'a180'], 150: ['a180']}

def main():
    L = ['# 法師 12 向：其他技能動作提示詞（重攻擊／施法／增益／衝刺／大招 × 30°／60°／120°／150°）', '',
         '共 20 份，每份 4 格、一橫排、洋紅 #FF00FF 背景。做好後依檔名存檔傳給我（檔名：`mage_a<角度>_<動作>.png`）。', '',
         '**上傳順序很重要**：先傳「動作參考圖」（第一張），最後傳「外觀／角度參考圖」（`mage_new_a<角度>_walk_f0.png`）。',
         '動作參考圖在 `ref_skills/`（也在 `mage_ref_skills.zip`）；外觀／角度參考圖在 `ref/`（也在 `mage_ref_all.zip` 與 `mage_ref_skills.zip`）。', '',
         '## 挑圖共同檢查點', '',
         '1. 4 格姿勢順序與第一張參考圖相同（只是換了視角）。',
         '2. 雙腳大致站在原地（衝刺的空中格例外，可離地一點）。',
         '3. 臉、肩甲、衣服花紋與定案的走路圖一致；靴子是棕色；法杖在右手。',
         '4. 視角不要跑掉：30° 仍接近正面、150° 仍接近背面。', '',
         '---', '']
    for act, (zh, desc) in ACT.items():
        for ang in ANGLES:
            name = f'mage_a{ang}_{act}'
            poses = [f'`mage_ref_{t}_{act}.png`' for t in POSE_REF[ang]]
            L += [f'## {name}.png　（{ang}°・{zh}・4 格）', '',
                  '**上傳（依序）**：' + '、'.join(poses) + f'、`mage_new_a{ang}_walk_f0.png`（最後一張）', '',
                  '```text', LEAD + mp.CHAR, mp.STYLE, 'VIEW ANGLE: ' + mp.ANGLE[ang].replace('moving toward the lower-right of the screen', 'facing toward the lower-right of the screen').replace('He walks toward', 'He faces toward'),
                  'ANIMATION: ' + desc, mp.SHEET.format(n=4), '```', '']
    open(OUT, 'w', encoding='utf-8').write('\n'.join(L))
    print('wrote', os.path.normpath(OUT), len(ACT) * len(ANGLES), 'jobs')
main()
