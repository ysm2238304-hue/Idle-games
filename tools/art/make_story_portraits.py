#!/usr/bin/env python3
"""
劇情人物立繪：綠幕原圖 → 去背（含綠色溢色處理）→ 3:4 webp（對話框用）。
用法：python3 tools/art/make_story_portraits.py [名稱…]    （不給名稱＝全部）
輸入：art/story/portraits/story_portrait_<name>.png（#00FF00 綠幕）
輸出：assets/story/portraits/<name>.webp（480×640，透明底）
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from sprite_process import key_out

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'art', 'story', 'portraits')
DST = os.path.join(ROOT, 'assets', 'story', 'portraits')
NAMES = ['brown', 'kaila', 'silas', 'gavin', 'hawk', 'grey', 'faceless', 'ren', 'victor', 'orr', 'firstking']
OUT_W, OUT_H = 480, 640


def despill_green(rgba):
    """邊緣帶（緊貼透明區 4 px 內）把偏綠的像素拉回中性：g 不超過 max(r, b) + 4。"""
    a = np.array(rgba).astype(np.float32)
    al = a[..., 3]
    clear = Image.fromarray(((al < 8) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
    band = (np.array(clear) > 128) & (al >= 8)
    lim = np.maximum(a[..., 0], a[..., 2]) + 4
    over = band & (a[..., 1] > lim)
    a[..., 1] = np.where(over, lim, a[..., 1])
    # 殘留的純綠點（綠幕沒去乾淨的小碎塊）：貼近透明區 15 px 內且接近純綠 → 直接清掉；角色身上的青綠發光裂紋離邊緣遠或偏青，不受影響
    near = (np.array(Image.fromarray(((a[..., 3] < 8) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(31))) > 128)
    pure = (a[..., 1] > 140) & (a[..., 0] < 120) & (a[..., 2] < 120) & (a[..., 1] > a[..., 0] + 70) & (a[..., 1] > a[..., 2] + 70)
    a[..., 3] = np.where(near & pure, 0, a[..., 3])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def process(name):
    im = Image.open(os.path.join(SRC, f'story_portrait_{name}.png')).convert('RGB')
    rgba = key_out(im, (0, 255, 0), 90)
    rgba = despill_green(rgba)
    W, H = rgba.size
    cw = int(H * 3 / 4)
    left = max(0, (W - cw) // 2)
    out = rgba.crop((left, 0, left + cw, H)).resize((OUT_W, OUT_H), Image.LANCZOS)
    p = os.path.join(DST, f'{name}.webp')
    out.save(p, quality=88, method=6)
    cov = float((np.array(out.getchannel('A')) > 128).mean())
    print(f'ok {name:9s} {os.path.getsize(p)//1024:4d} KB  不透明占比 {cov:.2f}')


if __name__ == '__main__':
    os.makedirs(DST, exist_ok=True)
    for n in (sys.argv[1:] or NAMES):
        process(n)
