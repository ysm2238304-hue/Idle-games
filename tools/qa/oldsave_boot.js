// 舊存檔／壞存檔實際載入遊戲（瀏覽器）：每種變形存檔進入遊戲，不得出現 pageerror 或 console 錯誤，且能進入主城
// 用法：node tools/qa/oldsave_boot.js <S> <BASE> <variants.json>   （variants.json 由 oldsave.mjs 第三參數輸出）
const { chromium } = require('playwright');
const [,, S, BASE, VFILE] = process.argv;
const variants = JSON.parse(require('fs').readFileSync(VFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch();
  let bad = 0;
  for (const [name, v] of Object.entries(variants)) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 160)));
    p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d/.test(t)) errs.push('console ' + t.slice(0, 160)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-90)); });
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(x) { _P = x; const B = x.Game; x.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [v]);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(500);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(7000);
    await p.keyboard.press('KeyG');
    await p.waitForTimeout(4000);
    for (let k = 0; k < 20; k++) { const has = await p.evaluate(() => { const g = window.__G; return !!(g && g.scene.getScenes(true).length); }).catch(() => false); if (has) break; await p.waitForTimeout(500); }   // V368：場景切換瞬間會是空的，最多再等 10 秒
    const info = await p.evaluate(() => {
      const g = window.__G; const st = window.__IDLE_ARPG_BRIDGE__?.getState?.() || {};
      return { scenes: g ? g.scene.getScenes(true).map((s) => s.scene.key).join(',') : 'noGame', stage: st.stage, level: st.level };
    }).catch((e) => ({ scenes: 'evalFail ' + e.message }));
    // 沒有 characterCreated 的存檔視為新玩家，不會進入遊戲（停在選角／登入畫面）屬正常，只要求無錯誤
    const ok = errs.length === 0 && (/Town|Battle/.test(info.scenes) || (!v.characterCreated && info.scenes === 'noGame'));
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}  scenes=${info.scenes} stage=${info.stage} lv=${info.level}${errs.length ? '\n     ' + [...new Set(errs)].slice(0, 3).join('\n     ') : ''}`);
    await ctx.close();
  }
  console.log(bad ? `${bad} 項失敗` : '全部通過');
  await browser.close();
})();
