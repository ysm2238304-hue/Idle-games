// 設定視窗（O）：聲音（靜音／三條音量）、畫面（品質／粒子／傷害數字／震動）、玩法開關、HUD 面板顯示與縮放、
// 按鍵重新綁定（改鍵後新鍵生效、舊鍵失效、恢復預設）、BGM 熱鍵 X。驗證設定寫入 localStorage、無錯誤、遊戲仍在運作。
// 用法：node tools/qa/settings.js <S> <BASE> <seed.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11 }, startBattle: true });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const ls = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  const tab = async (t) => { await p.evaluate((t) => document.querySelector(`#modal-settings .settings-tab-btn[data-tab="${t}"]`)?.click(), t); await p.waitForTimeout(350); };
  const open = async () => { const o = await p.evaluate(() => { const m = document.getElementById('modal-settings'); return !!m && getComputedStyle(m).display !== 'none' && !m.classList.contains('hidden'); }); if (!o) { await p.keyboard.press('KeyO'); await p.waitForTimeout(700); } };
  const isOpen = (sel) => p.evaluate((s) => { const r = document.querySelector(s); return !!r && getComputedStyle(r).display !== 'none' && !r.classList.contains('hidden') && r.getBoundingClientRect().width > 200; }, sel);
  const alive = async () => { const a = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().gold); await p.waitForTimeout(1500); const bb = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().gold); return Number.isFinite(bb); };

  await open();
  // ---- 聲音
  await tab('audio');
  const before = await ls();
  await p.evaluate(() => { const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }; set('set-audio-master', 0); set('set-audio-bgm', 100); set('set-audio-sfx', 30); });
  await p.evaluate(() => { const c = document.getElementById('set-audio-mute'); c.click(); });
  await p.waitForTimeout(400);
  const after = await ls();
  const changedKeys = Object.keys(after).filter((k) => after[k] !== before[k] && k !== 'desk_diablo_idle_save_v1');
  rec('聲音設定寫入 localStorage', changedKeys.length > 0, changedKeys.join(','));
  const vals = await p.evaluate(() => ({ m: document.getElementById('set-audio-master').value, bgm: document.getElementById('set-audio-bgm').value, sfx: document.getElementById('set-audio-sfx').value, mute: document.getElementById('set-audio-mute').checked }));
  rec('滑桿數值保留（0／100／30）', vals.m === '0' && vals.bgm === '100' && vals.sfx === '30', JSON.stringify(vals));
  await p.evaluate(() => { const c = document.getElementById('set-audio-mute'); c.click(); });
  rec('聲音操作後無錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  // ---- 畫面
  await tab('graphics');
  const opts = await p.evaluate(() => ({ q: [...document.getElementById('set-gfx-quality').options].map((o) => o.value), pt: [...document.getElementById('set-gfx-particles').options].map((o) => o.value) }));
  for (const [id, list] of [['set-gfx-quality', opts.q], ['set-gfx-particles', opts.pt]]) {
    for (const v of list) {
      await p.evaluate(([id, v]) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
      await p.waitForTimeout(300);
    }
  }
  for (const id of ['set-gfx-dmg', 'set-gfx-shake', 'set-gfx-dmg', 'set-gfx-shake']) { await p.evaluate((id) => document.getElementById(id)?.click(), id); await p.waitForTimeout(150); }
  rec(`畫面選項（品質 ${opts.q.length} 檔、粒子 ${opts.pt.length} 檔、開關）切換後無錯誤`, errs.length === 0, errs.slice(0, 2).join(' | '));
  // ---- 玩法開關
  await tab('gameplay');
  for (const id of ['set-gp-target', 'set-gp-ts', 'set-gp-hunt', 'set-gp-target', 'set-gp-ts', 'set-gp-hunt']) { await p.evaluate((id) => document.getElementById(id)?.click(), id); await p.waitForTimeout(150); }
  await p.evaluate(() => { document.getElementById('btn-export-save-copy')?.click(); document.getElementById('btn-export-save-file')?.click(); });
  await p.waitForTimeout(600);
  rec('玩法開關與存檔匯出無錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  // ---- HUD 面板顯示／縮放
  await tab('ui');
  const panels = await p.evaluate(() => [...document.querySelectorAll('#settings-modal-body [data-panel-vis]')].map((e) => e.dataset.panelVis));
  let hudBad = [];
  for (const id of panels) {
    const r = await p.evaluate((id) => {
      const el = document.getElementById(id); const box = document.querySelector(`#settings-modal-body [data-panel-vis="${id}"]`); const sc = document.querySelector(`#settings-modal-body [data-panel-scale="${id}"]`);
      if (!el || !box) return { skip: true };
      const init = getComputedStyle(el).display; box.click(); const hidden = getComputedStyle(el).display === 'none' || getComputedStyle(el).visibility === 'hidden' || el.classList.contains('hud-hidden') || getComputedStyle(el).opacity === '0';
      box.click(); const shown = getComputedStyle(el).display === init || (init === 'none' && getComputedStyle(el).display === 'none');
      sc.value = 140; sc.dispatchEvent(new Event('input', { bubbles: true })); const tf = el.style.transform; sc.value = 100; sc.dispatchEvent(new Event('input', { bubbles: true }));
      return { hidden: hidden || init === 'none', shown, tf, init };
    }, id);
    if (!r.skip && (!r.shown || !r.hidden)) hudBad.push(`${id}:${JSON.stringify(r)}`);
  }
  rec(`HUD ${panels.length} 個面板：取消勾選會隱藏、再勾選會顯示`, hudBad.length === 0, hudBad.slice(0, 3).join(' ; '));
  await p.evaluate(() => { const g = document.getElementById('set-global-scale'); g.value = 70; g.dispatchEvent(new Event('input', { bubbles: true })); g.value = 130; g.dispatchEvent(new Event('input', { bubbles: true })); g.value = 100; g.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('set-btn-reset-ui')?.click(); });
  await p.waitForTimeout(400);
  rec('整體縮放與「恢復預設」無錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  // 刪除進度：只開啟確認區再取消（不執行）
  await p.evaluate(() => { document.getElementById('set-btn-wipe-open')?.click(); }); await p.waitForTimeout(200);
  await p.evaluate(() => { const i = document.getElementById('set-wipe-input'); if (i) { i.value = 'x'; i.dispatchEvent(new Event('input', { bubbles: true })); } document.getElementById('set-btn-wipe-exec')?.click(); }); await p.waitForTimeout(400);
  const gold0 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().gold);
  rec('刪除進度：確認字串錯誤時不會刪除', Number.isFinite(gold0) && gold0 > 0, `gold=${gold0}`);
  await p.evaluate(() => document.getElementById('set-btn-wipe-cancel')?.click()); await p.waitForTimeout(200);
  // ---- 按鍵綁定
  await tab('keys');
  await p.evaluate(() => document.querySelector('[data-rebind="gear"]')?.click()); await p.waitForTimeout(250);
  await p.keyboard.press('KeyL'); await p.waitForTimeout(400);
  const label = await p.evaluate(() => document.querySelector('[data-rebind="gear"]')?.textContent.trim());
  rec('改鍵：裝備欄按鈕顯示 L', label === 'L', `顯示 ${label}`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.keyboard.press('KeyL'); await p.waitForTimeout(800);
  const newKey = await isOpen('#v294-win-gear');
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  await p.keyboard.press('KeyI'); await p.waitForTimeout(800);
  const oldKey = await isOpen('#v294-win-gear');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  rec('改鍵後：新鍵 L 開啟裝備欄、舊鍵 I 不再開啟', newKey && !oldKey, `L=${newKey} I=${oldKey}`);
  // 衝突：把背包改成 L（與裝備欄重複）
  await open(); await tab('keys');
  await p.evaluate(() => document.querySelector('[data-rebind="bag"]')?.click()); await p.waitForTimeout(250);
  await p.keyboard.press('KeyL'); await p.waitForTimeout(400);
  const lab = await p.evaluate(() => ({ bag: document.querySelector('[data-rebind="bag"]')?.textContent.trim(), gear: document.querySelector('[data-rebind="gear"]')?.textContent.trim() }));
  rec('按鍵衝突：不會出現兩個功能共用同一個鍵', !(lab.bag === 'L' && lab.gear === 'L'), JSON.stringify(lab));
  // 恢復預設
  await p.evaluate(() => document.getElementById('btn-reset-keybinds')?.click()); await p.waitForTimeout(400);
  const reset = await p.evaluate(() => ({ gear: document.querySelector('[data-rebind="gear"]')?.textContent.trim(), bag: document.querySelector('[data-rebind="bag"]')?.textContent.trim() }));
  rec('恢復預設按鍵（I／B）', reset.gear === 'I' && reset.bag === 'B', JSON.stringify(reset));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // ---- BGM 熱鍵與按鈕
  for (let i = 0; i < 4; i++) { await p.keyboard.press('KeyX'); await p.waitForTimeout(250); }
  await p.keyboard.press('KeyG'); await p.waitForTimeout(3500);
  await p.evaluate(() => { document.getElementById('btn-town-bgm')?.click(); document.getElementById('btn-town-bgm')?.click(); });
  await p.waitForTimeout(300);
  rec('BGM 熱鍵 X 與按鈕切換無錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  rec('設定操作後遊戲仍運作（數值有限）', await alive());
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}；錯誤 ${errs.length}`);
  await b.close();
})();
