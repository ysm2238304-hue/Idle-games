#!/usr/bin/env python3
"""主圖拆解：把「融合主圖」拆成「乾淨地面圖」＋「每棟建築獨立模組（RGBA）」，並做合成還原檢查。

輸入
  --layout   assets/towns/layouts/chN.json（每棟建築要有 outline 輪廓多邊形，世界座標；--synthetic 時會自動由地基與檔次產生）
  --master   融合主圖（任意尺寸，會縮放到世界尺寸 3072x1920）
  --ground   選填：出圖 AI 另外產生的「移除建築後」地面圖。沒給就用內建補洞（只適合先看流程，正式請用 AI 版本）
輸出（--out，預設 assets/towns/new/chN/）
  ground.webp（只有給 --ground 時）、mod_<id>.webp；_debug/ 內有 ground_auto.png（內建補洞，僅供參考）、composite.png、diff.png（差異 ×4 放大）；並把 art.master/art.ground 與每棟建築的 sprite 資訊寫回版面檔
檢查：合成還原（地面＋模組 疊回去）與主圖的差異，建築內部應 ≈ 0，建築周圍補洞區域在容許範圍內。

用法
  python3 tools/town/decompose.py --layout assets/towns/layouts/ch1.json --master master.png [--ground ground.png]
  python3 tools/town/decompose.py --selftest          # 用灰階佈局圖當假主圖，驗證整條流程"""
import argparse, json, os, sys
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TIERS = {'S': (300, 340, 200, 120), 'M': (420, 440, 280, 170), 'L': (560, 520, 380, 220), 'XL': (420, 720, 260, 160)}
FEATHER = 1.0      # 建築邊緣羽化（px）
HOLE_GROW = 14     # 補洞範圍比輪廓多外擴幾 px（涵蓋貼地陰影、暈邊）
FOOT_GROW = 30     # 地基周圍多外擴幾 px（涵蓋接地陰影）


def prism_outline(b):
    aw, ah, fw, fd = TIERS[b['tier']]
    x, y = b['x'], b['y']
    base = [(x, y), (x + fw / 2, y - fd / 2), (x, y - fd), (x - fw / 2, y - fd / 2)]
    h = ah - fd
    pts = np.array(base + [(px, py - h) for px, py in base], np.float32)
    return cv2.convexHull(pts).reshape(-1, 2).tolist()


def footprint(b):
    if b.get('footprint'):
        return b['footprint']
    _, _, fw, fd = TIERS[b['tier']]
    x, y = b['x'], b['y']
    return [(x, y), (x + fw / 2, y - fd / 2), (x, y - fd), (x - fw / 2, y - fd / 2)]


def poly_mask(poly, W, H, grow=0, ss=4):
    """超取樣抗鋸齒遮罩，只在多邊形外框範圍內計算。回傳 (mask float32 0..1, x1, y1)；grow>0 會向外擴張。"""
    pts = np.array(poly, np.float32)
    pad = grow + 3
    x1, y1 = max(0, int(np.floor(pts[:, 0].min())) - pad), max(0, int(np.floor(pts[:, 1].min())) - pad)
    x2, y2 = min(W, int(np.ceil(pts[:, 0].max())) + pad), min(H, int(np.ceil(pts[:, 1].max())) + pad)
    w, h = x2 - x1, y2 - y1
    m = np.zeros((h * ss, w * ss), np.uint8)
    cv2.fillPoly(m, [np.round((pts - [x1, y1]) * ss).astype(np.int32)], 255)
    m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA)
    if grow:
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow * 2 + 1, grow * 2 + 1)))
    return m.astype(np.float32) / 255.0, x1, y1


def paste_max(target, roi):
    m, x1, y1 = roi
    h, w = m.shape
    t = target[y1:y1 + h, x1:x1 + w]
    np.maximum(t, m, out=t)


def full(roi, W, H):
    out = np.zeros((H, W), np.float32)
    paste_max(out, roi)
    return out


