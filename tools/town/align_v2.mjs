// V347 主城重做：把「以主圖像素（2000×1250）讀出的座標」換成世界座標（×2.048 = 4096×2560），寫成 assets/towns/layouts/chN.json。
// 資料在 tools/town/align_data/chN.mjs。座標讀法：python3 tools/town/overlay_grid.py 主圖 out.png --world 2000x1250 --step 50 [--crop x1,y1,x2,y2]
// 用法：node tools/town/align_v2.mjs 1            （寫入 chN.json；舊檔備份在 layouts/prev/）
//       node tools/town/align_v2.mjs 1 --next      （只寫 layouts/next/，不動線上版本）
import fs from 'fs';
import path from 'path';

const ROOT = new URL('../../', import.meta.url).pathname;
const ch = process.argv[2];
const isPlaza = ch === 'plaza';           // 廣場：世界 8192×5120、檔名 plaza.json、主圖 assets/towns/new/plaza/master.webp
const fname = isPlaza ? 'plaza' : `ch${ch}`;
const toNext = process.argv.includes('--next');
const D = (await import(`./align_data/${fname}.mjs`)).default;
const K = D.K || 4096 / 2000;
const r = (v) => Math.round(v * K);
const P = (p) => [r(p[0]), r(p[1])];
const polyOf = (a) => a.map(P);

const dir = ROOT + 'assets/towns/layouts/';
const outDir = toNext ? dir + 'next/' : dir;
fs.mkdirSync(outDir, { recursive: true });
const basePath = [dir + `${fname}.json`, dir + `next/${fname}.json`].find((f) => fs.existsSync(f));
const base = basePath ? JSON.parse(fs.readFileSync(basePath, 'utf8')) : { name: D.name, atmosphere: D.atmosphere };
if (!toNext && fs.existsSync(dir + `${fname}.json`)) { fs.mkdirSync(dir + 'prev', { recursive: true }); fs.copyFileSync(dir + `${fname}.json`, dir + `prev/${fname}.json`); }

const buildings = D.buildings.map((b) => {
  const fp = polyOf(b.fp);
  const front = fp.reduce((m, p) => (p[1] > m[1] ? p : m), fp[0]);
  const ol = b.outline ? polyOf(b.outline) : null;
  const o = {
    id: b.id, role: b.role, function: b.fn, tier: b.tier, module: b.id, skin: 'default',
    x: front[0], y: front[1], footprint: fp, ...(ol ? { outline: ol } : {}),
    label: { x: isPlaza && ol ? Math.round((Math.min(...ol.map((p) => p[0])) + Math.max(...ol.map((p) => p[0]))) / 2) : front[0], y: (ol ? Math.min(...ol.map((p) => p[1])) : front[1] - 80) - 10, text: b.label },   // 廣場：名牌置中於外觀輪廓上方（章節主城維持以地基前緣為準）
  };
  if (!b.fn) delete o.function;
  if (b.role !== 'decor') { o.door = { ...(() => { const q = P(b.door); return { x: q[0], y: q[1] }; })(), facing: 'S' }; o.interact = { radius: b.radius || 140 }; }
  if (b.collide === false) o.collide = false;
  if (b.pad) o.pad = true;
  if (b.gateChapter) o.chapter = b.gateChapter;       // 廣場章節門：通往哪一章
  return o;
});

const L = {
  version: 1, chapter: isPlaza ? 'plaza' : Number(ch), name: D.name || base.name, status: 'aligned',
  world: D.world || { w: 4096, h: 2560 },
  art: { master: `assets/towns/new/${isPlaza ? 'plaza' : 'ch' + ch}/master.webp`, ground: null },
  atmosphere: {
    ambient: D.atmosphere?.ambient || base.atmosphere.ambient, particle: D.atmosphere?.particle || base.atmosphere.particle,
    light: D.atmosphere?.light || base.atmosphere.light, fog: D.atmosphere?.fog || base.atmosphere.fog,
    fx: (D.fx || []).map((f) => ({ ...f, x: r(f.x), y: r(f.y), ...(f.w ? { w: r(f.w) } : {}), ...(f.h ? { h: r(f.h) } : {}) })),
  },
  hero: { radius: 16, footOff: 24 },
  spawn: (() => { const q = P(D.spawnFoot); return { x: q[0], y: q[1] - 24 }; })(),
  terrain: {
    walkable: (D.walkable || []).map((z) => ({ id: z.id, poly: polyOf(z.poly) })),
    blocked: (D.blocked || []).map((z) => ({ id: z.id, kind: z.kind, poly: polyOf(z.poly) })),
    bridges: (D.bridges || []).map((z) => ({ id: z.id, kind: 'bridge', poly: polyOf(z.poly) })),
  },
  buildings,
  covers: (D.covers || []).map((c) => ({ ...c, poly: polyOf(c.poly) })),
  props: (D.props || []).map((p) => ({ id: p.id, x: r(p.x), y: r(p.y), radius: r(p.r) })),
  patrols: (D.patrols || []).map((p) => ({ id: p.id, npc: p.npc, path: p.path.map(P) })),
  npcSpots: [],
  exits: (D.exits || []).map((e) => { const q = P(e.foot); return { id: e.id, x: q[0], y: q[1], to: e.to || 'battle' }; }),
};
fs.writeFileSync(outDir + `${fname}.json`, JSON.stringify(L, null, 1));
console.log('wrote', path.relative(ROOT, outDir + `${fname}.json`), 'buildings', buildings.length, 'basePath', basePath ? path.relative(ROOT, basePath) : '(new)');
