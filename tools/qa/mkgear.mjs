const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const R = process.argv[2];
const loot = await import(`${R}/src/logic/lootGen.js?v=${process.argv[3]}`);
import fs from 'node:fs';
const slots = ['weapon', 'helm', 'armor', 'boots', 'ring', 'amulet'];
const equipment = {};
let n = 0;
while (slots.some((s) => !equipment[s]) && n++ < 3000) {
  const it = loot.generateBlackMarketItem(100, process.argv[5], n % 2 ? 'legendary' : 'set');
  if (slots.includes(it.slot) && (!it.classReq || it.classReq === process.argv[5] || it.classReq === 'all') && (!equipment[it.slot] || it.powerScore > equipment[it.slot].powerScore)) { it.upgradeLevel = 10; it.powerScore = loot.calcItemPower(it); equipment[it.slot] = it; }
}
const seed = { classId: process.argv[5], level: 100, maxStageReached: 100, stage: 1, nickname: 'BossTest', characterCreated: true, gold: 5e7, dust: 9999, protectStones: 9, soulCrystals: 50, equipment, upgrades: { atk: 30, hp: 30, crit: 20, speed: 10 } };
fs.writeFileSync(process.argv[4], JSON.stringify(seed));
console.log('tries', n, Object.entries(equipment).map(([k, v]) => `${k}:${v.rarity}:${v.powerScore}`).join(' '));
