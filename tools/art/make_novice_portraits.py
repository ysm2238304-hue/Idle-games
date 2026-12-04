#!/usr/bin/env python3
"""
男女主角表情立繪：洋紅底原圖 → 去背 → 3:4 裁切 webp（對話框用）＋ 256×256 頭像（左上角 HUD 用）。
用法：python3 tools/art/make_novice_portraits.py
輸入：art/protagonist/01_A1_A2_lock_and_portraits/novice_{m,f}_portrait_{neutral,battle,hurt,dark,surprise}.png（1024×1024，洋紅 #FF00FF 底）
輸出：assets/story/portraits/novice_{m,f}_{表情}.webp（768×1024，透明底）、assets/ui/avatar_novice_{m,f}.webp（256×256）
"""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from sprite_process import key_out, parse_color

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'art', 'protagonist', '01_A1_A2_lock_and_portraits')
DST = os.path.join(ROOT, 'assets', 'story', 'portraits')
UI = os.path.join(ROOT, 'assets', 'ui')
EXPR = ['neutral', 'battle', 'hurt', 'dark', 'surprise']


def head_center(rgba):
    a = np.array(rgba.getchannel('A')) > 128
    ys, xs = np.where(a)
    top, bottom = ys.min(), ys.max()
    band = (ys < top + (bottom - top) * 0.3)
    return int(xs[band].mean()), int(top), int(xs.min()), int(xs.max())


def main():
    os.makedirs(DST, exist_ok=True); os.makedirs(UI, exist_ok=True)
    for g in ('m', 'f'):
        for e in EXPR:
            im = Image.open(os.path.join(SRC, f'novice_{g}_portrait_{e}.png')).convert('RGB')
            rgba = key_out(im, parse_color('#FF00FF', im), 70)
            cx, top, x0, x1 = head_center(rgba)
            W, H = rgba.size
            # 3:4 裁切：高度取滿，寬度 = H×3/4，水平以頭部為中心（不超出圖）
            cw = int(H * 3 / 4)
            left = max(0, min(W - cw, cx - cw // 2))
            crop = rgba.crop((left, 0, left + cw, H)).resize((768, 1024), Image.LANCZOS)
            crop.save(os.path.join(DST, f'novice_{g}_{e}.webp'), quality=90, method=6)
            if e == 'neutral':
                size = int((x1 - x0) * 0.78)
                l = max(0, min(W - size, cx - size // 2)); t = max(0, top - int(size * 0.06))
                head = rgba.crop((l, t, l + size, t + size)).resize((256, 256), Image.LANCZOS)
                bg = Image.new('RGBA', (256, 256), (18, 19, 28, 255))
                bg.alpha_composite(head)
                bg.convert('RGB').save(os.path.join(UI, f'avatar_novice_{g}.webp'), quality=90, method=6)
            print('ok', g, e)


if __name__ == '__main__':
    main()
