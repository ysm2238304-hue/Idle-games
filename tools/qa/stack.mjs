// V343 階段 8：戰力疊加檢查。對每個職業把「最強的」關鍵被動、第二機制（秘傳）、4 件完美度 3 的神話裝備疊上去，
// 與「什麼都沒選」比較各項屬性倍率，標出疊加過頭的項目（避免單一路線爆表）。
// 用法：node tools/qa/stack.mjs <專案根> <版本號> [seedgear.json]
import fs from 'fs';
const R = process.argv[2] + '/src', ver = '?v=' + process.argv[3];
const mem = {}; globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const stat = await import(`${R}/logic/statCalc.js${ver}`);
const beng = await import(`${R}/logic/buildEngine.js${ver}`);
const sdata = await import(`${R}/data/secondMechanic.js${ver}`);
const idata = await import(`${R}/data/items.js${ver}`);
const loot = await import(`${R}/logic/lootGen.js${ver}`);
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const seedPath = process.argv[4];
const seed = seedPath && fs.existsSync(seedPath) ? JSON.parse(fs.readFileSync(seedPath, 'utf8')) : {};
const out = []; const bad = (m) => out.push('FAIL ' + m); const ok = (m) => out.push('ok   ' + m);
const KEYS = ['atk', 'maxHp', 'armor', 'critRate', 'critDmg', 'atkSpeedPct', 'skillDmgMult', 'cdrPct', 'dps'];   // 吸血基數近 0，倍率沒有意義，改查絕對上限
const numSum = (o) => Object.values(o || {}).reduce((a, v) => a + (typeof v === 'number' ? Math.abs(v) : 0), 0);
const LIMIT = Number(process.env.STACK_LIMIT || 4.5);     // 單項屬性疊滿後相對「未疊」的倍率上限（警示線）
let worst = { r: 0 };
for (const cid of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) {
  const base = { ...save.createInitialState(cid), level: 200, rebirthCount: 30, abyssTierMax: 8, equipment: {} };
  const eq = {};
  // 4 件完美度 3 的神話（該職業可用的、神話屬性總和最大的前 4 件，且部位不重複）
  const pool = idata.MYTHIC_UNIQUES.filter((m) => m.classReq === 'all' || m.classReq === cid).sort((a, b) => numSum(b.stats) - numSum(a.stats));
  for (const m of pool) { if (Object.keys(eq).length >= 4) break; if (eq[m.slot]) continue; const it = loot.buildMythicItem(m, 80); it.perfection = 3; eq[m.slot] = it; }
  // 最強關鍵被動（stats 加總最大）、最強第二機制
  const ks = (beng.KEYSTONE_PASSIVES[cid] || []).slice().sort((a, b) => numSum(b.stats) - numSum(a.stats))[0];
  const sm = (sdata.SECOND_MECHANIC[cid] || []).slice().sort((a, b) => numSum(b.stats) - numSum(a.stats))[0];
  // 對照組：同樣 4 件裝備（含底材與詞綴），但沒有神話特效屬性、完美度 1、沒選關鍵被動與秘傳（前者以第一個關鍵被動為預設）
  const eqPlain = Object.fromEntries(Object.entries(eq).map(([sl, it]) => [sl, { ...it, perfection: 1, mythicStats: {}, mythicEffect: null }]));
  const first = (beng.KEYSTONE_PASSIVES[cid] || [])[0];
  const plain = stat.recalcPlayerStats({ ...base, equipment: eqPlain, activeKeystone: { [cid]: first && first.id } });
  const full = stat.recalcPlayerStats({ ...base, equipment: eq, activeKeystone: { [cid]: ks && ks.id }, classMechanic: { [cid]: { second: sm && sm.id } } });
  const ratios = KEYS.map((k) => [k, plain[k] > 0 ? full[k] / plain[k] : null]).filter(([, r]) => r !== null);
  const top = ratios.sort((a, b) => b[1] - a[1])[0];
  if (top[1] > worst.r) worst = { r: top[1], cid, k: top[0] };
  const fmt = ratios.map(([k, r]) => `${k}×${r.toFixed(2)}`).join(' ');
  // 聖騎士的攻擊來自護甲轉換（職業特色），對照組沒有轉換所以倍率較大，放寬到 ×6.5
  const over = ratios.filter(([k, r]) => r > ((cid === 'paladin' && k === 'atk') ? 6.5 : LIMIT));
  if (full.lifesteal > 60) bad(`${cid} 吸血 ${full.lifesteal}% 超過上限 60%`);
  if (over.length) bad(`${cid}：疊滿（4 神話完美＋最強關鍵被動＋最強秘傳）超過 ×${LIMIT}：${over.map(([k, r]) => `${k}×${r.toFixed(2)}`).join('、')}`);
  else ok(`${cid}：疊滿後各項 ≤ ×${LIMIT}（${fmt}）`);
  const nan = KEYS.filter((k) => k in plain && !Number.isFinite(full[k]));
  if (nan.length) bad(`${cid} 疊滿後屬性非有限值：${nan}`);
}
ok(`全職業最高疊加倍率：${worst.cid} 的 ${worst.k} ×${worst.r.toFixed(2)}`);
console.log(out.join('\n'));
