#!/usr/bin/env python3
"""依 docs/npc-ai-prompts.md 的角色描述與章節色調，產生每章一份 Gemini 出圖提示詞（可直接複製）。

  python3 tools/npc/gen_gemini_prompts.py --chapters 2-10          # 寫到 docs/npc-prompts-chN-gemini.md
  python3 tools/npc/gen_gemini_prompts.py --chapters 1 --out-dir /tmp/x   # 比對用，不覆蓋既有檔

每個角色 5 步：① 側面定稿 ② 背面定稿 ③ 側面走路 6 格 ④ 正面走路 6 格 ⑤ 背面走路 6 格。
特殊角色（飄浮、滑行、坐著不走、有光效）會自動換成對應的說法並在標題下加註。
"""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs' / 'npc-ai-prompts.md'

ROLE_CN = {
    'guard': '守衛', 'villager': '村民', 'smith': '鐵匠', 'alchemy': '煉金師', 'guild': '公會書記',
    'temple': '神殿角色', 'bounty': '賞金獵人', 'market': '商人', 'portal': '傳送門守衛', 'scout': '斥候',
    'altar': '祭壇角色', 'miner': '礦工', 'smuggler': '走私客', 'monk': '僧侶', 'chronicler': '編年史官',
    'worker': '工人', 'forgemaster': '鍛造大師', 'imp': '小惡魔', 'contractor': '契約惡魔', 'hunter': '獵人',
    'shaman': '薩滿', 'fisher': '採集者', 'witchdoctor': '巫醫', 'mechanic': '機械師', 'engineer': '工程師',
    'nun': '修女', 'penitent': '苦行者', 'scholar': '學者', 'weaver': '織星者',
}

TAGS = {
    1: 'grimdark medieval human town, earth browns and olive greens, iron and leather',
    2: 'goblin underground market, sickly green skin, rusty metal, mushrooms, dim cave palette',
    3: 'undead graveyard, ghostly teal and slate grey glow, black funeral cloth, bone',
    4: 'volcanic dwarven forge, black basalt armor with glowing orange lava cracks, embers',
    5: 'infernal gothic court, crimson, black and antique gold, horns, brimstone',
    6: 'frozen nordic village, icy blue and white fur, rune carvings, frost',
    7: 'swamp tribal village, moss green, wood, bone, feathers, murky water',
    8: 'steampunk city, brass, white and gold plate, copper pipes, electric blue sparks',
    9: 'holy crusader cathedral, crimson, white and gold, church vestments, sacred light',
    10: 'cosmic arcane observatory, deep purple and indigo, gold trim, starfield cloth, glowing stars',
}

WALK_POSES = ('(1) right heel striking the ground in front, left toe pushing off behind, left arm forward, right arm back; '
              '(2) right foot flat bearing weight, body at its lowest point, left leg lifting and swinging forward; '
              '(3) left leg passing the standing right leg, body at its highest point; '
              '(4) left heel striking the ground in front, right toe pushing off behind, right arm forward, left arm back; '
              '(5) left foot flat bearing weight, body at its lowest point, right leg lifting and swinging forward; '
              '(6) right leg passing the standing left leg, body at its highest point. '
              'Arms swing opposite to the legs; cloth and cape sway slightly.')
HOVER_POSES = ('(1) wings raised high, body at its highest point; (2) wings sweeping down, body rising slightly; '
               '(3) wings fully down, body at its lowest point; (4) wings starting to rise, body drifting up; '
               '(5) wings half raised, body near its middle height; (6) wings nearly at the top, ready to loop back to pose 1. '
               'The body bobs gently up and down by only a small amount and stays at the same horizontal position in every cell; '
               'tail and cloth sway slightly.')
GLIDE_POSES = ('(1) hem and cloak swept slightly back, body at its middle height; (2) body rising, hem lifting; '
               '(3) body at its highest point, cloak billowing backward; (4) hem and cloak settling, body descending; '
               '(5) body at its lowest point, hem swaying forward; (6) body rising back toward the pose-1 height, ready to loop. '
               'The figure glides smoothly without legs stepping; the bottom edge of the figure stays on the same horizontal line in every cell.')

FX_RE = re.compile(r'flam|lava|glow|spectral|smoke|spark|lightning|electric|aurora|wisp|embers|steam|crackl|mist|ghost|sacred|star', re.I)
FX_SENT = ('Keep any glow, fire, smoke, steam, sparks or magic effects small, opaque and attached to the character: '
           'no aura, no halo and no loose particles floating on the background.')
