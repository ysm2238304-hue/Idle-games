#!/usr/bin/env python3
"""匯出某章每個 NPC 的現有正面圖，貼在純綠底上，當 AI 出圖的「角色參考圖」。

  python3 tools/npc/export_refs.py --chapter 1 --out refs/ch1
輸出 refs/ch1/<角色>_front.png（單張，約 224 高）。第 2、7 章會自動用洋紅底（角色是綠色的）。
"""
import argparse
import json
import re
from pathlib import Path

from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--chapter', type=int, required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--repo', default='.')
ap.add_argument('--scale', type=float, default=2.0, help='放大倍數（AI 參考圖大一點效果較好，預設 2）')
a = ap.parse_args()
repo = Path(a.repo)
ch = a.chapter
bg = (255, 0, 255) if ch in (2, 7) else (0, 255, 0)
d = json.loads((repo / 'assets/towns' / f'atlas_town_npc_ch{ch}.json').read_text())['frames']
sheet = Image.open(repo / 'assets/towns' / f'atlas_town_npc_ch{ch}.png').convert('RGBA')
out = Path(a.out)
out.mkdir(parents=True, exist_ok=True)
n = 0
for name, v in d.items():
    if not name.endswith('_idle_0'):
        continue
    role = re.sub(r'_idle_0$', '', name).split('_npc_')[1]
    f = v['frame']
    im = sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    if a.scale != 1:
        im = im.resize((round(im.width * a.scale), round(im.height * a.scale)), Image.LANCZOS)
    canvas = Image.new('RGBA', (round(im.width * 1.5), im.height + 40), bg + (255,))
    canvas.alpha_composite(im, dest=((canvas.width - im.width) // 2, 20))
    canvas.convert('RGB').save(out / f'{role}_front.png')
    n += 1
print(f'已匯出 {n} 張到 {out}（背景 {"洋紅" if bg[0] else "綠"}）')
