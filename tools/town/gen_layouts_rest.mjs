// 產生其餘 8 章（2、3、5–10）的佈局草稿 assets/towns/layouts/chN.json（status: blockout）。
// 版型依風格設定書：2 S 型河谷＋雙拱橋、3 南北中殿＋雙翼、5 雙排王道、6 同心圓港灣＋碼頭、7 群島＋木棧道、8 浮空十字、9 四方迴廊圍中庭、10 星軌環形＋中央星象儀。
// 從第 1、4 章的經驗：出圖 AI 會把走道畫得比佈局圖窄，所以這裡刻意留寬（主要通道 ≥ 220px），建築離邊緣與彼此都拉開。
// V346：世界放大到 4096×2560（可走面積要不輸舊版），並自動加入民宅（decor）讓主城有「城鎮」的密度。
// 第 1、4 章（已上線的新版面是依舊畫作對齊的）另外寫到 layouts/next/，作為重新出圖的佈局參考。
// 用法：node tools/town/gen_layouts_rest.mjs [章號…]（預設全部）；產生後請跑 node tools/qa/townlayout.mjs [--dir next]
import fs from 'fs';
import vm from 'vm';
import { isoDiamond } from '../../src/logic/townGeom.js';
import { TIERS, analyzeLayout } from '../../src/logic/townLayout.js';
import { distToPolyEdge, pointInPoly } from '../../src/logic/townGeom.js';

const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = ROOT + 'assets/towns/layouts/';
const W = 4096, H = 2560;       // 世界尺寸（V346：放大到與舊版相同；原 3072×1920 的座標在下方統一 ×4/3）
const F = 4 / 3;
const want = process.argv.slice(2).map(Number);

// 舊章節資料（取名稱、環境色）
function legacy(ch) {
  const src = fs.readFileSync(`${ROOT}src/data/towns/ch${ch}.js`, 'utf8').replace(/^export const \w+ =/m, 'globalThis.__T =');
  const ctx = { globalThis: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
  return ctx.globalThis.__T;
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

// ───── 幾何輔助 ─────
const P = (...pts) => pts.map(([x, y]) => [Math.round(x), Math.round(y)]);
const rect = (x1, y1, x2, y2) => P([x1, y1], [x2, y1], [x2, y2], [x1, y2]);
const ellipse = (cx, cy, rx, ry, n = 28, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + rot; return [Math.round(cx + rx * Math.cos(a)), Math.round(cy + ry * Math.sin(a))]; });
/** 沿折線加厚成多邊形（半寬 hw） */
function thick(line, hw) {
  const L = [], R = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    L.push([line[i][0] - dy * hw, line[i][1] + dx * hw]); R.push([line[i][0] + dy * hw, line[i][1] - dx * hw]);
  }
  return P(...L, ...R.reverse());
}
/** 兩點之間的長條（寬 w） */
const bar = (x1, y1, x2, y2, w) => thick([[x1, y1], [x2, y2]], w / 2);
/** 環形扇區（橢圓環的一段） */
function sector(cx, cy, rx0, ry0, rx1, ry1, a0, a1, n = 10) {
  const outer = [], inner = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; outer.push([cx + rx1 * Math.cos(a), cy + ry1 * Math.sin(a)]); inner.push([cx + rx0 * Math.cos(a), cy + ry0 * Math.sin(a)]); }
  return P(...outer, ...inner.reverse());
}

// ───── 建築 ─────
const FN = { smith: 'drawer_upgrade', guild: 'drawer_bag', bounty: 'modal_bounty', market: 'modal_market', altar: 'drawer_rebirth', alchemy: 'modal_alchemy', temple: 'drawer_skills', portal: 'modal_portal' };
const TIER = { smith: 'M', alchemy: 'M', market: 'M', altar: 'M', guild: 'L', temple: 'L', bounty: 'S', portal: 'S' };
function building(td, id, x, y) {
  let role = 'facility', fn = FN[id], tier = TIER[id], name;
  if (id === 'landmark') { role = 'landmark'; fn = 'gimmick'; tier = 'XL'; name = td.landmark.name; }
  else if (id === 'arena') { role = 'arena'; fn = 'hit_dummy'; tier = 'L'; name = td.trainingDummy.name; }
  else if (id === 'waypoint') { role = 'waypoint'; fn = 'open_waypoint'; tier = 'S'; name = '主城傳送陣'; }
  else name = td.facilities.find((f) => f.id === id).name;
  const t = TIERS[tier];
  return {
    id: id === 'landmark' ? td.landmark.id : id, role, function: fn, tier, module: id, skin: 'default', x: Math.round(x), y: Math.round(y),
    door: { x: Math.round(x), y: Math.round(y + 66), facing: 'S' }, interact: { radius: role === 'landmark' ? 175 : role === 'arena' ? 155 : 140 },
    label: { x: Math.round(x), y: Math.round(y - t.art[1] + 20), text: name },
  };
}

