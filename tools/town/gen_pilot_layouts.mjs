// 產生試點章（第 1、4 章）的版面草稿 assets/towns/layouts/ch1.json、ch4.json。
// 草稿用來：(1) 驗證資料格式與引擎 (2) 輸出灰階佈局圖給出圖 AI 當構圖參考。實際主圖畫好後，再用編輯器把資料對齊主圖。
// 用法：node tools/town/gen_pilot_layouts.mjs
import fs from 'fs';
import { isoDiamond } from '../../src/logic/townGeom.js';
import { TIERS } from '../../src/logic/townLayout.js';

const OUT = new URL('../../assets/towns/layouts/', import.meta.url).pathname;
const W = 3072, H = 1920;

// 以「最前面的角」(x,y) 與檔次建立建築。door＝門前站位（地面座標）
function B(id, role, fn, tier, x, y, label, extra = {}) {
  const t = TIERS[tier];
  return {
    id, role, function: fn, tier, module: `${extra.chapter || 'ch'}_${id}`, x, y, skin: 'default',
    door: { x, y: y + 66, facing: 'S' }, interact: { radius: role === 'landmark' ? 175 : role === 'arena' ? 155 : 140 },
    label: { x, y: y - t.art[1] + 20, text: label },
    ...(extra.npc ? { npc: extra.npc } : {}),
  };
}
const poly = (...pts) => pts.map(([x, y]) => [x, y]);
const rect = (x1, y1, x2, y2) => poly([x1, y1], [x2, y1], [x2, y2], [x1, y2]);

// ───────── 第 1 章：L 型鋪石庭院 ─────────
const ch1 = {
  version: 1, chapter: 1, name: '曙光哨站堡壘', status: 'blockout',
  world: { w: W, h: H },
  art: { master: null, ground: null },
  atmosphere: {
    ambient: '#f59e0b', particle: '#fb923c',
    light: { angle: 315, shadowLen: 0.22, shadowAlpha: 0.38 },
    fog: { color: '#fff1d6', alpha: 0.05 },
    fx: [{ type: 'embers', x: 1300, y: 960, w: 120, h: 40 }, { type: 'smoke', x: 560, y: 600, w: 40, h: 20 }],
  },
  hero: { radius: 20, footOff: 24 },
  spawn: { x: 2000, y: 1640 },
  terrain: {
    walkable: [{ id: 'courtyard', poly: poly([300, 640], [760, 470], [2300, 470], [2780, 640], [2780, 1640], [2500, 1780], [1800, 1780], [1800, 1260], [300, 1260]) }],
    blocked: [],
    bridges: [],
  },
  buildings: [
    B('smith', 'facility', 'drawer_upgrade', 'M', 560, 780, '熾焰鐵匠鋪', { chapter: 'ch1' }),
    B('alchemy', 'facility', 'modal_alchemy', 'M', 1020, 780, '祕法煉金工坊', { chapter: 'ch1' }),
    B('guild', 'facility', 'drawer_skills', 'L', 1550, 780, '冒險者公會兵營', { chapter: 'ch1' }),
    B('temple', 'facility', 'drawer_rebirth', 'L', 2130, 780, '聖光禮拜堂', { chapter: 'ch1' }),
    B('market', 'facility', 'modal_market', 'M', 2540, 1020, '邊境黑市商篷', { chapter: 'ch1' }),
    B('bounty', 'facility', 'modal_bounty', 'S', 700, 1150, '懸賞告示欄', { chapter: 'ch1' }),
    B('beacon', 'landmark', 'gimmick', 'XL', 1300, 1080, '曙光烽火台', { chapter: 'ch1' }),
    B('arena', 'arena', 'hit_dummy', 'L', 2300, 1600, '邊境演武校場', { chapter: 'ch1' }),
    B('waypoint', 'waypoint', 'open_waypoint', 'S', 2650, 1420, '主城傳送陣', { chapter: 'ch1' }),
  ],
  covers: [], props: [],
  patrols: [
    { id: 'guard', npc: 'town_guard', path: [[2000, 1400], [2000, 1200], [1500, 1180], [900, 1180], [1500, 1180], [2000, 1200]] },
    { id: 'scout', npc: 'border_scout', path: [[2600, 1200], [2600, 1560], [2100, 1700], [2600, 1560]] },
  ],
  npcSpots: [],
  exits: [{ id: 'gate', x: 2000, y: 1770, to: 'battle' }],
};

