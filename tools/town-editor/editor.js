// V344 主城版面編輯器：直接讀寫 assets/towns/layouts/chN.json，即時用 analyzeLayout 檢查。
import { analyzeLayout, buildingFootprint, defaultOutline, TIERS, BLOCK_KINDS, ROLES, FUNCTIONS } from '../../src/logic/townLayout.js?v=343';
import { findPath, cellOf } from '../../src/logic/townNav.js?v=343';
import { pointInPoly } from '../../src/logic/townGeom.js?v=343';

const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
let L = null, chapter = 1, view = { x: 0, y: 0, s: 0.5 }, sel = null, tool = 'select', bg = null, dirty = false, analysis = null;
let hist = [], histIdx = -1, drag = null, pathPts = [], pathRes = null, drawing = null, spaceDown = false, mouse = { x: 0, y: 0 };
const layers = { bg: true, grid: false, nav: true, terrain: true, buildings: true, anchors: true, labels: true };
const LAYER_NAMES = { bg: '背景圖', grid: '格線', nav: '不可站區', terrain: '地形', buildings: '建築', anchors: '錨點', labels: '文字' };

// ───────── 載入／儲存 ─────────
async function load(n) {
  chapter = n;
  const res = await fetch(`../../assets/towns/layouts/ch${n}.json?_=${Date.now()}`);
  L = await res.json();
  hist = []; histIdx = -1; sel = null; pathPts = []; pathRes = null; push(true);
  bg = null;
  const src = L.art?.master || L.art?.ground || L.art?.blockout;
  if (src) { const im = new Image(); im.onload = () => { bg = im; draw(); }; im.onerror = () => { bg = null; }; im.src = `../../${src}`; }
  fit(); refresh(); dirty = false; updateDirty();
}
function download() {
  const blob = new Blob([JSON.stringify(L, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ch${chapter}.json`; a.click();
  dirty = false; updateDirty();
}
async function pickSave() {
  if (!window.showSaveFilePicker) { alert('這個瀏覽器不支援另存到專案，請用「下載 JSON」再覆蓋 assets/towns/layouts/'); return; }
  const h = await showSaveFilePicker({ suggestedName: `ch${chapter}.json`, types: [{ accept: { 'application/json': ['.json'] } }] });
  const w = await h.createWritable(); await w.write(JSON.stringify(L, null, 1)); await w.close(); dirty = false; updateDirty();
}
const updateDirty = () => { $('dirty').textContent = dirty ? '● 未儲存' : ''; };

// ───────── 歷史 ─────────
function push(first = false) {
  hist = hist.slice(0, histIdx + 1); hist.push(JSON.stringify(L)); if (hist.length > 80) hist.shift(); histIdx = hist.length - 1;
  if (!first) { dirty = true; updateDirty(); }
}
function undo(d) { const i = histIdx + d; if (i < 0 || i >= hist.length) return; histIdx = i; L = JSON.parse(hist[i]); sel = null; dirty = true; updateDirty(); refresh(); }

// ───────── 檢查 ─────────
let anTimer = 0;
function scheduleAnalyze() { clearTimeout(anTimer); anTimer = setTimeout(analyze, 120); }
function analyze() {
  analysis = analyzeLayout(L);
  const rep = $('report'); rep.innerHTML = '';
  const add = (cls, t) => { const d = document.createElement('div'); d.className = cls; d.textContent = t; rep.appendChild(d); };
  analysis.errors.forEach((e) => add('e', '✗ ' + e));
  analysis.warnings.forEach((w) => add('w', '⚠ ' + w));
  if (!analysis.errors.length && !analysis.warnings.length) add('g', '✓ 全部通過');
  $('stat').textContent = analysis.stats?.walkablePct != null ? `可走 ${analysis.stats.walkablePct}%｜最窄走廊 ${analysis.stats.minCorridorPx}px` : '';
  navCanvas = null; draw();
}
let navCanvas = null;
function buildNavCanvas() {
  const g = analysis?.grid; if (!g) return null;
  const c = document.createElement('canvas'); c.width = g.cols; c.height = g.rows; const x = c.getContext('2d'); const im = x.createImageData(g.cols, g.rows);
  for (let i = 0; i < g.data.length; i++) { if (!g.data[i]) { im.data[i * 4] = 255; im.data[i * 4 + 1] = 40; im.data[i * 4 + 2] = 40; im.data[i * 4 + 3] = 90; } }
  x.putImageData(im, 0, 0); return c;
}

// ───────── 視圖 ─────────
const toWorld = (px, py) => ({ x: (px - view.x) / view.s, y: (py - view.y) / view.s });
function fit() { const r = cv.getBoundingClientRect(); view.s = Math.min(r.width / L.world.w, r.height / L.world.h) * 0.95; view.x = (r.width - L.world.w * view.s) / 2; view.y = (r.height - L.world.h * view.s) / 2; }
function resize() { const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; draw(); }

// ───────── 繪圖 ─────────
function pathPoly(poly) { ctx.beginPath(); poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
function draw() {
  if (!L) return;
  const dpr = devicePixelRatio; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#0d0f12'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.save(); ctx.translate(view.x, view.y); ctx.scale(view.s, view.s);
  ctx.fillStyle = '#2a2e35'; ctx.fillRect(0, 0, L.world.w, L.world.h);
  if (layers.bg && bg) ctx.drawImage(bg, 0, 0, L.world.w, L.world.h);
  if (layers.grid) { ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = 1 / view.s; for (let x = 0; x <= L.world.w; x += 192) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, L.world.h); ctx.stroke(); } for (let y = 0; y <= L.world.h; y += 192) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.world.w, y); ctx.stroke(); } }
  if (layers.terrain) {
    ctx.lineWidth = 3 / view.s;
    for (const z of L.terrain.walkable) { pathPoly(z.poly); ctx.fillStyle = '#22c55e18'; ctx.fill(); ctx.strokeStyle = '#22c55e'; ctx.stroke(); }
    for (const z of L.terrain.blocked || []) { pathPoly(z.poly); ctx.fillStyle = '#ef444455'; ctx.fill(); ctx.strokeStyle = '#ef4444'; ctx.stroke(); }
    for (const z of L.terrain.bridges || []) { pathPoly(z.poly); ctx.fillStyle = '#3b82f655'; ctx.fill(); ctx.strokeStyle = '#3b82f6'; ctx.stroke(); }
  }
  if (layers.nav) { navCanvas = navCanvas || buildNavCanvas(); if (navCanvas) { ctx.imageSmoothingEnabled = false; ctx.drawImage(navCanvas, 0, 0, navCanvas.width * analysis.grid.cell, navCanvas.height * analysis.grid.cell); } }
  if (layers.buildings) for (const b of [...L.buildings].sort((a, c) => a.y - c.y)) {
    const t = TIERS[b.tier] || TIERS.M, on = sel?.type === 'building' && sel.id === b.id;
    ctx.lineWidth = (on ? 4 : 2) / view.s;
    ctx.strokeStyle = '#ef444499'; ctx.setLineDash([8 / view.s, 6 / view.s]); ctx.strokeRect(b.x - t.art[0] / 2, b.y - t.art[1], t.art[0], t.art[1]); ctx.setLineDash([]);
    pathPoly(buildingFootprint(b)); ctx.fillStyle = on ? '#f59e0b88' : '#f59e0b44'; ctx.fill(); ctx.strokeStyle = on ? '#fff' : '#f59e0b'; ctx.stroke();
    if (b.outline) { pathPoly(b.outline); ctx.setLineDash([10 / view.s, 5 / view.s]); ctx.strokeStyle = on ? '#22d3ee' : '#22d3ee88'; ctx.lineWidth = (on ? 3 : 2) / view.s; ctx.stroke(); ctx.setLineDash([]); if (on) { ctx.fillStyle = '#22d3ee'; for (const [x, y] of b.outline) { ctx.beginPath(); ctx.arc(x, y, 8 / view.s * 1.2, 0, 7); ctx.fill(); } } }
    if (b.role !== 'decor' && b.door) {
      ctx.beginPath(); ctx.arc(b.door.x, b.door.y, 11 / view.s * 1.2, 0, 7); ctx.fillStyle = '#3b82f6'; ctx.fill();
      ctx.setLineDash([5 / view.s, 5 / view.s]); ctx.strokeStyle = '#4ade8099'; ctx.beginPath(); ctx.arc(b.door.x, b.door.y, b.interact?.radius || 140, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    if (layers.labels) { ctx.fillStyle = '#fff'; ctx.font = `${14 / view.s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(`${b.label?.text || b.id}（${b.tier}）`, b.x, b.y - t.art[1] - 8 / view.s); }
  }
  if (layers.anchors) {
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(L.spawn.x, L.spawn.y, 14 / view.s * 1.2, 0, 7); ctx.fill();
    for (const n of L.npcSpots || []) { ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(n.x, n.y, 11 / view.s * 1.2, 0, 7); ctx.fill(); }
    for (const e of L.exits || []) { ctx.fillStyle = '#f97316'; ctx.fillRect(e.x - 40, e.y - 6, 80, 12); }
    for (const p of L.patrols || []) {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3 / view.s; ctx.beginPath(); p.path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.fillStyle = '#ef4444'; for (const [x, y] of p.path) { ctx.beginPath(); ctx.arc(x, y, 7 / view.s * 1.2, 0, 7); ctx.fill(); }
    }
  }
  // 選取多邊形的頂點
  if (sel?.type === 'poly') { const z = polyOf(sel); if (z) { ctx.fillStyle = '#fff'; for (const [x, y] of z.poly) { ctx.beginPath(); ctx.arc(x, y, 9 / view.s * 1.2, 0, 7); ctx.fill(); } pathPoly(z.poly); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4 / view.s; ctx.stroke(); } }
  if (drawing) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 / view.s; ctx.beginPath(); drawing.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); for (const [x, y] of drawing.pts) { ctx.beginPath(); ctx.arc(x, y, 8 / view.s, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); } }
  if (pathRes) {
    ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 5 / view.s; ctx.beginPath();
    pathPts.slice(0, 1).forEach((p) => ctx.moveTo(p.x, p.y)); (pathRes.points || []).forEach((q) => ctx.lineTo(q.x, q.y)); ctx.stroke();
  }
  for (const p of pathPts) { ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(p.x, p.y, 10 / view.s * 1.2, 0, 7); ctx.fill(); }
  ctx.restore();
  $('hud').textContent = `世界 (${Math.round(mouse.x)}, ${Math.round(mouse.y)})  縮放 ${(view.s * 100).toFixed(0)}%  工具：${{ select: '選取', path: '測試路徑', newpoly: '畫多邊形', newpatrol: '畫巡邏' }[tool]}${pathRes ? (pathRes.ok ? '  路徑 ✓' : '  路徑 ✗ 走不到') : ''}`;
}

