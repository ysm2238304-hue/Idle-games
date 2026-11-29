// 平衡參數重構等價性：比較「舊版 src 資料夾」與「新版 src 資料夾」的公式輸出是否逐項相同。
// 用法：node tools/qa/balance_equiv.mjs <舊 src 的上層> <新專案根> <舊版號> <新版號> [seedgear.json…]
import fs from 'fs';
const [,, OLD, NEW, OV, NV, ...seeds] = process.argv;
const mem = {}; globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const load = async (root, v) => ({
  stat: await import(`${root}/src/logic/statCalc.js?v=${v}`),
  enh: await import(`${root}/src/logic/enhanceSystem.js?v=${v}`),
});
const o = await load(OLD, OV), n = await load(NEW, NV);
let bad = 0, checks = 0;
const eq = (name, a, b) => { checks++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; if (bad < 15) console.log('FAIL', name, JSON.stringify(a), '≠', JSON.stringify(b)); } };
// V330：Lv.100 之後的經驗曲線與 31 顆以上的魂晶加成是刻意改動的，這裡只比對「應該不變」的範圍
for (let lv = 1; lv <= 100; lv++) eq('exp ' + lv, o.stat.getExpToNext(lv), n.stat.getExpToNext(lv));
for (const k of ['atk', 'hp', 'crit', 'speed', 'zzz']) for (let lv = 0; lv <= 80; lv++) eq(`upg ${k} ${lv}`, o.stat.getUpgradeCost(k, lv), n.stat.getUpgradeCost(k, lv));
for (let s = 0; s <= 300; s++) eq('rebirth ' + s, o.stat.calcRebirthCrystals(s), n.stat.calcRebirthCrystals(s));
for (let lv = 0; lv <= 12; lv++) for (const itl of [1, 50, 100]) eq(`equipCost ${lv} ${itl}`, o.enh.getEquipEnhanceCost({ upgradeLevel: lv, level: itl }), n.enh.getEquipEnhanceCost({ upgradeLevel: lv, level: itl }));
for (let lv = 0; lv <= 12; lv++) for (const r of ['common', 'magic', 'rare', 'legendary', 'set', 'x']) eq(`petCost ${lv} ${r}`, o.enh.getPetEnhanceCost({ upgradeLevel: lv, rarity: r }), n.enh.getPetEnhanceCost({ upgradeLevel: lv, rarity: r }));
for (let lv = 0; lv <= 12; lv++) eq('rate ' + lv, o.enh.getEnhanceRate(lv), n.enh.getEnhanceRate(lv));
eq('maxEnh', o.enh.MAX_ENHANCE_LEVEL, n.enh.MAX_ENHANCE_LEVEL);
for (const f of seeds) {
  const seed = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const crystals of [0, 5, 31]) for (const lvl of [1, 40, 100]) {
    const st = { ...seed, soulCrystals: crystals, level: lvl };
    const a = o.stat.recalcPlayerStats(JSON.parse(JSON.stringify(st))), b = n.stat.recalcPlayerStats(JSON.parse(JSON.stringify(st)));
    eq(`stats ${f.split('/').pop()} c${crystals} L${lvl}`, a, b);
  }
}
console.log(`${bad ? '失敗 ' + bad : '全部相同'}（${checks} 項比對）`);
process.exit(bad ? 1 : 0);
