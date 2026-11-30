#!/usr/bin/env python3
"""由主圖顏色抽出「水面／岩漿」多邊形（主圖 2000x1250 像素座標），省去手描河道。
用法：python3 tools/town/water_mask.py 主圖.webp --hsv "h1,h2,smin,vmin" [--hsv ...] [--roi x1,y1,x2,y2] [--min-area 3000] [--eps 6] [--debug out.png]
  --hsv：色相範圍（OpenCV H 0-179）、最低飽和度、最低亮度；可重複（例如青綠河＋紫河）
  --roi：只在此矩形內找（多邊形 x,y,... 也可：--roi-poly "x,y x,y ..."）
輸出：每個連通區一個多邊形（JS 陣列），貼進 align_data 的 blocked。"""
import argparse, json
import numpy as np, cv2
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('master')
ap.add_argument('--hsv', action='append', required=True); ap.add_argument('--roi'); ap.add_argument('--roi-poly')
ap.add_argument('--min-area', type=float, default=3000); ap.add_argument('--eps', type=float, default=6)
ap.add_argument('--close', type=int, default=9); ap.add_argument('--debug')
a = ap.parse_args()
im = np.array(Image.open(a.master).convert('RGB').resize((2000, 1250), Image.LANCZOS))
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV)
m = np.zeros((1250, 2000), np.uint8)
for r in a.hsv:
    h1, h2, smin, vmin = [float(v) for v in r.split(',')]
    m |= ((hsv[..., 0] >= h1) & (hsv[..., 0] <= h2) & (hsv[..., 1] >= smin) & (hsv[..., 2] >= vmin)).astype(np.uint8)
roi = np.zeros_like(m)
if a.roi_poly:
    pts = np.array([[float(v) for v in p.split(',')] for p in a.roi_poly.split()], np.int32); cv2.fillPoly(roi, [pts], 1)
else:
    x1, y1, x2, y2 = [int(v) for v in (a.roi or '0,0,2000,1250').split(',')]; roi[y1:y2, x1:x2] = 1
m &= roi
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (a.close, a.close))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
out = []
for c in cs:
    if cv2.contourArea(c) < a.min_area: continue
    ap_ = cv2.approxPolyDP(c, a.eps, True).reshape(-1, 2).tolist(); out.append(ap_)
if a.debug:
    dbg = im.copy(); cv2.polylines(dbg, [np.array(p, np.int32) for p in out], True, (255, 0, 0), 3)
    tint = dbg.copy(); tint[m > 0] = (0.5 * tint[m > 0] + 0.5 * np.array([255, 255, 0])).astype(np.uint8)
    Image.fromarray(tint).save(a.debug)
print(json.dumps(out))
