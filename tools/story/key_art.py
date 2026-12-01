#!/usr/bin/env python3
"""V370：把 art/story 裡「綠幕」的原圖去背（沿用 tools/npc/prep_npc_frames.py 的 key_out，含去色溢），原地覆蓋成透明 PNG。
只處理左上角是綠色的圖（已經透明或不是綠幕的會略過），所以可以重複執行。用法：python3 tools/story/key_art.py [檔案…]（不給檔案＝處理全部）"""
import sys, glob, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'npc'))
import numpy as np
from PIL import Image
from prep_npc_frames import key_out
R = os.path.join(os.path.dirname(__file__), '..', '..', 'art', 'story')
TOL = 80
def is_green(im):
    a = np.array(im.convert('RGBA'))
    if a[2, 2, 3] < 255: return False
    r, g, b = a[2, 2, :3].astype(int)
    return g > 160 and r < 120 and b < 120
files = sys.argv[1:] or sorted(glob.glob(f'{R}/portraits/*.png') + glob.glob(f'{R}/cosmetics/*.png') + glob.glob(f'{R}/ui/story_icon_elem_*.png'))
n = 0
for f in files:
    im = Image.open(f)
    if not is_green(im): continue
    out = key_out(im.convert('RGBA'), 'green', TOL)
    out.save(f, optimize=True); n += 1; print('keyed', os.path.relpath(f, R))
print('done', n)
