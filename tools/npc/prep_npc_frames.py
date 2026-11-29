#!/usr/bin/env python3
"""AI 出圖 → 符合規格的 NPC 單張（v323）

把 AI／影片擷取的原始畫面（綠幕、洋紅幕或已透明）整理成 pack_npc_dir.py 能收的單張：
去背（含去色溢）→ 依角色現有圖的人物大小統一縮放 → 腳底對齊 94% 高度 → 水平置中 → 輸出到「角色尺寸」的畫布。
同一組動畫的所有幀用同一縮放與同一基準線，所以走路時的自然起伏會保留。

用法：
  python3 tools/npc/prep_npc_frames.py --chapter 1 --role guard --kind walk --dir side \\
      --src raw/ch1_guard_side --out art/npc_dir/ch1 --key green --pick 6
  python3 tools/npc/prep_npc_frames.py --chapter 1 --role guard --kind idle --dir back --src raw/x --out art/npc_dir/ch1 --pick 4

--key green|magenta|auto|none   背景色（auto：取四角顏色；none：圖本身已透明）
--pick N     原始資料夾放的是「剛好一個循環」的所有畫面時，從中等距挑 N 張（走路建議 6、待機 4）
--start/--end  只取資料夾排序後的某一段（0 起算，含 start 不含 end）
--split N    --src 是「一張」橫排圖時，先等分成 N 格再處理
--grid CxR   --src 是「一張」格狀圖（例如 Gemini 生的 3×2 走路圖，依左到右、上到下排序）時，先切成 C 欄 R 列再處理
--mirror     原圖角色朝左時水平翻轉成朝右（側面圖一律要朝右）
--tol        去背容差（預設 70，背景有雜訊或漸層時調高）
"""
import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

BASELINE = 0.94      # 腳底落在畫面高度 94%（現有圖中位數）
KEYS = {'green': (0, 255, 0), 'magenta': (255, 0, 255)}


def detect_key(a):
    h, w = a.shape[:2]
    corners = np.array([a[2, 2, :3], a[2, w - 3, :3], a[h - 3, 2, :3], a[h - 3, w - 3, :3]], dtype=float)
    c = corners.mean(axis=0)
    return tuple(int(v) for v in c)


