const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
const VPS = [[1920, 1080, false], [1366, 768, false], [1024, 768, false], [768, 1024, true], [390, 844, true], [360, 640, true]];
const KEYS = ['KeyM', 'KeyI', 'KeyB', 'KeyU', 'KeyK', 'KeyN', 'KeyV', 'KeyP', 'KeyJ', 'KeyF', 'KeyO', 'KeyY', 'KeyX', 'KeyZ', 'KeyG'];
const measure = () => {
  const vw = innerWidth, vh = innerHeight;
  const hs = document.documentElement.scrollWidth > vw + 1 || document.body.scrollWidth > vw + 1;
  const vs = document.documentElement.scrollHeight > vh + 1;
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0' && !e.classList.contains('hidden'); };
  const modals = [...document.querySelectorAll('[id^="modal-"], .modal-overlay, .modal-backdrop')].filter(vis).map((m) => {
    const box = m.querySelector('.modal-content, .modal-box, .modal-panel, [class*="modal-card"], [class*="-panel"]') || m.firstElementChild || m;
    const r = box.getBoundingClientRect();
    return { id: m.id || m.className.slice(0, 30), l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), off: r.left < -2 || r.top < -2 || r.right > vw + 2 || r.bottom > vh + 2 };
  });
  // 可見的按鈕／文字溢出
  const over = [];
  document.querySelectorAll('button, .btn-gold-sm, .tab-btn, label').forEach((e) => { if (vis(e) && e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).overflow !== 'visible' && e.clientWidth > 0) over.push((e.id || e.className.toString().slice(0, 25)) + ':' + e.textContent.trim().slice(0, 14)); });
  // 超出視窗的可見固定元素
  const off = [];
  document.querySelectorAll('#game-screen *').forEach((e) => { if (!vis(e)) return; const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return; const r = e.getBoundingClientRect(); if (r.width < 20 || r.height < 12) return; if (r.right > vw + 6 || r.bottom > vh + 6 || r.left < -6) { if (off.length < 8) off.push((e.id || e.className.toString().slice(0, 28)) + `[${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`); } });
  return { vw, vh, hs, vs, modals, over: over.slice(0, 6), off };
};
(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const [w, h, mobile] of VPS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 160)));
    p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 160)); });
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...seed, classId: 'warrior', lastSavedAt: Date.now() }]);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    const tag = `${w}x${h}`;
    // 登入畫面（強制顯示）
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-auth')?.classList.remove('hidden'); });
    await p.waitForTimeout(400);
    const auth = await p.evaluate(measure);
    if (w <= 768) await p.screenshot({ path: `${S}/L_${tag}_auth.png` });
    // 選角畫面
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(600);
    const cls = await p.evaluate(measure);
    const startBox = await p.evaluate(() => { const b = document.getElementById('btn-start-game'); const r = b.getBoundingClientRect(); return { visibleInVp: r.bottom <= innerHeight + 2 && r.top >= 0 && r.right <= innerWidth + 2, r: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }; });
    if (w <= 768 || w === 1366) await p.screenshot({ path: `${S}/L_${tag}_class.png` });
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(9000);
    const town = await p.evaluate(measure);
    if (w <= 768 || w === 1366) await p.screenshot({ path: `${S}/L_${tag}_town.png` });
    await p.keyboard.press('KeyG'); await p.waitForTimeout(5000);
    const battle = await p.evaluate(measure);
    if (w <= 768 || w === 1366) await p.screenshot({ path: `${S}/L_${tag}_battle.png` });
    const modalRes = [];
    for (const k of KEYS.filter((x) => x !== 'KeyG')) {
      await p.keyboard.press(k); await p.waitForTimeout(500);
      const m = await p.evaluate(measure);
      if (m.modals.length) modalRes.push(`${k}:${m.modals.map((x) => x.id + (x.off ? '(超出)' : '')).join('+')}`);
      if (m.modals.some((x) => x.off) && (w === 390 || w === 1366)) await p.screenshot({ path: `${S}/L_${tag}_modal_${k}.png` });
      await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    }
    report.push({ tag, auth: { hs: auth.hs, over: auth.over }, cls: { hs: cls.hs, over: cls.over, startBox }, town: { hs: town.hs, off: town.off, over: town.over }, battle: { hs: battle.hs, off: battle.off, over: battle.over }, modalRes, errs: errs.slice(0, 3) });
    await ctx.close();
  }
  report.forEach((r) => console.log(JSON.stringify(r)));
  await browser.close();
})();
