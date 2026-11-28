const mem = {}; globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
const R = process.argv[2];
const loot = await import(`${R}/src/logic/lootGen.js?v=${process.argv[3]}`);
import fs from 'node:fs';
const g = loot.generateBlackMarketItem;
const inv = [g(60, 'mage', 'set'), g(60, 'mage', 'set'), g(60, 'mage', 'legendary'), g(60, 'mage', 'rare')];
const seed = {
  classId: 'mage', level: 60, stage: 31, maxStageReached: 100, nickname: 'SysTest', characterCreated: true,
  gold: 2e7, dust: 5000, soulCrystals: 30, petEssence: 3000, protectStones: 5,
  inventory: inv,
  pets: [
    { uid: 'p_a', petId: 'pet_c1', name: '火精靈幼雛', rarity: 'common', school: 'fire', emoji: '🔥', upgradeLevel: 0, obtainedAt: Date.now() },
    { uid: 'p_b', petId: 'pet_c1', name: '火精靈幼雛', rarity: 'common', school: 'fire', emoji: '🔥', upgradeLevel: 7, obtainedAt: Date.now() },
  ],
};
fs.writeFileSync(process.argv[4], JSON.stringify(seed));
console.log('seed items', inv.map((i) => i.rarity + '/' + i.slot).join(','));
