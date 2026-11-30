#!/usr/bin/env python3
"""王都廣場拼接：四象限（art/plaza/p1_nw|p2_ne|p3_sw|p4_se.webp，各 2000×1250）＋中央蓋圖（p0b.webp）→ 4000×2500 主圖。
做的事（全部是程式，不重畫）：
  1. 四象限貼成 4000×2500。
  2. 接縫亮度校正：沿 x=2000、y=1250 兩側各 N px 內，把兩側亮度差按距離衰減抹平（不碰紋理）。
  3. 中央蓋圖：邊緣暗霧依「底圖低頻亮度」校正（中央保持原樣），再用 smoothstep 羽化疊上；議事廳屋頂尖端局部不羽化。
輸出：art/plaza/stitched_master.png（4000×2500）與 --preview 的縮圖。
用法：python3 tools/town/plaza_stitch.py [--out art/plaza/stitched_master.png] [--preview /path/preview.png]"""
import argparse, os
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
Q = {'nw': 'p1_nw', 'ne': 'p2_ne', 'sw': 'p3_sw', 'se': 'p4_se'}
OVERLAY_XY = (1000, 625)          # 中央蓋圖左上角（廣場主圖像素）
LUM = np.array([0.299, 0.587, 0.114], np.float32)


def load(name):
    return np.asarray(Image.open(os.path.join(ROOT, 'art', 'plaza', name + '.webp')).convert('RGB')).astype(np.float32)


def gauss1d(a, sigma, axis):
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    pad = [(0, 0)] * a.ndim; pad[axis] = (r, r)
    ap = np.pad(a, pad, mode='edge')
    return np.apply_along_axis(lambda v: np.convolve(v, k, mode='valid'), axis, ap)


