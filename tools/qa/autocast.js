// V334 自動施放條件（真實戰鬥）：在技能面板用下拉選單設定每個槽位的條件，驗證設定寫入存檔、
// 「只手動」的槽位不會被自動施放、「隨時」會施放、手動按鍵不受條件限制、無錯誤。
// 用法：node tools/qa/autocast.js <S> <BASE> <seedskill 資料夾> [職業]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, DIR, CLS] = process.argv;
(async () => {
  const cls = CLS || 'warrior';
  const seed = JSON.parse(fs.readFileSync(`${DIR}/seedskill_${cls}.json`, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const eq = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return [...s.equippedSkillsByClass[s.classId]]; });
  rec('種子存檔至少裝了 2 個技能', eq.filter(Boolean).length >= 2, JSON.stringify(eq));
  // 面板
  await p.evaluate(() => document.querySelector('[data-drawer="skills"], #btn-open-skills')?.click());
  await p.keyboard.press('KeyK'); await p.waitForTimeout(600); await p.keyboard.press('KeyK'); await p.waitForTimeout(400);
  await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.refreshUI());
  const rendered = await p.evaluate(() => { const ui = window.__UI || null; return !!document.getElementById('skill-select-container'); });
  rec('技能選擇面板容器存在', rendered);
  // 直接透過面板的 select（若面板已渲染）設定；找不到就用 DOM 重繪
  const hasSel = await p.evaluate(() => document.querySelectorAll('#skill-select-container select.ac-cond').length);
  rec('面板有每個已裝槽位的條件／優先序下拉選單', hasSel >= 2, `條件選單 ${hasSel} 個`);
  // 全部設為「只手動」
  const setAll = (cond) => p.evaluate((c) => { document.querySelectorAll('#skill-select-container select.ac-cond').forEach((s) => { s.value = c; s.dispatchEvent(new Event('change')); }); return window.__IDLE_ARPG_BRIDGE__.getState().autoCastByClass; }, cond);
  const r1 = await setAll('manual');
  // 種子可能裝了 6 個槽位（面板只顯示 3 個），其餘槽位直接設定規則
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const cid = s.classId; const r = s.autoCastByClass[cid]; for (let i = 3; i < 6; i++) r[i] = { cond: 'manual', prio: 'smart' }; });
  rec('選「只手動」後寫入存檔', JSON.stringify(r1).includes('manual'), JSON.stringify(r1));
  // 監看 castSkillSlot 成功次數
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.__casts = 0; sc.__manual = 0; if (!sc.__wrapped) { const o = sc.castSkillSlot.bind(sc); sc.castSkillSlot = (i, ...r) => { const hadBoss = sc.monsters.some((m) => m.hp > 0 && (m.isBoss || m.isMiniBoss || m.isElite)); const ok = o(i, ...r); if (ok) { if (sc.__inManual) sc.__manual++; else { sc.__casts++; if (!hadBoss) sc.__noBoss = (sc.__noBoss || 0) + 1; } } return ok; }; sc.__wrapped = true; } });
  await p.waitForTimeout(14000);
  const c1 = await p.evaluate(() => window.__G.scene.getScene('BattleScene').__casts);
  rec('全部槽位「只手動」時，14 秒內沒有自動施放', c1 === 0, `自動施放 ${c1} 次`);
  // 手動施放仍可用
  const man = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.__inManual = true; let ok = false; for (let i = 0; i < 3; i++) { sc.castSkillSlot(i); } sc.__inManual = false; return sc.__manual; });
  rec('「只手動」不影響手動施放', man >= 1, `手動成功 ${man} 次`);
  // 改回隨時
  await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.refreshUI());
  await setAll('always');
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const r = s.autoCastByClass[s.classId]; for (let i = 3; i < 6; i++) r[i] = { cond: 'always', prio: 'smart' }; });
  await p.waitForTimeout(500);
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.__casts = 0; });
  await p.waitForTimeout(14000);
  const c2 = await p.evaluate(() => window.__G.scene.getScene('BattleScene').__casts);
  rec('改回「隨時」後恢復自動施放', c2 >= 1, `自動施放 ${c2} 次`);
  // 首領條件：場上沒有首領時不應自動放
  await setAll('boss');
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const r = s.autoCastByClass[s.classId]; for (let i = 3; i < 6; i++) r[i] = { cond: 'boss', prio: 'smart' }; });
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.__casts = 0; sc.__noBoss = 0; });
  await p.waitForTimeout(14000);
  const info = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return { casts: sc.__casts, castsWithoutBoss: sc.__noBoss || 0 }; });
  rec('條件「首領／精英在場」：沒有首領／精英的時刻一次都不自動施放', info.castsWithoutBoss === 0, JSON.stringify(info));
  const nan = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return JSON.stringify(s.autoCastByClass).includes('NaN'); });
  rec('存檔欄位乾淨', !nan);
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
