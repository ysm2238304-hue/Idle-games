// 純邏輯：自動施放排序的等待加權（V373）。node tools/qa/autoorder.mjs <專案根> <版號>
const R = process.argv[2] + '/src', v = '?v=' + process.argv[3];
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { getSmartAutoSlotOrder } = await import(`${R}/logic/buildEngine.js${v}`);
const { BALANCE } = await import(`${R}/data/balance.js${v}`);
const out = []; const bad = (m) => out.push('FAIL ' + m);
const ids = ['m_fire_bolt', 'm_fireball', 'm_flame_shield', 'm_arcane_blink', 'm_flame_hydra', 'm_inferno'];
const mobs = Array.from({ length: 5 }, () => ({ hp: 10 }));
const base = getSmartAutoSlotOrder(ids, mobs, 1000);
const same = getSmartAutoSlotOrder(ids, mobs, 1000, { waitMs: [0, 0, 0, 0, 0, 0], perSec: 8, max: 35 });
if (JSON.stringify(base) !== JSON.stringify(same)) bad('沒等待時排序應與舊版相同');
const ag = BALANCE.autoCast;
if (!ag || !(ag.agingPerSec > 0) || !(ag.agingMax > 0)) bad('BALANCE.autoCast 未設定');
const waited = getSmartAutoSlotOrder(ids, mobs, 1000, { waitMs: [0, 0, 6000, 6000, 0, 0], perSec: ag.agingPerSec, max: ag.agingMax });
const pos = (o, i) => o.indexOf(i);
if (!(pos(waited, 2) < pos(base, 2))) bad('等了 6 秒的防禦技能排序應往前');
if (waited[0] !== base[0]) bad('大招／最高優先不應被等待加權擠掉');
// 上限：等 1 小時也不超過增益(95)／大招(98)
const huge = getSmartAutoSlotOrder(ids, mobs, 1000, { waitMs: [0, 0, 3.6e6, 3.6e6, 0, 0], perSec: ag.agingPerSec, max: ag.agingMax });
if (huge[0] !== base[0]) bad('加權上限失效：防禦技能超過大招');
console.log(out.length ? out.join('\n') : 'PASS 自動施放等待加權');
process.exit(out.length ? 1 : 0);