// ───────── 選取與資料存取 ─────────
function polyOf(s) { const arr = L.terrain[s.list]; return arr && arr[s.idx]; }
function hit(p) {
  const r = 14 / view.s;
  if (sel?.type === 'poly') { const z = polyOf(sel); if (z) { const i = z.poly.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < r * 1.3); if (i >= 0) return { type: 'vertex', ...sel, vi: i }; } }
  if (sel?.type === 'building') { const sb = bById(sel.id); const oi = sb?.outline ? sb.outline.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < r * 1.3) : -1; if (oi >= 0) return { type: 'overtex', id: sb.id, vi: oi }; }
  for (const b of L.buildings) if (b.door && Math.hypot(b.door.x - p.x, b.door.y - p.y) < r * 1.3) return { type: 'door', id: b.id };
  for (let i = 0; i < L.patrols.length; i++) { const j = L.patrols[i].path.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < r * 1.3); if (j >= 0) return { type: 'patrolpt', idx: i, pi: j }; }
  if (Math.hypot(L.spawn.x - p.x, L.spawn.y - p.y) < r * 1.5) return { type: 'spawn' };
  for (let i = 0; i < (L.npcSpots || []).length; i++) if (Math.hypot(L.npcSpots[i].x - p.x, L.npcSpots[i].y - p.y) < r * 1.3) return { type: 'npc', idx: i };
  for (let i = 0; i < (L.exits || []).length; i++) if (Math.abs(L.exits[i].x - p.x) < 50 && Math.abs(L.exits[i].y - p.y) < 20) return { type: 'exit', idx: i };
  for (const b of [...L.buildings].sort((a, c) => c.y - a.y)) { if (pointInPoly(p.x, p.y, buildingFootprint(b)) || Math.hypot(b.x - p.x, b.y - p.y) < r * 1.5) return { type: 'building', id: b.id }; }
  for (const list of ['bridges', 'blocked', 'walkable']) for (let i = (L.terrain[list] || []).length - 1; i >= 0; i--) if (pointInPoly(p.x, p.y, L.terrain[list][i].poly)) return { type: 'poly', list, idx: i };
  return null;
}
const bById = (id) => L.buildings.find((b) => b.id === id);