// ───────── 第 4 章：三層火山階梯（熔岩河＋鐵橋＋石階） ─────────
const ch4 = {
  version: 1, chapter: 4, name: '黑曜石熔爐要塞', status: 'blockout',
  world: { w: W, h: H },
  art: { master: null, ground: null },
  atmosphere: {
    ambient: '#f97316', particle: '#fb923c',
    light: { angle: 90, shadowLen: 0.15, shadowAlpha: 0.55, note: '主光源是熔岩（由下往上），朝熔岩的牆面有橘色邊光' },
    fog: { color: '#7c2d12', alpha: 0.08 },
    fx: [{ type: 'embers', x: 1536, y: 1270, w: 2000, h: 120 }, { type: 'smoke', x: 760, y: 420, w: 60, h: 20 }],
  },
  hero: { radius: 20, footOff: 24 },
  spawn: { x: 1700, y: 1720 },
  terrain: {
    walkable: [{ id: 'fortress', poly: poly([480, 330], [2590, 330], [2710, 420], [2710, 1700], [2590, 1790], [480, 1790], [360, 1700], [360, 420]) }],
    blocked: [
      { id: 'cliff_AB', kind: 'cliff', poly: rect(360, 800, 2710, 880) },
      { id: 'lava_river', kind: 'lava', poly: rect(360, 1190, 2710, 1350) },
    ],
    bridges: [
      { id: 'stairs_L', kind: 'stairs', poly: rect(640, 790, 860, 890) },
      { id: 'stairs_R', kind: 'stairs', poly: rect(2180, 790, 2400, 890) },
      { id: 'iron_bridge_W', kind: 'bridge', poly: rect(900, 1180, 1100, 1360) },
      { id: 'iron_bridge_E', kind: 'bridge', poly: rect(1900, 1180, 2100, 1360) },
    ],
  },
  buildings: [
    // 上層平台
    B('smith', 'facility', 'drawer_upgrade', 'M', 760, 640, '巨龍吐息岩漿鍛造巨砧', { chapter: 'ch4' }),
    B('lava_fountain', 'landmark', 'gimmick', 'XL', 1536, 650, '雙頭巨龍熔岩噴泉', { chapter: 'ch4' }),
    B('guild', 'facility', 'drawer_bag', 'L', 2300, 650, '矮人黑曜石金庫', { chapter: 'ch4' }),
    // 中層
    B('bounty', 'facility', 'modal_bounty', 'S', 640, 1040, '焦土戰功鐵碑', { chapter: 'ch4' }),
    B('market', 'facility', 'modal_market', 'M', 1250, 1040, '走私熔火軍火帳', { chapter: 'ch4' }),
    B('altar', 'facility', 'drawer_rebirth', 'M', 1900, 1040, '火山灰燼輪迴聖壇', { chapter: 'ch4' }),
    B('portal', 'facility', 'modal_portal', 'S', 2500, 1040, '黑曜石熔岩傳送閘門', { chapter: 'ch4' }),
    // 南岸（最低層，臨熔岩）
    B('alchemy', 'facility', 'modal_alchemy', 'M', 650, 1590, '火山硫磺煉金鍋爐房', { chapter: 'ch4' }),
    B('temple', 'facility', 'drawer_skills', 'L', 1350, 1600, '熔岩戰鎚演武場', { chapter: 'ch4' }),
    B('arena', 'arena', 'hit_dummy', 'L', 2250, 1610, '黑曜石熔岩演武場', { chapter: 'ch4' }),
    B('waypoint', 'waypoint', 'open_waypoint', 'S', 2540, 1450, '主城傳送陣', { chapter: 'ch4' }),
  ],
  covers: [], props: [],
  patrols: [
    { id: 'guard', npc: 'dwarf_guard', path: [[800, 740], [1300, 730], [1800, 730], [1300, 730]] },
    { id: 'miner_w', npc: 'lava_miner', path: [[975, 1440], [975, 1730], [620, 1730], [975, 1730]] },
    { id: 'smelter_e', npc: 'east_smelter', path: [[2200, 920], [2200, 1130], [1575, 1130], [2200, 1130]] },
  ],
  npcSpots: [{ id: 'hephaestus', x: 1100, y: 700 }],
  exits: [{ id: 'gate', x: 1700, y: 1780, to: 'battle' }],
};

fs.mkdirSync(OUT, { recursive: true });
for (const [n, L] of [['ch1', ch1], ['ch4', ch4]]) fs.writeFileSync(`${OUT}${n}.json`, JSON.stringify(L, null, 1));
console.log('layouts written to', OUT);
