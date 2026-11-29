// 存檔大小量測：模擬 1000 小時後的「最壞情況」存檔（背包 60 件、倉庫 4 頁 × 24 件、6 個英雄各存一份），
// 與 Firestore 單一文件 1MiB 上限、localStorage 約 5MB 上限比較。用法：node tools/qa/savesize.mjs <專案根> <版本號>
const R = process.argv[2] + '/src', ver = '?v=' + process.argv[3];
const mem = {}; globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const loot = await import(`${R}/logic/lootGen.js${ver}`);
const items = (n, cls) => Array.from({ length: n }, (_, i) => loot.generateLoot(100, true, 300, true, cls) || loot.generateBlackMarketItem(100, cls, i % 5 === 0 ? 'set' : 'legendary'));
const kb = (o) => (Buffer.byteLength(JSON.stringify(o), 'utf8') / 1024);
const CL = ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'];
const s = save.createInitialState('warrior');
const probe = items(40, 'warrior');
console.log(`單件裝備平均 ${(probe.reduce((a, b) => a + Buffer.byteLength(JSON.stringify(b)), 0) / probe.length).toFixed(0)} 位元組`);
const fillHero = (st, cls) => {
  st.inventory = items(60, cls);
  st.vaultTabs = [items(24, cls), items(24, cls), items(24, cls), items(24, cls)];
  st.vaultItems = st.vaultTabs[0];
  for (const slot of Object.keys(st.equipment)) st.equipment[slot] = items(1, cls)[0];
  st.pets = Array.from({ length: 30 }, (_, i) => ({ uid: 'p' + i, petId: 'pet_c' + i, name: '寵物' + i, rarity: 'legendary', school: 'fire', emoji: '🔥', obtainedAt: Date.now(), upgradeLevel: 10 }));
  st.claimedAchievements = Object.fromEntries(Array.from({ length: 200 }, (_, i) => ['ach_' + i, true]));
  st.skillTree = Object.fromEntries(Array.from({ length: 150 }, (_, i) => ['node_' + i, 10]));
};
fillHero(s, 'warrior');
s.heroProfiles = {};
for (const c of CL) {
  const p = JSON.parse(JSON.stringify(s)); fillHero(p, c);
  const snap = {}; for (const k of ['inventory', 'vaultTabs', 'vaultItems', 'equipment', 'pets', 'claimedAchievements', 'skillTree', 'upgrades', 'potionBuffs']) snap[k] = p[k];
  s.heroProfiles[c] = snap;
}
const total = kb(s);
console.log(`最壞情況存檔：${total.toFixed(0)} KB（Firestore 單檔上限 1024 KB；localStorage 約 5000 KB）`);
console.log(`  其中 heroProfiles ${kb(s.heroProfiles).toFixed(0)} KB、背包 ${kb(s.inventory).toFixed(0)} KB、倉庫 ${kb(s.vaultTabs).toFixed(0)} KB`);
s.heroProfiles[s.classId] = (() => { const p = {}; for (const k of ['inventory', 'vaultTabs', 'vaultItems', 'equipment', 'pets', 'claimedAchievements', 'skillTree']) p[k] = s[k]; return p; })();
const compact = save.compactForCloud(s);
const ctotal = kb(compact);
console.log(`雲端瘦身後（compactForCloud）：${ctotal.toFixed(0)} KB（省 ${((1 - ctotal / total) * 100).toFixed(0)}%；軟上限 ${(save.CLOUD_DOC_SOFT_LIMIT_BYTES / 1024).toFixed(0)} KB）`);
const ok = ctotal < 700;
console.log(ok ? 'ok   瘦身後低於 700 KB（保留日後新欄位的空間）' : `FAIL 瘦身後 ${ctotal.toFixed(0)} KB，超過 700 KB 安全線，需要更進一步壓縮`);
process.exit(ok ? 0 : 1);
