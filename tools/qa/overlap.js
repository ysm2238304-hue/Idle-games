const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const VPS = [[1920, 1080], [1600, 900], [1440, 900], [1366, 768], [1280, 720], [1024, 768]];
const IDS = ['hud-top-left', 'hud-quest-panel', 'hud-town-btn-panel', 'hud-top-center', 'hud-top-right', 'hud-combo-box', 'hud-bottom-left', 'hud-orb-vital', 'hud-skill-hotbar', 'hud-exp-utility', 'hud-build-bar', 'hud-buff-bar', 'hud-bottom-right-dock'];
(async () => {
  const browser = await chromium.launch();
  for (const [w, h] of VPS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...seed, classId: 'warrior', lastSavedAt: Date.now() }]);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(500);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.mouse.move(5, h / 2);
    await p.waitForTimeout(8000);
    await p.keyboard.press('KeyG'); await p.waitForTimeout(4000);
    await p.mouse.move(5, h / 2);
    const res = await p.evaluate((IDS) => {
      const rects = {};
      IDS.forEach((id) => { const e = document.getElementById(id); if (!e) return; const cs = getComputedStyle(e); const r = e.getBoundingClientRect(); if (cs.display === 'none' || cs.visibility === 'hidden' || r.width < 5 || e.classList.contains('hidden')) return; rects[id] = r; });
      const names = Object.keys(rects); const pairs = [];
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
        const a = rects[names[i]], b = rects[names[j]];
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox > 6 && oy > 6) pairs.push(`${names[i].replace('hud-', '')}×${names[j].replace('hud-', '')}(${Math.round(ox)}×${Math.round(oy)})`);
      }
      return pairs;
    }, IDS);
    console.log(`${w}x${h}: ${res.length ? res.join('  ') : '無重疊'}`);
    if (w === 1366) await p.screenshot({ path: `${S}/O_${process.argv[5] || 'x'}_1366.png` });
    await ctx.close();
  }
  await browser.close();
})();
