#!/usr/bin/env python3
"""廣場 11 位 NPC 打包：art/npc_raw/plaza/*.png（綠幕原圖）→ 兩個圖集
    assets/towns/atlas_town_npc_plaza.(png|json)       舊式：<角色>_idle_0..3（正面）、<角色>_walk_0..3（走路），引擎沒有方向圖時使用
    assets/towns/atlas_town_npc_dir_plaza.(png|json)   方向圖集：<角色>_walk_<side|front|back>_0..5、<角色>_idle_<side|back>_0..3
幀名沿用章節格式 plaza_npc_<角色>_…，與 tools/npc/pack_npc_dir.py 的 NAME_RE 相容。

原圖：<角色>_front／_side_ref／_back_ref（單張定稿）與 <角色>_walk_<side|front|back>（3×2 六格走路圖，由左到右、由上到下）。
  非巡邏角色只有 front、side_ref、walk_side；巡邏角色（warden、herald）三個方向都有。
規則（與章節 NPC 相同）：
  畫布高 242（巡邏）／224（設施 NPC）；人物高 ≈ 畫布 85%；腳底落在 94%；同一角色所有幀共用同一畫布（寬度依該角色最寬的一幀 + 左右各 23px）。
  同一組動畫共用縮放（最高那張對齊人物高）與基準線（腳底、水平中心取中位數）。側面一律朝右（原圖已確認全部朝右）。
  idle 用定稿單張（重複 4 次，共用同一塊像素，不佔額外圖集空間）。
用法：python3 tools/npc/plaza_build.py [--check-only]
"""
import argparse, json, sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from prep_npc_frames import key_out, bbox, BASELINE          # noqa: E402
from pack_npc_dir import shelf_pack, feet_ratio, center_offset, white_fringe, FEET_MIN, FEET_MAX   # noqa: E402

ROOT = Path(__file__).resolve().parent.parent.parent
RAW = ROOT / 'art' / 'npc_raw' / 'plaza'
OUT = ROOT / 'assets' / 'towns'
PATROL = {'warden', 'herald'}
ROLES = ['warden', 'herald', 'steward', 'master', 'forger', 'mixer', 'merchant', 'marshal', 'keeper', 'seer', 'navigator']
CONTENT_RATIO = 0.855     # 章節 NPC 實測 0.85～0.86
MARGIN = 23               # 章節 NPC 人物左右留白
TOL = 70
LEGACY_PICK = [0, 2, 3, 5]  # 舊式 walk_0..3 從 6 格中等距挑


def find(role, kind):
    p = RAW / f'{role}_{kind}.png'
    return p if p.exists() else None


def clean_feet(im):
    """腳底以「夠寬的列」為準（≥ 3% 畫寬），腳底以下 3px 之外的雜點（AI 常在腳下留一條虛線）清成透明。"""
    a = np.array(im); al = a[:, :, 3]; h, w = al.shape
    rows = np.where((al > 40).sum(axis=1) >= max(6, int(w * 0.03)))[0]
    if len(rows):
        a[rows.max() + 4:, :, 3] = 0
    return Image.fromarray(a)


def keyed(path):
    return clean_feet(key_out(Image.open(path).convert('RGBA'), 'green', TOL))


