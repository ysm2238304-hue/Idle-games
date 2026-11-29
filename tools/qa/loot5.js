// V338 階段 5（真實點擊）：撿取過濾面板、規則生效（自動分解）、神話重複掉落升級／轉換、完美詞綴提示框、保底顯示、保底計數與統計。
// 用法：node tools/qa/loot5.js <S> <BASE> <seedgear 資料夾或檔案> [職業]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, SEED, CLS] = process.argv;
(async () => {
  const seedPath = fs.existsSync(SEED) && fs.statSync(SEED).isFile() ? SEED : `${SEED}/seedgear_${CLS || 'warrior'}.json`;
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 50 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  // 打開背包
  await p.keyboard.press('KeyB'); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelector('[data-tab="tab-bag"], #tab-btn-bag')?.click(); });
  await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.refreshUI());
  const ui = await p.evaluate(() => ({ box: !!document.getElementById('drop-filter-box'), slots: document.querySelectorAll('#df-slots button').length, chips: document.querySelectorAll('#df-affixes button').length, pity: document.getElementById('pity-line')?.textContent || '' }));
  rec('背包有撿取過濾面板（3 組規則、詞綴選項）', ui.box && ui.slots === 3 && ui.chips >= 10, JSON.stringify({ slots: ui.slots, chips: ui.chips }));
  rec('顯示神話保底進度', /神話保底：\d+\/\d+/.test(ui.pity), ui.pity.slice(0, 60));
  // 真實操作：開啟、選稀有、切換組別
  await p.evaluate(() => { document.getElementById('drop-filter-box').open = true; });
  await p.check('#df-enabled', { force: true }).catch(() => {});
  await p.selectOption('#df-min', 'rare').catch(() => {});
  await p.waitForTimeout(300);
  const f1 = await p.evaluate(() => { const f = window.__IDLE_ARPG_BRIDGE__.getState().dropFilter; return { en: f.enabled, min: f.sets[0].minRarity, act: f.active }; });
  rec('勾選啟用、選最低品質後狀態寫入', f1.en === true && f1.min === 'rare' && f1.act === 0, JSON.stringify(f1));
  await p.evaluate(() => document.querySelectorAll('#df-slots button')[1].click()); await p.waitForTimeout(250);
  await p.selectOption('#df-min', 'legendary').catch(() => {}); await p.waitForTimeout(250);
  await p.evaluate(() => document.querySelectorAll('#df-slots button')[0].click()); await p.waitForTimeout(250);
  const f2 = await p.evaluate(() => { const f = window.__IDLE_ARPG_BRIDGE__.getState().dropFilter; return { a: f.sets[0].minRarity, b: f.sets[1].minRarity, act: f.active, shown: document.getElementById('df-min').value }; });
  rec('三組規則互相獨立、切換後面板跟著變', f2.a === 'rare' && f2.b === 'legendary' && f2.act === 0 && f2.shown === 'rare', JSON.stringify(f2));
  // 詞綴晶片
  await p.evaluate(() => document.querySelector('#df-affixes button').click()); await p.waitForTimeout(250);
  const f3 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().dropFilter.sets[0].needAffixes.length);
  rec('點詞綴晶片加入必含詞綴', f3 === 1, String(f3));
  await p.evaluate(() => document.querySelector('#df-affixes button').click()); await p.waitForTimeout(250);
  // 規則生效：經由撿起回呼
  const eff = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
    const mk = (rarity, uid) => ({ uid, name: 'T' + uid, slot: 'ring', rarity, classReq: 'all', level: 50, tier: 0, upgradeLevel: 0, baseStat: { key: 'atkFlat', value: 5 }, affixes: [{ key: 'atkFlat', value: 4 }], powerScore: 10 });
    const before = st.inventory.length; const gold0 = st.gold;
    sc.callbacks.onLootPickedUp(mk('common', 'fc1')); sc.callbacks.onLootPickedUp(mk('magic', 'fm1'));
    const afterLow = st.inventory.length; const gold1 = st.gold;
    sc.callbacks.onLootPickedUp(mk('rare', 'fr1'));
    const afterRare = st.inventory.length;
    return { before, afterLow, afterRare, gold: gold1 > gold0 };
  });
  rec('過濾規則：普通／魔法被自動分解（背包不增加、金幣增加），稀有進背包', eff.afterLow === eff.before && eff.gold && eff.afterRare === eff.before + 1, JSON.stringify(eff));
  // 神話升級
  const myth = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
    const mk = (uid) => ({ uid, name: '諧角之冠・軍帽', mythicId: 'mythic_shako', slot: 'helm', rarity: 'mythic', classReq: 'all', level: 60, tier: 0, upgradeLevel: 0, perfection: 1, baseStat: { key: 'armor', value: 10 }, affixes: [], powerScore: 100, mythicEffect: { name: 'x', desc: 'y' }, mythicStats: { skillDmgPct: 55 }, greaterCount: 1 });
    st.inventory = st.inventory.filter((i) => i.mythicId !== 'mythic_shako'); if (st.equipment.helm?.mythicId === 'mythic_shako') delete st.equipment.helm;
    const c0 = st.soulCrystals || 0;
    sc.callbacks.onLootPickedUp(mk('m1'));
    const n1 = st.inventory.filter((i) => i.mythicId === 'mythic_shako'); const perf1 = n1[0]?.perfection;
    sc.callbacks.onLootPickedUp(mk('m2')); sc.callbacks.onLootPickedUp(mk('m3'));
    const n3 = st.inventory.filter((i) => i.mythicId === 'mythic_shako');
    const perf = n3[0]?.perfection;
    sc.callbacks.onLootPickedUp(mk('m4'));
    const n4 = st.inventory.filter((i) => i.mythicId === 'mythic_shako');
    return { first: n1.length, firstPerf: perf1, count3: n3.length, perf, count4: n4.length, crystals: (st.soulCrystals || 0) - c0 };
  });
  rec('神話第一件進背包、第二三件升級（不多出複本）、第四件轉魂晶', myth.first === 1 && myth.firstPerf === 1 && myth.count3 === 1 && myth.perf === 3 && myth.count4 === 1 && myth.crystals >= 1, JSON.stringify(myth));
  // 提示框顯示完美度與完美詞綴
  const tip = await p.evaluate(() => {
    const st = window.__IDLE_ARPG_BRIDGE__.getState();
    const m = st.inventory.find((i) => i.mythicId === 'mythic_shako');
    const html = window.__UT__ ? '' : '';
    return { has: !!m, perf: m?.perfection };
  });
  rec('背包內的神話完美度為 3', tip.has && tip.perf === 3, JSON.stringify(tip));
  // 保底統計：擊殺首領（關卡 ≥ 41）累計，神話掉落重置
  const pity = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
    st.playStats.mythicPity = 5;
    const orig = Math.random; Math.random = () => 0.9999;
    let r1; try { r1 = sc.callbacks.onMonsterKilled({ stage: 60, isBoss: true, gold: 1, exp: 1, name: 'x' }, false); } finally { Math.random = orig; }
    const afterBoss = st.playStats.mythicPity;
    st.playStats.mythicPity = 5; const orig2 = Math.random; Math.random = () => 0.9999;
    try { sc.callbacks.onMonsterKilled({ stage: 20, isBoss: true, gold: 1, exp: 1, name: 'x' }, false); } finally { Math.random = orig2; }
    const afterLowStage = st.playStats.mythicPity;
    st.playStats.mythicPity = 400; const g0 = st.playStats.mythicGaps.length; const t0 = st.playStats.mythicTotal;
    const r2 = sc.callbacks.onMonsterKilled({ stage: 60, isBoss: true, gold: 1, exp: 1, name: 'x' }, false);
    return { afterBoss, afterLowStage, mythic: r2?.item?.rarity, reset: st.playStats.mythicPity, gaps: st.playStats.mythicGaps.length - g0, total: st.playStats.mythicTotal - t0, lastGap: st.playStats.mythicGaps.slice(-1)[0] };
  });
  rec('保底計數：41 關以上首領 +1、低於 41 關不計；保底滿時必出神話並歸零、記錄間隔', pity.afterBoss === 6 && pity.afterLowStage === 5 && pity.mythic === 'mythic' && pity.reset === 0 && pity.gaps === 1 && pity.total === 1 && pity.lastGap === 401, JSON.stringify(pity));
  // 提示框
  const tt = await p.evaluate(() => {
    const st = window.__IDLE_ARPG_BRIDGE__.getState();
    const it = { uid: 'tt1', name: '測試戒指', slot: 'ring', rarity: 'rare', classReq: 'all', level: 50, tier: 0, upgradeLevel: 0, baseStat: { key: 'atkFlat', value: 5 }, affixes: [{ key: 'critRate', label: '暴擊率', unit: '%', value: 9, perfect: true }, { key: 'atkFlat', label: '攻擊力', unit: '', value: 7 }], perfectCount: 1, powerScore: 50 };
    st.inventory.unshift(it);
    window.__IDLE_ARPG_BRIDGE__.refreshUI();
    const cell = [...document.querySelectorAll('#inventory-grid .inv-cell')][0];
    cell?.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })); cell?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    return { has: !!cell };
  });
  await p.waitForTimeout(400);
  const tipHtml = await p.evaluate(() => (document.querySelector('.ut-pane, #universal-tooltip, .universal-tooltip') || {}).innerHTML || '');
  rec('提示框：完美詞綴標示「✦完美」', /✦完美/.test(tipHtml), tt.has ? tipHtml.length + ' chars' : '找不到格子');
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
