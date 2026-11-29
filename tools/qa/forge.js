// V333 鐵匠鍛造台（真實點擊）：強化／突破（+10 以上）、單條詞綴重擲、全部洗鍊（鎖定）、重鑄；
// 檢查資源扣除、件數守恆（無複製、無遺失）、顯示與實際一致、無錯誤。用法：node tools/qa/forge.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const [,, S, BASE, F] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(F, 'utf8'));
(async () => {
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, gold: 5e12, dust: 1e7, protectStones: 50, petEssence: 1e6 }, startBattle: false, waitAfterStart: 9000 });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const snap = () => p.evaluate(() => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    const all = [...Object.values(s.equipment || {}).filter(Boolean), ...(s.inventory || []).filter(Boolean)];
    return { gold: s.gold, dust: s.dust, prot: s.protectStones, n: all.length, uids: all.map((i) => i.uid).sort().join(',') };
  });
  const item = (uid) => p.evaluate((u) => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    const it = [...Object.values(s.equipment || {}).filter(Boolean), ...(s.inventory || []).filter(Boolean)].find((i) => i.uid === u);
    return it ? JSON.parse(JSON.stringify(it)) : null;
  }, uid);
  const open = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('TownScene'); if (!sc) return false;
    const x = sc.interactables.find((i) => i.action === 'modal_blacksmith' || i.action === 'drawer_upgrade'); if (!x) return false;
    sc.callbacks.onTownAction(x.action, x.data); return true;
  });
  rec('主城鐵匠鍛造台可開啟', open);
  await p.waitForTimeout(1500);
  const click = async (sel) => { const r = await p.evaluate((q) => { const e = document.querySelector(q); if (!e || e.disabled) return false; e.click(); return true; }, sel); await p.waitForTimeout(700); return r; };
  // 選一件背包裝備（傳說以上較佳）：用 UI 的第一個格子，之後用狀態裡找出它
  const target = await p.evaluate(() => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    const cand = (s.inventory || []).find((i) => i && i.affixes && i.affixes.length >= 2 && i.rarity !== 'mythic') || Object.values(s.equipment || {}).find((i) => i && i.affixes && i.affixes.length >= 2 && i.rarity !== 'mythic');
    if (cand) { cand.upgradeLevel = 10; cand.enhFails = 0; }
    return cand ? cand.uid : null;
  });
  rec('找到可測試的裝備', !!target);
  if (!target) { console.log(out.join('\n')); await b.close(); process.exit(1); }
  await p.evaluate(() => { document.querySelector('[data-bs-tab="refine"]')?.click(); });
  await p.waitForTimeout(500);
  const picked = await click(`[data-bs-uid="${target}"]`);
  rec('點選裝備放上鐵砧', picked);
  const panel = await p.evaluate(() => (document.querySelector('#btn-bs-refine')?.closest('div')?.parentElement?.innerText || '').slice(0, 400));
  rec('+10 的精煉頁顯示「突破」與 +10 → +11', /突破/.test(panel) && /\+10\s*→\s*\+11/.test(panel), panel.replace(/\s+/g, ' ').slice(0, 120));
  // 突破 12 次
  let s0 = await snap(); let prevLv = 10; let fails = 0, succ = 0, floorOk = true;
  for (let i = 0; i < 12; i++) {
    const before = await item(target);
    await click('#btn-bs-refine');
    const after = await item(target);
    if (after.upgradeLevel > before.upgradeLevel) succ++; else fails++;
    if (after.upgradeLevel < 10) floorOk = false;
  }
  const s1 = await snap(); const itA = await item(target);
  rec('突破 12 次：金幣與粉塵都有扣、等級不低於 +10', s1.gold < s0.gold && s1.dust < s0.dust && floorOk, `成功 ${succ} 失敗 ${fails}，現在 +${itA.upgradeLevel}，連敗 ${itA.enhFails || 0}`);
  rec('突破期間裝備件數不變', s1.n === s0.n && s1.uids === s0.uids);
  // 強制到 +19 再看 +20 上限
  await p.evaluate((u) => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const it = [...Object.values(s.equipment || {}).filter(Boolean), ...(s.inventory || [])].find((i) => i && i.uid === u); it.upgradeLevel = 20; window.__IDLE_ARPG_BRIDGE__.refreshUI(); }, target);
  await p.evaluate(() => document.querySelector('[data-bs-tab="reroll"]')?.click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-bs-tab="refine"]')?.click()); await p.waitForTimeout(400);
  const dis = await p.evaluate(() => document.querySelector('#btn-bs-refine')?.disabled);
  rec('+20 時強化鍵停用', dis === true);
  await p.evaluate((u) => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const it = [...Object.values(s.equipment || {}).filter(Boolean), ...(s.inventory || [])].find((i) => i && i.uid === u); it.upgradeLevel = 14; }, target);
  // 單條重擲
  await p.evaluate(() => document.querySelector('[data-bs-tab="reroll"]')?.click()); await p.waitForTimeout(500);
  let it0 = await item(target); let sg = await snap();
  const c1 = await p.evaluate(() => document.querySelector('[data-bs-reroll1="0"]')?.title);
  await click('[data-bs-reroll1="0"]');
  let it1 = await item(target); let sg1 = await snap();
  rec('單條重擲：詞綴數不變、計次 +1、第一條改變或換值', it1.affixes.length === it0.affixes.length && it1.rerollCount === 1 && JSON.stringify(it1.affixes[0]) !== JSON.stringify(it0.affixes[0]), `${it0.affixes[0].label}${it0.affixes[0].value} → ${it1.affixes[0].label}${it1.affixes[0].value}`);
  rec('單條重擲：其餘詞綴不變', it0.affixes.slice(1).every((a, i) => JSON.stringify(a) === JSON.stringify(it1.affixes[i + 1])));
  rec('單條重擲：金幣與粉塵被扣', sg1.gold < sg.gold && sg1.dust < sg.dust, c1);
  const c2 = await p.evaluate(() => document.querySelector('[data-bs-reroll1="0"]')?.title);
  rec('第二次單條重擲的費用比第一次高', c1 !== c2, `${c1} → ${c2}`);
  // 鎖定 + 全部洗鍊
  await click('[data-bs-lock="0"]');
  const keep = (await item(target)).affixes[0];
  sg = await snap(); await click('#btn-bs-reroll');
  it1 = await item(target); sg1 = await snap();
  rec('鎖定第一條後全部洗鍊：鎖定詞綴保留、資源被扣', JSON.stringify(it1.affixes[0]) === JSON.stringify(keep) && sg1.gold < sg.gold && sg1.dust < sg.dust);
  // 重鑄
  await p.evaluate(() => document.querySelector('[data-bs-tab="reforge"]')?.click()); await p.waitForTimeout(500);
  it0 = await item(target); sg = await snap();
  const panelR = await p.evaluate(() => document.querySelector('#btn-bs-reforge')?.parentElement?.innerText.slice(0, 200));
  await click('#btn-bs-reforge');
  it1 = await item(target); sg1 = await snap();
  rec('重鑄：同一件（uid 不變）、件數守恆、金幣粉塵被扣', !!it1 && sg1.n === sg.n && sg1.uids === sg.uids && sg1.gold < sg.gold && sg1.dust < sg.dust);
  rec('重鑄：詞綴／稀有度／部位保留，強化 +14 → +8（60%）', JSON.stringify(it1.affixes) === JSON.stringify(it0.affixes) && it1.rarity === it0.rarity && it1.slot === it0.slot && it1.upgradeLevel === 8, `+${it0.upgradeLevel} → +${it1.upgradeLevel}，${it0.name} → ${it1.name}`);
  rec('重鑄頁顯示強化保留說明', /60%/.test(panelR || ''), (panelR || '').replace(/\s+/g, ' ').slice(0, 80));
  const nan = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return ![s.gold, s.dust, t.atk, t.maxHp, t.armor].every(Number.isFinite); });
  rec('資源與屬性沒有 NaN', !nan);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length} ${JSON.stringify(errs.slice(0, 3))}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