def fill_ground(master, hole, ring_w=60):
    """內建補洞：低頻用縮小版 inpaint，高頻用周圍地面的雜訊強度補回。只供流程驗證。"""
    H, W = master.shape[:2]
    hole8 = (hole > 0.02).astype(np.uint8) * 255
    s = 4
    small = cv2.resize(master, (W // s, H // s), interpolation=cv2.INTER_AREA)
    hs = cv2.resize(hole8, (W // s, H // s), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, hs, 6, cv2.INPAINT_TELEA)
    low = cv2.resize(filled, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    # 周圍環帶的高頻強度
    ring = cv2.dilate(hole8, np.ones((ring_w, ring_w), np.uint8)) & (255 - hole8)
    blur = cv2.GaussianBlur(master.astype(np.float32), (0, 0), 3)
    hp = (master.astype(np.float32) - blur)
    sigma = float(hp[ring > 0].std()) if (ring > 0).any() else 0.0
    rng = np.random.default_rng(7)
    noise = cv2.GaussianBlur(rng.normal(0, 1, (H, W, 3)).astype(np.float32), (0, 0), 1.2) * sigma * 1.6
    out = master.astype(np.float32).copy()
    # 混合範圍收在洞內（先內縮 4px 再羽化），洞外的像素完全不動
    core = cv2.erode(hole8, np.ones((9, 9), np.uint8)).astype(np.float32) / 255.0
    a = np.clip(cv2.GaussianBlur(core, (0, 0), 2.0)[..., None] * 1.3, 0, 1)
    out = out * (1 - a) + (low + noise) * a
    return np.clip(out, 0, 255).astype(np.uint8)


def decompose(layout_path, master_path, ground_path, out_dir, synthetic=False, write_back=True):
    L = json.load(open(layout_path))
    W, H = L['world']['w'], L['world']['h']
    master = np.array(Image.open(master_path).convert('RGB').resize((W, H), Image.LANCZOS))
    os.makedirs(out_dir, exist_ok=True)
    rel = os.path.relpath(out_dir, ROOT).replace(os.sep, '/')
    masks, holes = {}, np.zeros((H, W), np.float32)
    for b in L['buildings']:
        if b.get('pad') or (b.get('role') == 'decor' and not b.get('outline')):
            continue   # pad＝沒有美術的傳送陣（引擎用程式畫法陣）
        outline = b.get('outline') or (prism_outline(b) if synthetic else None)
        if not outline:
            raise SystemExit(f"建築 {b['id']} 缺少 outline（請先在編輯器畫出輪廓，或用 --synthetic 做流程測試）")
        if synthetic:
            b['outline'] = [[round(x), round(y)] for x, y in outline]
        masks[b['id']] = poly_mask(outline, W, H)
        paste_max(holes, poly_mask(outline, W, H, grow=HOLE_GROW))
        paste_max(holes, poly_mask(footprint(b), W, H, grow=FOOT_GROW))
    # 地面圖
    if ground_path:
        ground = np.array(Image.open(ground_path).convert('RGB').resize((W, H), Image.LANCZOS))
        ground_src = 'ai'
    else:
        ground = fill_ground(master, holes)
        ground_src = 'auto'
    dbg = os.path.join(out_dir, '_debug'); os.makedirs(dbg, exist_ok=True)   # 大圖與差異圖放這裡，不進版本庫
    ground_name = 'ground.webp' if ground_src == 'ai' else 'ground_auto.png'
    if ground_src == 'ai':
        Image.fromarray(ground).save(os.path.join(out_dir, ground_name), 'WEBP', quality=90, method=6)
    else:
        Image.fromarray(ground).save(os.path.join(dbg, ground_name))
    # 模組
    comp = ground.astype(np.float32)
    for b in sorted([x for x in L['buildings'] if x['id'] in masks], key=lambda x: x['y']):
        m0, mx, my = masks[b['id']]
        m = np.clip(cv2.GaussianBlur(m0, (0, 0), FEATHER) * 1.15, 0, 1) if FEATHER else m0
        mh, mw = m.shape
        ys, xs = np.where(m > 0.004)
        x1, x2, y1, y2 = mx + max(0, xs.min() - 2), mx + min(mw, xs.max() + 3), my + max(0, ys.min() - 2), my + min(mh, ys.max() + 3)
        mm = m[y1 - my:y2 - my, x1 - mx:x2 - mx]
        rgba = np.dstack([master[y1:y2, x1:x2], (mm * 255).astype(np.uint8)])
        fn = f"mod_{b['id']}.webp"
        Image.fromarray(rgba, 'RGBA').save(os.path.join(out_dir, fn), 'WEBP', quality=92, method=6)
        b['sprite'] = {'file': f'{rel}/{fn}', 'ox': int(round(b['x'] - x1)), 'oy': int(round(b['y'] - y1)), 'w': int(x2 - x1), 'h': int(y2 - y1), 'x1': int(x1), 'y1': int(y1)}
        a = mm[..., None]
        comp[y1:y2, x1:x2] = comp[y1:y2, x1:x2] * (1 - a) + master[y1:y2, x1:x2].astype(np.float32) * a
    composite = np.clip(comp, 0, 255).astype(np.uint8)
    Image.fromarray(composite).save(os.path.join(dbg, 'composite.png'))
    diff = np.abs(composite.astype(np.int16) - master.astype(np.int16)).max(axis=2)
    Image.fromarray(np.clip(diff * 4, 0, 255).astype(np.uint8)).save(os.path.join(dbg, 'diff.png'))
    allm = np.zeros((H, W), np.float32)
    for roi in masks.values():
        paste_max(allm, roi)
    inside = allm > 0.98
    ring = (holes > 0.02) & (allm < 0.02)
    outside = holes < 0.02
    stats = {
        'inside_mean_diff': float(diff[inside].mean()) if inside.any() else 0.0,
        'inside_max_diff': int(diff[inside].max()) if inside.any() else 0,
        'ring_mean_diff': float(diff[ring].mean()) if ring.any() else 0.0,
        'outside_max_diff': int(diff[outside].max()) if outside.any() else 0,
        'modules': len(masks), 'ground': ground_src,
    }
    if write_back:
        L.setdefault('art', {})
        mp = os.path.abspath(master_path)
        if mp.startswith(ROOT + os.sep):
            L['art']['master'] = os.path.relpath(mp, ROOT).replace(os.sep, '/')
        else:
            Image.fromarray(master).save(os.path.join(out_dir, 'master.webp'), 'WEBP', quality=88, method=6)
            L['art']['master'] = f'{rel}/master.webp'
        # 地面圖：只有 AI 版（移除建築）才寫進版面；自動補洞版只是糊色參考，不給引擎用
        L['art']['ground'] = f'{rel}/{ground_name}' if ground_src == 'ai' else None
        json.dump(L, open(layout_path, 'w'), ensure_ascii=False, indent=1)
    return stats


def selftest():
    sys.path.insert(0, os.path.dirname(__file__))
    import render_blockout as rb
    import tempfile, shutil
    tmp = tempfile.mkdtemp(prefix='decomp_')
    ok = True
    for n in (1, 4):
        src = os.path.join(ROOT, 'assets', 'towns', 'layouts', f'ch{n}.json')
        lay = os.path.join(tmp, f'ch{n}.json')
        shutil.copy(src, lay)
        L = json.load(open(lay))
        master = os.path.join(tmp, f'master{n}.png')
        rb.render(L, False).resize((L['world']['w'], L['world']['h']), Image.LANCZOS).save(master)
        st = decompose(lay, master, None, os.path.join(tmp, f'out{n}'), synthetic=True)
        good = st['inside_mean_diff'] < 2.0 and st['outside_max_diff'] <= 2 and st['ring_mean_diff'] < 40
        ok &= good
        print(('ok   ' if good else 'FAIL '), f'第 {n} 章 拆解還原：{json.dumps({k: (round(v, 2) if isinstance(v, float) else v) for k, v in st.items()}, ensure_ascii=False)}')
        # 模組檔存在、有透明度
        L2 = json.load(open(lay))
        for b in L2['buildings']:
            sp = b.get('sprite')
            f2 = os.path.join(tmp, f'out{n}', os.path.basename(sp['file'])) if sp else None
            im = Image.open(f2) if f2 and os.path.exists(f2) else None
            if im is None or im.mode != 'RGBA' or np.array(im)[..., 3].min() != 0 or np.array(im)[..., 3].max() != 255:
                ok = False
                print('FAIL ', n, b['id'], '模組缺檔或透明度不對')
    shutil.rmtree(tmp, ignore_errors=True)
    print('全部通過' if ok else '有失敗項目')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--layout'); ap.add_argument('--master'); ap.add_argument('--ground'); ap.add_argument('--out')
    ap.add_argument('--synthetic', action='store_true'); ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        selftest()
    if not (a.layout and a.master):
        ap.error('需要 --layout 與 --master（或用 --selftest）')
    n = json.load(open(a.layout))['chapter']
    out = a.out or os.path.join(ROOT, 'assets', 'towns', 'new', 'plaza' if n == 'plaza' else f'ch{n}')
    print(json.dumps(decompose(a.layout, a.master, a.ground, out, a.synthetic), ensure_ascii=False, indent=1))
