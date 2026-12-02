#!/usr/bin/env python3
"""
把 12 向走路＋待機逐格圖打包成 Phaser 圖集。
用法：python3 tools/art/pack_dir12_atlas.py mage
輸入：
  docs/<cid>-12dir/out/<cid>_a{00,30,60,90,120,150,180}_walk_strip.png（各 8 格）
  docs/<cid>-12dir/out/<cid>_a{30,60,120,150}_idle_strip.png（各 4 格，新圖）
  docs/<cid>-12dir/out/<cid>_a{30,60,120,150}_atk1_strip.png（各 4 格，新圖；放在待機列的第 4～7 欄）
  0°、90°、180° 的待機與普攻 1 沿用現有 4 向圖集（assets/heroes/atlas_<cid>_base_v307.*：down／right／up 的 idle）
輸出：assets/heroes/atlas_<cid>_dir12.png / .json
  格名 `<prefix>12_a<角度>_walk_<i>`、`<prefix>12_a<角度>_idle_<i>`、`<prefix>12_a<角度>_atk1_<i>`（例：mf12_a30_walk_0、mf12_a60_idle_2）
角度：0＝正面朝下、90＝側面朝右、180＝背面朝上；向左的方向由程式左右翻轉。
"""
import json, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
PREFIX = {'warrior': 'wf', 'ranger': 'rf', 'mage': 'mf', 'paladin': 'pf', 'necro': 'nf', 'assassin': 'af'}
ANGLES = [0, 30, 60, 90, 120, 150, 180]
OLD_VIEW = {0: 'down', 90: 'right', 180: 'up'}
CELL = 224


def main():
    cid = sys.argv[1] if len(sys.argv) > 1 else 'mage'
    pre = PREFIX[cid]
    src_dir = os.path.join(ROOT, 'docs', f'{cid}-12dir', 'out')
    old = Image.open(os.path.join(ROOT, 'assets', 'heroes', f'atlas_{cid}_base_v307.png')).convert('RGBA')
    oldj = json.load(open(os.path.join(ROOT, 'assets', 'heroes', f'atlas_{cid}_base_v307.json')))['frames']
    cols, rows = 8, len(ANGLES) * 2
    sheet = Image.new('RGBA', (cols * CELL, rows * CELL), (0, 0, 0, 0))
    frames = {}

    def put(row, i, img, name):
        sheet.paste(img, (i * CELL, row * CELL))
        frames[name] = {'frame': {'x': i * CELL, 'y': row * CELL, 'w': CELL, 'h': CELL}, 'rotated': False, 'trimmed': False,
                        'spriteSourceSize': {'x': 0, 'y': 0, 'w': CELL, 'h': CELL}, 'sourceSize': {'w': CELL, 'h': CELL}}

    for r, a in enumerate(ANGLES):
        tag = 'a00' if a == 0 else f'a{a}'
        strip = Image.open(os.path.join(src_dir, f'{cid}_{tag}_walk_strip.png')).convert('RGBA')
        assert strip.size == (CELL * 8, CELL), (a, strip.size)
        for i in range(8):
            put(r, i, strip.crop((i * CELL, 0, (i + 1) * CELL, CELL)), f'{pre}12_a{a}_walk_{i}')
        row = len(ANGLES) + r
        if a in OLD_VIEW:      # 0°、90°、180°：沿用現有待機
            for i in range(4):
                f = oldj[f'{pre}_{OLD_VIEW[a]}_idle_{i}']['frame']
                put(row, i, old.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), f'{pre}12_a{a}_idle_{i}')
            for i in range(4):
                f = oldj[f'{pre}_{OLD_VIEW[a]}_atk1_{i}']['frame']
                put(row, 4 + i, old.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), f'{pre}12_a{a}_atk1_{i}')
        else:
            st = Image.open(os.path.join(src_dir, f'{cid}_a{a}_idle_strip.png')).convert('RGBA')
            assert st.size == (CELL * 4, CELL), (a, st.size)
            for i in range(4):
                put(row, i, st.crop((i * CELL, 0, (i + 1) * CELL, CELL)), f'{pre}12_a{a}_idle_{i}')
            ak = Image.open(os.path.join(src_dir, f'{cid}_a{a}_atk1_strip.png')).convert('RGBA')
            assert ak.size == (CELL * 4, CELL), (a, ak.size)
            for i in range(4):
                put(row, 4 + i, ak.crop((i * CELL, 0, (i + 1) * CELL, CELL)), f'{pre}12_a{a}_atk1_{i}')
    out_png = os.path.join(ROOT, 'assets', 'heroes', f'atlas_{cid}_dir12.png')
    sheet.save(out_png, optimize=True)
    json.dump({'frames': frames, 'meta': {'image': os.path.basename(out_png), 'size': {'w': sheet.width, 'h': sheet.height}, 'scale': '1'}},
              open(out_png[:-4] + '.json', 'w'), ensure_ascii=False)
    print('wrote', out_png, sheet.size, os.path.getsize(out_png), 'bytes;', len(frames), 'frames')


main()
