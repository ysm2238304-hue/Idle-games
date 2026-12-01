// V365 元素抗性與階級詞綴純測試。用法：node tools/qa/resist.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const X = await import(`${R}/logic/resist.js${ver}`);
const stat = await import(`${R}/logic/statCalc.js${ver}`);
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const items = await import(`${R}/data/items.js${ver}`);
const loot = await import(`${R}/logic/lootGen.js${ver}`);
const out = []; let fail = 0;
const chk = (c, m, x = '') => { out.push((c ? 'ok   ' : 'FAIL ') + m + (!c && x ? '：' + x : '')); if (!c) fail++; };

// 抗性累計與上限
let r = X.calcResists({ resFire: 30, resAll: 10 });
chk(r.fire === 40 && r.ice === 10 && r.lightning === 10 && r.poison === 10, '單項＋全抗相加', JSON.stringify(r));
chk(X.calcResists({ resIce: 999 }).ice === 75 && X.calcResists({ resIce: -5 }).ice === 0, '上限 75、下限 0');
chk(X.calcResists(null).fire === 0 && X.calcResists({ resFire: NaN }).fire === 0, '缺值／NaN 不拋錯');
// 傷害結算
chk(X.elemDamage(100, 'fire', { fire: 0 }, 0).dmg === 100, '階級 0、無抗性：傷害完全不變（舊玩家不受影響）');
chk(X.elemDamage(100, 'fire', { fire: 50 }, 0).dmg === 50, '50% 抗性減半');
chk(X.elemDamage(100, 'fire', { fire: 0 }, 16).dmg === 180, 'T16 無抗性 ×1.8', String(X.elemDamage(100, 'fire', { fire: 0 }, 16).dmg));
chk(X.elemDamage(100, 'fire', { fire: 75 }, 16).dmg === 45, 'T16 滿抗性 ×0.45（比今天還低，有投資才划算）');
chk(X.elemDamage(100, null, { fire: 75 }, 16).dmg === 100 && X.elemDamage(100, 'physical', {}, 9).dmg === 100, '物理傷害不吃抗性也不放大');
chk(X.elemDamage(1, 'ice', { ice: 75 }, 0).dmg >= 1 && X.elemDamage(0, 'ice', {}, 3).dmg === 0, '最低 1 點；0 傷害維持 0');
let mono = true, prev = 0; for (let t = 0; t <= 16; t++) { const v = X.elemDamage(100, 'fire', {}, t).dmg; if (v < prev) mono = false; prev = v; }
chk(mono, '傷害隨階級單調上升');
// 怪物元素
chk(X.monsterElem({ atkStyle: 'imp_fire' }) === 'fire' && X.monsterElem({ atkStyle: 'venom' }) === 'poison' && X.monsterElem({ atkStyle: 'claw' }) === null, '一般怪依攻擊型態');
chk(X.monsterElem({ isBoss: true, stage: 40 }) === 'fire' && X.monsterElem({ isBoss: true, stage: 60 }) === 'ice' && X.monsterElem({ isBoss: true, stage: 10 }) === null, '首領依章節（第 1、2、3 章為物理）');
chk(X.monsterElem({ atkStyle: 'claw', _elemAffixElem: 'ice' }) === 'ice', '元素強襲詞綴優先');
chk(X.monsterElem(null) === null, 'null 不拋錯');
// 階級詞綴
chk(X.tierAffixPool(1).length === 0 && X.tierAffixPool(2).length === 1 && X.tierAffixPool(8).length === 4, '詞綴池：T2 護盾、T4 狂暴、T6 再生、T8 元素強襲');
chk(X.rollTierAffixes(1, { isElite: true }).length === 0, 'T0/T1 不配發');
chk(X.rollTierAffixes(5, { isBoss: true, isElite: true }).length === 0, '首領不配發');
chk(X.rollTierAffixes(5, {}).length === 0, '一般怪不配發');
chk(X.rollTierAffixes(5, { isElite: true }).length === 1 && X.rollTierAffixes(5, { isRare: true }).length === 1, 'T<6：菁英／稀有各 1 個');
chk(X.rollTierAffixes(8, { isRare: true }).length === 2 && X.rollTierAffixes(8, { isElite: true }).length === 1, 'T≥6：稀有 2 個');
{
  let dup = false; for (let i = 0; i < 300; i++) { const a = X.rollTierAffixes(16, { isRare: true }); if (a.length === 2 && a[0].id === a[1].id) dup = true; }
  chk(!dup, '稀有的兩個詞綴不重複（300 次）');
  const seen = new Set(); for (let i = 0; i < 400; i++) X.rollTierAffixes(16, { isElite: true }).forEach((a) => seen.add(a.id));
  chk(seen.size === 4, '4 種詞綴都抽得到');
  let bad = false; for (let i = 0; i < 300; i++) X.rollTierAffixes(3, { isRare: true }).forEach((a) => { if (a.minTier > 3) bad = true; });
  chk(!bad, '不會抽到高於階級的詞綴');
}
chk(X.berserkDue(40, 100) && !X.berserkDue(41, 100) && !X.berserkDue(0, 100) && !X.berserkDue(5, 0), '狂暴門檻 ≤40% 且存活');
{
  const m = { hp: 50, maxHp: 100, _lastHitAt: 1000 };
  chk(X.regenTick(m, 2500) === 0, '再生：被打後 3 秒內不補');
  chk(X.regenTick(m, 4100) === 2 && m.hp === 50, '再生：滿 3 秒補 2%（回傳量，由呼叫端加血）');
  chk(X.regenTick(m, 5000) === 0, '再生：2 秒內不重複');
  chk(X.regenTick(m, 6200) === 2, '再生：2 秒後再補');
  chk(X.regenTick({ hp: 100, maxHp: 100 }, 99999) === 0 && X.regenTick({ hp: 0, maxHp: 100 }, 99999) === 0, '滿血或已死不補');
  chk(X.regenTick({ hp: 99, maxHp: 100 }, 99999) === 1, '補血不超過上限');
}
// 裝備與屬性
{
  const keys = ['resFire', 'resIce', 'resLightning', 'resPoison', 'resAll'];
  chk(keys.every((k) => items.AFFIX_POOL.some((a) => a.key === k)), '5 個抗性詞綴都在詞綴池');
  chk(keys.every((k) => loot.tierScaleStat(k, 7, 10) === 7), '階級放大不動抗性（上限 75 不被階級灌水）');
  const s = save.createInitialState('warrior'); s.characterCreated = true;
  const base = stat.recalcPlayerStats(s);
  chk(base.res && base.res.fire === 0, '無裝備抗性 0');
  s.equipment = { helm: { uid: 'x', slot: 'helm', rarity: 'rare', baseStat: { key: 'armorFlat', value: 5 }, affixes: [{ key: 'resFire', value: 20 }, { key: 'resAll', value: 5 }], upgradeLevel: 0 } };
  const st = stat.recalcPlayerStats(s);
  chk(st.res.fire === 25 && st.res.ice === 5, '裝備詞綴進入 stats.res', JSON.stringify(st.res));
  s.equipment.helm.affixes = [{ key: 'resFire', value: 500 }];
  chk(stat.recalcPlayerStats(s).res.fire === 75, '裝備再多也封頂 75');
  let seen = 0; for (let i = 0; i < 400; i++) { const it = loot.generateLoot(60, false, 0, true, "warrior"); if (it && (it.affixes || []).some((a) => /^res/.test(a.key))) seen++; }
  chk(seen > 0, `掉落裝備會骰到抗性詞綴（400 件中 ${seen} 件）`);
}
console.log(out.join('\n') + `\n${fail ? '失敗 ' + fail : '全部通過'}（${out.length} 項）`);
process.exit(fail ? 1 : 0);
