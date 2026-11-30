#!/usr/bin/env python3
"""把版面檔（世界座標 4096x2560）畫在主圖上檢查對位：可走區＝綠、地基＝紅、輪廓＝黃、門＝藍、出生＝白、道具＝橘。
用法：python3 tools/town/overlay_layout.py assets/towns/layouts/next/ch2.json 主圖.webp out.png [--crop x1,y1,x2,y2（主圖 2000x1250 像素）] [--width 1800] [--no-outline]"""
import argparse, json
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument('layout'); ap.add_argument('master'); ap.add_argument('out')
ap.add_argument('--crop', default='0,0,2000,1250'); ap.add_argument('--width', type=int, default=1800)
ap.add_argument('--no-outline', action='store_true')
a = ap.parse_args()
L = json.load(open(a.layout))
K = 2000 / L['world']['w']                       # 世界座標 → 主圖 2000 寬像素
x1, y1, x2, y2 = [float(v) for v in a.crop.split(',')]
im = Image.open(a.master).convert('RGB').resize((2000, 1250), Image.LANCZOS)
im = im.crop((int(x1), int(y1), int(x2), int(y2)))
sc = a.width / (x2 - x1)
im = im.resize((a.width, int((y2 - y1) * sc)), Image.LANCZOS).convert('RGBA')
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
P = lambda p: ((p[0] * K - x1) * sc, (p[1] * K - y1) * sc)
for z in L['terrain']['walkable']:
    pts = [P(p) for p in z['poly']]; d.polygon(pts, fill=(60, 255, 90, 55)); d.line(pts + [pts[0]], fill=(60, 255, 90, 230), width=2)
for z in L['terrain'].get('blocked', []):
    pts = [P(p) for p in z['poly']]; d.polygon(pts, fill=(255, 0, 0, 25)); d.line(pts + [pts[0]], fill=(255, 0, 0, 255), width=3)
for z in L['terrain'].get('bridges', []):
    pts = [P(p) for p in z['poly']]; d.polygon(pts, fill=(0, 200, 255, 70)); d.line(pts + [pts[0]], fill=(0, 200, 255, 230), width=2)
for b in L['buildings']:
    if b.get('footprint'):
        pts = [P(p) for p in b['footprint']]; d.polygon(pts, fill=(255, 40, 40, 90)); d.line(pts + [pts[0]], fill=(255, 60, 60, 255), width=2)
    if b.get('outline') and not a.no_outline:
        pts = [P(p) for p in b['outline']]; d.line(pts + [pts[0]], fill=(255, 230, 0, 255), width=2)
    if b.get('door'):
        q = P((b['door']['x'], b['door']['y'])); d.ellipse((q[0] - 6, q[1] - 6, q[0] + 6, q[1] + 6), fill=(60, 140, 255, 255))
    q = P((b['x'], b['y'])); d.text((q[0] + 6, q[1] - 14), b['id'], fill=(255, 255, 255, 255))
for p in L.get('props', []):
    q = P((p['x'], p['y'])); r = p['radius'] * K * sc; d.ellipse((q[0] - r, q[1] - r, q[0] + r, q[1] + r), outline=(255, 160, 0, 255), width=2)
if L.get('spawn'):
    q = P((L['spawn']['x'], L['spawn']['y'] + 24)); d.ellipse((q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8), outline=(255, 255, 255, 255), width=3)
for e in L.get('exits', []):
    q = P((e['x'], e['y'])); d.rectangle((q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8), outline=(255, 0, 255, 255), width=3)
Image.alpha_composite(im, ov).convert('RGB').save(a.out)
print('ok', a.out)