def grid_cells(path, cols=3, rows=2):
    sh = Image.open(path).convert('RGBA'); cw, ch = sh.width // cols, sh.height // rows
    return [clean_feet(key_out(sh.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)), 'green', TOL)) for r in range(rows) for c in range(cols)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args()
    warnings, errors = [], []
    legacy_frames, dir_frames = {}, {}     # name -> (PIL image, key) ；同 key 共用像素
    roles_info = {}

    for role in ROLES:
        patrol = role in PATROL
        H = 242 if patrol else 224
        content_h = round(H * CONTENT_RATIO)
        groups = {}                          # (kind, dir) -> (list[PIL], static:bool)
        def need(kind, label):
            p = find(role, kind)
            if not p: errors.append(f'{role}：缺 {role}_{kind}.png（{label}）')
            return p
        p = need('front', '正面定稿');         groups[('idle', 'front')] = ([keyed(p)], True) if p else None
        p = need('side_ref', '側面定稿');      groups[('idle', 'side')] = ([keyed(p)], True) if p else None
        p = need('walk_side', '側面走路');     groups[('walk', 'side')] = (grid_cells(p), False) if p else None
        if patrol:
            p = need('back_ref', '背面定稿');   groups[('idle', 'back')] = ([keyed(p)], True) if p else None
            p = need('walk_front', '正面走路'); groups[('walk', 'front')] = (grid_cells(p), False) if p else None
            p = need('walk_back', '背面走路');  groups[('walk', 'back')] = (grid_cells(p), False) if p else None
        groups = {k: v for k, v in groups.items() if v}
        if errors: continue

        # 1) 每組的縮放與寬度
        meas = {}
        maxw = 0
        for g, (ims, static) in groups.items():
            bbs = [bbox(im) for im in ims]
            if any(b is None for b in bbs): errors.append(f'{role} {g}：去背後有空白格，請檢查綠幕'); continue
            s = content_h / max(b[3] - b[1] for b in bbs)
            meas[g] = (s, bbs)
            cs = [((b[0] + b[2]) / 2) * s for b in bbs]; med = sorted(cs)[len(cs) // 2]
            maxw = max(maxw, max((b[2] - b[0]) * s + 2 * abs(c - med) for b, c in zip(bbs, cs)))
        if errors: continue
        W = int(2 * round((maxw + 2 * MARGIN) / 2))
        roles_info[role] = (W, H)

        # 2) 輸出畫布
        for g, (ims, static) in groups.items():
            s, bbs = meas[g]
            med_b = sorted(b[3] * s for b in bbs)[len(bbs) // 2]
            med_c = sorted(((b[0] + b[2]) / 2) * s for b in bbs)[len(bbs) // 2]
            dy, dx = round(H * BASELINE - med_b), round(W / 2 - med_c)
            outs = []
            for im, bb in zip(ims, bbs):
                sc = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
                cv = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                sx, sy = max(-dx, 0), max(-dy, 0)
                if sx < sc.width and sy < sc.height:
                    cv.alpha_composite(sc, dest=(max(dx, 0), max(dy, 0)), source=(sx, sy))
                arr = np.array(cv)
                fr, co, wf = feet_ratio(arr), center_offset(arr), white_fringe(arr)
                tag = f'{role}_{g[0]}_{g[1]}'
                if fr is None: errors.append(f'{tag}：整張透明'); continue
                if not FEET_MIN <= fr <= FEET_MAX: warnings.append(f'{tag}：腳底在 {fr*100:.1f}%（應 {FEET_MIN*100:.0f}～{FEET_MAX*100:.1f}%）')
                if co is not None and abs(co) > 0.12: warnings.append(f'{tag}：偏離中心 {co*100:+.0f}%')
                if wf > 0.35: warnings.append(f'{tag}：半透明邊緣 {wf*100:.0f}% 近白色，疑似白邊')
                bb2 = bbox(cv)
                if bb2 and (bb2[0] <= 0 or bb2[2] >= W or bb2[1] <= 0): warnings.append(f'{tag}：內容貼到畫布邊（可能被裁切）')
                outs.append(cv)
            if static: outs = outs * 4        # idle：同一張重複 4 次（共用像素）
            for i, cv in enumerate(outs):
                key = f'{role}|{g[0]}|{g[1]}|{0 if static else i}'
                if g == ('idle', 'front'):
                    legacy_frames[f'plaza_npc_{role}_idle_{i}'] = (cv, key)
                else:
                    dir_frames[f'plaza_npc_{role}_{g[0]}_{g[1]}_{i}'] = (cv, key)
            # 舊式 walk_0..3：巡邏角色用正面走路，其餘用側面走路
            if g[0] == 'walk' and g[1] == ('front' if patrol else 'side'):
                for j, idx in enumerate(LEGACY_PICK):
                    legacy_frames[f'plaza_npc_{role}_walk_{j}'] = (outs[idx], f'{role}|walk|{g[1]}|{idx}')

    # 章節門守衛：沿用各章既有的 guard 待機幀（chN_npc_guard_idle_0..3），併進舊式圖集，不另外載入 10 個章節 NPC 圖集
    for ch in range(1, 11):
        lj = OUT / f'atlas_town_npc_ch{ch}.json'; lp = OUT / f'atlas_town_npc_ch{ch}.png'
        if not (lj.exists() and lp.exists()):
            errors.append(f'缺 {lj.name}／{lp.name}（章節門守衛用）'); continue
        meta = json.loads(lj.read_text())['frames']; sheet = Image.open(lp).convert('RGBA')
        for i in range(4):
            name = f'ch{ch}_npc_guard_idle_{i}'
            if name not in meta: errors.append(f'{lj.name} 缺 {name}'); continue
            f = meta[name]['frame']
            legacy_frames[name] = (sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), f'guard|ch{ch}|{i}')

    print('角色畫布（寬×高）：', '、'.join(f'{r} {w}×{h}' for r, (w, h) in roles_info.items()))
    print(f'幀數：舊式 {len(legacy_frames)}、方向 {len(dir_frames)}；錯誤 {len(errors)}、警告 {len(warnings)}')
    for w in warnings[:60]: print('  警告', w)
    for e in errors: print('  錯誤', e)
    if errors: return 1
    if a.check_only: return 0

    def write(frames, name, app):
        uniq = {}
        for n, (im, key) in frames.items(): uniq.setdefault(key, im)
        items = list(uniq.items())
        pos, W, H = shelf_pack(items)
        sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for key, im in items: sheet.paste(im, pos[key])
        meta = {}
        for n, (im, key) in frames.items():
            x, y = pos[key]
            meta[n] = {'frame': {'x': x, 'y': y, 'w': im.width, 'h': im.height}, 'rotated': False, 'trimmed': False,
                       'spriteSourceSize': {'x': 0, 'y': 0, 'w': im.width, 'h': im.height}, 'sourceSize': {'w': im.width, 'h': im.height}}
        png, js = OUT / f'{name}.png', OUT / f'{name}.json'
        sheet.save(png, optimize=True)
        js.write_text(json.dumps({'frames': meta, 'meta': {'app': app, 'image': png.name, 'format': 'RGBA8888', 'size': {'w': W, 'h': H}, 'scale': '1'}}, ensure_ascii=False))
        print(f'已寫入 {png.name}（{W}×{H}，{png.stat().st_size/1e6:.2f}MB）與 {js.name}：{len(meta)} 個幀、{len(items)} 塊像素')
    write(legacy_frames, 'atlas_town_npc_plaza', 'idle-arpg-plaza-npc')
    write(dir_frames, 'atlas_town_npc_dir_plaza', 'idle-arpg-plaza-npc-dir')
    return 0


if __name__ == '__main__':
    sys.exit(main())
