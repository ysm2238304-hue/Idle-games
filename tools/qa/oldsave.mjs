// 舊存檔／壞存檔相容測試（純邏輯）：各種缺欄位、錯型別、已移除內容的存檔，讀檔後算屬性不得拋錯、不得出現非有限值
// 用法：node tools/qa/oldsave.mjs <專案根> <版本號>   （選用第三參數：輸出 variants JSON 給瀏覽器測試用）
import fs from 'node:fs';
const [,, ROOT, VER, OUT] = process.argv;
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const save = await import(`${ROOT}/src/logic/saveSystem.js?v=${VER}`);
const stat = await import(`${ROOT}/src/logic/statCalc.js?v=${VER}`);
const K = 'desk_diablo_idle_save_v1';
const base = { classId: 'warrior', level: 30, gold: 5000, nickname: 'Old', characterCreated: true, stage: 25, maxStageReached: 30 };
const variants = {
  '空物件': {},
  '只有職業': { classId: 'mage' },
  '無效職業': { ...base, classId: 'wizard' },
  '數字是字串': { ...base, gold: '5000', level: '30', stage: '25' },
  'level 為 null': { ...base, level: null },
  'gold 為 NaN 字串': { ...base, gold: 'abc' },
  'stage 為 0': { ...base, stage: 0 },
  'stage 為負數': { ...base, stage: -5 },
  'stage 極大': { ...base, stage: 999999, maxStageReached: 999999 },
  'equipment 含 null 與壞物件': { ...base, equipment: { weapon: null, helmet: 'x', chest: { uid: 'a' }, boots: {} } },
  'inventory 含 null／字串': { ...base, inventory: [null, 'x', 5, { uid: 'z' }] },
  'upgrades 缺欄位': { ...base, upgrades: { atk: 3 } },
  'skillTree 含未知節點': { ...base, skillTree: { not_a_node: 9, w_whirlwind: 3 } },
  '裝備已移除技能': { ...base, classId: 'mage', equippedSkillsByClass: { mage: ['void_beam', 'mana_overload', 'icicle_rain'] } },
  '舊版單一 equippedSkills': { ...base, equippedSkills: ['whirlwind', null, null] },
  '寵物缺欄位': { ...base, pets: [{ uid: 'p1' }, { petId: 'pet_c1' }], equippedPetId: 'nope' },
  'lastSavedAt 為字串': { ...base, lastSavedAt: 'yesterday' },
  'lastSavedAt 為 0': { ...base, lastSavedAt: 0 },
  'lastSavedAt 在未來': { ...base, lastSavedAt: Date.now() + 9e9 },
  'protectStones 為字串': { ...base, protectStones: '3' },
  'classProgress 型別錯': { ...base, classProgress: 'x' },
  '多餘未知欄位': { ...base, someOldField: { a: 1 }, v1Legacy: [1, 2, 3] },
};
const out = [];
let fail = 0;
for (const [name, v] of Object.entries(variants)) {
  mem[K] = JSON.stringify(v);
  try {
    const st = save.loadGame();
    if (!st) { out.push(`FAIL ${name}：loadGame 回傳 null`); fail++; continue; }
    const cs = stat.recalcPlayerStats(st);
    const nums = cs && typeof cs === 'object' ? Object.entries(cs).filter(([, x]) => typeof x === 'number') : [];
    const badN = nums.filter(([, x]) => !Number.isFinite(x)).map(([k]) => k);
    const lvOk = Number.isFinite(Number(st.level)) && Number(st.level) >= 1;
    const stOk = Number.isFinite(Number(st.stage)) && Number(st.stage) >= 1;
    const prob = [];
    if (badN.length) prob.push('屬性非有限值：' + badN.join(','));
    if (!lvOk) prob.push('level 異常：' + st.level);
    if (!stOk) prob.push('stage 異常：' + st.stage);
    if (prob.length) { out.push(`WARN ${name}：${prob.join('；')}`); fail++; } else out.push(`ok   ${name}`);
  } catch (e) { out.push(`FAIL ${name}：拋錯 ${e.message}`); fail++; }
}
// 防呆過濾不能誤殺正常裝備：各產生器產出的裝備放進背包與穿戴欄，讀檔後數量必須不變
{
  const loot = await import(`${ROOT}/src/logic/lootGen.js?v=${VER}`);
  const items = [];
  for (let st = 1; st <= 100; st += 11) for (let i = 0; i < 25; i++) items.push(loot.generateLoot(st, i % 5 === 0, 40, i % 7 === 0, ['warrior', 'mage', 'necro'][i % 3]));
  for (const cls of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) for (const rar of ['rare', 'legendary', 'set']) items.push(loot.generateBlackMarketItem(30, cls, rar));
  const good = items.filter(Boolean);
  const eq = {}; ['weapon', 'helmet', 'chest', 'boots'].forEach((k, i) => { eq[k] = good[i]; });
  mem[K] = JSON.stringify({ ...base, inventory: good, equipment: eq });
  const st2 = save.loadGame();
  const kept = st2.inventory.length, eqKept = Object.values(st2.equipment).filter(Boolean).length;
  if (kept === good.length && eqKept === 4) out.push(`ok   正常裝備不被過濾（背包 ${kept}/${good.length}、穿戴 ${eqKept}/4）`);
  else { out.push(`FAIL 正常裝備被過濾：背包 ${kept}/${good.length}、穿戴 ${eqKept}/4`); fail++; }
}
console.log(out.join('\n'));
console.log(fail ? `\n${fail} 項需要注意` : '\n全部通過');
if (OUT) fs.writeFileSync(OUT, JSON.stringify(variants));
