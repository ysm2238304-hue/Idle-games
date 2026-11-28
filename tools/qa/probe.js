const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, CH, SECS] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  const seed = { ...base, stage: (Number(CH) - 1) * 10 + 1, lastSavedAt: Date.now() };
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seed]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(600);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(8000);
  await p.keyboard.press('KeyG'); await p.waitForTimeout(3000);
  const rows = [];
  for (let i = 0; i < Number(SECS) / 3; i++) {
    const r = await p.evaluate(() => {
      const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getStats();
      const boss = sc.monsters.find((m) => m.isBoss);
      const tot = (sc.monsterSkills?.dynamicEntities || []).filter((e) => e.kind === 'blood_totem' && e.hp > 0);
      return { t: Math.round(sc.time.now / 1000), boss: boss ? { hp: Math.round(boss.hp), max: Math.round(boss.maxHp), aff: (boss._affixes || []).map((a) => a.id).join(','), dead: boss.hp <= 0 } : null, totems: tot.length, totHp: tot.map((e) => Math.round(e.hp)), atk: Math.round(st.atk), dps: Math.round(st.dps), php: Math.round(sc.playerHp), pmax: Math.round(sc.playerMaxHp) };
    });
    rows.push(r); await p.waitForTimeout(3000);
  }
  rows.forEach((r) => console.log(JSON.stringify(r)));
  console.log('errs', errs.length, errs.slice(0, 3));
  await browser.close();
})();
