#!/usr/bin/env python3
"""把 tools/town/plaza_plan.json 畫成王都廣場的灰階佈局圖（給出圖 AI 當構圖參考）。
輸出到 docs/town-ref/：
  plaza_overview_labeled.png   整體（給人看，有文字，縮小）
  plaza_center_clean.png       中央蓋圖（裂隙＋環形步道＋9 座設施）  2048x1280
  plaza_nw_clean.png / plaza_ne_clean.png / plaza_sw_clean.png / plaza_se_clean.png   四象限（外環：10 座章節門＋涼亭＋景觀）  2048x1280
座標：廣場主圖像素（4000x2500）×1.024 → 出圖像素；建築尺寸沿用 render_blockout.py 的檔次表（世界 px ×0.5）。
用法：python3 tools/town/plaza_blockout.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
P = json.load(open(os.path.join(os.path.dirname(__file__), 'plaza_plan.json')))
S = 1.024                      # 廣場主圖像素 → 出圖像素
H = 0.5                        # 世界 px → 出圖像素（世界＝主圖×2.048，出圖＝主圖×1.024）
FONT = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
TIERS = {'S': (300, 340, 200, 120), 'M': (420, 440, 280, 170), 'L': (560, 520, 380, 220), 'XL': (420, 720, 260, 160),
         'GATE': (300, 600, 240, 110), 'PAV': (200, 200, 150, 90)}
TONE = {'landmark': (205, 190, 150), 'waypoint': (180, 160, 205), 'decor': (172, 156, 138), 'gate': (150, 176, 178), 'fac': (150, 150, 150)}
CW, CH = int(P['canvas'][0] * S), int(P['canvas'][1] * S)       # 4096 x 2560
CX, CY = P['center']


def prism(d, cx, by, fw, fh, h, tone):
    b = (cx, by); r = (cx + fw / 2, by - fh / 2); t = (cx, by - fh); l = (cx - fw / 2, by - fh / 2)
    up = lambda q: (q[0], q[1] - h)
    d.polygon([l, b, up(b), up(l)], fill=tuple(int(v * 0.8) for v in tone), outline=(55, 55, 55))
    d.polygon([b, r, up(r), up(b)], fill=tuple(int(v * 0.62) for v in tone), outline=(55, 55, 55))
    d.polygon([up(l), up(b), up(r), up(t)], fill=tone, outline=(55, 55, 55))


def ell(d, cx, cy, rx, ry, **kw):
    d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], **kw)


def draw(labeled, part):
    """part：'all'＝全部；'center'＝只畫中央（裂隙、步道、設施）；'outer'＝只畫外環（章節門、涼亭）"""
    img = Image.new('RGB', (CW, CH), (88, 80, 72))
    d = ImageDraw.Draw(img, 'RGBA')
    f = lambda n: ImageFont.truetype(FONT, n)
    we = P['walkEllipse']
    ell(d, CX, CY, we['rx'], we['ry'], fill=(188, 184, 176))
    if part in ('all', 'center'):
        pr = P['promenade']
        ell(d, CX, CY, pr['rx'], pr['ry'], fill=(206, 202, 194), outline=(150, 146, 138), width=3)
        rf = P['rift']
        ell(d, CX, CY, rf['rx'], rf['ry'], fill=(40, 40, 44), outline=(20, 20, 22), width=4)
    if labeled:
        a = P['arrival']
        ell(d, a['x'], a['y'], a['rx'], a['ry'], fill=(170, 182, 196, 150), outline=(60, 90, 140, 220), width=3)
        d.text((a['x'] * S - 150, a['y'] * S - 14), '登入落點（引擎畫，不入圖）', font=f(26), fill=(20, 30, 60))
    objs = []
    if part in ('all', 'center'):
        for b in P['facilities']:
            t = b['tier']; role = b.get('role', 'fac')
            objs.append((b['y'], b['x'], t, TONE.get(role, TONE['fac']), b['label'] + f'（{t}）'))
    if part in ('all', 'outer'):
        for g in P['gates']:
            objs.append((g['y'], g['x'], 'GATE', TONE['gate'], g['label']))
        for x, y in P['pavilions']:
            objs.append((y, x, 'PAV', TONE['decor'], '涼亭／攤位'))
    for by, x, t, tone, label in sorted(objs):
        aw, ah, fw, fd = TIERS[t]
        cx, bb = x * S, by * S
        prism(d, cx, bb, fw * H, fd * H, (ah - fd) * H, tone)
        # 門前空地
        d.polygon([(cx, bb + 4), (cx + 60, bb - 26), (cx, bb - 56), (cx - 60, bb - 26)], outline=(40, 120, 220, 230), fill=(60, 140, 230, 38))
        if labeled:
            d.text((cx - 80, bb - ah * H - 28), label, font=f(24), fill=(10, 10, 10))
    if labeled:
        # 縫線與中央蓋圖範圍
        x0, y0, x1, y1 = [v * S for v in P['centerBox']]
        d.rectangle([x0, y0, x1, y1], outline=(220, 60, 60, 230), width=5)
        d.line([(CW / 2, 0), (CW / 2, CH)], fill=(60, 60, 220, 200), width=4)
        d.line([(0, CH / 2), (CW, CH / 2)], fill=(60, 60, 220, 200), width=4)
        d.rectangle([20, CH - 262, 1900, CH - 12], fill=(255, 255, 255, 230))
        d.text((40, CH - 254), '王都廣場「深淵裂隙環形廣場」・佈局計畫（廣場主圖 4000×2500，世界 ×2.048＝8192×5120）', font=f(34), fill=(10, 10, 10))
        for i, t in enumerate(['淺灰＝可走廣場　深褐＝景觀（外牆、峭壁、深淵…，要畫滿，不是黑色虛空）　中央深色＝深淵裂隙（不可走）',
                               '藍線＝四象限縫線（沿著寬闊素面大道，縫線上不放任何物件）　紅框＝中央蓋圖範圍（2000×1250）',
                               '青灰方塊＝章節門（10 座，沿外環）　灰色方塊＝設施（9 座，環繞裂隙）　棕色＝涼亭／攤位　藍菱形＝門前空地']):
            d.text((40, CH - 202 + i * 38), t, font=f(24), fill=(30, 30, 30))
    return img


def main():
    out = os.path.join(ROOT, 'docs', 'town-ref'); os.makedirs(out, exist_ok=True)
    full_outer = draw(False, 'outer'); full_center = draw(False, 'center')
    # 四象限：只含外環；中央蓋圖範圍內是素面廣場地板（由中央蓋圖覆蓋）
    quads = {'nw': (0, 0), 'ne': (2000, 0), 'sw': (0, 1250), 'se': (2000, 1250)}
    for k, (qx, qy) in quads.items():
        box = (int(qx * S), int(qy * S), int((qx + 2000) * S), int((qy + 1250) * S))
        full_outer.crop(box).save(os.path.join(out, f'plaza_{k}_clean.png'))
    x0, y0, x1, y1 = [int(v * S) for v in P['centerBox']]
    full_center.crop((x0, y0, x1, y1)).save(os.path.join(out, 'plaza_center_clean.png'))
    ov = draw(True, 'all')
    ov.resize((CW // 2, CH // 2), Image.LANCZOS).save(os.path.join(out, 'plaza_overview_labeled.png'))
    print('ok', [f for f in sorted(os.listdir(out)) if f.startswith('plaza_')])


if __name__ == '__main__':
    main()
