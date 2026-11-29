// V335/V337：關鍵被動擴充（12 個）與職業第二機制（輪迴達標解鎖）真實點擊。
// 用法：node tools/qa/second.js <S> <BASE> <seedskill 資料夾> [職業]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, DIR, CLS] = process.argv;
(async () => {
  const cls = CLS || 'warrior';
  const seed = JSON.parse(fs.readFileSync(`${DIR}/seedskill_${cls}.json`, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11, rebirthCount: 0, classMechanic: {} }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const open = async () => { await p.keyboard.press('KeyK'); await p.waitForTimeout(600); await p.keyboard.press('KeyK'); await p.waitForTimeout(300); await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.refreshUI()); };
  await open();
  const ui0 = await p.evaluate(() => [...document.querySelectorAll('#skill-select-container [data-second]')].map((b) => ({ id: b.dataset.second, dis: b.disabled })));
  rec('第二機制區塊有 3 個選項且輪迴 0 次時全部上鎖', ui0.length === 3 && ui0.every((x) => x.dis), JSON.stringify(ui0));
  // 輪迴 5 次 → 前兩個解鎖
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.rebirthCount = 5; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.evaluate(() => document.querySelector('#skill-select-container')?.dispatchEvent(new Event('x')));
  await open();
  const ui1 = await p.evaluate(() => [...document.querySelectorAll('#skill-select-container [data-second]')].map((b) => ({ id: b.dataset.second, dis: b.disabled })));
  rec('輪迴 5 次：前兩個解鎖、第三個仍鎖', ui1.length === 3 && !ui1[0].dis && !ui1[1].dis && ui1[2].dis, JSON.stringify(ui1));
  const before = await p.evaluate(() => { const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return JSON.stringify(Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'number'))); });
  const pick = await p.evaluate(() => { const b = document.querySelectorAll('#skill-select-container [data-second]')[1]; b.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { sel: s.classMechanic[s.classId]?.second, on: [...document.querySelectorAll('#skill-select-container [data-second]')].map((x) => /啟用中/.test(x.textContent)) }; });
  rec('點第二個選項後寫入存檔並顯示「啟用中」', !!pick.sel && pick.on[1] === true, JSON.stringify(pick));
  const after = await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.refreshUI(); const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return JSON.stringify(Object.fromEntries(Object.entries(t).filter(([, v]) => typeof v === 'number'))); });
  rec('啟用後屬性有變化（含吸血等所有數值欄位）', before !== after);
  // 觸發：連續施放 6 次，確認第二機制的施放計數增加
  const cnt = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc._secondCastCount = 0; let ok = 0; for (let i = 0; i < 6; i++) { sc.slotCdTimers = sc.slotCdTimers.map(() => 1e9); sc.playerMp = sc.playerMaxMp; if (sc.castSkillSlot(i % 3, true)) ok++; } return { ok, count: sc._secondCastCount }; });
  rec('施放技能時第二機制計數同步增加', cnt.ok >= 1 && cnt.count === cnt.ok, JSON.stringify(cnt));
  // 取消
  const off = await p.evaluate(() => { const b = document.querySelectorAll('#skill-select-container [data-second]')[1]; b.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return s.classMechanic[s.classId]?.second; });
  rec('再點一次可關閉', off === null, String(off));
  // 關鍵被動
  const ks = await p.evaluate(() => { const win = document.querySelector('#v294-win-tree'); return null; });
  await p.keyboard.press('KeyK'); await p.waitForTimeout(700);
  const ksN = await p.evaluate(() => document.querySelectorAll('#v294-win-tree [data-st-ks]').length);
  rec('技能樹視窗列出 12 個關鍵被動', ksN === 12, `${ksN} 個`);
  const swap = await p.evaluate(() => { const btns = [...document.querySelectorAll('#v294-win-tree [data-st-ks]')]; const last = btns[btns.length - 1]; const id = last.dataset.stKs; const snapAll = () => JSON.stringify(Object.fromEntries(Object.entries(window.__IDLE_ARPG_BRIDGE__.getStats()).filter(([, v]) => typeof v === 'number'))); const before = snapAll(); last.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); window.__IDLE_ARPG_BRIDGE__.refreshUI(); const after = snapAll(); return { id, active: JSON.stringify(s.activeKeystone), changed: before !== after }; });
  rec('切換到第 12 個關鍵被動後生效並寫入存檔', swap.active.includes(swap.id) && swap.changed, JSON.stringify(swap));
  const nan = await p.evaluate(() => { const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return ![t.atk, t.maxHp, t.armor, t.critRate].every(Number.isFinite); });
  rec('屬性無 NaN', !nan);
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
