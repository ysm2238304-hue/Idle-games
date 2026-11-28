const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const loot = await import(`${process.argv[2]}/src/logic/lootGen.js?v=${process.argv[3]}`);
let bad = 0, total = 0; const seen = {};
for (let st = 1; st <= 100; st += 3) for (let i = 0; i < 400; i++) {
  const cls = ['warrior','ranger','mage','paladin','necro','assassin'][i % 6];
  const it = loot.generateLoot(st, i % 5 === 0, 40, i % 7 === 0, cls);
  if (!it) continue; total++;
  const fields = { power: it.powerScore, base: it.baseStat?.value, ...Object.fromEntries((it.affixes || []).map((a, k) => ['aff' + k + a.key, a.value])) };
  const nb = Object.entries(fields).filter(([, v]) => !Number.isFinite(v));
  if (nb.length) { bad++; const k = it.slot + '/' + it.rarity + '/' + nb.map(([a]) => a).join(','); seen[k] = (seen[k] || 0) + 1; if (bad <= 3) console.log('BAD', st, cls, JSON.stringify({ name: it.name, slot: it.slot, rarity: it.rarity, base: it.baseStat, nb, type: it.type, baseType: it.baseType })); }
}
console.log('total', total, 'bad', bad, JSON.stringify(seen));
