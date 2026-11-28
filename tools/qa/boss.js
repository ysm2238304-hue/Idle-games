const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, CHS, SECS] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch();
  const errsAll = [];
  for (const ch of CHS.split(',').map(Number)) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
    p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 200)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 120)); });
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
    const seed = { ...base, stage: (ch - 1) * 10 + 1, lastSavedAt: Date.now() };
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seed]);
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(600);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(8000);
    await p.keyboard.press('KeyG');
    await p.waitForTimeout(4000);
    const info = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return { stage: s.stage, dps: Math.round(t.dps), maxHp: t.maxHp, atk: Math.round(t.atk) }; });
    const samples = [];
    const n = Math.floor(Number(SECS) / 5);
    let bossSeen = false, bossKilled = false, stageStart = info.stage, killsStart = null, lastKills = null, stuck = 0, deaths = 0, nan = 0;
    for (let i = 0; i < n; i++) {
      const smp = await p.evaluate(() => {
        const g = window.__IDLE_ARPG_BRIDGE__.getState();
        const sc = window.__G.scene.getScene('BattleScene');
        const mons = (sc?.monsters || []);
        const alive = mons.filter((m) => m.hp > 0);
        const boss = mons.find((m) => m.isBoss);
        return { stage: g.stage, wave: g.wave, kills: g.kills, alive: alive.length, boss: boss ? { hp: Math.round(boss.hp), max: Math.round(boss.maxHp), dead: boss.hp <= 0 } : null, php: Math.round(sc?.playerHp ?? -1), pmax: Math.round(sc?.playerMaxHp ?? -1), gold: g.gold, exp: g.exp };
      });
      samples.push(smp);
      if (killsStart === null) killsStart = smp.kills;
      if (smp.boss) { bossSeen = true; if (smp.boss.dead) bossKilled = true; }
      if (![smp.gold, smp.exp, smp.php, smp.kills].every(Number.isFinite)) nan++;
      if (lastKills !== null && smp.kills === lastKills) stuck++; else stuck = 0;
      if (smp.php === 0) deaths++;
      lastKills = smp.kills;
      await p.waitForTimeout(5000);
    }
    const last = samples[samples.length - 1];
    console.log(`ch${ch} stage ${stageStart}→${last.stage} wave ${last.wave} kills +${last.kills - killsStart} dps=${info.dps} hp=${info.maxHp} bossSeen=${bossSeen} bossKilled=${bossKilled} maxNoKillSamples=${stuck} deadSamples=${deaths} nanSamples=${nan} errs=${errs.length}`);
    console.log('   boss/alive timeline:', samples.filter((_, i) => i % 3 === 0).map((s) => `${s.alive}${s.boss ? '[B' + (s.boss.dead ? 'x' : Math.round(s.boss.hp / s.boss.max * 100) + '%') + ']' : ''}@${s.stage}.${s.wave}`).join(' '));
    errs.slice(0, 4).forEach((e) => console.log('   ERR', e));
    errsAll.push(...errs);
    await ctx.close();
  }
  console.log('total errors', errsAll.length);
  await browser.close();
})();
