#!/usr/bin/env python3
"""
生圖整排動畫圖 → 224×224 透明底逐格圖（含去背、對齊、尺寸統一、品質檢查）

用法：
  python3 tools/art/sprite_process.py <輸入圖> --frames 8 --out <輸出資料夾> --name mage_a30_walk
         [--bg auto|#FF00FF] [--ref-h 196] [--baseline 209] [--cx 111] [--tol 70]

輸入：一張「橫向一整排 N 格」的圖，背景是純色（建議洋紅 #FF00FF）。
輸出（在 --out 內）：
  <name>_0.png … <name>_{N-1}.png   224×224 透明底逐格圖
  <name>_strip.png                  N×224 橫排（給預覽頁、打包圖集用）
  <name>_report.txt / .json         品質報告（哪幾格尺寸、位置、顏色、動作跳動超標）

對齊規則（對應現有法師圖的實測：角色高約 196 px、腳底約 y=209、水平中心約 x=111）：
  1. 去背：以背景色距離做遮罩（柔邊），邊緣做洋紅去溢色
  2. 切格：先用等寬切；若角色被切到，改用「有內容的欄位區段」自動切
  3. 縮放：整排用同一個倍率（讓中位數身高＝ref-h），保留動作中的高低變化
  4. 位置：整排用同一個位移（讓最低腳底＝baseline、中位數水平中心＝cx），保留動作中的擺動
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageFilter

CELL = 224


def parse_color(s, img):
    if s and s != 'auto':
        s = s.lstrip('#')
        return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)
    a = np.array(img.convert('RGB'))
    h, w = a.shape[:2]
    pts = np.concatenate([a[:6, :6].reshape(-1, 3), a[:6, -6:].reshape(-1, 3), a[-6:, :6].reshape(-1, 3), a[-6:, -6:].reshape(-1, 3)])
    return np.median(pts, axis=0).astype(np.float32)


def key_out(img, bg, tol):
    """回傳 RGBA。tol＝完全透明的距離；tol+feather＝完全不透明。"""
    a = np.array(img.convert('RGB')).astype(np.float32)
    dist = np.sqrt(((a - bg) ** 2).sum(axis=2))
    feather = 40.0
    alpha = np.clip((dist - tol) / feather, 0, 1)
    # 去洋紅溢色：只處理半透明與邊緣帶
    edge = (alpha > 0) & (alpha < 1)
    k = np.array(Image.fromarray((alpha > 0.98).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(9))) < 128
    band = (alpha > 0.02) & (k | edge)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    spill = np.maximum(0, np.minimum(r, b) - g)
    f = np.where(band, 1.0, 0.0)
    a[..., 0] = r - spill * f
    a[..., 2] = b - spill * f
    # 殘留的洋紅小斑點（JPEG 壓縮在縫隙處留下）：色相接近背景色且很飽和者直接去掉
    bgn = bg / max(1.0, float(bg.max()))
    sat = (np.minimum(r, b) - g) > 70 if bg[1] < 100 and bg[0] > 150 and bg[2] > 150 else np.zeros_like(alpha, dtype=bool)
    alpha = np.where(sat & (alpha < 1.01), 0, alpha)
    # 靠近透明處（約 4 px 內）的暗紫殘色：洋紫成分明顯高於綠色就去掉（角色本身的海軍藍、金、青色不受影響）
    if bg[1] < 100 and bg[0] > 150 and bg[2] > 150:
        near = np.array(Image.fromarray((alpha < 0.5).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(13))) > 128
        purple = ((np.minimum(r, b) - g) > 20) & (np.minimum(r, b) > 40)
        alpha = np.where(near & purple, 0, alpha)
    # 邊緣內縮約 1 px：去掉殘留的背景色暈
    solid = Image.fromarray((alpha > 0.5).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(3))
    alpha = np.minimum(alpha, np.maximum(np.array(solid) / 255.0, np.clip(alpha - 0.35, 0, 1)))
    out = np.dstack([np.clip(a, 0, 255), alpha * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')


def split_equal(rgba, n):
    w, h = rgba.size
    cw = w / n
    return [rgba.crop((int(round(i * cw)), 0, int(round((i + 1) * cw)), h)) for i in range(n)]


def touches_border(cell):
    a = np.array(cell)[:, :, 3] > 40
    return a[:, :2].any() or a[:, -2:].any()


def split_auto(rgba, n):
    a = np.array(rgba)[:, :, 3] > 40
    col = a.any(axis=0)
    runs, start = [], None
    for x, v in enumerate(col):
        if v and start is None:
            start = x
        if not v and start is not None:
            runs.append([start, x]); start = None
    if start is not None:
        runs.append([start, len(col)])
    # 合併過近的區段（法杖尖、披風碎片）
    gap = max(6, rgba.size[0] // (n * 12))
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] <= gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    # 太小的雜點丟掉
    merged = [r for r in merged if (r[1] - r[0]) > rgba.size[0] / (n * 8)]
    if len(merged) != n:
        return None
    h = rgba.size[1]
    cw = rgba.size[0] / n
    cells = []
    for i, (x0, x1) in enumerate(merged):
        c = (x0 + x1) / 2
        cells.append(rgba.crop((int(c - cw / 2), 0, int(c + cw / 2), h)))
    return cells


def bbox_alpha(im, thr=40):
    a = np.array(im)[:, :, 3] > thr
    ys, xs = np.where(a)
    if len(ys) == 0:
        return None
    return xs.min(), ys.min(), xs.max(), ys.max()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('input')
    ap.add_argument('--frames', type=int, required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--name', required=True)
    ap.add_argument('--bg', default='auto')
    ap.add_argument('--tol', type=float, default=70)
    ap.add_argument('--ref-h', type=float, default=196)
    ap.add_argument('--baseline', type=int, default=209)
    ap.add_argument('--cx', type=float, default=111)
    ap.add_argument('--rows', type=int, default=1, help='原圖有幾排（例如 2 排×4 格＝8 格，由左到右、由上到下）')
    ap.add_argument('--no-key', action='store_true', help='輸入已是透明底')
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    src = Image.open(args.input)
    rgba = src.convert('RGBA') if args.no_key or src.mode == 'RGBA' and np.array(src)[:, :, 3].min() < 250 else key_out(src, parse_color(args.bg, src), args.tol)
    n = args.frames
    notes = []

    if args.rows > 1:
        per = n // args.rows
        if per * args.rows != n:
            print('錯誤：--frames 必須能被 --rows 整除', file=sys.stderr); sys.exit(2)
        rh = rgba.size[1] / args.rows
        cells = []
        for r in range(args.rows):
            row = rgba.crop((0, int(round(r * rh)), rgba.size[0], int(round((r + 1) * rh))))
            cells += split_equal(row, per)
        if any(touches_border(c) for c in cells):
            notes.append('警告：兩排切格會切到角色，請確認每格之間留有空白')
    else:
        cells = split_equal(rgba, n)
    if args.rows == 1 and any(touches_border(c) for c in cells):
        auto = split_auto(rgba, n)
        if auto:
            cells = auto
            notes.append('等寬切格會切到角色，已改用自動區段切格')
        else:
            notes.append('警告：等寬切格會切到角色，自動切格也找不到 %d 個區段（請檢查原圖格數或間距）' % n)

    boxes = [bbox_alpha(c) for c in cells]
    if any(b is None for b in boxes):
        print('錯誤：有格子是空的', file=sys.stderr); sys.exit(2)
    hs = np.array([b[3] - b[1] + 1 for b in boxes], dtype=np.float32)
    scale = args.ref_h / float(np.median(hs))
    if scale > 2.5 or scale < 0.15:
        notes.append('警告：縮放倍率 %.2f 異常，角色在原圖裡過小或過大' % scale)

    # 先縮放，再用整排同一位移對齊
    scaled, sboxes = [], []
    for c in cells:
        nw, nh = max(1, int(round(c.size[0] * scale))), max(1, int(round(c.size[1] * scale)))
        s = c.resize((nw, nh), Image.LANCZOS)
        scaled.append(s); sboxes.append(bbox_alpha(s))
    bottoms = np.array([b[3] for b in sboxes], dtype=np.float32)
    cxs = np.array([(b[0] + b[2]) / 2 for b in sboxes], dtype=np.float32)
    dy = args.baseline - float(bottoms.max())
    dx = args.cx - float(np.median(cxs))

    frames = []
    for s in scaled:
        canvas = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
        canvas.alpha_composite(s, (int(round(dx)), int(round(dy)))) if (int(round(dx)) >= 0 and int(round(dy)) >= 0) else canvas.paste(s, (int(round(dx)), int(round(dy))), s)
        frames.append(canvas)

    strip = Image.new('RGBA', (CELL * n, CELL), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        f.save(os.path.join(args.out, f'{args.name}_{i}.png'))
        strip.paste(f, (i * CELL, 0))
    strip.save(os.path.join(args.out, f'{args.name}_strip.png'))

    # ---------- 品質檢查 ----------
    fb = [bbox_alpha(f) for f in frames]
    cut = [i for i, b in enumerate(fb) if b[0] <= 0 or b[1] <= 0 or b[2] >= CELL - 1 or b[3] >= CELL - 1]
    fh = np.array([b[3] - b[1] + 1 for b in fb], dtype=np.float32)
    fcx = np.array([(b[0] + b[2]) / 2 for b in fb], dtype=np.float32)
    # 顏色：不透明像素平均色與中位數的偏差
    means = []
    for f in frames:
        a = np.array(f).reshape(-1, 4)
        px = a[a[:, 3] > 200][:, :3].astype(np.float32)
        means.append(px.mean(axis=0))
    means = np.array(means)
    cdev = np.sqrt(((means - np.median(means, axis=0)) ** 2).sum(axis=1))
    # 動作跳動：相鄰格 alpha 差異（含首尾循環），超過中位數 2.2 倍視為跳動
    al = [np.array(f)[:, :, 3] > 40 for f in frames]
    diffs = [float((al[i] ^ al[(i + 1) % n]).sum()) for i in range(n)]
    md = float(np.median(diffs)) or 1.0
    jumpy = [i for i, d in enumerate(diffs) if d > md * 2.2 and d > 1200]

    flags = []
    if cut: flags.append('角色碰到格子邊緣（被裁掉風險）：第 %s 格' % ','.join(map(str, cut)))
    bad_h = [i for i in range(n) if abs(fh[i] - np.median(fh)) > max(8, 0.06 * np.median(fh))]
    if bad_h and n >= 3: flags.append('身高與其他格差太多：第 %s 格（中位數 %.0f px）' % (','.join(map(str, bad_h)), np.median(fh)))
    bad_x = [i for i in range(n) if abs(fcx[i] - np.median(fcx)) > 22]
    if bad_x and n >= 3: flags.append('水平位置飄移太大：第 %s 格' % ','.join(map(str, bad_x)))
    bad_c = [i for i in range(n) if cdev[i] > 22]
    if bad_c: flags.append('整體色調與其他格差太多：第 %s 格' % ','.join(map(str, bad_c)))
    if jumpy: flags.append('與下一格的輪廓變化過大（可能是動作跳格或角色變樣）：第 %s → 下一格' % ','.join(map(str, jumpy)))
    if n >= 3 and not (np.ptp(bottoms) > 0):
        pass

    rep = {
        'input': os.path.basename(args.input), 'frames': n, 'scale': round(scale, 3), 'shift': [round(dx, 1), round(dy, 1)],
        'height_px': [float(x) for x in fh], 'center_x': [round(float(x), 1) for x in fcx],
        'color_dev': [round(float(x), 1) for x in cdev], 'frame_diff': diffs, 'notes': notes, 'flags': flags,
        'verdict': 'OK' if not flags and not any('警告' in x for x in notes) else '需檢查',
    }
    with open(os.path.join(args.out, f'{args.name}_report.json'), 'w', encoding='utf-8') as fp:
        json.dump(rep, fp, ensure_ascii=False, indent=1)
    lines = [f'【{args.name}】{rep["verdict"]}　倍率 {rep["scale"]}　位移 {rep["shift"]}'] + [f'  · {x}' for x in notes + flags]
    lines.append('  身高(px) ' + ' '.join(f'{x:.0f}' for x in fh))
    lines.append('  色差     ' + ' '.join(f'{x:.0f}' for x in cdev))
    lines.append('  相鄰格差 ' + ' '.join(f'{int(x)}' for x in diffs))
    txt = '\n'.join(lines)
    open(os.path.join(args.out, f'{args.name}_report.txt'), 'w', encoding='utf-8').write(txt + '\n')
    print(txt)
    sys.exit(0 if rep['verdict'] == 'OK' else 1)


if __name__ == '__main__':
    main()