// ───── 各章 ─────
const DEF = {};

// 第 2 章：S 型地下螢光河谷＋雙拱橋（河把洞窟切成南北兩半，只能走兩座橋）
DEF[2] = {
  type: 'S 型螢光河谷＋雙拱橋',
  hull: [P([350, 500], [900, 380], [2150, 380], [2700, 500], [2850, 1000], [2800, 1500], [2400, 1760], [700, 1760], [300, 1500], [270, 1000])],
  blocked: [{ id: 'glow_river', kind: 'water', poly: thick([[200, 1120], [700, 930], [1200, 840], [1650, 950], [1900, 1110], [2300, 1215], [2900, 1010]], 75) }],
  bridges: [{ id: 'arch_stone', kind: 'bridge', poly: rect(740, 800, 880, 1050) }, { id: 'arch_wood', kind: 'bridge', poly: rect(2180, 1100, 2330, 1330) }],
  b: { smith: [600, 640], alchemy: [1100, 640], guild: [1650, 640], bounty: [2200, 640], portal: [2650, 700], temple: [650, 1560], market: [1150, 1560], landmark: [1700, 1500], altar: [2050, 1540], arena: [2500, 1480], waypoint: [1000, 1330] },
  spawn: [1450, 1700], exit: [1450, 1730],
  patrols: [[[500, 780], [1500, 740], [2400, 760], [1500, 740]], [[925, 1380], [925, 1680], [925, 1380]], [[1900, 1700], [2300, 1700], [1900, 1700]]],
  npc: [[1000, 700], [1430, 1420]],
};

// 第 3 章：南北縱深中殿＋雙翼（中軸大道，兩側墓園與雙翼；北端是教堂演武台）
DEF[3] = {
  type: '南北中殿＋雙翼',
  hull: [P([1200, 350], [1870, 350], [1870, 780], [2760, 780], [2760, 1700], [2400, 1790], [700, 1790], [330, 1700], [330, 780], [1200, 780])],
  blocked: [{ id: 'graves_w', kind: 'decor', poly: rect(420, 1330, 860, 1450) }, { id: 'graves_e', kind: 'decor', poly: rect(2210, 1330, 2650, 1450) }],
  bridges: [],
  b: { landmark: [1536, 760], arena: [1536, 1300], smith: [650, 1050], alchemy: [1000, 1050], bounty: [600, 1620], temple: [1000, 1620], guild: [2420, 1050], market: [2070, 1050], portal: [2480, 1620], altar: [2080, 1620], waypoint: [1536, 1620] },
  spawn: [1536, 1740], exit: [1536, 1770],
  patrols: [[[1260, 900], [1260, 1450], [1810, 1450], [1810, 900]], [[450, 1240], [1100, 1240], [450, 1240], [1100, 1240]], [[2000, 1240], [2650, 1240], [2000, 1240], [2650, 1240]]],
  npc: [[1250, 1700], [1830, 1700]],
};

