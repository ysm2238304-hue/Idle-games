// V344 主城重構：純幾何工具（不依賴 Phaser，可在 Node 內測試）
// 座標一律是世界像素；多邊形是 [[x,y],...]。

export function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi)) inside = !inside;
  }
  return inside;
}

export function distPointSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** 點到多邊形邊界的最短距離（不分內外） */
export function distToPolyEdge(x, y, poly) {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distPointSeg(x, y, poly[j][0], poly[j][1], poly[i][0], poly[i][1]);
    if (d < best) best = d;
  }
  return best;
}

/** 圓（x,y,r）是否與多邊形相交或在多邊形內 */
export function circleHitsPoly(x, y, r, poly) {
  return pointInPoly(x, y, poly) || distToPolyEdge(x, y, poly) < r;
}

export function polyBBox(poly) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const [x, y] of poly) { if (x < x1) x1 = x; if (y < y1) y1 = y; if (x > x2) x2 = x; if (y > y2) y2 = y; }
  return { x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 };
}

export function polyArea(poly) {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += (poly[j][0] * poly[i][1]) - (poly[i][0] * poly[j][1]);
  return Math.abs(a) / 2;
}

export function polyCentroid(poly) {
  let x = 0, y = 0;
  for (const p of poly) { x += p[0]; y += p[1]; }
  return { x: x / poly.length, y: y / poly.length };
}

export function rectPoly(x1, y1, x2, y2) { return [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]; }

/** 等角菱形地基：(cx,by) 為最前面（畫面下方）的角，寬 fw、深 fh */
export function isoDiamond(cx, by, fw, fh) {
  return [[cx, by], [cx + fw / 2, by - fh / 2], [cx, by - fh], [cx - fw / 2, by - fh / 2]];
}

/** 把多邊形平移 */
export function movePoly(poly, dx, dy) { return poly.map(([x, y]) => [x + dx, y + dy]); }

/** 把圓推出多邊形外（回傳新位置；若沒碰到則原樣回傳） */
export function pushOutOfPoly(x, y, r, poly) {
  const inside = pointInPoly(x, y, poly);
  let best = null, bd = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const ax = poly[j][0], ay = poly[j][1], bx = poly[i][0], by = poly[i][1];
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    const qx = ax + t * dx, qy = ay + t * dy;
    const d = Math.hypot(x - qx, y - qy);
    if (d < bd) { bd = d; best = { qx, qy }; }
  }
  if (!best) return { x, y, pushed: false };
  if (!inside && bd >= r) return { x, y, pushed: false };
  // 內部：朝最近邊界方向出去再多走 r；外部太近：沿法線推開到剛好距離 r
  let dx = inside ? best.qx - x : x - best.qx;
  let dy = inside ? best.qy - y : y - best.qy;
  let dl = Math.hypot(dx, dy);
  if (dl < 1e-6) { dx = 0; dy = 1; dl = 1; }
  return { x: best.qx + (dx / dl) * r, y: best.qy + (dy / dl) * r, pushed: true };
}

export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