def key_out(im, key, tol):
    a = np.array(im.convert('RGBA'))
    if key == 'none':
        return Image.fromarray(a)
    kc = detect_key(a) if key == 'auto' else KEYS[key]
    rgb = a[:, :, :3].astype(float)
    dist = np.sqrt(((rgb - np.array(kc, dtype=float)) ** 2).sum(axis=2))
    # 距離 < tol*0.55 全透明；> tol 全不透明；之間線性過渡（羽化）
    lo, hi = tol * 0.55, tol * 1.15
    alpha = np.clip((dist - lo) / max(1.0, hi - lo), 0, 1)
    alpha = np.minimum(alpha, a[:, :, 3] / 255.0)
    if key in ('green', 'magenta') or (key == 'auto' and (kc[1] > 200 and kc[0] < 80)):
        # 邊緣帶（透明區往內 4px）：與背景色同色系的像素是背景混色殘留，依「偏色程度」降低不透明度
        hole = Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8))
        band = np.array(hole.filter(ImageFilter.MaxFilter(9))) > 0
        rr, gg, bb_ = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
        if kc[1] > 200 and kc[0] < 80:
            excess = gg - np.maximum(rr, bb_)
        else:
            excess = np.minimum(rr, bb_) - gg
        cut = np.clip((excess - 30) / 110.0, 0, 1)
        alpha = np.where(band, alpha * (1 - cut), alpha)
        # 封閉的小洞（手臂與長矛之間、破披風縫隙）裡殘留的亮背景色：全圖範圍直接去掉（正常衣物不會這麼偏色）
        alpha = np.where((excess > 100) & ((gg if kc[1] > 200 and kc[0] < 80 else rr) > 140), 0, alpha)
    A = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))   # 內縮 1px，去掉殘邊
    alpha = np.array(A).astype(float) / 255.0
    out = a.copy()
    # 去色溢：邊緣像素把背景色分量壓回
    edge = (alpha > 0) & (alpha < 0.98)
    if key in ('green', 'magenta', 'auto'):
        edge = edge | (np.array(Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0)
    r, g, b = out[:, :, 0].astype(float), out[:, :, 1].astype(float), out[:, :, 2].astype(float)
    if kc[1] > 200 and kc[0] < 80:          # 綠幕
        g = np.where(edge | (alpha < 1), np.minimum(g, np.maximum(r, b)), g)
    elif kc[0] > 200 and kc[2] > 200 and kc[1] < 80:   # 洋紅
        m = np.maximum(g, 0)
        r = np.where(edge, np.minimum(r, m + 25), r)
        b = np.where(edge, np.minimum(b, m + 25), b)
    out[:, :, 0], out[:, :, 1], out[:, :, 2] = r, g, b
    out[:, :, 3] = (alpha * 255).astype(np.uint8)
    out[out[:, :, 3] == 0, :3] = 0
    return Image.fromarray(out.astype(np.uint8))


def bbox(im):
    a = np.array(im)[:, :, 3]
    ys = np.where((a > 40).sum(axis=1) >= max(3, int(a.shape[1] * 0.004)))[0]
    xs = np.where((a > 40).sum(axis=0) >= 3)[0]
    if len(ys) == 0 or len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def legacy_metrics(repo, ch, role):
    j = json.loads((repo / 'assets/towns' / f'atlas_town_npc_ch{ch}.json').read_text())['frames']
    sheet = Image.open(repo / 'assets/towns' / f'atlas_town_npc_ch{ch}.png').convert('RGBA')
    name = f'ch{ch}_npc_{role}_idle_0'
    if name not in j:
        return None
    f = j[name]['frame']
    im = sheet.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
    bb = bbox(im)
    return f['w'], f['h'], (bb[3] - bb[1]) if bb else int(f['h'] * 0.85)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--chapter', type=int, required=True)
    ap.add_argument('--role', required=True)
    ap.add_argument('--kind', choices=['walk', 'idle'], required=True)
    ap.add_argument('--dir', choices=['side', 'front', 'back'], required=True)
    ap.add_argument('--src', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--repo', default='.')
    ap.add_argument('--key', default='auto', choices=['green', 'magenta', 'auto', 'none'])
    ap.add_argument('--tol', type=float, default=70)
    ap.add_argument('--pick', type=int, default=0)
    ap.add_argument('--start', type=int, default=0)
    ap.add_argument('--end', type=int, default=0)
    ap.add_argument('--split', type=int, default=0)
    ap.add_argument('--grid', default='')
    ap.add_argument('--mirror', action='store_true')
    args = ap.parse_args()

    repo = Path(args.repo)
    met = legacy_metrics(repo, args.chapter, args.role.lower())
    if not met:
        print(f'找不到 第 {args.chapter} 章 角色 {args.role}', file=sys.stderr)
        return 2
    W, H, content_h = met
    srcp = Path(args.src)
    split_tmp = None
    if srcp.is_file():
        cols, rows = 0, 1
        if args.grid:
            m = re.match(r'^(\d+)[xX](\d+)$', args.grid)
            if not m:
                print('--grid 格式要像 3x2', file=sys.stderr)
                return 2
            cols, rows = int(m.group(1)), int(m.group(2))
        elif args.split:
            cols = args.split
        else:
            print('--src 是單一檔案時需要 --split N（橫排）或 --grid CxR（格狀）', file=sys.stderr)
            return 2
        sheet = Image.open(srcp).convert('RGBA')
        cw, ch_ = sheet.width // cols, sheet.height // rows
        import tempfile
        split_tmp = Path(tempfile.mkdtemp(prefix='npc_split_'))
        k = 0
        for r in range(rows):
            for c in range(cols):
                sheet.crop((c * cw, r * ch_, (c + 1) * cw, (r + 1) * ch_)).save(split_tmp / f'{k:03d}.png')
                k += 1
        srcp = split_tmp
    files = sorted(p for p in srcp.iterdir() if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'))
    if args.end:
        files = files[args.start:args.end]
    elif args.start:
        files = files[args.start:]
    if args.pick:
        if len(files) < args.pick:
            print(f'來源只有 {len(files)} 張，少於 --pick {args.pick}', file=sys.stderr)
            return 2
        idx = [round(i * len(files) / args.pick) for i in range(args.pick)]   # 等距，不含終點（循環首尾相接）
        files = [files[i] for i in idx]
    if not files:
        print('來源資料夾沒有圖', file=sys.stderr)
        return 2

    ims = []
    for p in files:
        im = Image.open(p).convert('RGBA')
        if args.mirror:
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        im = key_out(im, args.key, args.tol)
        bb = bbox(im)
        if bb is None:
            print(f'{p.name}：去背後沒有內容，請檢查 --key／--tol', file=sys.stderr)
            return 1
        ims.append((im, bb))

    # 統一縮放：以全組最高的畫面對齊該角色現有圖的人物高度
    tallest = max(bb[3] - bb[1] for _, bb in ims)
    s = content_h / tallest
    # 統一基準線：全組腳底（縮放後）取中位數放在 94% 高度；統一水平中心：取中位數
    bottoms = sorted(bb[3] * s for _, bb in ims)
    centers = sorted(((bb[0] + bb[2]) / 2) * s for _, bb in ims)
    med_b, med_c = bottoms[len(bottoms) // 2], centers[len(centers) // 2]
    dy = round(H * BASELINE - med_b)
    dx = round(W / 2 - med_c)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    clipped = 0
    for i, (im, bb) in enumerate(ims):
        sc = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        # 允許負偏移（縮放後的整張原圖比畫布大，只貼上落在畫布內的部分）
        sx, sy = max(-dx, 0), max(-dy, 0)
        if sx < sc.width and sy < sc.height:
            canvas.alpha_composite(sc, dest=(max(dx, 0), max(dy, 0)), source=(sx, sy))
        l, t, r, b = bb[0] * s + dx, bb[1] * s + dy, bb[2] * s + dx, bb[3] * s + dy
        if l < -1 or t < -1 or r > W + 1 or b > H + 1:
            clipped += 1
        canvas.save(out_dir / f'{args.role.lower()}_{args.kind}_{args.dir}_{i}.png')
    print(f'已輸出 {len(ims)} 張到 {out_dir}（畫布 {W}×{H}，縮放 {s:.3f}，腳底第 {round(H*BASELINE)} 列）')
    if clipped:
        print(f'警告：{clipped} 張超出畫布被裁切，原圖人物可能太寬（例如武器橫伸），請改構圖或換圖')
    return 0


if __name__ == '__main__':
    sys.exit(main())