// 第 5 章：雙排王道（中央寬闊王道直通深淵召喚巨陣，兩側各一排建築，外圍是深淵）
DEF[5] = {
  type: '雙排王道',
  hull: [P([480, 400], [2600, 400], [2800, 600], [2800, 1500], [2500, 1790], [570, 1790], [270, 1500], [270, 600])],
  blocked: [{ id: 'abyss_w', kind: 'abyss', poly: rect(200, 620, 330, 1480) }, { id: 'abyss_e', kind: 'abyss', poly: rect(2740, 620, 2870, 1480) }],
  bridges: [],
  b: { landmark: [1536, 780], smith: [760, 760], alchemy: [760, 1060], temple: [760, 1400], guild: [2310, 760], market: [2310, 1060], altar: [2310, 1400], bounty: [1180, 1250], portal: [1900, 1250], arena: [1536, 1560], waypoint: [1536, 1250] },
  spawn: [1536, 1730], exit: [1536, 1765],
  patrols: [[[1350, 900], [1350, 1320], [1750, 1320], [1750, 900]], [[1050, 1000], [1050, 1500], [1050, 1000]], [[2050, 1000], [2050, 1500], [2050, 1000]]],
  npc: [[1250, 1650], [1850, 1650]],
};

// 第 6 章：同心圓港灣＋碼頭（環形主路繞中央冰晶塔，東南是港灣，木碼頭伸入水面）
{
  const cx = 1536, cy = 1000, ring = (a, rx = 880, ry = 540) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  const at = (deg, rx, ry) => ring((deg * Math.PI) / 180, rx, ry);
  DEF[6] = {
    type: '同心圓港灣＋碼頭',
    hull: [ellipse(cx, cy, 1330, 830, 36)],
    blocked: [{ id: 'harbor', kind: 'water', poly: P([1950, 1350], [2750, 1100], [2900, 1700], [2000, 1790]) }],
    bridges: [{ id: 'pier', kind: 'bridge', poly: bar(1900, 1330, 2620, 1480, 220) }],
    b: {
      landmark: [cx, cy + 80], waypoint: [2470, 1450],
      smith: at(190, 880, 540), alchemy: at(230, 880, 540), guild: at(270, 880, 540), temple: at(310, 880, 540), market: at(350, 880, 540), bounty: at(75, 700, 430), altar: at(130, 880, 540), portal: at(170, 700, 430), arena: at(95, 880, 540),
    },
    spawn: [1150, 1620], exit: [1150, 1660],
    patrols: [[at(180, 450, 260), at(270, 450, 260), at(0, 450, 260), at(90, 450, 260)], [[1100, 1200], [1100, 800], [1100, 1200]], [[2000, 800], [2000, 1050], [2000, 800]]],
    npc: [[1000, 1000], [2050, 1000]],
  };
}

// 第 7 章：群島＋木棧道（中央主島與四座衛星島用木棧道連接，水域擋路）
{
  const iso = (cx, cy, rx, ry) => ellipse(cx, cy, rx, ry, 24);
  DEF[7] = {
    type: '群島＋木棧道',
    hull: [iso(1536, 960, 560, 350), iso(700, 560, 560, 330), iso(2370, 560, 560, 330), iso(700, 1450, 560, 330), iso(2370, 1450, 560, 330),
      bar(1300, 800, 900, 640, 220), bar(1770, 800, 2170, 640, 220), bar(1300, 1120, 900, 1330, 220), bar(1770, 1120, 2170, 1330, 220)],
    blocked: [], bridges: [],
    b: { landmark: [1536, 960], waypoint: [1260, 1090], smith: [520, 560], alchemy: [900, 520], guild: [2250, 520], market: [2600, 520], temple: [520, 1470], bounty: [900, 1430], portal: [1150, 1500], altar: [2250, 1440], arena: [2600, 1500] },
    spawn: [1536, 1250], exit: [1536, 1270],
    patrols: [[[700, 660], [1000, 700], [700, 660]], [[2370, 680], [2100, 720], [2370, 680]], [[1200, 900], [1900, 900], [1200, 900]]],
    npc: [[1250, 800], [1850, 800]],
  };
}

// 第 8 章：浮空十字（中央廣場連四條平台臂，邊緣是天空缺口）
DEF[8] = {
  type: '浮空十字',
  hull: [P([1050, 340], [2020, 340], [2020, 700], [2760, 700], [2760, 1320], [2020, 1320], [2020, 1780], [1050, 1780], [1050, 1320], [310, 1320], [310, 700], [1050, 700])],
  blocked: [], bridges: [],
  b: { landmark: [1536, 1050], temple: [1250, 600], alchemy: [1850, 600], smith: [560, 1000], bounty: [940, 1190], guild: [2480, 1000], portal: [2130, 1190], altar: [1150, 1480], market: [1920, 1480], arena: [1536, 1700], waypoint: [1700, 1360] },
  spawn: [1536, 1290], exit: [1300, 1740],
  patrols: [[[420, 780], [900, 780], [420, 780]], [[2000, 850], [2300, 780], [2000, 850]], [[1050, 800], [2000, 800], [1050, 800]]],
  npc: [[1000, 820], [2100, 820]],
};

