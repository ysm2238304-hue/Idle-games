// V344 主城重構：導航格 + A* + 路徑平滑。純邏輯（不依賴 Phaser），可在 Node 內做全點對可達測試。
// canStand(x, y) 由呼叫端提供：回傳「英雄站在這個座標是否合法」。導航格只是把它在固定間隔上取樣。

/**
 * opts.conservative：格子中心與四邊中點都要可站（新版面模式用；比格子窄的細縫不會被當成通道）。
 * 舊版主城資料有很多細縫與站在碰撞體邊緣的互動點，維持只取中心（保守取樣會讓部分互動點被判定走不到）。
 */
export function buildNavGrid(w, h, cell, canStand, opts = {}) {
  const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
  const data = new Uint8Array(cols * rows);
  const hf = cell / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * cell, y = (r + 0.5) * cell;
      data[r * cols + c] = canStand(x, y) && (!opts.conservative || (canStand(x - hf, y) && canStand(x + hf, y) && canStand(x, y - hf) && canStand(x, y + hf))) ? 1 : 0;
    }
  }
  return { w, h, cell, cols, rows, data, canStand };
}

export const cellX = (g, c) => (c + 0.5) * g.cell;
export const cellY = (g, r) => (r + 0.5) * g.cell;
export function cellOf(g, x, y) {
  return { c: Math.max(0, Math.min(g.cols - 1, Math.floor(x / g.cell))), r: Math.max(0, Math.min(g.rows - 1, Math.floor(y / g.cell))) };
}
export const walkableCell = (g, c, r) => c >= 0 && r >= 0 && c < g.cols && r < g.rows && g.data[r * g.cols + c] === 1;

/** 最接近 (x,y) 的可站位置；本身可站就原樣回傳。maxR 為搜尋半徑（格）。找不到回傳 null。 */
export function nearestWalkable(g, x, y, maxR = 40) {
  if (g.canStand(x, y)) return { x, y, moved: false };
  const o = cellOf(g, x, y);
  let best = null, bd = Infinity;
  for (let R = 0; R <= maxR; R++) {
    for (let dr = -R; dr <= R; dr++) {
      for (let dc = -R; dc <= R; dc++) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) !== R) continue;
        const c = o.c + dc, r = o.r + dr;
        if (!walkableCell(g, c, r)) continue;
        const d = Math.hypot(cellX(g, c) - x, cellY(g, r) - y);
        if (d < bd) { bd = d; best = { x: cellX(g, c), y: cellY(g, r), moved: true }; }
      }
    }
    if (best && bd <= (R + 0.5) * g.cell) break; // 更外圈不可能更近
  }
  return best;
}

class MinHeap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(k, v) { const a = this.a; a.push([k, v]); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() {
    const a = this.a; const top = a[0]; const last = a.pop();
    if (a.length) { a[0] = last; let i = 0; for (;;) { let l = i * 2 + 1, r = l + 1, m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
    return top;
  }
}

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

/** 格子層級的 A*。回傳 [{c,r}...]（含起點與終點）或 null */
export function astarCells(g, sc, sr, tc, tr) {
  if (!walkableCell(g, sc, sr) || !walkableCell(g, tc, tr)) return null;
  const { cols } = g;
  const N = g.cols * g.rows;
  const gs = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const heur = (c, r) => { const dx = Math.abs(c - tc), dy = Math.abs(r - tr); return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy); };
  const open = new MinHeap();
  const si = sr * cols + sc;
  gs[si] = 0; open.push(heur(sc, sr), si);
  while (open.size) {
    const [, cur] = open.pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cc = cur % cols, cr = (cur / cols) | 0;
    if (cc === tc && cr === tr) {
      const out = [];
      for (let i = cur; i !== -1; i = came[i]) out.push({ c: i % cols, r: (i / cols) | 0 });
      return out.reverse();
    }
    for (const [dc, dr, cost] of DIRS) {
      const nc = cc + dc, nr = cr + dr;
      if (!walkableCell(g, nc, nr)) continue;
      if (dc !== 0 && dr !== 0 && (!walkableCell(g, cc + dc, cr) || !walkableCell(g, cc, cr + dr))) continue; // 不切角
      const ni = nr * cols + nc;
      if (closed[ni]) continue;
      // 貼著障礙物走會多一點成本，讓路徑盡量走中間
      let pen = 0;
      if (!walkableCell(g, nc + 1, nr) || !walkableCell(g, nc - 1, nr) || !walkableCell(g, nc, nr + 1) || !walkableCell(g, nc, nr - 1)) pen = 0.55;
      const ng = gs[cur] + cost + pen;
      if (ng < gs[ni]) { gs[ni] = ng; came[ni] = cur; open.push(ng + heur(nc, nr), ni); }
    }
  }
  return null;
}

/** 兩點之間是否直線可走。先用格子快速判斷，再用 canStand 精確確認 */
export function segmentClear(g, x0, y0, x1, y1, exact = true) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const step = g.cell * 0.4;
  const n = Math.max(1, Math.ceil(len / step));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    const o = cellOf(g, x, y);
    if (!walkableCell(g, o.c, o.r)) return false;
  }
  if (!exact) return true;
  const step2 = 5;   // V348：10px 取樣可能漏掉 <10px 的細縫（兩個多邊形之間的縫），改 5px
  const m = Math.max(1, Math.ceil(len / step2));
  for (let i = 1; i <= m; i++) {
    const t = i / m;
    if (!g.canStand(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
  }
  return true;
}

/** 拉直路徑：從目前點出發盡量跳到最遠、直線可走的路點 */
export function smoothPath(g, pts) {
  if (pts.length <= 2) return pts.slice();
  const out = [pts[0]];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !segmentClear(g, pts[i].x, pts[i].y, pts[j].x, pts[j].y)) j--;
    out.push(pts[j]);
    i = j;
  }
  return out;
}

