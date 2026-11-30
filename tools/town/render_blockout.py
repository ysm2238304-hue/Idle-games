#!/usr/bin/env python3
"""把主城版面 JSON 畫成灰階佈局圖（給出圖 AI 當構圖參考；另有標註版給人看）。
輸出：docs/town-ref/layout_chN_clean.png（無文字）與 layout_chN_labeled.png。尺寸 2048x1280（世界座標 ×2/3）。
用法：python3 tools/town/render_blockout.py 1 4"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
W, H = 2048, 1280
K = 2 / 3   # 預設（世界 3072）；render() 會依版面的世界尺寸覆寫
FONT = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
TIERS = {'S': (300, 340, 200, 120), 'M': (420, 440, 280, 170), 'L': (560, 520, 380, 220), 'XL': (420, 720, 260, 160)}
TONE = {'wall': (70, 70, 70), 'water': (95, 105, 118), 'lava': (88, 78, 72), 'abyss': (40, 40, 44), 'cliff': (96, 92, 88), 'decor': (110, 110, 110)}

def sc(p): return (p[0] * K, p[1] * K)
def diamond(cx, by, fw, fh): return [(cx, by), (cx + fw / 2, by - fh / 2), (cx, by - fh), (cx - fw / 2, by - fh / 2)]

def prism(d, cx, by, fw, fh, h, tone):
    b = (cx, by); r = (cx + fw / 2, by - fh / 2); t = (cx, by - fh); l = (cx - fw / 2, by - fh / 2)
    up = lambda q: (q[0], q[1] - h)
    d.polygon([l, b, up(b), up(l)], fill=tuple(int(v * 0.8) for v in tone), outline=(55, 55, 55))
    d.polygon([b, r, up(r), up(b)], fill=tuple(int(v * 0.62) for v in tone), outline=(55, 55, 55))
    d.polygon([up(l), up(b), up(r), up(t)], fill=tone, outline=(55, 55, 55))
    return b, r

def render(L, labeled):
    global K
    K = W / L['world']['w']
    img = Image.new('RGB', (W, H), (88, 80, 72))   # 景觀區（牆／懸崖／森林／水…）：不是黑色虛空
    d = ImageDraw.Draw(img, 'RGBA')
    f = lambda n: ImageFont.truetype(FONT, n)
    T = L['terrain']
    for z in T['walkable']:
        d.polygon([sc(p) for p in z['poly']], fill=(188, 184, 176))
    d = ImageDraw.Draw(img, 'RGBA')
    for z in T.get('blocked', []):
        tone = TONE.get(z.get('kind', 'wall'), (80, 80, 80))
        d.polygon([sc(p) for p in z['poly']], fill=tone + (255,))
        # 斜線表示不可走
        xs = [sc(p)[0] for p in z['poly']]; ys = [sc(p)[1] for p in z['poly']]
        x1, x2, y1, y2 = int(min(xs)), int(max(xs)), int(min(ys)), int(max(ys))
        hatch = Image.new('RGBA', (W, H), (0, 0, 0, 0)); hd = ImageDraw.Draw(hatch)
        for k in range(x1 - (y2 - y1), x2, 26): hd.line([(k, y2), (k + (y2 - y1), y1)], fill=(255, 255, 255, 40), width=3)
        m2 = Image.new('L', (W, H), 0); ImageDraw.Draw(m2).polygon([sc(p) for p in z['poly']], fill=255)
        img.paste(hatch, (0, 0), Image.composite(hatch.split()[3], Image.new('L', (W, H), 0), m2)); d = ImageDraw.Draw(img, 'RGBA')
        if labeled: d.text((sum(xs) / len(xs) - 30, sum(ys) / len(ys) - 12), z.get('kind', ''), font=f(22), fill=(255, 255, 255, 230))
    for z in T.get('bridges', []):
        pts = [sc(p) for p in z['poly']]
        d.polygon(pts, fill=(168, 168, 168))
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        for k in range(int(min(ys)), int(max(ys)), 14): d.line([(min(xs), k), (max(xs), k)], fill=(120, 120, 120), width=2)
        d.polygon(pts, outline=(60, 60, 60))
        if labeled: d.text((min(xs) + 6, min(ys) + 4), '橋/階梯', font=f(18), fill=(30, 30, 30))
    # 建築（由上到下排序，後面的先畫）
    for b in sorted(L['buildings'], key=lambda b: b['y']):
        aw, ah, fw, fd = TIERS[b['tier']]
        cx, by = b['x'] * K, b['y'] * K
        tone = {'landmark': (205, 190, 150), 'arena': (170, 185, 200), 'waypoint': (180, 160, 205), 'decor': (172, 156, 138)}.get(b['role'], (150, 150, 150))
        prism(d, cx, by, fw * K, fd * K, (ah - fd) * K, tone)
        if not b.get('door'):
            if labeled: d.text((cx - 24, by - ah * K - 22), '民宅', font=f(20), fill=(10, 10, 10))
            continue
        dx, dy = b['door']['x'] * K, b['door']['y'] * K
        d.polygon([(dx, dy), (dx + 70 * K, dy - 35 * K), (dx, dy - 70 * K), (dx - 70 * K, dy - 35 * K)], outline=(40, 120, 220, 230), fill=(60, 140, 230, 38))
        if labeled:
            d.text((cx - 70, by - ah * K - 26), f"{b['label']['text']}（{b['tier']}）", font=f(22), fill=(10, 10, 10))
    if labeled:
        for p in L.get('patrols', []):
            pts = [sc(q) for q in p['path']]
            d.line(pts, fill=(200, 60, 60, 220), width=3)
            for q in pts: d.ellipse([q[0] - 5, q[1] - 5, q[0] + 5, q[1] + 5], fill=(200, 60, 60))
        for n in L.get('npcSpots', []):
            q = sc((n['x'], n['y'])); d.ellipse([q[0] - 9, q[1] - 9, q[0] + 9, q[1] + 9], fill=(40, 160, 90))
        # 比例尺：英雄（世界 120px）站在出生點旁
        hx, hy = sc((L['spawn']['x'] + 80, L['spawn']['y'] + 24)); hh = 120 * K
        d.ellipse([hx - hh * 0.2, hy - hh, hx + hh * 0.2, hy - hh * 0.72], fill=(70, 90, 120)); d.rounded_rectangle([hx - hh * 0.2, hy - hh * 0.78, hx + hh * 0.2, hy], radius=6, fill=(70, 90, 120))
        d.text((hx + 14, hy - hh * 0.6), '英雄 120px', font=f(16), fill=(20, 20, 20))
        s = sc((L['spawn']['x'], L['spawn']['y'])); d.ellipse([s[0] - 12, s[1] - 12, s[0] + 12, s[1] + 12], fill=(240, 200, 40), outline=(0, 0, 0))
        for e in L.get('exits', []):
            q = sc((e['x'], e['y'])); d.rectangle([q[0] - 40, q[1] - 6, q[0] + 40, q[1] + 6], fill=(240, 120, 40))
        d.rectangle([14, 14, 1060, 150], fill=(255, 255, 255, 225))
        d.text((28, 22), f"第 {L['chapter']} 章 {L['name']}・佈局圖（{L['status']}）", font=f(30), fill=(10, 10, 10))
        for i, t in enumerate(['淺灰＝可走地面　深褐＝景觀（牆／懸崖／森林／水…，要畫滿整個畫面，不是黑色虛空）　斜線＝不可走　條紋＝橋或階梯', '灰色方塊＝功能建築（S/M/L/XL）　棕色方塊＝民宅　藍菱形＝門前空地　黃點＝出生點　橘條＝出口',
                               '紅線＝巡邏路線　綠點＝NPC 站位　人形＝英雄比例尺（120px）', '此圖只是構圖與空間參考，不含任何風格；請依風格設定書第零節（暗黑寫實・全幅）出圖']):
            d.text((28, 62 + i * 22), t, font=f(18), fill=(30, 30, 30))
    return img

if __name__ == '__main__':
    args = sys.argv[1:]
    sub = ''
    if '--dir' in args:
        i = args.index('--dir'); sub = args[i + 1]; args = args[:i] + args[i + 2:]
    out = os.path.join(ROOT, 'docs', 'town-ref'); os.makedirs(out, exist_ok=True)
    for n in args or ['1', '4']:
        L = json.load(open(os.path.join(ROOT, 'assets', 'towns', 'layouts', sub, f'ch{n}.json')))
        render(L, True).save(os.path.join(out, f'layout_ch{n}_labeled.png'))
        render(L, False).save(os.path.join(out, f'layout_ch{n}_clean.png'))
        print('ok ch' + n)