// 第 9 章：四方迴廊圍中庭（四面迴廊圍成方形中庭，十字小徑通中央血泉；入口在南）
DEF[9] = {
  type: '四方迴廊圍中庭',
  hull: [P([300, 380], [2770, 380], [2770, 1780], [300, 1780])],
  blocked: [{ id: 'rose_garden', kind: 'decor', poly: rect(1000, 900, 2070, 1300) }],
  bridges: [{ id: 'path_ns', kind: 'bridge', poly: rect(1436, 880, 1636, 1320) }, { id: 'path_ew', kind: 'bridge', poly: rect(980, 1000, 2090, 1200) }],
  b: { smith: [660, 600], alchemy: [1230, 600], guild: [1900, 600], temple: [560, 1150], bounty: [560, 1580], market: [2520, 1000], altar: [2520, 1420], landmark: [1536, 1140], portal: [1000, 1640], arena: [1700, 1620], waypoint: [2250, 1660] },
  spawn: [1500, 1730], exit: [1450, 1760],
  patrols: [[[820, 820], [820, 1500], [820, 820]], [[2250, 820], [2250, 1500], [2250, 820]], [[800, 820], [1500, 820], [2300, 820], [1500, 820]]],
  npc: [[1230, 1480], [2100, 1480]],
};

// 第 10 章：星軌環形＋中央星象儀（沒有牆：中央圓盤、放射小橋、環形星軌與外側建築島，外面是虛空）
{
  const cx = 1536, cy = 960;
  const isl = (deg, rx, ry, w = 300, h = 190) => { const a = (deg * Math.PI) / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a), w, h]; };
  const spots = { smith: 200, alchemy: 245, guild: 290, temple: 335, market: 20, bounty: 65, altar: 110, portal: 155, arena: 90 };
  const islands = Object.fromEntries(Object.entries(spots).map(([k, d]) => [k, isl(d, 1100, 700)]));
  const ringLine = Array.from({ length: 37 }, (_, i) => { const a = 0.3 + (i / 36) * Math.PI * 2; return [cx + 780 * Math.cos(a), cy + 490 * Math.sin(a)]; });
  DEF[10] = {
    type: '星軌環形＋中央星象儀',
    hull: [ellipse(cx, cy, 470, 290, 30), thick(ringLine, 150), bar(cx, cy - 250, cx, cy - 560, 260), bar(cx, cy + 250, cx, cy + 560, 260), bar(cx - 430, cy, cx - 700, cy, 260), bar(cx + 430, cy, cx + 700, cy, 260),
      ...Object.values(islands).map(([x, y, w, h]) => ellipse(x, y, w, h, 18))],
    blocked: [], bridges: [],
    b: { landmark: [cx, cy + 60], waypoint: [cx - 290, cy + 130], ...Object.fromEntries(Object.entries(islands).map(([k, [x, y]]) => [k, [x, y + 60]])) },
    spawn: [cx, cy + 420], exit: [cx, cy + 440],
    patrols: [[[cx - 780, cy], [cx, cy - 490], [cx + 780, cy], [cx, cy - 490]], [[cx - 700, cy + 100], [cx - 700, cy - 100], [cx - 700, cy + 100]], [[cx + 700, cy + 100], [cx + 700, cy - 100], [cx + 700, cy + 100]]],
    npc: [[cx - 380, cy - 120], [cx + 380, cy - 120]],
  };
}

// ───── 輸出 ─────
const sp = (q) => [Math.round(q[0] * F), Math.round(q[1] * F)];
const hullPolys = (d) => d.hull.map((poly, i) => ({ id: d.hull.length > 1 ? `zone_${i}` : 'hull', poly }));