OPAQUE_SENT = 'Paint the figure as a solid, fully opaque painting with clean edges, no transparency, no checkerboard pattern.'

# (章, 角色) → 模式：'hover' 飄浮 / 'glide' 滑行（無腿）/ 'seated' 坐著不走
SPECIAL = {(5, 'imp'): 'hover', (3, 'portal'): 'glide', (4, 'market'): 'seated'}


def parse_roles():
    text = SRC.read_text(encoding='utf-8')
    sec = text.split('## 6.', 1)[1]
    data = {}
    for m in re.finditer(r'### 第 (\d+) 章\n(.*?)(?=\n### 第|\n---)', sec, re.S):
        ch = int(m.group(1))
        rows = []
        for line in m.group(2).splitlines():
            r = re.match(r'\|\s*([a-z0-9]+)(\s*★)?\s*\|\s*(.+?)\s*\|\s*$', line)
            if r and r.group(1) != '代號':
                rows.append((r.group(1), bool(r.group(2)), r.group(3)))
        data[ch] = rows
    return data


def bg_words(ch):
    return ('pure bright magenta (#FF00FF)', '#FF00FF', 'magenta') if ch in (2, 7) else ('pure bright green (#00FF00)', '#00FF00', 'green')


def build(ch, role, desc, step, mode):
    tag = TAGS[ch]
    bgw = bg_words(ch)[0]
    style = ('Dark fantasy hand-painted game character sprite in the style of Diablo 4: semi-realistic painterly illustration, '
             f'detailed worn materials, muted desaturated palette ({tag}), soft rim light from the upper left, '
             'crisp readable silhouette, camera slightly above (about 25 degrees looking down).')
    desc_clean = desc.rstrip('.')
    extra = []
    if FX_RE.search(desc_clean):
        extra.append(FX_SENT)
    if re.search(r'translucent|ghost made|mist', desc_clean, re.I):
        extra.append(OPAQUE_SENT)
    bg = (f'Background: one flat, perfectly uniform {bgw} and nothing else. No floor, no ground, no shadow under or around the character, '
          'no vignette, no gradient, no text, no watermark, no border, no white outline, no glow outline.')
    if extra:
        bg += ' ' + ' '.join(extra)
    keep = 'Keep the exact same character: same face, outfit, colors, props and painting style.'
    feet = 'with both feet on one horizontal line' if mode not in ('hover', 'glide') else (
        'hovering in the air with its lowest point at about 12% above the bottom edge' if mode == 'hover' else
        'gliding just above the ground with the bottom edge of the figure on one clean horizontal line')
    if step in (1, 2):
        view = ('in a strict side profile view facing RIGHT' if step == 1 else
                'in a back view, seen from directly behind facing away from the camera')
        pose = 'standing in a relaxed neutral pose' if mode not in ('hover', 'glide') else (
            'in a relaxed neutral hovering pose with wings half open' if mode == 'hover' else 'in a relaxed neutral floating pose')
        if mode == 'seated':
            pose = 'sitting in the same place as in the reference (keep the same container and props)'
            feet = 'fully visible, nothing cropped'
        return (f'Attached is the reference image of this character. {keep} Redraw this character {view}, {pose}, '
                f'full body from head to feet fully visible {("" if mode == "seated" else feet + ", ")}filling about 85% of the image height. '
                f'{style} Character: {desc_clean}. {bg} Generate exactly one character in a single image. Aspect ratio 3:4.').replace(
                    'visible fully visible', 'visible').replace(', fully visible, nothing cropped,', ', nothing cropped,')
    views = {3: 'in strict side profile facing RIGHT', 4: 'facing the camera, walking straight toward the viewer',
             5: 'seen from directly behind, walking straight away from the viewer'}
    poses = {None: WALK_POSES, 'hover': HOVER_POSES, 'glide': GLIDE_POSES}[mode]
    kind = {None: 'walk cycle', 'hover': 'hover-flight cycle', 'glide': 'gliding cycle'}[mode]
    verb = {3: 'strict side profile facing RIGHT'}
    if mode == 'hover':
        views = {3: 'in strict side profile facing RIGHT', 4: 'facing the camera, hovering in place', 5: 'seen from directly behind, hovering in place'}
    elif mode == 'glide':
        views = {3: 'in strict side profile facing RIGHT', 4: 'facing the camera, gliding straight toward the viewer', 5: 'seen from directly behind, gliding straight away from the viewer'}
    base = 'on the same horizontal line in every cell' if mode is None else 'at the same level reference in every cell'
    low = 'feet' if mode is None else 'lowest part of the character'
    return (f'Using the attached reference image(s) of this exact character (keep the same face, outfit, colors, props and painting style), '
            f'create a sprite sheet of a seamless 6-frame {kind}, {views[step]}. '
            'Layout: a grid of 3 columns and 2 rows with equal cells (frames 1-3 on the top row left to right, frames 4-6 on the bottom row left to right). '
            f'Every cell shows the full character from head to feet at exactly the same scale, centered in its cell, with the {low} {base}, '
            'and the character does not travel across the cell. '
            f'The six poses, in order: {poses} {style} Character: {desc_clean}. {bg} No grid lines, no numbers, no labels. Aspect ratio 3:2.')