// ───────── 滑鼠 ─────────
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top; const w = toWorld(mx, my); const f = e.deltaY < 0 ? 1.15 : 1 / 1.15; view.s = Math.max(0.1, Math.min(4, view.s * f)); view.x = mx - w.x * view.s; view.y = my - w.y * view.s; draw(); }, { passive: false });
cv.addEventListener('mousedown', (e) => {
  const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top; const p = toWorld(px, py);
  if (e.button === 1 || spaceDown) { drag = { kind: 'pan', px, py, vx: view.x, vy: view.y }; return; }
  if (tool === 'path') { if (pathPts.length >= 2) pathPts = []; pathPts.push({ x: p.x, y: p.y }); pathRes = null; if (pathPts.length === 2 && analysis?.grid) pathRes = findPath(analysis.grid, pathPts[0].x, pathPts[0].y, pathPts[1].x, pathPts[1].y); draw(); return; }
  if (tool === 'newpoly' || tool === 'newpatrol') { if (!drawing) drawing = { pts: [] }; drawing.pts.push([Math.round(p.x), Math.round(p.y)]); draw(); return; }
  const h = hit(p);
  if (e.button === 2) { if (h?.type === 'overtex') { const ob = bById(h.id); if (ob.outline.length > 3) { ob.outline.splice(h.vi, 1); push(); refresh(); } return; } if (h?.type === 'vertex') { const z = polyOf(h); if (z.poly.length > 3) { z.poly.splice(h.vi, 1); push(); refresh(); } } return; }
  sel = h && h.type !== 'vertex' ? ((h.type === 'door' || h.type === 'overtex') ? { type: 'building', id: h.id } : h) : (h?.type === 'vertex' ? { type: 'poly', list: h.list, idx: h.idx } : null);
  if (h) drag = { kind: h.type, h, p0: p, orig: JSON.stringify(L), moved: false };
  refresh(false);
});
cv.addEventListener('mousemove', (e) => {
  const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top; const p = toWorld(px, py); mouse = p;
  if (!drag) { if (drawing) draw(); else $('hud').textContent = $('hud').textContent.replace(/世界 \([^)]*\)/, `世界 (${Math.round(p.x)}, ${Math.round(p.y)})`); return; }
  if (drag.kind === 'pan') { view.x = drag.vx + (px - drag.px); view.y = drag.vy + (py - drag.py); draw(); return; }
  const dx = p.x - drag.p0.x, dy = p.y - drag.p0.y; if (!drag.moved && Math.hypot(dx, dy) * view.s < 3) return; drag.moved = true;
  const base = JSON.parse(drag.orig); const h = drag.h; const rd = (v) => Math.round(v);
  if (h.type === 'building') { const b = bById(h.id), b0 = base.buildings.find((x) => x.id === h.id); b.x = rd(b0.x + dx); b.y = rd(b0.y + dy); if (b0.door) b.door = { ...b0.door, x: rd(b0.door.x + dx), y: rd(b0.door.y + dy) }; if (b0.label) b.label = { ...b0.label, x: rd(b0.label.x + dx), y: rd(b0.label.y + dy) }; if (b0.footprint) b.footprint = b0.footprint.map(([x, y]) => [rd(x + dx), rd(y + dy)]); if (b0.outline) b.outline = b0.outline.map(([x, y]) => [rd(x + dx), rd(y + dy)]); }
  else if (h.type === 'overtex') { const ob = bById(h.id), o0 = base.buildings.find((x) => x.id === h.id); ob.outline[h.vi] = [rd(o0.outline[h.vi][0] + dx), rd(o0.outline[h.vi][1] + dy)]; }
  else if (h.type === 'door') { const b = bById(h.id), b0 = base.buildings.find((x) => x.id === h.id); b.door = { ...b0.door, x: rd(b0.door.x + dx), y: rd(b0.door.y + dy) }; }
  else if (h.type === 'vertex') { const z = polyOf(h); z.poly[h.vi] = [rd(base.terrain[h.list][h.idx].poly[h.vi][0] + dx), rd(base.terrain[h.list][h.idx].poly[h.vi][1] + dy)]; }
  else if (h.type === 'poly') { const z = polyOf(h); z.poly = base.terrain[h.list][h.idx].poly.map(([x, y]) => [rd(x + dx), rd(y + dy)]); }
  else if (h.type === 'spawn') { L.spawn = { x: rd(base.spawn.x + dx), y: rd(base.spawn.y + dy) }; }
  else if (h.type === 'npc') { const n = L.npcSpots[h.idx]; n.x = rd(base.npcSpots[h.idx].x + dx); n.y = rd(base.npcSpots[h.idx].y + dy); }
  else if (h.type === 'exit') { const n = L.exits[h.idx]; n.x = rd(base.exits[h.idx].x + dx); n.y = rd(base.exits[h.idx].y + dy); }
  else if (h.type === 'patrolpt') { L.patrols[h.idx].path[h.pi] = [rd(base.patrols[h.idx].path[h.pi][0] + dx), rd(base.patrols[h.idx].path[h.pi][1] + dy)]; }
  draw(); scheduleAnalyze();
});
window.addEventListener('mouseup', () => { if (drag?.moved && drag.kind !== 'pan') { push(); refresh(false); } drag = null; });
cv.addEventListener('dblclick', (e) => {
  if (tool === 'newpoly' || tool === 'newpatrol') return finishDraw();
  const r = cv.getBoundingClientRect(); const p = toWorld(e.clientX - r.left, e.clientY - r.top);
  if (sel?.type === 'building' && bById(sel.id)?.outline) { const o = bById(sel.id).outline; let bi = -1, bd = 30 / view.s; for (let i = 0; i < o.length; i++) { const a = o[i], c = o[(i + 1) % o.length]; const tt = Math.max(0, Math.min(1, ((p.x - a[0]) * (c[0] - a[0]) + (p.y - a[1]) * (c[1] - a[1])) / (((c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2) || 1))); const d = Math.hypot(p.x - (a[0] + tt * (c[0] - a[0])), p.y - (a[1] + tt * (c[1] - a[1]))); if (d < bd) { bd = d; bi = i; } } if (bi >= 0) { o.splice(bi + 1, 0, [Math.round(p.x), Math.round(p.y)]); push(); refresh(false); return; } }
  if (sel?.type === 'poly') { const z = polyOf(sel); let bi = -1, bd = 30 / view.s; for (let i = 0; i < z.poly.length; i++) { const a = z.poly[i], b = z.poly[(i + 1) % z.poly.length]; const t = Math.max(0, Math.min(1, ((p.x - a[0]) * (b[0] - a[0]) + (p.y - a[1]) * (b[1] - a[1])) / (((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) || 1))); const d = Math.hypot(p.x - (a[0] + t * (b[0] - a[0])), p.y - (a[1] + t * (b[1] - a[1]))); if (d < bd) { bd = d; bi = i; } } if (bi >= 0) { z.poly.splice(bi + 1, 0, [Math.round(p.x), Math.round(p.y)]); push(); refresh(false); } }
});
function finishDraw() {
  if (!drawing) return;
  if (tool === 'newpoly' && drawing.pts.length >= 3) {
    const kind = prompt('類型：walkable（可走）/ blocked（禁區）/ bridges（橋、階梯）', 'blocked') || 'blocked';
    const list = ['walkable', 'blocked', 'bridges'].includes(kind) ? kind : 'blocked';
    (L.terrain[list] = L.terrain[list] || []).push({ id: `${list}_${Date.now() % 100000}`, ...(list === 'blocked' ? { kind: 'wall' } : {}), poly: drawing.pts });
    sel = { type: 'poly', list, idx: L.terrain[list].length - 1 }; push();
  } else if (tool === 'newpatrol' && drawing.pts.length >= 2) {
    L.patrols.push({ id: `patrol_${Date.now() % 100000}`, npc: 'npc', path: drawing.pts }); push();
  }
  drawing = null; setTool('select'); refresh(false);
}

// ───────── 鍵盤 ─────────
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') { spaceDown = true; e.preventDefault(); }
  if (e.key === 'Enter' && drawing) finishDraw();
  if (e.key === 'Escape') { drawing = null; pathPts = []; pathRes = null; setTool('select'); draw(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(e.shiftKey ? 1 : -1); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); undo(1); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); download(); }
  if (e.key === 'Delete' || e.key === 'Backspace') delSel();
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') spaceDown = false; });
function delSel() {
  if (!sel) return;
  if (sel.type === 'building') L.buildings = L.buildings.filter((b) => b.id !== sel.id);
  else if (sel.type === 'poly' && (sel.list !== 'walkable' || L.terrain.walkable.length > 1)) L.terrain[sel.list].splice(sel.idx, 1);
  else if (sel.type === 'patrolpt') { const p = L.patrols[sel.idx]; if (p.path.length > 2) p.path.splice(sel.pi, 1); else L.patrols.splice(sel.idx, 1); }
  else if (sel.type === 'npc') L.npcSpots.splice(sel.idx, 1);
  else return;
  sel = null; push(); refresh();
}

// ───────── 面板 ─────────
function setTool(t) { tool = t; drawing = null; document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === t)); draw(); }
document.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
function renderLists() {
  const mk = (el, items, isSel, onClick) => { el.innerHTML = ''; items.forEach((it, i) => { const d = document.createElement('div'); d.textContent = it; if (isSel(i)) d.className = 'sel'; d.onclick = () => onClick(i); el.appendChild(d); }); };
  mk($('listB'), L.buildings.map((b) => `${b.label?.text || b.id}　${b.tier}・${b.role}`), (i) => sel?.type === 'building' && sel.id === L.buildings[i].id, (i) => { sel = { type: 'building', id: L.buildings[i].id }; refresh(false); });
  const polys = []; for (const list of ['walkable', 'blocked', 'bridges']) (L.terrain[list] || []).forEach((z, idx) => polys.push({ list, idx, z }));
  mk($('listP'), polys.map((o) => `${{ walkable: '可走', blocked: '禁區', bridges: '橋/階梯' }[o.list]}　${o.z.id}${o.z.kind ? '（' + o.z.kind + '）' : ''}`), (i) => sel?.type === 'poly' && sel.list === polys[i].list && sel.idx === polys[i].idx, (i) => { sel = { type: 'poly', list: polys[i].list, idx: polys[i].idx }; refresh(false); });
  mk($('listR'), L.patrols.map((p) => `${p.id}（${p.path.length} 點）`), () => false, () => {});
}
function renderInspector() {
  const el = $('inspector'); el.innerHTML = '';
  const kv = document.createElement('div'); kv.className = 'kv'; el.appendChild(kv);
  const field = (label, val, onChange, opts) => { const l = document.createElement('label'); l.textContent = label; let i; if (opts) { i = document.createElement('select'); opts.forEach((o) => { const op = document.createElement('option'); op.value = o; op.textContent = o; i.appendChild(op); }); i.value = val; } else { i = document.createElement('input'); i.value = val ?? ''; } i.onchange = () => { onChange(i.value); push(); refresh(false); }; kv.appendChild(l); kv.appendChild(i); };
  if (sel?.type === 'building') {
    const b = bById(sel.id); if (!b) return;
    field('id', b.id, (v) => { b.id = v; sel.id = v; });
    field('名稱', b.label?.text, (v) => { b.label = { ...(b.label || { x: b.x, y: b.y - 300 }), text: v }; });
    field('角色', b.role, (v) => { b.role = v; }, ROLES);
    field('檔次', b.tier, (v) => { b.tier = v; }, Object.keys(TIERS));
    field('功能', b.function, (v) => { b.function = v; }, FUNCTIONS);
    field('x', b.x, (v) => { const d = +v - b.x; b.x = +v; if (b.door) b.door.x += d; });
    field('y（前角）', b.y, (v) => { const d = +v - b.y; b.y = +v; if (b.door) b.door.y += d; });
    field('門 x', b.door?.x, (v) => { b.door = { ...(b.door || { facing: 'S' }), x: +v }; });
    field('門 y', b.door?.y, (v) => { b.door = { ...(b.door || { facing: 'S' }), y: +v }; });
    field('互動半徑', b.interact?.radius, (v) => { b.interact = { radius: +v }; });
    field('外觀 skin', b.skin, (v) => { b.skin = v; });
    field('碰撞', b.collide === false ? 'false' : 'true', (v) => { b.collide = v !== 'false'; }, ['true', 'false']);
    const row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<button id="bDel">刪除建築</button><button id="bFp">自訂地基多邊形</button><button id="bOl">' + (b.outline ? '重設外觀輪廓' : '建立外觀輪廓') + '</button>'; el.appendChild(row);
    $('bDel').onclick = delSel;
    $('bOl').onclick = () => { b.outline = defaultOutline(b); push(); refresh(false); };
    $('bFp').onclick = () => { b.footprint = buildingFootprint(b).map((p) => [...p]); push(); refresh(false); };
  } else if (sel?.type === 'poly') {
    const z = polyOf(sel); if (!z) return;
    field('id', z.id, (v) => { z.id = v; });
    if (sel.list === 'blocked') field('類型', z.kind || 'wall', (v) => { z.kind = v; }, BLOCK_KINDS);
    const row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<button id="pDel">刪除多邊形</button>'; el.appendChild(row); $('pDel').onclick = delSel;
    const t = document.createElement('small'); t.textContent = `${z.poly.length} 個頂點；拖曳頂點、雙擊邊加點、右鍵頂點刪點`; el.appendChild(t);
  } else if (sel?.type === 'spawn') { field('出生 x', L.spawn.x, (v) => { L.spawn.x = +v; }); field('出生 y', L.spawn.y, (v) => { L.spawn.y = +v; }); }
  else el.innerHTML = '<small>點選畫面上的建築、多邊形或路點</small>';
}
function refresh(an = true) { renderLists(); renderInspector(); draw(); if (an) scheduleAnalyze(); else scheduleAnalyze(); }

