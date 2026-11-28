const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, MODE] = process.argv; // MODE: offline | ui
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => {
    let _P;
    Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } });
  });
  const seedObj = { ...seed, lastSavedAt: Date.now() - 3 * 3600 * 1000 };
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seedObj]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(600);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(8000);
  const R = {};
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { gold: s.gold, dust: s.dust, ess: s.petEssence, prot: s.protectStones, pets: s.pets.map((x) => x.upgradeLevel || 0), inv: s.inventory.length, exp: s.exp, level: s.level, last: s.lastSavedAt }; });

  // A 離線收益
  R.offlineModalVisible = await p.evaluate(() => !document.getElementById('modal-offline')?.classList.contains('hidden'));
  R.offlineText = await p.evaluate(() => (document.getElementById('offline-summary')?.innerText || '').replace(/\s+/g, ' ').slice(0, 120));
  const before = await st();
  if (R.offlineModalVisible) { await p.click('#btn-claim-offline', { force: true }); await p.waitForTimeout(600); }
  const after = await st();
  R.offlineGoldDelta = after.gold - before.gold;

  // B 寵物強化（透過 UI 按鈕）
  await p.evaluate(() => { document.querySelectorAll('.tab-panel').forEach((e) => e.classList.remove('active')); document.getElementById('tab-pets')?.classList.add('active'); });
  await p.waitForTimeout(500);
  const s0 = await st();
  const nBtn = await p.evaluate(() => document.querySelectorAll('[data-enh-pet]').length);
  R.petButtons = nBtn;
  const e0 = errs.length;
  await p.evaluate(() => document.querySelector('[data-enh-pet="p_a"]')?.click());
  await p.waitForTimeout(500);
  const s1 = await st();
  R.petEnhanceNewErrors = errs.slice(e0);
  R.petEnhance = { goldSpent: s0.gold - s1.gold, essSpent: s0.ess - s1.ess, lvBefore: s0.pets[0], lvAfter: s1.pets[0] };
  // +7 寵物勾保護石
  await p.evaluate(() => { const c = document.querySelector('.chk-pet-protect'); if (c) c.checked = true; });
  const s2a = await st();
  const e1 = errs.length;
  await p.evaluate(() => document.querySelector('[data-enh-pet="p_b"]')?.click());
  await p.waitForTimeout(500);
  const s2b = await st();
  R.petEnhanceProtect = { goldSpent: s2a.gold - s2b.gold, essSpent: s2a.ess - s2b.ess, protUsed: s2a.prot - s2b.prot, lvBefore: s2a.pets[1], lvAfter: s2b.pets[1], errs: errs.slice(e1) };

  // C 背包：檢視套裝裝備、裝備強化
  await p.evaluate(() => { document.querySelectorAll('.tab-panel').forEach((e) => e.classList.remove('active')); document.getElementById('tab-inventory')?.classList.add('active'); });
  const e2 = errs.length;
  R.invCells = await p.evaluate(() => document.querySelectorAll('#inventory-grid .inv-cell').length);
  R.setCell = await p.evaluate(() => !!document.querySelector('#inventory-grid .inv-cell.rarity-set'));
  await p.evaluate(() => document.querySelector('#inventory-grid .inv-cell.rarity-set')?.click());
  await p.waitForTimeout(500);
  R.setInspectorShown = await p.evaluate(() => /套裝/.test(document.getElementById('item-inspector')?.innerText || document.body.innerText));
  R.setInspectErrors = errs.slice(e2);
  const g0 = await st();
  await p.evaluate(() => document.getElementById('insp-upgrade')?.click());
  await p.waitForTimeout(500);
  const g1 = await st();
  R.equipEnhance = { goldSpent: g0.gold - g1.gold, dustSpent: g0.dust - g1.dust, errs: errs.slice(e2) };

  // D 法師 arcane_orb（需要在戰鬥中）
  await p.keyboard.press('KeyG');
  await p.waitForTimeout(7000);
  R.arcaneOrb = await p.evaluate(() => {
    try {
      const sc = window.__G.scene.getScene('BattleScene');
      const stt = window.__IDLE_ARPG_BRIDGE__.getStats();
      const alive = sc.monsters.filter((m) => m.hp > 0).length;
      const out = {};
      for (const id of ['arcane_orb', 'void_beam', 'mana_overload', 'icicle_rain']) {
        try { sc.castMageSkill(id, 5, stt, true); out[id] = 'ok'; } catch (e) { out[id] = 'ERR ' + e.message; }
      }
      return { alive, out };
    } catch (e) { return { fail: e.message }; }
  });
  R.errors = errs;
  console.log(JSON.stringify(R, null, 1));
  await browser.close();
})();