def role_section(ch, role, patrol, desc):
    mode = SPECIAL.get((ch, role))
    cn = ROLE_CN.get(role, role)
    out = [f'## {cn}{" ★巡邏" if patrol else ""}（`{role}`）', '', f'**角色描述**：{desc}', '']
    notes = []
    if mode == 'seated':
        notes.append('這個角色是坐在箱子裡、不會走路，**只做 ①②**（③④⑤ 不用做）。若之後想讓它有動作，另外做待機動畫。')
    if mode == 'hover':
        notes.append('這個角色是飄浮飛行，③④⑤ 的提示詞已改成「拍翅膀上下浮動」，不是走路。整理時用同樣的指令即可。')
    if mode == 'glide':
        notes.append('這個角色是滑行的幽靈（沒有腿），③④⑤ 的提示詞已改成「滑行」。要求畫成不透明，避免 Gemini 產生半透明或棋盤格。')
    if ch in (2, 7) and re.search(r'purple|violet|magenta|pink', desc, re.I):
        notes.append('背景是洋紅色，這個角色有紫色物件；去背時可能被一起吃掉。若切圖後紫色部分邊緣破損，回報我，我調去背工具。')
    for n in notes:
        out += [f'> ⚠️ {n}', '']
    steps = [(1, '① 側面定稿', f'上傳 `refs/ch{ch}/{role}_front.png`'),
             (2, '② 背面定稿', f'上傳 `{role}_front.png` 與 ① 的結果'),
             (3, '③ 側面走路 6 格', '上傳 ① 的結果'),
             (4, '④ 正面走路 6 格', f'上傳 `{role}_front.png`'),
             (5, '⑤ 背面走路 6 格', '上傳 ② 的結果')]
    if mode == 'hover':
        steps[2:] = [(3, '③ 側面飛行 6 格', '上傳 ① 的結果'), (4, '④ 正面飛行 6 格', f'上傳 `{role}_front.png`'), (5, '⑤ 背面飛行 6 格', '上傳 ② 的結果')]
    if mode == 'glide':
        steps[2:] = [(3, '③ 側面滑行 6 格', '上傳 ① 的結果'), (4, '④ 正面滑行 6 格', f'上傳 `{role}_front.png`'), (5, '⑤ 背面滑行 6 格', '上傳 ② 的結果')]
    for n, title, up in steps:
        if mode == 'seated' and n > 2:
            continue
        out += [f'### {title}（{up}）', '```', build(ch, role, desc, n, mode), '```', '']
    out += ['---', '']
    return '\n'.join(out)