$('btnAddB').onclick = () => { const id = `b${Date.now() % 100000}`; L.buildings.push({ id, role: 'facility', function: 'drawer_upgrade', tier: 'M', module: id, x: Math.round(L.world.w / 2), y: Math.round(L.world.h / 2), skin: 'default', door: { x: Math.round(L.world.w / 2), y: Math.round(L.world.h / 2) + 66, facing: 'S' }, interact: { radius: 140 }, label: { x: Math.round(L.world.w / 2), y: Math.round(L.world.h / 2) - 400, text: '新建築' } }); sel = { type: 'building', id }; push(); refresh(); };
$('btnLoad').onclick = () => load(+$('chSel').value);
$('btnSave').onclick = download; $('btnPick').onclick = pickSave;
$('btnUndo').onclick = () => undo(-1); $('btnRedo').onclick = () => undo(1);
for (const [k, n] of Object.entries(LAYER_NAMES)) { const l = document.createElement('label'); const c = document.createElement('input'); c.type = 'checkbox'; c.checked = layers[k]; c.onchange = () => { layers[k] = c.checked; draw(); }; l.append(c, n); $('layers').appendChild(l); }
window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('resize', resize);
window.__editor = { get L() { return L; }, get analysis() { return analysis; }, get sel() { return sel; }, load, analyze, setTool, hit, toWorld, get view() { return view; } };

(async () => {
  const idx = await (await fetch('../../assets/towns/layouts/index.json').catch(() => ({ json: async () => [1, 4] }))).json().catch(() => [1, 4]);
  const chs = Array.isArray(idx) ? idx : [1, 4];
  for (const n of chs) { const o = document.createElement('option'); o.value = n; o.textContent = `第 ${n} 章`; $('chSel').appendChild(o); }
  const q = +new URLSearchParams(location.search).get('ch') || chs[0]; $('chSel').value = q;
  resize(); await load(q); resize();
})();
