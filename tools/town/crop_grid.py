#!/usr/bin/env python3
"""把主圖裁出一或多塊區域、放大、疊上「直接標世界座標」的格線（每 --step 一條，標在格線上），並排成一張圖。
用來讀出建築地基／輪廓／門的座標，不需要自己換算。
用法：python3 tools/town/crop_grid.py 主圖 輸出.png --world 4000x2500 --step 50 --box x1,y1,x2,y2 [--box ...] [--cellw 1000]
  --world  主圖視為多大的座標系（廣場主圖 4000x2500）
  --box    要裁的區域（座標系內）；可重複，最多 3 個，並排（每個寬 --cellw 像素）"""
import argparse
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('master'); ap.add_argument('out')
ap.add_argument('--world', default='4000x2500'); ap.add_argument('--step', type=int, default=50)
ap.add_argument('--box', action='append', required=True); ap.add_argument('--cellw', type=int, default=1000)
ap.add_argument('--poly', action='append', default=[], help='疊畫多邊形檢查：x,y;x,y;...（座標系內）')
a = ap.parse_args()
W, H = map(int, a.world.lower().split('x'))
im = Image.open(a.master).convert('RGB')
sx, sy = im.width / W, im.height / H
font = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 18)
tiles = []
for b in a.box:
    x1, y1, x2, y2 = map(int, b.split(','))
    k = a.cellw / (x2 - x1)
    t = im.crop((round(x1 * sx), round(y1 * sy), round(x2 * sx), round(y2 * sy))).resize((a.cellw, round((y2 - y1) * k)), Image.LANCZOS)
    d = ImageDraw.Draw(t, 'RGBA')
    gx = (x1 // a.step + 1) * a.step
    while gx < x2:
        X = (gx - x1) * k; major = gx % (a.step * 2) == 0
        d.line([(X, 0), (X, t.height)], fill=(255, 255, 255, 110 if major else 55), width=1)
        if major: d.text((X + 2, 2), str(gx), font=font, fill=(255, 255, 0, 255))
        gx += a.step
    gy = (y1 // a.step + 1) * a.step
    while gy < y2:
        Y = (gy - y1) * k; major = gy % (a.step * 2) == 0
        d.line([(0, Y), (t.width, Y)], fill=(255, 255, 255, 110 if major else 55), width=1)
        if major: d.text((2, Y + 2), str(gy), font=font, fill=(255, 255, 0, 255))
        gy += a.step
    for ps in a.poly:
        pts = [((float(p.split(',')[0]) - x1) * k, (float(p.split(',')[1]) - y1) * k) for p in ps.split(';')]
        d.polygon(pts, outline=(0, 255, 255, 255), fill=(0, 255, 255, 40))
    tiles.append(t)
Wt = sum(t.width for t in tiles) + 6 * (len(tiles) - 1); Ht = max(t.height for t in tiles)
out = Image.new('RGB', (Wt, Ht), (0, 0, 0)); x = 0
for t in tiles:
    out.paste(t, (x, 0)); x += t.width + 6
out.save(a.out); print('ok', out.size)