def chapter_doc(ch, rows):
    _, _, key = bg_words(ch)
    hexcol = bg_words(ch)[1]
    patrol = [r for r, p, _ in rows if p]
    head = f"""# 第 {ch} 章 {len(rows)} 個 NPC：Gemini 出圖提示詞（可直接複製）

> 對象：Gemini 的圖像生成／編輯（可上傳參考圖、可用自然語言指定比例）。每個提示詞都是**完整獨立**的，整段複製貼上即可。
> 流程與第 1 章相同，已用守衛實測：側面朝右、6 格走路、切圖與去背都通過。細節見 `docs/npc-ai-prompts.md`、`tools/npc/README.md`。

## 開始前（只做一次）
1. 匯出參考圖：
   ```bash
   python3 tools/npc/export_refs.py --chapter {ch} --out refs/ch{ch}
   ```
   會得到 `refs/ch{ch}/<角色>_front.png` 共 {len(rows)} 張（現有正面圖，貼在{'洋紅' if key == 'magenta' else '純綠'}底、放大 2 倍）。
2. **每個角色開一個新的 Gemini 對話**（同一對話連續出圖角色比較不會跑掉）。
3. 本章背景色是 **{hexcol}（{'洋紅' if key == 'magenta' else '綠'}）**{'——因為角色多為綠色皮膚／苔蘚色，用綠幕會被一起去掉' if key == 'magenta' else ''}。Gemini 若回傳棋盤格「透明背景」或白底，回覆：`Replace the background with one flat uniform {bg_words(ch)[0]}, nothing else.`
4. 一次只生一張；不滿意就在同一對話回覆修改（例如 `Keep everything, but make both feet touch the same ground line`）。

## 每個角色 5 個步驟（照順序）
| 步驟 | 要上傳的圖 | 結果存成 |
|---|---|---|
| ① 側面定稿 | `refs/ch{ch}/<角色>_front.png` | `raw/ch{ch}/<角色>_side_ref.png` |
| ② 背面定稿 | `<角色>_front.png` ＋ ① 的結果 | `raw/ch{ch}/<角色>_back_ref.png` |
| ③ 側面走路 6 格 | ① 的結果 | `raw/ch{ch}/<角色>_walk_side.png` |
| ④ 正面走路 6 格 | `<角色>_front.png` | `raw/ch{ch}/<角色>_walk_front.png` |
| ⑤ 背面走路 6 格 | ② 的結果 | `raw/ch{ch}/<角色>_walk_back.png` |

> ★ 巡邏角色（本章：{'、'.join(f'`{r}`' for r in patrol)}）會往任意方向走，**①～⑤ 全做**；其他設施 NPC 目前只左右散步，**先做 ①③** 就能解決大部分「倒著走」。

## 整理成遊戲用單張（每張 6 格圖各跑一次，以 {rows[0][0]} 為例）
```bash
python3 tools/npc/prep_npc_frames.py --chapter {ch} --role {rows[0][0]} --kind walk --dir side  --src raw/ch{ch}/{rows[0][0]}_walk_side.png  --grid 3x2 --out art/npc_dir/ch{ch} --key {key}
python3 tools/npc/prep_npc_frames.py --chapter {ch} --role {rows[0][0]} --kind walk --dir front --src raw/ch{ch}/{rows[0][0]}_walk_front.png --grid 3x2 --out art/npc_dir/ch{ch} --key {key}
python3 tools/npc/prep_npc_frames.py --chapter {ch} --role {rows[0][0]} --kind walk --dir back  --src raw/ch{ch}/{rows[0][0]}_walk_back.png  --grid 3x2 --out art/npc_dir/ch{ch} --key {key}
python3 tools/npc/pack_npc_dir.py --chapter {ch} --src art/npc_dir/ch{ch}
```
若 Gemini 生出的 6 格排列不整齊（格子大小不一、角色跨格），改成**逐格生圖**：把 ③ 步提示詞中的 sprite sheet 與 grid 說明換成「Frame N only」，只留下對應那一格的姿勢描述，再用 `--src 資料夾` 方式整理。

---

"""
    tail = f"""## 出圖後自查
- [ ] 背景是純{'洋紅' if key == 'magenta' else '綠'}、沒有地面／陰影／白邊
- [ ] 6 格的服裝、配件、顏色一致，腳底在同一條水平線
- [ ] 側面圖一律朝右（朝左就在整理指令加 `--mirror`）
- [ ] 第 6 格接回第 1 格看起來順（循環）
- [ ] 光效、火焰、煙霧沒有飄到角色外面（會破壞去背）
"""
    return head + '\n'.join(role_section(ch, r, p, d) for r, p, d in rows) + tail


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--chapters', default='2-10')
    ap.add_argument('--out-dir', default=str(ROOT / 'docs'))
    a = ap.parse_args()
    lo, _, hi = a.chapters.partition('-')
    chs = range(int(lo), int(hi or lo) + 1)
    data = parse_roles()
    out = Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for ch in chs:
        rows = data[ch]
        p = out / f'npc-prompts-ch{ch}-gemini.md'
        p.write_text(chapter_doc(ch, rows), encoding='utf-8')
        print(f'第 {ch} 章：{len(rows)} 角色 → {p}（{p.stat().st_size // 1024} KB）')


if __name__ == '__main__':
    main()
