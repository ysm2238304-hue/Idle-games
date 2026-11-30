#!/usr/bin/env python3
"""由 docs/plaza-prompts-gemini.md 的「P0 提示詞」與「四象限骨架」，產生已填好【】的完整提示詞 → docs/plaza-prompts-ready.md
（單一資料來源是 plaza-prompts-gemini.md；改了那邊就重跑這支）。用法：python3 tools/town/plaza_prompts_gen.py"""
import os, re

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'docs', 'plaza-prompts-gemini.md')
OUT = os.path.join(ROOT, 'docs', 'plaza-prompts-ready.md')

GATE = {
    1: ("Chapter 1 gate", "coarse-cut grey stone arch with oak beams, iron bands and a linen banner, an iron fire brazier on top", "warm amber #F59E0B"),
    2: ("Chapter 2 gate", "wet rock arch with giant mushroom caps growing on top, copper pipes and steam valves", "glowing teal-green #34D399 with violet #A855F7 accents"),
    3: ("Chapter 3 gate", "gothic pointed arch of bone ribs and spires, black iron fence and tombstone motifs", "ghostly blue fire #38BDF8 and bone white"),
    4: ("Chapter 4 gate", "squat trapezoid black basalt gate with riveted iron plates, brass gears and a chimney", "lava orange #F97316"),
    5: ("Chapter 5 gate", "baroque arch with spikes, gilded ornaments, skull reliefs and hanging chains", "crimson #B91C3C with magenta rune light #E879F9 and gold"),
    6: ("Chapter 6 gate", "ice crystal clusters with a carved viking dragon-prow wooden frame, rune stones and snow", "ice blue-white #E0F2FE with aurora green #34D399"),
    7: ("Chapter 7 gate", "arch woven from living tree roots and bamboo, vines, palm leaves and carved totems", "toxic glowing green #86EFAC"),
    8: ("Chapter 8 gate", "dark grey-gold marble classical columns with brass pipes, lightning rods and electric arcs", "electric yellow #FACC15 and sky blue #38BDF8"),
    9: ("Chapter 9 gate", "ivory marble round arch with a rose window, wine-red candles, rose vines and gold trim", "warm candlelight gold, wine red #7F1D1D and rose pink #E8A0A8"),
    10: ("Chapter 10 gate", "floating star-ring arch with crystal spires and constellation engravings", "violet #7C3AED and gold #FDE047 starlight"),
}

# 每個象限：(名稱, QUADRANT, [(章, 位置描述, x, y)], 涼亭, SEAMS, 附圖)
QUADS = [
    ('P1', 'NW', 'the north-west (upper-left) quarter of the plaza',
     [(3, 'far left edge, middle height', 280, 990), (4, 'upper left', 640, 610), (5, 'top, left of center', 1250, 345)],
     'two pavilions: top, about x=1560 y=440; left, about x=780 y=760',
     'the right edge and the bottom edge', 'plaza_nw_clean.png'),
    ('P2', 'NE', 'the north-east (upper-right) quarter of the plaza',
     [(6, 'upper right, near the top', 750, 345), (7, 'upper right', 1365, 610), (8, 'far right edge, middle height', 1720, 990)],
     'two pavilions: top, about x=440 y=440; right, about x=1220 y=760',
     'the left edge and the bottom edge', 'plaza_ne_clean.png'),
    ('P3', 'SW', 'the south-west (lower-left) quarter of the plaza',
     [(2, 'left', 460, 525), (1, 'bottom, left of center', 1110, 940)],
     'two pavilions: left, about x=780 y=490; bottom, about x=1500 y=810',
     'the right edge and the top edge; the middle of the right edge is the wide arrival avenue and must be plain open cobbled floor, without any dais, circle or rune', 'plaza_sw_clean.png'),
    ('P4', 'SE', 'the south-east (lower-right) quarter of the plaza',
     [(9, 'right', 1540, 525), (10, 'bottom, right of center', 890, 940)],
     'two pavilions: right, about x=1220 y=490; bottom, about x=500 y=810',
     'the left edge and the top edge; the middle of the left edge is the wide arrival avenue and must be plain open cobbled floor, without any dais, circle or rune', 'plaza_se_clean.png'),
]


def blocks(text):
    """依行掃描程式碼區塊（含 ```bash 這種有語言標記的），回傳每個區塊的內文"""
    out, cur = [], None
    for line in text.split('\n'):
        if line.startswith('```'):
            if cur is None: cur = []
            else: out.append('\n'.join(cur) + '\n'); cur = None
        elif cur is not None:
            cur.append(line)
    return out


def main():
    text = open(SRC, encoding='utf-8').read()
    bl = blocks(text)
    p0 = next(b for b in bl if b.startswith('Use the attached images as references. Image 1 is a GREY BLOCKOUT') and '【' not in b)
    skel = next(b for b in bl if '【QUADRANT】' in b)
    repaint = next(b for b in bl if b.startswith('Repaint this image'))
    seam = next(b for b in bl if b.startswith('Continue and complete this painting'))
    p0b = next(b for b in bl if b.startswith('Zoom out and extend this image'))
    out = ['# 王都廣場：已填好、可直接整段複製的提示詞（自動產生，請勿手改）\n',
           '> 由 `python3 tools/town/plaza_prompts_gen.py` 從 `docs/plaza-prompts-gemini.md` 產生。**依序出：P0 → P1 → P2 → P3 → P4**；P0 通過檢查後，P1～P4 都要附上 P0 的成果。',
           '> 風格參考圖轉檔指令見 `docs/plaza-prompts-gemini.md` 第 0 節（`refs/plaza/style_ch4.png`、`style_ch3.png`）。\n',
           '## P0　中央蓋圖\n附圖：`docs/town-ref/plaza_center_clean.png`、`refs/plaza/style_ch4.png`、`refs/plaza/style_ch3.png`\n',
           '```\n' + p0 + '```\n',
           '### P0 備案（還是偏卡通時：上傳第一版成果＋第 4 章主圖）\n',
           '```\n' + repaint + '```\n',
           '## P0b　外擴（P0 建築被畫面邊切掉時用：上傳 P0 成果，不用其他附圖）\n縮小到約 70% 放中央、外圍延伸、補完被切的屋頂與牆。**這張的成果才是 P1～P4 要附的「P0 成果」。**\n',
           '```\n' + p0b + '```\n']
    for tag, qk, qdesc, gates, pav, seams, blk in QUADS:
        g_lines = []
        for ch, where, x, y in gates:
            nm, mat, light = GATE[ch]
            g_lines.append(f"- {where} (about x={x}, y={y} of this image): the {nm}: {mat}; light color {light}.")
        s = skel.replace('【QUADRANT】', qdesc).replace('【GATES】', '\n'.join(g_lines)).replace('【PAVILIONS】', ' ' + pav + '.').replace('【SEAMS】', seams)
        assert '【' not in s, tag
        out += [f'## {tag}　{qk} 象限\n附圖：`docs/town-ref/{blk}`、**P0 的成果**、`refs/plaza/style_ch4.png`\n', '```\n' + s + '```\n']
    out += ['## 接縫補強（選用）\n把相鄰兩張已完成的圖各取 300px 寬的邊緣拼成一張、中間留空，上傳後貼：\n', '```\n' + seam + '```\n']
    open(OUT, 'w', encoding='utf-8').write('\n'.join(out))
    print('ok', OUT, len(out))


if __name__ == '__main__':
    main()
