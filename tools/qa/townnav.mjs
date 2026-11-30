// V344：導航核心單元測試（純邏輯，不需要瀏覽器）。用法：node tools/qa/townnav.mjs
import { buildNavGrid, findPath, nearestWalkable, reachableFrom, clearanceMap, segmentClear, cellOf, walkableCell } from '../../src/logic/townNav.js';
import { pointInPoly, circleHitsPoly, pushOutOfPoly, isoDiamond, rectPoly, distToPolyEdge } from '../../src/logic/townGeom.js';

const out = [];
const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);

// 場景：1000x600，中間一道牆 x∈[480,520]，牆上 y∈[250,350] 有缺口；右下角另有封閉小島
const wall = [rectPoly(480, 0, 520, 250), rectPoly(480, 350, 520, 600)];
const island = rectPoly(800, 400, 900, 500);
const R = 18;
const canStand = (x, y) => x > R && y > R && x < 1000 - R && y < 600 - R
  && !wall.some((p) => circleHitsPoly(x, y, R, p))
  && !(circleHitsPoly(x, y, 60, island) && !pointInPoly(x, y, rectPoly(820, 420, 880, 480))); // 島周圍 60px 禁區，島心是孤立可站點
const g = buildNavGrid(1000, 600, 20, canStand);

const t0 = Date.now();
const p1 = findPath(g, 100, 100, 900, 100);
rec('穿過牆的缺口可以到達對側', p1.ok && p1.points.length >= 2, `${p1.points.length} 個路點`);
let clear = p1.ok; let px = 100, py = 100;
for (const q of p1.points) { if (!segmentClear(g, px, py, q.x, q.y, true)) clear = false; px = q.x; py = q.y; }
rec('路徑每一段都不碰到牆', clear);
const raw = findPath(g, 100, 100, 900, 100, { smooth: false });
rec('平滑後路點比原始格子路徑少', p1.points.length < raw.points.length, `${raw.points.length} → ${p1.points.length}`);
const direct = findPath(g, 100, 100, 300, 500);
rec('同側直線可走就只給一個路點', direct.ok && direct.points.length === 1);
const toIsland = findPath(g, 100, 100, 850, 450);
rec('封閉小島走不到（ok=false）', !toIsland.ok);
const snap = nearestWalkable(g, 500, 100, 20);
rec('點在牆裡會吸附到最近可站位置', snap && snap.moved && canStand(snap.x, snap.y), JSON.stringify(snap && { x: Math.round(snap.x), y: Math.round(snap.y) }));
const reach = reachableFrom(g, 100, 100);
const o = cellOf(g, 850, 450);
rec('泛洪填色：主區到不了小島、到得了對側', !reach[o.r * g.cols + o.c] && reach[cellOf(g, 900, 100).r * g.cols + cellOf(g, 900, 100).c]);
const clr = clearanceMap(g);
const gapC = cellOf(g, 500, 300);
// 導航格取樣是保守的（中心與四邊中點都要可站），所以缺口處的淨空比理論值小約 1 格：只要求 ≥ 1 且 ≤ 3.5
rec('缺口 100px 寬：該處淨空 1–3.5 格（仍可通過）', clr[gapC.r * g.cols + gapC.c] >= 1 && clr[gapC.r * g.cols + gapC.c] <= 3.5, String(clr[gapC.r * g.cols + gapC.c]));
rec('耗時合理（建格＋三次尋路 < 300ms）', Date.now() - t0 < 300, `${Date.now() - t0}ms`);

// 幾何
const sq = rectPoly(0, 0, 100, 100);
const pu = pushOutOfPoly(50, 50, 10, sq);
rec('pushOutOfPoly：在多邊形內會被推到邊界外', !pointInPoly(pu.x, pu.y, sq) && distToPolyEdge(pu.x, pu.y, sq) >= 9.9, JSON.stringify(pu));
const pn = pushOutOfPoly(105, 50, 10, sq);
rec('pushOutOfPoly：太靠近邊會被推開到剛好 r', Math.abs(pn.x - 110) < 0.01);
const dm = isoDiamond(100, 200, 200, 100);
rec('菱形地基：中心在內、左右尖端在外', pointInPoly(100, 150, dm) && !pointInPoly(-5, 150, dm) && !pointInPoly(205, 150, dm) && pointInPoly(20, 150, dm));

// 大地圖效能：3072x1920、格 24
const big = buildNavGrid(3072, 1920, 24, (x, y) => !(Math.abs(x - 1536) < 300 && Math.abs(y - 960) < 200));
const t1 = Date.now();
const bp = findPath(big, 100, 100, 3000, 1800);
rec('3072×1920 大地圖：繞過中央障礙到達對角', bp.ok, `${Date.now() - t1}ms, ${bp.points.length} 個路點`);
rec('大地圖尋路 < 60ms', Date.now() - t1 < 60, `${Date.now() - t1}ms`);

console.log(out.join('\n'));
console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
