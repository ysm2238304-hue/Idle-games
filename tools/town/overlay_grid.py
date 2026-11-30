#!/usr/bin/env python3
"""把主圖縮放到世界座標（預設 3072x1920，--world 可改）後疊上座標格線，方便讀出建築、地形的世界座標。
可選：疊上版面（地形、地基、輪廓、門、巡邏）檢查對齊。輸出縮小到 view 寬度。
用法：python3 tools/town/overlay_grid.py master.png out.png [--layout assets/towns/layouts/ch1.json] [--crop x1,y1,x2,y2] [--step 128] [--width 1800]"""
import argparse, json
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('master'); ap.add_argument('out'); ap.add_argument('--layout'); ap.add_argument('--crop'); ap.add_argument('--step', type=int, default=128); ap.add_argument('--width', type=int, default=1800)
ap.add_argument('--nogrid', action='store_true')
ap.add_argument('--world', help='WxH，預設 3072x1920；新版 4096x2560；也可用 2000x1250 直接讀主圖像素')
a = ap.parse_args()
W, H = map(int, a.world.lower().split('x')) if a.world else (3072, 1920)
im = Image.open(a.master).convert('RGB').resize((W, H), Image.LANCZOS)
d = ImageDraw.Draw(im, 'RGBA')
font = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 22)
if not a.nogrid:
    for x in range(0, W, a.step):
        major = x % (a.step * 2) == 0
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 90 if major else 40), width=2 if major else 1)
        if major: d.text((x + 3, 3), str(x), font=font, fill=(255, 255, 0, 255))
    for y in range(0, H, a.step):
        major = y % (a.step * 2) == 0
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 90 if major else 40), width=2 if major else 1)
        if major: d.text((3, y + 3), str(y), font=font, fill=(255, 255, 0, 255))
if a.layout:
    L = json.load(open(a.layout))
    T = L['terrain']
    def poly(p, col, w=4, fill=None):
        pts = [tuple(q) for q in p]; d.polygon(pts, outline=col, fill=fill)
        d.line(pts + [pts[0]], fill=col, width=w)
    for z in T['walkable']: poly(z['poly'], (60, 255, 90, 255), 5)
    for z in T.get('blocked', []): poly(z['poly'], (255, 60, 60, 255), 4, (255, 0, 0, 50))
    for z in T.get('bridges', []): poly(z['poly'], (80, 140, 255, 255), 4, (0, 80, 255, 60))
    for b in L['buildings']:
        fp = b.get('footprint')
        if fp: poly(fp, (255, 170, 0, 255), 4, (255, 170, 0, 50))
        if b.get('outline'): poly(b['outline'], (0, 230, 255, 255), 3)
        if b.get('door'): d.ellipse([b['door']['x'] - 12, b['door']['y'] - 12, b['door']['x'] + 12, b['door']['y'] + 12], fill=(60, 120, 255, 255), outline=(255, 255, 255, 255))
        d.ellipse([b['x'] - 8, b['y'] - 8, b['x'] + 8, b['y'] + 8], fill=(255, 255, 0, 255))
        d.text((b['x'] + 10, b['y'] - 30), b['id'], font=font, fill=(255, 255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0, 255))
    for p in L.get('patrols', []):
        pts = [tuple(q) for q in p['path']]; d.line(pts, fill=(255, 80, 200, 255), width=4)
        for q in pts: d.ellipse([q[0] - 7, q[1] - 7, q[0] + 7, q[1] + 7], fill=(255, 80, 200, 255))
    for n in L.get('npcSpots', []): d.ellipse([n['x'] - 10, n['y'] - 10, n['x'] + 10, n['y'] + 10], fill=(40, 255, 120, 255))
    s = L['spawn']; d.ellipse([s['x'] - 14, s['y'] - 14, s['x'] + 14, s['y'] + 14], fill=(255, 230, 0, 255), outline=(0, 0, 0, 255))
    for e in L.get('exits', []): d.rectangle([e['x'] - 50, e['y'] - 8, e['x'] + 50, e['y'] + 8], fill=(255, 130, 30, 255))
if a.crop:
    x1, y1, x2, y2 = map(int, a.crop.split(',')); im = im.crop((x1, y1, x2, y2))
r = a.width / im.width
im.resize((a.width, int(im.height * r)), Image.LANCZOS).save(a.out)
print('ok', a.out)