/** 確定性亂數 */
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** 加入民宅：貼近可走區邊緣、離既有建築與門口夠遠、不破壞連通與走廊寬度 */
function addDecor(L, count, seed) {
  const rnd = rng(seed);
  const xs = L.terrain.walkable.flatMap((z) => z.poly.map((q) => q[0])), ys = L.terrain.walkable.flatMap((z) => z.poly.map((q) => q[1]));
  const bb = { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) };
  const base = analyzeLayout(L);
  const baseMin = base.stats.minCorridorPx || 0;
  let placed = 0, attempts = 0, heavy = 0;
  while (placed < count && attempts < 6000 && heavy < 60) {
    attempts++;
    const x = Math.round(bb.x1 + rnd() * (bb.x2 - bb.x1)), y = Math.round(bb.y1 + rnd() * (bb.y2 - bb.y1));
    const tier = placed % 3 === 2 ? 'M' : 'S';
    const [fw, fd] = TIERS[tier].foot;
    const fp = isoDiamond(x, y, fw, fd);
    const walk = (px, py) => L.terrain.walkable.some((z) => pointInPoly(px, py, z.poly)) && !(L.terrain.blocked || []).some((z) => pointInPoly(px, py, z.poly) && !(L.terrain.bridges || []).some((b) => pointInPoly(px, py, b.poly)));
    // 地基四角與外擴 70px 的點都要在可走區內
    const probes = [...fp, [x, y - fd / 2], [x, y + 70], [x - fw / 2 - 70, y - fd / 2], [x + fw / 2 + 70, y - fd / 2]];
    if (!probes.every(([px, py]) => walk(px, py))) continue;
    // 要靠近可走區邊緣（民宅在外圍，中央留給主路與廣場）
    const edge = Math.min(...L.terrain.walkable.map((z) => distToPolyEdge(x, y - fd / 2, z.poly)));
    if (edge < 110 || edge > 760) continue;
    // 離既有建築地基 ≥ 260、離門口 ≥ 300、離出生點 ≥ 500
    let ok = true;
    for (const b of L.buildings) {
      const bp = b.footprint || isoDiamond(b.x, b.y, ...TIERS[b.tier].foot);
      const d = Math.min(...fp.map(([px, py]) => distToPolyEdge(px, py, bp)), ...bp.map(([px, py]) => distToPolyEdge(px, py, fp)));
      if (pointInPoly(x, y - fd / 2, bp) || d < 220) { ok = false; break; }
      if (b.door && Math.hypot(b.door.x - x, b.door.y - y) < 260) { ok = false; break; }
    }
    if (!ok || Math.hypot(L.spawn.x - x, L.spawn.y - y) < 500) continue;
    const id = `house_${placed + 1}`;
    const cand = { id, role: 'decor', tier, module: id, skin: 'default', x, y, collide: true, label: { x, y: y - TIERS[tier].art[1], text: '民宅' } };
    L.buildings.push(cand);
    heavy++;
    const r = analyzeLayout(L);
    if (r.errors.length || (r.stats.minCorridorPx || 0) < Math.min(baseMin, 112)) { L.buildings.pop(); continue; }
    placed++;
  }
  return placed;
}

for (const ch of Object.keys(DEF).map(Number)) {
  if (want.length && !want.includes(ch)) continue;
  const d = DEF[ch], td = legacy(ch);
  const bs = Object.entries(d.b).map(([id, [x, y]]) => building(td, id, ...sp([x, y])));
  const L = {
    version: 1, chapter: ch, name: td.name, status: 'blockout', archetype: d.type,
    world: { w: W, h: H }, art: { master: null, ground: null },
    atmosphere: { ambient: hex(td.ambientColor), particle: hex(td.particleColor), light: { angle: 315, shadowLen: 0.2, shadowAlpha: 0.4 }, fog: { color: '#000000', alpha: 0 }, fx: [] },
    hero: { radius: 20, footOff: 24 },
    spawn: { x: sp(d.spawn)[0], y: sp(d.spawn)[1] },
    terrain: {
      walkable: hullPolys(d).map((z) => ({ ...z, poly: z.poly.map(sp) })),
      blocked: d.blocked.map((z) => ({ ...z, poly: z.poly.map(sp) })),
      bridges: d.bridges.map((z) => ({ ...z, poly: z.poly.map(sp) })),
    },
    buildings: bs, covers: [], props: [],
    patrols: d.patrols.map((path, i) => ({ id: `patrol_${i + 1}`, npc: `patrol_${i + 1}`, path: path.map(sp) })),
    npcSpots: d.npc.map((q, i) => { const [x, y] = sp(q); return { id: `npc_${i + 1}`, x, y }; }),
    exits: [{ id: 'gate', x: sp(d.exit)[0], y: sp(d.exit)[1], to: 'battle' }],
  };
  const n = addDecor(L, 8, ch * 7919);
  fs.writeFileSync(`${OUT}ch${ch}.json`, JSON.stringify(L, null, 1));
  console.log(`ch${ch} ${td.name}（${d.type}）：${bs.length} 棟＋民宅 ${n}`);
}

