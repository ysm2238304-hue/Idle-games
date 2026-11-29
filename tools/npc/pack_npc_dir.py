#!/usr/bin/env python3
"""NPC 方向走路圖合圖工具（v323）

把美術交付的單張 PNG 驗證後，合成「方向圖集」assets/towns/atlas_town_npc_dir_chN.(png|json)，
並更新 src/town/npcDirConfig.js 讓遊戲載入該章的方向圖。舊的 atlas_town_npc_chN 完全不動，
沒有新圖的角色／方向會自動退回舊的正面圖，所以可以分批交付、重複執行（新圖會與既有的合併，同名覆蓋）。

單張檔名（不分大小寫、副檔名 .png）：
    <角色>_<walk|idle>_<side|front|back>_<序號>.png      例：guard_walk_side_0.png
  角色可寫 guard 或完整的 ch2_npc_guard。側面圖一律「朝右」（朝左由程式翻轉）。

用法：
    python3 tools/npc/pack_npc_dir.py --chapter 2 --src art/npc_dir/ch2            # 驗證並合圖
    python3 tools/npc/pack_npc_dir.py --chapter 2 --src art/npc_dir/ch2 --check-only  # 只驗證，不寫檔
結束碼：有「錯誤」時為 1（不寫檔）；只有「警告」時為 0。
"""
import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

NAME_RE = re.compile(r'^(?:(?P<full>ch(?P<ch>\d+)_npc_))?(?P<role>[a-z0-9]+)_(?P<kind>walk|idle)_(?P<dir>side|front|back)_(?P<idx>\d+)$', re.I)
FEET_MIN, FEET_MAX = 0.91, 0.965   # 現有圖腳底落在 91%～96.4%（中位數 94%）
MAX_ATLAS_W = 4096  # 寬 4096 讓高度壓在 4096 以內（舊 GPU 的最大貼圖尺寸多為 4096）
PAD = 4


def feet_ratio(a):
    alpha = a[:, :, 3]
    h, w = alpha.shape
    rows = np.where((alpha > 40).sum(axis=1) >= max(6, int(w * 0.03)))[0]
    return None if len(rows) == 0 else (rows.max() + 1) / h


def center_offset(a):
    alpha = a[:, :, 3]
    h, w = alpha.shape
    cols = np.where((alpha > 40).sum(axis=0) >= 3)[0]
    return None if len(cols) == 0 else ((cols.min() + cols.max() + 1) / 2 - w / 2) / w


def white_fringe(a):
    alpha = a[:, :, 3]
    edge = (alpha > 10) & (alpha < 200)
    n = int(edge.sum())
    if n < 80:
        return 0.0
    rgb = a[:, :, :3][edge]
    return float((rgb.min(axis=1) > 235).sum()) / n


def load_existing(out_png, out_json):
    frames = {}
    if out_png.exists() and out_json.exists():
        meta = json.loads(out_json.read_text())
        sheet = Image.open(out_png).convert('RGBA')
        for name, v in meta['frames'].items():
            f = v['frame']
            frames[name] = sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    return frames