def lowfreq(a, sigma=60, f=8):
    """低頻亮度圖：縮小 f 倍、做高斯、再放大回原尺寸（速度快）"""
    h, w = a.shape
    s = np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((w // f, h // f), Image.BOX))
    s = gauss1d(gauss1d(s, sigma / f, 0), sigma / f, 1)
    return np.asarray(Image.fromarray(s.astype(np.float32), 'F').resize((w, h), Image.BICUBIC))


def smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def seam_equalize(cv, axis, pos, lo, hi, reach=260, strip=10, sigma=50, clamp=(0.55, 1.8)):
    """axis='v'：縱向接縫 x=pos，沿 y∈[lo,hi]；axis='h'：橫向接縫 y=pos，沿 x∈[lo,hi]。兩側亮度差按距離衰減抹平。"""
    if axis == 'v':
        A = cv[lo:hi, pos - strip:pos]; B = cv[lo:hi, pos:pos + strip]       # A=前側 B=後側
        la = (A @ LUM).mean(1); lb = (B @ LUM).mean(1)
    else:
        A = cv[pos - strip:pos, lo:hi]; B = cv[pos:pos + strip, lo:hi]
        la = (A @ LUM).mean(0); lb = (B @ LUM).mean(0)
    la = gauss1d(la.astype(np.float32), sigma, 0); lb = gauss1d(lb.astype(np.float32), sigma, 0)
    g = np.clip((lb + 1) / (la + 1), *clamp)              # >1：後側較亮
    ga, gb = g ** 0.5, g ** -0.5                          # 前側往上、後側往下，各補一半
    d = np.arange(reach)
    fa = 1 - smooth(d / reach)                            # 距縫 0 → 1，reach → 0
    for side, gg, rng in ((0, ga, range(reach)), (1, gb, range(reach))):
        for k in rng:
            gain = 1 + (gg - 1) * fa[k]
            if axis == 'v':
                x = pos - 1 - k if side == 0 else pos + k
                cv[lo:hi, x] *= gain[:, None]
            else:
                y = pos - 1 - k if side == 0 else pos + k
                cv[y, lo:hi] *= gain[:, None]


def fog_band(cv, x0, x1, y0, y1, fx=260, fy=110, alpha=0.62, seed=1, color=(30, 37, 50)):
    """在矩形 [x0,x1)×[y0,y1) 蓋一層低頻雜訊調過的暗藍霧，邊緣 fx/fy px 漸隱；用來遮蓋兩張圖在城牆處對不上的硬接縫。"""
    h, w = y1 - y0, x1 - x0
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ex = smooth(np.minimum(xx, w - 1 - xx) / fx); ey = smooth(np.minimum(yy, h - 1 - yy) / fy)
    rng = np.random.default_rng(seed)
    n = rng.random((h // 16 + 2, w // 16 + 2)).astype(np.float32)
    n = np.asarray(Image.fromarray(n, 'F').resize((w, h), Image.BICUBIC))
    n = 0.55 + 0.45 * (n - n.min()) / max(1e-6, n.max() - n.min())
    a = (alpha * ex * ey * n)[..., None]
    reg = cv[y0:y1, x0:x1]
    cv[y0:y1, x0:x1] = reg * (1 - a) + np.array(color, np.float32) * a


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'art', 'plaza', 'stitched_master.png'))
    ap.add_argument('--preview', default='')
    ap.add_argument('--no-eq', action='store_true')
    ap.add_argument('--no-fog', action='store_true')
    a = ap.parse_args()
    nw, ne, sw, se, c = (load(Q['nw']), load(Q['ne']), load(Q['sw']), load(Q['se']), load('p0b'))
    cv = np.zeros((2500, 4000, 3), np.float32)
    cv[:1250, :2000], cv[:1250, 2000:], cv[1250:, :2000], cv[1250:, 2000:] = nw, ne, sw, se

    if not a.no_eq:
        seam_equalize(cv, 'v', 2000, 0, 1250)
        seam_equalize(cv, 'v', 2000, 1250, 2500)
        seam_equalize(cv, 'h', 1250, 0, 2000)
        seam_equalize(cv, 'h', 1250, 2000, 4000)

    ox, oy = OVERLAY_XY; h, w = c.shape[:2]
    bg = cv[oy:oy + h, ox:ox + w]
    # 邊緣羽化遮罩（0 在邊、1 在內）：邊緣 170px 漸進；議事廳屋頂尖端（蓋圖座標 (1000,31)）周圍局部不羽化
    f = 170
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy))
    m = smooth(dist / f)
    ex = 1 - np.clip(np.sqrt(((xx - 1000) / 230) ** 2 + ((yy - 120) / 150) ** 2), 0, 1)
    m = np.maximum(m, smooth(ex * 1.6))
    # 暗霧邊緣依底圖低頻亮度校正；中央（遮罩內側 330px 之後）不動
    lb = lowfreq(bg @ LUM); lc = lowfreq(c @ LUM)
    g = np.clip((lb + 4) / (lc + 4), 0.8, 3.2)
    wg = 1 - smooth((dist - 40) / 330)
    c2 = c * (1 + wg[..., None] * (g[..., None] - 1))
    cv[oy:oy + h, ox:ox + w] = bg * (1 - m[..., None]) + c2 * m[..., None]

    if not a.no_fog:
        # 城牆處兩張圖對不上的接縫（左右兩端 y=1250、南側 x=2000）：蓋霧帶
        fog_band(cv, 0, 760, 1100, 1420, fx=300, fy=140, seed=1)
        fog_band(cv, 3240, 4000, 1100, 1420, fx=300, fy=140, seed=2)
        fog_band(cv, 1000, 2700, 2330, 2500, fx=420, fy=110, alpha=0.7, seed=3)

    out = np.clip(cv, 0, 255).astype(np.uint8)
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    Image.fromarray(out).save(a.out)
    if a.preview:
        Image.fromarray(out).resize((2000, 1250), Image.LANCZOS).save(a.preview)
    print('ok', a.out)


if __name__ == '__main__':
    main()
