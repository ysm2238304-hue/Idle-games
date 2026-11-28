const { chromium } = require('playwright');
const S = process.argv[2];
const CLASSES = (process.argv[3] || 'warrior').split(',');
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;

async function boot(browser, cid) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  let step = 'boot';
  p.on('console', (m) => {
    const t = m.text();
    if ((m.type() === 'error' || m.type() === 'warning') && !IGNORE.test(t)) errs.push({ step, type: m.type(), msg: t.slice(0, 260) });
  });
  p.on('pageerror', (e) =>
    errs.push({ step, type: 'PAGEERROR', msg: e.message.slice(0, 260) + ' | ' + (e.stack || '').split('\n').slice(1, 3).map((s) => s.trim()).join(' <- ') }));
  p.on('response', (r) => {
    if (r.status() >= 400 && !IGNORE.test(r.url())) errs.push({ step, type: 'HTTP' + r.status(), msg: r.url().slice(0, 160) });
  });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript((cid) => {
    try {
      if (!sessionStorage.getItem('__seeded')) {
        sessionStorage.setItem('__seeded', '1');
        localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify({
          classId: cid, gold: 5e6, dust: 99999, soulCrystals: 999, petEssence: 9999, protectStones: 99,
          level: 40, skillPoints: 60, maxStageReached: 100, stage: 1, nickname: 'Audit' + cid.slice(0,4), characterCreated: true,
        }));
      }
    } catch (e) {}
  }, cid);
  await p.goto('http://localhost:${process.env.PORT || 8080}/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  await p.evaluate(() => {
    document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden'));
    document.getElementById('welcome-step-class')?.classList.remove('hidden');
  });
  await p.waitForTimeout(1500);
  return { p, errs, setStep: (s) => { step = s; } };
}

(async () => {
  const browser = await chromium.launch();
  const report = [];
  for (const cid of CLASSES) {
    const { p, errs, setStep } = await boot(browser, cid);
    const out = { cid, steps: [], errs };
    const mark = (name, ok = true, note = '') => out.steps.push({ name, ok, note });

    setStep('lobby');
    const cards = await p.$$('.theater-class-card');
    mark('lobby cards=' + cards.length + ' (bypass: not rendered)', true);
    
    
    await p.waitForTimeout(800);
    await p.click('#btn-random-nickname', { force: true, timeout: 2000 }).then(() => mark('click random nick')).catch((e) => mark('click random nick', false, e.message.slice(0, 80)));
    await p.fill('#input-hero-nickname', 'Audit' + cid.slice(0, 4)).catch(() => {});
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${S}/a_${cid}_lobby.png` });
    setStep('enter');
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).then(() => mark('start game')).catch((e) => mark('start game', false, e.message.slice(0, 100)));
    await p.waitForTimeout(8000);

    out.cls = await p.evaluate(() => (document.querySelector('.hud-name, #hud-class, [class*="player-name"]')?.textContent || document.body.innerText.match(/(狂戰士|暗影遊俠|秘法師|聖騎士|死靈師|刺客)[^\n]{0,6}/)?.[0] || '?'));
    mark('class in HUD: ' + out.cls);
    const keys = ['KeyM', 'KeyI', 'KeyB', 'KeyU', 'KeyK', 'KeyN', 'KeyV', 'KeyP', 'KeyJ', 'KeyF', 'KeyO', 'KeyY', 'KeyX', 'KeyZ', 'KeyG'];
    for (const k of keys) {
      setStep('hotkey ' + k);
      await p.keyboard.press(k);
      await p.waitForTimeout(1200);
      await p.screenshot({ path: `${S}/a_${cid}_${k}.png` });
      const n = await p.evaluate(() => {
        const vis = (e) => {
          const r = e.getBoundingClientRect();
          const s = getComputedStyle(e);
          return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && s.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
        };
        const mods = [...document.querySelectorAll('[class*="modal"],[id*="modal"],[id*="drawer"],[class*="drawer"],[id*="overlay"]')].filter(vis);
        const list = [];
        mods.forEach((m) => m.querySelectorAll('button,[role=tab],[data-tab],[data-drawer],.tab-btn').forEach((b) => {
          if (vis(b) && !/close|關閉|logout|reset-char/i.test((b.id || '') + b.className + b.textContent)) list.push(b);
        }));
        window.__clickables = [...new Set(list)].slice(0, 25);
        return window.__clickables.length;
      });
      for (let i = 0; i < n; i++) {
        setStep(`hotkey ${k} control#${i}`);
        const label = await p.evaluate((i) => {
          const b = window.__clickables[i];
          if (!b || !b.isConnected) return null;
          const t = (b.id || String(b.className)).slice(0, 40) + '|' + (b.textContent || '').trim().slice(0, 20);
          try { b.click(); } catch (e) { return 'ERR ' + e.message; }
          return t;
        }, i);
        await p.waitForTimeout(250);
        if (label && label.startsWith('ERR')) mark(`hotkey ${k} control#${i}`, false, label);
      }
      mark(`hotkey ${k}: clicked ${n} controls`);
      await p.keyboard.press('Escape');
      await p.waitForTimeout(400);
    }

    setStep('combat keys');
    for (const k of ['KeyG', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyE', 'KeyR', 'KeyH', 'KeyT', 'KeyQ']) {
      await p.keyboard.press(k);
      await p.waitForTimeout(500);
    }
    const ids = ['btn-potion', 'btn-toggle-auto', 'btn-quick-salvage', 'btn-power-save', 'btn-mm-zoom-in', 'btn-mm-zoom-out', 'btn-collapse-topmenu', 'btn-collapse-topmenu', 'btn-open-skill-spec', 'btn-open-class-mech', 'btn-open-endgame', 'btn-world-map', 'btn-open-ach-tower', 'btn-open-shop', 'btn-open-settings', 'btn-top-waypoint', 'btn-town-bgm'];
    for (const id of ids) {
      setStep('btn ' + id);
      const r = await p.evaluate((id) => {
        const b = document.getElementById(id);
        if (!b) return 'missing';
        try { b.click(); return 'ok'; } catch (e) { return 'ERR ' + e.message; }
      }, id);
      await p.waitForTimeout(700);
      if (r !== 'ok') mark('btn ' + id, false, r);
      await p.screenshot({ path: `${S}/a_${cid}_btn_${id}.png` });
      await p.keyboard.press('Escape');
      await p.keyboard.press('Escape');
      if (['btn-open-skill-spec', 'btn-open-class-mech', 'btn-open-endgame'].includes(id)) {
        const still = await p.evaluate(() => ['modal-endgame-hub', 'modal-skill-spec', 'modal-class-mechanic'].filter((i) => { const e = document.getElementById(i); return e && !e.classList.contains('hidden'); }));
        mark('Esc closes ' + id, still.length === 0, still.join(','));
      }
      await p.waitForTimeout(250);
    }
    setStep('idle 30s');
    await p.waitForTimeout(30000);
    await p.screenshot({ path: `${S}/a_${cid}_end.png` });
    report.push(out);
    await p.context().close();
  }
  for (const r of report) {
    console.log(`\n===== ${r.cid} =====`);
    console.log('failed steps:', JSON.stringify(r.steps.filter((s) => !s.ok)));
    const seen = new Map();
    r.errs.forEach((e) => { const k = e.type + e.msg; if (!seen.has(k)) seen.set(k, { ...e, n: 0 }); seen.get(k).n++; });
    [...seen.values()].forEach((e) => console.log(`[${e.step}] x${e.n} ${e.type}: ${e.msg}`));
    if (!seen.size) console.log('no console errors');
  }
  await browser.close();
})();
