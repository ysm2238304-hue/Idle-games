#!/usr/bin/env python3
"""主城主圖「暗黑風格」檢查：拿遊戲現有的暗黑美術（戰鬥地圖 map_*、區域背景 zone_*）當基準，量候選主圖是否落在範圍內。
指標（皆為代理指標，最後仍要用眼睛看並排比較圖）：
  平均亮度、亮部面積（亮度>0.6）、飽和度、平坦區塊比例（8×8 區塊亮度標準差<3，卡通平塗會很高）
用法：python3 tools/town/style_check.py 主圖1.webp [主圖2.webp …] [--sheet 輸出並排圖.png]
退出碼：全部通過 0，有任何一張不過 1。"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def feats(path, maxside=1024):
    im = Image.open(path).convert('RGB'); s = maxside / max(im.size)
    if s < 1: im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    mx, mn = a.max(2), a.min(2)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    l8 = (lum * 255)
    h, w = (l8.shape[0] // 8) * 8, (l8.shape[1] // 8) * 8
    blocks = l8[:h, :w].reshape(h // 8, 8, w // 8, 8).transpose(0, 2, 1, 3).reshape(-1, 64)
    return {'lum': float(lum.mean()), 'bright': float((lum > 0.6).mean()), 'sat': float(sat.mean()), 'flat': float((blocks.std(1) < 3.0).mean())}

def baseline():
    # 基準＝戰鬥地圖與區域背景（遊戲暗黑調性的標準）；舊版主城背景有幾章偏亮（第 3、6、8 章），不當基準
    refs = sorted(glob.glob(os.path.join(ROOT, 'assets/bg/map_*.jpg'))) + sorted(glob.glob(os.path.join(ROOT, 'assets/bg/zone_*.jpg')))
    rows = [feats(r) for r in refs]
    return {k: (min(r[k] for r in rows), max(r[k] for r in rows)) for k in rows[0]}, refs

def limits(b):
    # 在遊戲現有美術的範圍外加一點餘裕
    return {'lum': (max(0.05, b['lum'][0] - 0.03), b['lum'][1] + 0.03), 'bright': (0.0, b['bright'][1] + 0.003), 'sat': (0.0, b['sat'][1] + 0.05), 'flat': (0.0, b['flat'][1] + 0.02)}

NAMES = {'lum': '平均亮度', 'bright': '亮部面積', 'sat': '飽和度', 'flat': '平坦區塊'}
FMT = {'lum': '{:.2f}', 'bright': '{:.1%}', 'sat': '{:.2f}', 'flat': '{:.0%}'}

def check(path, lim):
    f = feats(path); bad = []
    for k in lim:
        lo, hi = lim[k]
        if not (lo <= f[k] <= hi): bad.append(k)
    return f, bad

if __name__ == '__main__':
    args = sys.argv[1:]; sheet = None
    if '--sheet' in args:
        i = args.index('--sheet'); sheet = args[i + 1]; args = args[:i] + args[i + 2:]
    if not args: print(__doc__); sys.exit(2)
    b, refs = baseline(); lim = limits(b)
    print('遊戲現有暗黑美術基準（%d 張）→ 容許範圍：' % len(refs))
    for k in lim: print(f"  {NAMES[k]}：基準 {FMT[k].format(b[k][0])}–{FMT[k].format(b[k][1])} → 容許 {FMT[k].format(lim[k][0])}–{FMT[k].format(lim[k][1])}")
    allok = True
    for p in args:
        f, bad = check(p, lim)
        allok &= not bad
        cells = '  '.join(f"{NAMES[k]} {FMT[k].format(f[k])}{'✗' if k in bad else ''}" for k in lim)
        print(('通過 ' if not bad else '不過 ') + os.path.basename(os.path.dirname(p)) + '/' + os.path.basename(p) + '：' + cells + ('  ← 超出：' + '、'.join(NAMES[k] for k in bad) if bad else ''))
    if sheet:
        # 並排比較圖：每張候選圖旁邊放遊戲現有的舊版主城背景與戰鬥地圖，用眼睛確認調性
        F = ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 22)
        ref_imgs = [os.path.join(ROOT, 'assets/towns/new/ch4/master.webp'), os.path.join(ROOT, 'assets/bg/map_3.jpg')]   # 現行主城主圖（V350 起舊版 town_chN 已刪除）與戰鬥地圖
        W, H = 640, 400; rows = []
        for p in args:
            row = Image.new('RGB', (W * 3 + 20, H + 34), (20, 20, 20)); d = ImageDraw.Draw(row)
            for i, (q, t) in enumerate([(p, '候選：' + os.path.basename(p))] + [(r, '遊戲現有：' + os.path.basename(r)) for r in ref_imgs]):
                row.paste(Image.open(q).convert('RGB').resize((W, H)), (i * (W + 10), 34)); d.text((i * (W + 10) + 6, 4), t, font=F, fill=(235, 235, 235))
            rows.append(row)
        out = Image.new('RGB', (rows[0].width, sum(r.height + 6 for r in rows)), (10, 10, 10)); y = 0
        for r in rows: out.paste(r, (0, y)); y += r.height + 6
        out.save(sheet); print('並排圖：', sheet)
    sys.exit(0 if allok else 1)
