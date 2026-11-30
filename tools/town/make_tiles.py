#!/usr/bin/env python3
"""把廣場大主圖（8192×5120）切成圖塊供引擎串流載入：
  assets/towns/new/plaza/tiles/t_<欄>_<列>.webp   1024×1024，右／下各多 2px 重疊（避免縮放時圖塊接縫露縫）
  assets/towns/new/plaza/ground_lo.webp           1024×640 整張低解析底圖（圖塊還沒載入時墊底）
  assets/towns/new/plaza/splash.webp              1280×800 進場畫面用
用法：python3 tools/town/make_tiles.py [主圖路徑，預設 assets/towns/new/plaza/master.webp]"""
import os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'assets/towns/new/plaza/master.webp')
OUT = os.path.join(ROOT, 'assets/towns/new/plaza')
T, OV, Q = 1024, 2, 84
im = Image.open(SRC).convert('RGB'); W, H = im.size
cols, rows = -(-W // T), -(-H // T)
os.makedirs(os.path.join(OUT, 'tiles'), exist_ok=True)
n = tot = 0
for r in range(rows):
    for c in range(cols):
        x0, y0 = c * T, r * T
        t = im.crop((x0, y0, min(W, x0 + T + OV), min(H, y0 + T + OV)))
        p = os.path.join(OUT, 'tiles', f't_{c}_{r}.webp'); t.save(p, quality=Q, method=6)
        n += 1; tot += os.path.getsize(p)
im.resize((1024, 640), Image.LANCZOS).save(os.path.join(OUT, 'ground_lo.webp'), quality=82, method=6)
im.resize((1280, 800), Image.LANCZOS).save(os.path.join(OUT, 'splash.webp'), quality=80, method=6)
print(f'{W}x{H} → {cols}x{rows}={n} 個圖塊，共 {tot/1e6:.2f}MB；低解析底圖與 splash 已寫入')
