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
LEG_MOTION_MIN = 8.0   # 下半身相鄰格平均差的下限（現有圖約 15、小步 B 約 11.5、腿幾乎不動的圖約 5.6）


def parse_color(s, img):
    if s and s != 'auto':
        s = s.lstrip('#')
        return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)
    a = np.array(img.convert('RGB'))
    h, w = a.shape[:2]
    pts = np.concatenate([a[:6, :6].reshape(-1, 3), a[:6, -6:].reshape(-1, 3), a[-6:, :6].reshape(-1, 3), a[-6:, -6:].reshape(-1, 3)])
    return np.median(pts, axis=0).astype(np.float32)


def estimate_bg(img):
    """背景若是上下漸層（四角顏色差很多），改用「每一列左右邊緣像素的中位數」當該列背景色；否則回傳單一色。"""
    a = np.array(img.convert('RGB')).astype(np.float32)
    corners = np.array([a[3, 3], a[3, -4], a[-4, 3], a[-4, -4]])
    if float(np.abs(corners.max(axis=0) - corners.min(axis=0)).max()) < 25:
        return parse_color('auto', img)
    edge = np.concatenate([a[:, :8, :], a[:, -8:, :]], axis=1)          # H×16×3
    rows = np.median(edge, axis=1)                                       # H×3
    k = 9                                                                # 平滑
    pad = np.pad(rows, ((k // 2, k // 2), (0, 0)), mode='edge')
    sm = np.stack([np.median(pad[i:i + k], axis=0) for i in range(rows.shape[0])])
    return sm.reshape(-1, 1, 3)


def key_out(img, bg, tol):
    """回傳 RGBA。tol＝完全透明的距離；tol+feather＝完全不透明。"""
    a = np.array(img.convert('RGB')).astype(np.float32)
    bgm = np.median(np.asarray(bg, dtype=np.float32).reshape(-1, 3), axis=0)   # 整體代表色（用於門檻判斷）
    bgf = np.broadcast_to(np.asarray(bg, dtype=np.float32).reshape(-1, 1, 3) if np.ndim(bg) == 3 else bg, a.shape)
    dist = np.sqrt(((a - bgf) ** 2).sum(axis=2))
    feather = 40.0
    # 只去掉「真的是背景」的區域，避免角色身上和背景顏色接近的部分（例如偏粉的膚色高光）被一起挖掉：
    #  ① 與背景色非常接近且從畫面邊緣連通的區域 ② 與背景色幾乎一樣的封閉小洞（手臂與身體之間等）
    #  只有緊貼這些背景區域約 3 px 內，才用距離做柔邊；其餘一律保留不透明
    core = dist < tol * 0.5
    reached = np.zeros_like(core)
    reached[0, :] = core[0, :]; reached[-1, :] = core[-1, :]; reached[:, 0] = core[:, 0]; reached[:, -1] = core[:, -1]
    for _ in range(4000):
        grown = np.array(Image.fromarray((reached * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 128
        grown &= core
        if (grown == reached).all():
            break
        reached = grown
    bgregion = reached | (dist < 22)
    near_bg = np.array(Image.fromarray((bgregion * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 128
    soft = np.clip((dist - tol * 0.5) / feather, 0, 1)
    alpha = np.where(bgregion, 0.0, np.where(near_bg, soft, 1.0))
    # 發光物（法杖水晶）光暈還原：光暈是「青色光 × 背景色」的混色，直接去背會留下一圈紫灰色環。
    # 在青色核心周圍約 15 px 內，把落在「核心色—背景色」連線上的像素還原成青色半透明光。
    rr, gg, bb = a[..., 0], a[..., 1], a[..., 2]
    core_c = (gg > 185) & (bb > 205) & (rr < 160)
    if core_c.sum() > 30:
        zone = np.array(Image.fromarray((core_c * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(31))) > 128
        cc = np.array([rr[core_c].mean(), gg[core_c].mean(), bb[core_c].mean()], dtype=np.float32)
        d = cc[None, None, :] - bgf
        pix = a - bgf
        t = (pix * d).sum(axis=2) / np.maximum((d * d).sum(axis=2), 1.0)
        proj = bgf + t[..., None] * d
        resid = np.sqrt(((a - proj) ** 2).sum(axis=2))
        glow = zone & ~core_c & (resid < 38) & (t > 0.02) & (t < 1.0) & (bb > gg - 5)
        alpha = np.where(glow, np.clip(t, 0, 1) * 0.95, alpha)
        for ch in range(3):
            a[..., ch] = np.where(glow, cc[ch], a[..., ch])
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
    bg_spill = float(min(bgm[0], bgm[2]) - bgm[1])   # 背景的洋紫程度（洋紅≈255、薰衣草≈55）
    purple_bg = bg_spill > 40
    # 全圖去洋紫：只在背景很洋紅（≥150）時才安全；薰衣草等淡紫背景會誤傷膚色，改只處理靠近透明處
    sat = ((np.minimum(r, b) - g) > 0.27 * bg_spill) if bg_spill >= 150 else np.zeros_like(alpha, dtype=bool)
    alpha = np.where(sat & (alpha < 1.01), 0, alpha)
    # 靠近透明處（約 4 px 內）的暗紫殘色：洋紫成分明顯高於綠色就去掉（角色本身的海軍藍、金、青色不受影響）
    if purple_bg:
        near = np.array(Image.fromarray((alpha < 0.5).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(13 if bg_spill >= 150 else 7))) > 128
        purple = ((np.minimum(r, b) - g) > max(10.0, 0.08 * bg_spill)) & (np.minimum(r, b) > 40)
        alpha = np.where(near & purple, 0, alpha)
    if purple_bg:
        lav = (np.minimum(r, b) > 130) & (np.abs(r - b) < 45) & ((np.minimum(r, b) - g) > 25)
        alpha = np.where(lav, 0, alpha)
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
    h = rgba.size[1]
    cw = rgba.size[0] / n
    for gap in (1, 3, 6, 12, 20, 30):
        merged = []
        for r in runs:
            if merged and r[0] - merged[-1][1] <= gap:
                merged[-1][1] = r[1]
            else:
                merged.append(list(r))
        merged = [r for r in merged if (r[1] - r[0]) > rgba.size[0] / (n * 8)]   # 丟掉雜點
        if len(merged) == n:
            cells = []
            for x0, x1 in merged:
                c = (x0 + x1) / 2
                cells.append(rgba.crop((int(c - cw / 2), 0, int(c + cw / 2), h)))
            return cells
    # 找不到乾淨的 n 段（格與格互相碰到）：在每個格界附近找內容最少的欄位當切線
    cnt = a.sum(axis=0)
    cuts = [0]
    for i in range(1, n):
        c0 = int(i * cw)
        lo, hi = max(cuts[-1] + 20, c0 - int(cw * 0.2)), min(len(cnt) - 1, c0 + int(cw * 0.2))
        cuts.append(int(lo + np.argmin(cnt[lo:hi + 1])))
    cuts.append(len(cnt))
    return [rgba.crop((cuts[i], 0, cuts[i + 1], h)) for i in range(n)]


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
    ap.add_argument('--kind', default='walk', choices=['walk', 'idle', 'atk'], help='動作種類；待機與攻擊允許相鄰格很像，不檢查重複格')
    ap.add_argument('--no-key', action='store_true', help='輸入已是透明底')
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    src = Image.open(args.input)
    rgba = src.convert('RGBA') if args.no_key or src.mode == 'RGBA' and np.array(src)[:, :, 3].min() < 250 else key_out(src, (parse_color(args.bg, src) if args.bg != 'auto' else estimate_bg(src)), args.tol)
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

    # 孤立小斑點清理（相鄰格的法杖尖、壓縮雜點被切進來的碎片）：只留與最大連通區相連、或面積夠大的部分
    try:
        import cv2
        cleaned = []
        for f in frames:
            arr = np.array(f)
            mask = (arr[:, :, 3] > 40).astype(np.uint8)
            num, lab, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
            if num > 2:
                big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
                for c in range(1, num):
                    if c == big:
                        continue
                    area = stats[c, cv2.CC_STAT_AREA]
                    x0, w0 = stats[c, cv2.CC_STAT_LEFT], stats[c, cv2.CC_STAT_WIDTH]
                    at_edge = x0 <= 1 or x0 + w0 >= CELL - 1        # 貼著格子左右邊的碎片＝鄰格的法杖尖或披風
                    if area < 80 or (at_edge and area < 900):
                        arr[lab == c, 3] = 0
            cleaned.append(Image.fromarray(arr, 'RGBA'))
        frames = cleaned
    except ImportError:
        pass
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
    ftop = np.array([b[1] for b in fb], dtype=np.float32)
    bad_h = [i for i in range(n) if abs(ftop[i] - np.median(ftop)) > 14]
    if bad_h and n >= 3: flags.append('頭頂高度與其他格差太多（角色大小或姿勢不一致）：第 %s 格' % ','.join(map(str, bad_h)))
    bad_x = [i for i in range(n) if abs(fcx[i] - np.median(fcx)) > 22]
    if bad_x and n >= 3: flags.append('水平位置飄移太大：第 %s 格' % ','.join(map(str, bad_x)))
    bad_c = [i for i in range(n) if cdev[i] > 22]
    if bad_c: flags.append('整體色調與其他格差太多：第 %s 格' % ','.join(map(str, bad_c)))
    dup = [i for i, d in enumerate(diffs) if n >= 4 and d < md * 0.25 and args.kind == 'walk']
    if dup: flags.append('第 %s 格與下一格幾乎一樣（重複格，播放時會卡頓）' % ','.join(map(str, dup)))
    # 腿部動作量：只比較下半身（畫面下方 40%）相鄰格的差異，量腿到底有沒有在動（披風也會貢獻一點，所以只當參考）
    foot_info = None
    if args.kind == 'walk' and n >= 6:
        legs = [np.array(f)[int(CELL * 0.6):, :, :].astype(int) for f in frames]
        lm = [float(np.abs(legs[i] - legs[(i + 1) % n]).mean()) for i in range(n)]
        foot_info = {'leg_motion': [round(x, 1) for x in lm], 'leg_motion_avg': round(float(np.mean(lm)), 1)}
        if foot_info['leg_motion_avg'] < LEG_MOTION_MIN:
            flags.append('下半身（腿）動作量只有 %.1f，低於 %.1f：腿幾乎沒在動，播放會像貼地滑' % (foot_info['leg_motion_avg'], LEG_MOTION_MIN))
    if jumpy: flags.append('與下一格的輪廓變化過大（可能是動作跳格或角色變樣）：第 %s → 下一格' % ','.join(map(str, jumpy)))
    if n >= 3 and not (np.ptp(bottoms) > 0):
        pass

    rep = {
        'input': os.path.basename(args.input), 'frames': n, 'scale': round(scale, 3), 'shift': [round(dx, 1), round(dy, 1)],
        'height_px': [float(x) for x in fh], 'center_x': [round(float(x), 1) for x in fcx],
        'color_dev': [round(float(x), 1) for x in cdev], 'frame_diff': diffs, 'notes': notes, 'flags': flags,
        'foot': foot_info, 'verdict': 'OK' if not flags and not any('警告' in x for x in notes) else '需檢查',
    }
    with open(os.path.join(args.out, f'{args.name}_report.json'), 'w', encoding='utf-8') as fp:
        json.dump(rep, fp, ensure_ascii=False, indent=1)
    lines = [f'【{args.name}】{rep["verdict"]}　倍率 {rep["scale"]}　位移 {rep["shift"]}'] + [f'  · {x}' for x in notes + flags]
    lines.append('  身高(px) ' + ' '.join(f'{x:.0f}' for x in fh))
    lines.append('  色差     ' + ' '.join(f'{x:.0f}' for x in cdev))
    lines.append('  相鄰格差 ' + ' '.join(f'{int(x)}' for x in diffs))
    if foot_info: lines.append('  腿部動作 ' + ' '.join(str(x) for x in foot_info['leg_motion']) + '（平均 %s）' % foot_info['leg_motion_avg'])
    txt = '\n'.join(lines)
    open(os.path.join(args.out, f'{args.name}_report.txt'), 'w', encoding='utf-8').write(txt + '\n')
    print(txt)
    sys.exit(0 if rep['verdict'] == 'OK' else 1)


if __name__ == '__main__':
    main()