/**
 * 主要入口：從 (sx,sy) 走到 (tx,ty)。
 * 起點／終點若站不住，會先吸附到最近的可站位置。回傳 { ok, points:[{x,y}...], dest:{x,y} }
 * points 不含起點、含終點；ok=false 表示兩點在不同連通區（走不到）。
 */
export function findPath(g, sx, sy, tx, ty, opts = {}) {
  const s = nearestWalkable(g, sx, sy, 12);
  const t = nearestWalkable(g, tx, ty, opts.maxSnap ?? 40);
  if (!s || !t) return { ok: false, points: [], dest: t ? { x: t.x, y: t.y } : { x: tx, y: ty } };
  if (segmentClear(g, s.x, s.y, t.x, t.y)) return { ok: true, points: [{ x: t.x, y: t.y }], dest: { x: t.x, y: t.y }, direct: true };
  const a = cellOf(g, s.x, s.y), b = cellOf(g, t.x, t.y);
  const cells = astarCells(g, a.c, a.r, b.c, b.r);
  if (!cells) return { ok: false, points: [], dest: { x: t.x, y: t.y } };
  const raw = cells.map(({ c, r }) => ({ x: cellX(g, c), y: cellY(g, r) }));
  raw[0] = { x: s.x, y: s.y };
  raw[raw.length - 1] = { x: t.x, y: t.y };
  const pts = opts.smooth === false ? raw : smoothPath(g, raw);
  return { ok: true, points: pts.slice(1), dest: { x: t.x, y: t.y } };
}

/** 從某點出發能走到的全部格子（泛洪填色）；測試用 */
export function reachableFrom(g, x, y) {
  const o = cellOf(g, x, y);
  const seen = new Uint8Array(g.cols * g.rows);
  if (!walkableCell(g, o.c, o.r)) return seen;
  const q = [o.r * g.cols + o.c]; seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h]; const cc = cur % g.cols, cr = (cur / g.cols) | 0;
    for (const [dc, dr] of DIRS) {
      const nc = cc + dc, nr = cr + dr;
      if (!walkableCell(g, nc, nr)) continue;
      if (dc !== 0 && dr !== 0 && (!walkableCell(g, cc + dc, cr) || !walkableCell(g, cc, cr + dr))) continue;
      const ni = nr * g.cols + nc;
      if (!seen[ni]) { seen[ni] = 1; q.push(ni); }
    }
  }
  return seen;
}

/** 每個可走格子到最近障礙的距離（格數，切比雪夫近似）；用來檢查走廊寬度 */
export function clearanceMap(g) {
  const { cols, rows } = g;
  const d = new Float32Array(cols * rows);
  const INF = 1e9;
  for (let i = 0; i < d.length; i++) d[i] = g.data[i] ? INF : 0;
  // 兩趟距離轉換（八方向，直走 1、斜走 1.414）
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c; if (!d[i]) continue;
    let m = d[i];
    if (c > 0) m = Math.min(m, d[i - 1] + 1);
    if (r > 0) { m = Math.min(m, d[i - cols] + 1); if (c > 0) m = Math.min(m, d[i - cols - 1] + Math.SQRT2); if (c < cols - 1) m = Math.min(m, d[i - cols + 1] + Math.SQRT2); }
    if (c === 0 || r === 0 || c === cols - 1 || r === rows - 1) m = Math.min(m, 1); // 地圖邊緣視為障礙
    d[i] = m;
  }
  for (let r = rows - 1; r >= 0; r--) for (let c = cols - 1; c >= 0; c--) {
    const i = r * cols + c; if (!d[i]) continue;
    let m = d[i];
    if (c < cols - 1) m = Math.min(m, d[i + 1] + 1);
    if (r < rows - 1) { m = Math.min(m, d[i + cols] + 1); if (c < cols - 1) m = Math.min(m, d[i + cols + 1] + Math.SQRT2); if (c > 0) m = Math.min(m, d[i + cols - 1] + Math.SQRT2); }
    d[i] = m;
  }
  return d;
}

/** 從 (fx,fy) 出發「走得到」的格子裡，離 (tx,ty) 最近的一個；沒有就回傳 null */
export function nearestReachable(g, fx, fy, tx, ty) {
  const s = nearestWalkable(g, fx, fy, 12);
  if (!s) return null;
  const seen = reachableFrom(g, s.x, s.y);
  let best = null, bd = Infinity;
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    if (!seen[r * g.cols + c]) continue;
    const d = Math.hypot(cellX(g, c) - tx, cellY(g, r) - ty);
    if (d < bd) { bd = d; best = { x: cellX(g, c), y: cellY(g, r) }; }
  }
  return best;
}
