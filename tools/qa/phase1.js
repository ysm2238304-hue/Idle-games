// V330 階段 1：魂晶商店（購買、花費不降低戰力、輪迴後起始等級／起始金幣）、巔峰點分頁（投點、重置、剩餘點數）、
// Lv.100 以上經驗不再被等級差懲罰、輪迴里程碑成就。用法：node tools/qa/phase1.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11, level: 120, maxStageReached: 100, soulCrystals: 300, crystalSpent: 0 }, startBattle: true });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const c = window.__IDLE_ARPG_BRIDGE__.getStats(); return { lv: s.level, gold: s.gold, cr: s.soulCrystals, spent: s.crystalSpent, shop: s.crystalShop, sp: s.skillPoints, peak: s.peakAlloc, atk: c.atk, hp: c.maxHp, expMult: c.expMult, rb: s.rebirthCount }; });
  // ---- 魂晶商店 ----
  await p.keyboard.press('KeyV'); await p.waitForTimeout(900);
  const shopN = await p.evaluate(() => document.querySelectorAll('#v294-win-rebirth [data-cshop]').length);
  rec('輪迴視窗有 5 項魂晶商店商品（含深淵加護）', shopN === 5, String(shopN));
  const a0 = await st();
  const clicked = await p.evaluate(() => { const b = document.querySelector('#v294-win-rebirth [data-cshop="expPct"]'); if (!b || b.disabled) return false; b.click(); return true; });
  await p.waitForTimeout(500);
  const a1 = await st();
  rec('購買永久經驗加成：等級 +1、花費魂晶、持有魂晶不變', clicked && (a1.shop?.expPct || 0) === 1 && a1.spent > a0.spent && a1.cr === a0.cr, JSON.stringify({ shop: a1.shop, spent: a1.spent, cr: a1.cr }));
  rec('購買後戰力不變（花費不降低永久加成）', a1.atk === a0.atk && a1.hp === a0.hp, `${a0.atk}→${a1.atk}`);
  rec('經驗倍率 +3%', Math.abs(a1.expMult - a0.expMult - 0.03) < 1e-6, `${a0.expMult}→${a1.expMult}`);
  // 買起始等級、起始金幣到一級
  await p.evaluate(() => { for (const id of ['startLevel', 'startGold']) { document.querySelector(`#v294-win-rebirth [data-cshop="${id}"]`)?.click(); } });
  await p.waitForTimeout(500);
  const a2 = await st();
  rec('買了起始等級與起始金幣各 1 級', a2.shop?.startLevel === 1 && a2.shop?.startGold === 1, JSON.stringify(a2.shop));
  // 魂晶不足時按鈕為停用
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.crystalSpent = s.soulCrystals; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.waitForTimeout(500);
  const disabledAll = await p.evaluate(() => [...document.querySelectorAll('#v294-win-rebirth [data-cshop]')].every((b) => b.disabled));
  rec('可花費魂晶為 0 時商品按鈕全部停用', disabledAll);
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.crystalSpent = 0; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  // ---- 輪迴：起始等級與起始金幣 ----
  await p.waitForTimeout(400);
  await p.evaluate(() => document.getElementById('btn-do-rebirth')?.click()); await p.waitForTimeout(1200);
  const a3 = await st();
  rec('輪迴後起始等級 = 1 + 5（商店 Lv.1）', a3.lv === 6, `Lv.${a3.lv}`);
  rec('輪迴後起始金幣 ≥ 3000（商店 Lv.1）', a3.gold >= 3000, String(a3.gold));
  rec('輪迴後技能點 = 起始等級', a3.sp >= 6, String(a3.sp));
  rec('輪迴後巔峰點重置', Object.keys(a3.peak || {}).length === 0, JSON.stringify(a3.peak));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // ---- 巔峰點 ----
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.level = 150; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  const opened = await p.evaluate(() => { if (window.__ENDGAME_MODAL__?.open) { window.__ENDGAME_MODAL__.open('peak'); return true; } return false; });
  let modalOk = opened;
  if (!opened) { await p.evaluate(() => document.querySelector('[data-open-endgame], #btn-endgame, [data-egopen]')?.click()); }
  await p.waitForTimeout(800);
  const peakUi = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('[data-eg-tab]')].map((e) => e.dataset.egTab), add: document.querySelectorAll('[data-peak-add]').length, text: (document.querySelector('.v237-body')?.innerText || '').slice(0, 60).replace(/\s+/g, ' ') }));
  rec('終局視窗有「巔峰點」頁籤與 6 項屬性', peakUi.tabs.includes('peak') && peakUi.add === 18, JSON.stringify(peakUi));
  const b0 = await st();
  await p.evaluate(() => { document.querySelector('[data-peak-add="atk:10"]')?.click(); });
  await p.waitForTimeout(400);
  const b1 = await st();
  rec('投 10 點攻擊：攻擊力上升、點數記錄正確', b1.peak?.atk === 10 && b1.atk > b0.atk, JSON.stringify({ peak: b1.peak, atk: `${b0.atk}→${b1.atk}` }));
  await p.evaluate(() => { document.querySelector('[data-peak-add="hp:100"]')?.click(); });
  await p.waitForTimeout(400);
  const b2 = await st();
  const total = (b2.peak?.atk || 0) + (b2.peak?.hp || 0);
  rec('點數用完後不會超投（Lv.150 共 50 點）', total === 50 && b2.peak.hp === 40, JSON.stringify(b2.peak));
  await p.evaluate(() => document.getElementById('btn-reset-peak')?.click()); await p.waitForTimeout(400);
  const b3 = await st();
  rec('重置巔峰點：點數歸零、攻擊力還原', Object.values(b3.peak || {}).every((v) => !v) && b3.atk === b0.atk, `${b3.atk} vs ${b0.atk}`);
  // ---- Lv.100 以上不被等級差懲罰（經驗）----
  const gap = await p.evaluate(async () => { const m = await import(`/src/data/monsters.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/) || [])[1]}`); return [m.calcLevelGapExpMult(100, 100), m.calcLevelGapExpMult(200, 100), m.calcLevelGapExpMult(200, 1)]; });
  rec('Lv.200 在第 100 關經驗不被懲罰', gap[0] === 1 && gap[1] === 1 && gap[2] === 0.1, JSON.stringify(gap));
  // ---- 輪迴成就 ----
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.rebirthCount = 6; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  const ach = await p.evaluate(async () => { const m = await import(`/src/data/achievements.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/) || [])[1]}`); const s = window.__IDLE_ARPG_BRIDGE__.getState(); const list = m.ACHIEVEMENTS || m.default || Object.values(m).find(Array.isArray) || []; return list.filter((a) => a.cat === '深淵輪迴' && /^rb_/.test(a.id)).map((a) => ({ id: a.id, done: a.val(s) >= a.goal })); });
  rec('輪迴里程碑成就 6 項，輪迴 6 次時前 2 項達成', ach.length === 6 && ach.filter((a) => a.done).length === 2, JSON.stringify(ach.map((a) => a.id + ':' + a.done)));
  rec('全程無錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}`);
  await b.close();
})();