// ───── 第 1、4 章：依已上線（已對齊舊畫作）的版面放大，寫到 layouts/next/ 當重新出圖的佈局參考 ─────
// 舊畫作的可走面積只有舊版主城的 27%／33%，所以不是等比放大，而是把外框往外撐（x、y 不同倍率），建築地基大小不變 → 更多開闊地面與街道。
const AFF = { 1: { x0: 270, y0: 470, sx: 1.40, sy: 1.6, ox: 250, oy: 220 }, 4: { x0: 340, y0: 314, sx: 1.5, sy: 1.62, ox: 240, oy: 80, dy: -120 } };   // dy：建築、巡邏、NPC 另外往後（上）退，讓平台前緣留出走道
for (const ch of [1, 4]) {
  if (want.length && !want.includes(ch)) continue;
  const A = JSON.parse(fs.readFileSync(`${OUT}ch${ch}.json`, 'utf8'));
  if (A.world.w === W) continue; // 已經是新尺寸（不是舊的已對齊版）
  const a = AFF[ch];
  const sp2 = (q) => [Math.round((q[0] - a.x0) * a.sx + a.ox), Math.round((q[1] - a.y0) * a.sy + a.oy)];
  const td = legacy(ch);
  const kept = A.buildings.filter((b) => b.role !== 'decor');
  const dy = a.dy || 0, spd = (q) => { const r = sp2(q); return [r[0], r[1] + dy]; };
  const bs = kept.map((b) => building(td, b.role === 'landmark' ? 'landmark' : b.id, ...spd([b.x, b.y])));
  const N = {
    version: 1, chapter: ch, name: td.name, status: 'blockout', archetype: A.archetype || (ch === 1 ? 'L 型堡壘庭院' : '三層火山階梯'),
    world: { w: W, h: H }, art: { master: null, ground: null }, atmosphere: { ...A.atmosphere, fx: [] }, hero: { radius: 20, footOff: 24 },
    spawn: { x: sp2([A.spawn.x, A.spawn.y])[0], y: sp2([A.spawn.x, A.spawn.y])[1] },
    terrain: {
      walkable: A.terrain.walkable.map((z) => ({ ...z, poly: z.poly.map(sp2) })),
      blocked: (A.terrain.blocked || []).map((z) => ({ ...z, poly: z.poly.map(sp2) })),
      bridges: (A.terrain.bridges || []).map((z) => ({ ...z, poly: z.poly.map(sp2) })),
    },
    buildings: bs, covers: [], props: [],
    patrols: A.patrols.map((p) => ({ id: p.id, npc: p.npc, path: p.path.map(spd) })),
    npcSpots: (A.npcSpots || []).map((n) => { const [x, y] = spd([n.x, n.y]); return { id: n.id, x, y }; }),
    exits: A.exits.map((e) => { const [x, y] = sp2([e.x, e.y]); return { ...e, x, y }; }),
  };
  fs.mkdirSync(OUT + 'next/', { recursive: true });
  const dn = addDecor(N, 8, ch * 104729);
  fs.writeFileSync(`${OUT}next/ch${ch}.json`, JSON.stringify(N, null, 1));
  console.log(`next/ch${ch} ${td.name}：${bs.length} 棟（含民宅 ${dn}）`);
}
