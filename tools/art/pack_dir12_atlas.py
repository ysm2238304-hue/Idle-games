#!/usr/bin/env python3
"""
把 12 向走路逐格圖打包成 Phaser 圖集。
用法：python3 tools/art/pack_dir12_atlas.py mage
輸入：docs/mage-12dir/out/mage_a{00,30,60,90,120,150,180}_walk_strip.png（各 8 格、224×224）
輸出：assets/heroes/atlas_<class>_walk12.png / .json，格名 `<prefix>12_a<角度>_walk_<i>`（例：mf12_a30_walk_0）
角度：0＝正面朝下、90＝側面朝右、180＝背面朝上；向左的方向由程式左右翻轉。
"""
import json, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
PREFIX = {'warrior': 'wf', 'ranger': 'rf', 'mage': 'mf', 'paladin': 'pf', 'necro': 'nf', 'assassin': 'af'}
ANGLES = [0, 30, 60, 90, 120, 150, 180]
CELL = 224


def main():
    cid = sys.argv[1] if len(sys.argv) > 1 else 'mage'
    src_dir = os.path.join(ROOT, 'docs', f'{cid}-12dir', 'out')
    cols, rows = 8, len(ANGLES)
    sheet = Image.new('RGBA', (cols * CELL, rows * CELL), (0, 0, 0, 0))
    frames = {}
    for r, a in enumerate(ANGLES):
        strip = Image.open(os.path.join(src_dir, f'{cid}_a{a}_walk_strip.png' if a else f'{cid}_a00_walk_strip.png')).convert('RGBA')
        assert strip.size == (CELL * cols, CELL), (a, strip.size)
        sheet.paste(strip, (0, r * CELL))
        for i in range(cols):
            frames[f'{PREFIX[cid]}12_a{a}_walk_{i}'] = {
                'frame': {'x': i * CELL, 'y': r * CELL, 'w': CELL, 'h': CELL}, 'rotated': False, 'trimmed': False,
                'spriteSourceSize': {'x': 0, 'y': 0, 'w': CELL, 'h': CELL}, 'sourceSize': {'w': CELL, 'h': CELL}}
    out_png = os.path.join(ROOT, 'assets', 'heroes', f'atlas_{cid}_walk12.png')
    sheet.save(out_png, optimize=True)
    json.dump({'frames': frames, 'meta': {'image': os.path.basename(out_png), 'size': {'w': sheet.width, 'h': sheet.height}, 'scale': '1'}},
              open(out_png[:-4] + '.json', 'w'), ensure_ascii=False)
    print('wrote', out_png, sheet.size, os.path.getsize(out_png), 'bytes;', len(frames), 'frames')


main()
