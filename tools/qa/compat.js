// 多瀏覽器相容測試（Playwright 的 Chromium／Firefox／WebKit）：載入、進主城、出城戰鬥、開關視窗、存檔，
// 收集 pageerror／console 錯誤／資源 404、Phaser 渲染器、FPS、HUD 重疊，並各截一張主城與戰鬥圖到輸出資料夾。
// 用法：node tools/qa/compat.js <S> <BASE> <seed.json> <輸出資料夾> [chromium,firefox,webkit]
const pw = require('playwright');
const [,, S, BASE, SEEDFILE, OUT, BR] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|gstatic|firebasejs|ERR_FAILED|ERR_TUNNEL|net::ERR|NS_ERROR_FAILURE.*gstatic/;
const IDS = ['hud-top-left', 'hud-quest-panel', 'hud-top-center', 'hud-top-right', 'hud-combo-box', 'hud-bottom-left', 'hud-orb-vital', 'hud-skill-hotbar', 'hud-exp-utility', 'hud-build-bar', 'hud-buff-bar', 'hud-bottom-right-dock'];
(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  for (const name of (BR || 'chromium,firefox,webkit').split(',')) {
    const t0 = Date.now();
    let browser;
    try { browser = await pw[name].launch(); } catch (e) { console.log(`[${name}] 啟動失敗：${e.message.split('\n')[0]}`); continue; }
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const errs = [], warns = [];
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e.message).slice(0, 200)));
    p.on('console', (m) => { const t = m.text(); if (IGNORE.test(t)) return; if (m.type() === 'error' && !/status of 4\d\d|404/.test(t)) errs.push('console ' + t.slice(0, 200)); else if (m.type() === 'warning') warns.push(t.slice(0, 160)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-80)); });
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...base, stage: 31, lastSavedAt: Date.now() }]);
    const res = { name };
    try {
      await p.goto(BASE + '/index.html', { waitUntil: 'load' });
      await p.waitForTimeout(5000);
      res.welcome = await p.evaluate(() => !!document.getElementById('btn-start-game'));
      await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
      await p.waitForTimeout(500);
      await p.click('#btn-start-game', { force: true, timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(10000);
      const info = (sc) => p.evaluate(() => { const g = window.__G; return { scenes: g ? g.scene.getScenes(true).map((s) => s.scene.key).join(',') : 'noGame', renderer: g ? (g.renderer.type === 2 ? 'WebGL' : 'Canvas') : '?', fps: g ? Math.round(g.loop.actualFps) : 0 }; });
      res.town = await info();
      await p.screenshot({ path: `${OUT}/${name}_town.png` });
      await p.keyboard.press('KeyG'); await p.waitForTimeout(12000);
      res.battle = await info();
      const hud = await p.evaluate((IDS) => {
        const rects = {};
        IDS.forEach((id) => { const e = document.getElementById(id); if (!e) return; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 5) return; rects[id] = r; });
        const n = Object.keys(rects), pairs = [];
        for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const a = rects[n[i]], b = rects[n[j]]; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 6 && oy > 6) pairs.push(`${n[i]}×${n[j]}`); }
        return { count: n.length, overlap: pairs, scrollX: document.documentElement.scrollWidth > innerWidth + 2 };
      }, IDS);
      res.hud = hud;
      await p.screenshot({ path: `${OUT}/${name}_battle.png` });
      for (const k of ['KeyB', 'KeyK', 'KeyN', 'KeyJ', 'KeyF', 'KeyO']) { await p.keyboard.press(k); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
      res.save = await p.evaluate(() => { try { const s = JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || 'null'); return s ? { lv: s.level, stage: s.stage } : null; } catch (e) { return 'err ' + e.message; } });
      res.css = await p.evaluate(() => ({ zoom: CSS.supports('zoom', '1'), backdrop: CSS.supports('backdrop-filter', 'blur(2px)') || CSS.supports('-webkit-backdrop-filter', 'blur(2px)'), has: CSS.supports('selector(:has(*))'), aspect: CSS.supports('aspect-ratio', '1/1') }));
    } catch (e) { errs.push('測試中斷：' + e.message.slice(0, 160)); }
    console.log(`\n=== ${name}（${Math.round((Date.now() - t0) / 1000)}s）`);
    console.log(JSON.stringify(res));
    console.log(`錯誤 ${errs.length}${errs.length ? '\n  ' + [...new Set(errs)].slice(0, 8).join('\n  ') : ''}`);
    if (warns.length) console.log(`警告 ${warns.length}：` + [...new Set(warns)].slice(0, 4).join(' | '));
    await browser.close();
  }
})();