def shelf_pack(items):
    """items: [(name, Image)] → (positions{name:(x,y)}, W, H)"""
    items = sorted(items, key=lambda it: -it[1].height)
    x = y = PAD
    row_h = 0
    pos = {}
    maxw = 0
    for name, im in items:
        if x + im.width + PAD > MAX_ATLAS_W:
            x = PAD
            y += row_h + PAD
            row_h = 0
        pos[name] = (x, y)
        x += im.width + PAD
        row_h = max(row_h, im.height)
        maxw = max(maxw, x)
    return pos, maxw, y + row_h + PAD


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--chapter', type=int, required=True)
    ap.add_argument('--src', default='.', help='放單張 PNG 的資料夾')
    ap.add_argument('--sizes', action='store_true', help='列出該章各角色現有單張尺寸後結束')
    ap.add_argument('--repo', default='.', help='專案根目錄（預設目前資料夾）')
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--replace', action='store_true', help='不與既有方向圖集合併，整份取代')
    args = ap.parse_args()

    repo = Path(args.repo)
    ch = args.chapter
    src = Path(args.src)
    out_png = repo / 'assets/towns' / f'atlas_town_npc_dir_ch{ch}.png'
    out_json = repo / 'assets/towns' / f'atlas_town_npc_dir_ch{ch}.json'
    legacy_json = repo / 'assets/towns' / f'atlas_town_npc_ch{ch}.json'
    if not legacy_json.exists():
        print(f'找不到 {legacy_json}，章節號是否正確？', file=sys.stderr)
        return 2
    legacy = json.loads(legacy_json.read_text())['frames']
    legacy_roles = {re.sub(r'_(idle|walk)_\d+$', '', n) for n in legacy}
    # 每個角色的現有單張尺寸（同角色內一致；不同角色高度不同，199～242px，多數 224px）
    role_size = {}
    for n, v in legacy.items():
        role_size[re.sub(r'_(idle|walk)_\d+$', '', n)] = (v['frame']['w'], v['frame']['h'])
    if args.sizes:
        print(f'第 {ch} 章各角色現有單張尺寸（新圖高度必須相同）：')
        for r in sorted(role_size):
            print(f'  {r.split("_npc_")[1]:<14} {role_size[r][0]}×{role_size[r][1]}')
        return 0

    errors, warnings = [], []
    new = {}
    for p in sorted(src.glob('*.png')):
        m = NAME_RE.match(p.stem)
        if not m:
            errors.append(f'{p.name}：檔名不符合 <角色>_<walk|idle>_<side|front|back>_<序號>.png')
            continue
        if m.group('ch') and int(m.group('ch')) != ch:
            errors.append(f'{p.name}：檔名章節 {m.group("ch")} 與 --chapter {ch} 不符')
            continue
        role = f'ch{ch}_npc_{m.group("role").lower()}'
        if role not in legacy_roles:
            errors.append(f'{p.name}：第 {ch} 章沒有角色「{m.group("role")}」（可用：{", ".join(sorted(r.split("_npc_")[1] for r in legacy_roles))}）')
            continue
        name = f'{role}_{m.group("kind").lower()}_{m.group("dir").lower()}_{int(m.group("idx"))}'
        im = Image.open(p).convert('RGBA')
        a = np.array(im)
        want_w, want_h = role_size[role]
        if im.height != want_h:
            errors.append(f'{p.name}：高度 {im.height}px，{m.group("role")} 現有單張高度是 {want_h}px，必須相同')
            continue
        if not want_w * 0.5 <= im.width <= want_w * 1.6:
            warnings.append(f'{p.name}：寬度 {im.width}px 與現有單張寬度 {want_w}px 差距過大')
        fr = feet_ratio(a)
        if fr is None:
            errors.append(f'{p.name}：整張透明，沒有內容')
            continue
        if not FEET_MIN <= fr <= FEET_MAX:
            warnings.append(f'{p.name}：腳底在高度 {fr*100:.1f}%，應為 {FEET_MIN*100:.0f}～{FEET_MAX*100:.1f}%（該角色約第 {round(FEET_MIN*want_h)}～{round(FEET_MAX*want_h)} 列），否則走動時會上下抖動')
        co = center_offset(a)
        if co is not None and abs(co) > 0.12:
            warnings.append(f'{p.name}：角色偏離畫面中心 {co*100:+.0f}%，建議左右置中')
        wf = white_fringe(a)
        if wf > 0.35:
            warnings.append(f'{p.name}：半透明邊緣有 {wf*100:.0f}% 是近白色，疑似白邊（請用角色底色羽化，不要用白色）')
        if name in new:
            errors.append(f'{p.name}：與已讀入的 {name} 重複')
            continue
        new[name] = im

    # 序號連續與張數
    groups = {}
    for name in new:
        mm = re.match(r'^(.+)_(\d+)$', name)
        groups.setdefault(mm.group(1), []).append(int(mm.group(2)))
    for g, idxs in sorted(groups.items()):
        idxs.sort()
        if idxs != list(range(len(idxs))):
            errors.append(f'{g}：序號必須從 0 起連續，目前是 {idxs}')
        need = 4 if '_walk_' in g else 2
        if len(idxs) < need:
            errors.append(f'{g}：只有 {len(idxs)} 張，至少需要 {need} 張（建議 {"6" if "_walk_" in g else "4"} 張）')
        elif '_walk_' in g and len(idxs) < 6:
            warnings.append(f'{g}：只有 {len(idxs)} 張（建議 6 張）')

    print(f'第 {ch} 章：讀入 {len(new)} 張、{len(groups)} 組動畫；錯誤 {len(errors)}、警告 {len(warnings)}')
    for w in warnings:
        print('  警告', w)
    for e in errors:
        print('  錯誤', e)
    if errors:
        print('有錯誤，未寫檔。')
        return 1
    if args.check_only:
        print('僅檢查，未寫檔。')
        return 0
    if not new:
        print('沒有任何可用的圖。')
        return 1

    merged = {} if args.replace else load_existing(out_png, out_json)
    kept = len(merged)
    merged.update(new)
    pos, W, H = shelf_pack(list(merged.items()))
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    frames = {}
    for name, im in merged.items():
        x, y = pos[name]
        sheet.paste(im, (x, y))
        frames[name] = {'frame': {'x': x, 'y': y, 'w': im.width, 'h': im.height}, 'rotated': False, 'trimmed': False,
                        'spriteSourceSize': {'x': 0, 'y': 0, 'w': im.width, 'h': im.height}, 'sourceSize': {'w': im.width, 'h': im.height}}
    out_png.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_png, optimize=True)
    out_json.write_text(json.dumps({'frames': frames, 'meta': {'app': 'idle-arpg-v323-npc-dir', 'image': out_png.name, 'format': 'RGBA8888', 'size': {'w': W, 'h': H}, 'scale': '1'}}, ensure_ascii=False))

    # 更新遊戲設定：加入章節、遞增快取版本
    cfg = repo / 'src/town/npcDirConfig.js'
    s = cfg.read_text()
    m = re.search(r'NPC_DIR_ATLAS_CHAPTERS = \[([^\]]*)\]', s)
    chs = sorted({int(x) for x in re.findall(r'\d+', m.group(1))} | {ch})
    s = s.replace(m.group(0), f'NPC_DIR_ATLAS_CHAPTERS = [{", ".join(map(str, chs))}]')
    mv = re.search(r'NPC_DIR_ATLAS_VERSION = (\d+)', s)
    s = s.replace(mv.group(0), f'NPC_DIR_ATLAS_VERSION = {int(mv.group(1)) + 1}')
    cfg.write_text(s)
    roles = sorted({n.split('_npc_')[1].rsplit('_', 3)[0] for n in merged})
    print(f'已寫入 {out_png}（{W}×{H}）與 {out_json.name}：共 {len(merged)} 張（沿用既有 {kept}、新增或覆蓋 {len(new)}），涵蓋角色：{", ".join(roles)}')
    print(f'已更新 {cfg}：方向圖章節 = {chs}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
