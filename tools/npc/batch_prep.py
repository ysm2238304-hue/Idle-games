#!/usr/bin/env python3
"""批次整理 art/npc_raw/chN/ 的 Gemini 走路圖（3×2 整張圖）→ art/npc_dir/chN/ 單張（呼叫 prep_npc_frames.py）

檔名：<角色>_walk_<side|front|back>.png（整張 6 格）；背景色依章節（2、7 章洋紅，其餘綠）。
用法：python3 tools/npc/batch_prep.py --chapters 2-10 [--mirror ch3:temple,ch6:alchemy] [--only-role guard]
--mirror 指定「側面朝左」的角色（章:角色），會加 --mirror 翻成朝右。
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

MAGENTA = {2, 7}


def parse_chapters(s):
    out = []
    for part in s.split(','):
        if '-' in part:
            a, b = part.split('-'); out += list(range(int(a), int(b) + 1))
        else:
            out.append(int(part))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--chapters', default='2-10')
    ap.add_argument('--raw', default='art/npc_raw')
    ap.add_argument('--out', default='art/npc_dir')
    ap.add_argument('--mirror', default='')
    ap.add_argument('--only-role', default='')
    a = ap.parse_args()
    mirror = {tuple(x.split(':')) for x in a.mirror.split(',') if x}
    here = Path(__file__).parent
    fails, done = [], 0
    for ch in parse_chapters(a.chapters):
        d = Path(a.raw) / f'ch{ch}'
        if not d.is_dir():
            print(f'第 {ch} 章：找不到 {d}'); continue
        for f in sorted(d.glob('*_walk_*.png')):
            m = re.match(r'^([a-z0-9]+)_walk_(side|front|back)\.png$', f.name)
            if not m: continue
            role, direction = m.groups()
            if a.only_role and role != a.only_role: continue
            cmd = [sys.executable, str(here / 'prep_npc_frames.py'), '--chapter', str(ch), '--role', role, '--kind', 'walk', '--dir', direction,
                   '--src', str(f), '--grid', '3x2', '--out', f'{a.out}/ch{ch}', '--key', 'magenta' if ch in MAGENTA else 'green']
            if direction == 'side' and (f'ch{ch}', role) in mirror: cmd.append('--mirror')
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode != 0:
                fails.append((ch, role, direction, (r.stderr or r.stdout).strip().splitlines()[-1:] )); continue
            done += 1
    print(f'完成 {done} 組；失敗 {len(fails)} 組')
    for x in fails: print('  失敗', x)


if __name__ == '__main__':
    main()
