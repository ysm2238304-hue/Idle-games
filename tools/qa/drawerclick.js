// 快捷鍵視窗內按鈕全點：背包 B／裝備 I／強化 U／技能樹 K／技能 N／轉生 V／寵物 P／成就塔 J／商店 F／設定 O／世界地圖 M，
// 開啟後逐一點擊可用按鈕（技能樹最多 70 顆，其餘 40 顆），自動接受確認；檢查 pageerror／console 錯誤／資源 404／狀態是否出現 NaN。
// 用法：node tools/qa/drawerclick.js <S> <BASE> <seed.json>
const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
const WINS = [
  ['KeyB', '背包', '#v294-win-bag', 150], ['KeyI', '裝備', '#v294-win-gear', 150], ['KeyU', '強化', '#v294-win-upgrade', 150],
  ['KeyK', '技能樹', '#v294-win-tree', 150], ['KeyN', '技能', '#v294-win-skills', 150], ['KeyV', '轉生', '#v294-win-rebirth', 30],
  ['KeyP', '寵物', '#v294-win-pets', 150], ['KeyJ', '成就塔', '#modal-ach-tower', 150], ['KeyF', '商店', '#modal-shop', 150],
  ['KeyO', '設定', '#modal-settings', 150], ['KeyM', '世界地圖', '#worldmap-25d-overlay', 40],
];
const SKIP = '關閉|close|✕|×|btn-close|modal-close';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on('dialog', (d) => d.accept().catch(() => {}));
  let errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 180)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d/.test(t)) errs.push('console ' + t.slice(0, 180)); });
  p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-90)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...base, stage: 91, lastSavedAt: Date.now() }]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(500);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(8000);
  await p.keyboard.press('KeyG'); await p.waitForTimeout(3000);
  const isOpen = (sel) => p.evaluate((s) => { const r = document.querySelector(s); return !!r && getComputedStyle(r).display !== 'none' && r.getBoundingClientRect().width > 200 && !r.classList.contains('hidden'); }, sel);
  let total = 0, bad = 0;
  for (const [key, name, sel, max] of WINS) {
    errs = []; let n = 0; const fails = []; const done = new Set(); let seen = 0;
    for (let k = 0; k < max; k++) {
      if (!(await isOpen(sel))) { await p.keyboard.press(key); await p.waitForTimeout(900); if (!(await isOpen(sel))) break; }
      const label = await p.evaluate(([sel, done, skip]) => {
        const re = new RegExp(skip, 'i');
        const root = document.querySelector(sel); if (!root) return null;
        const sigOf = (b) => (b.id || '') + '|' + (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '|' + JSON.stringify({ ...b.dataset });
        const bs = [...root.querySelectorAll('button:not([disabled]), [role="button"]:not([disabled]), [data-act]:not([disabled])')].filter((b) => b.getBoundingClientRect().width > 4 && !re.test((b.textContent || '') + ' ' + (b.id || '') + ' ' + (b.className || '')));
        const b = bs.find((x) => !done.includes(sigOf(x))); if (!b) return { none: true, total: bs.length };
        b.setAttribute('data-sweep', '1'); return { sig: sigOf(b), label: (b.textContent || b.id || '').trim().replace(/\s+/g, ' ').slice(0, 22) };
      }, [sel, [...done], SKIP]).catch(() => null);
      if (label === null || label.none) { seen = label ? label.total : 0; break; }
      done.add(label.sig);
      const before = errs.length;
      await p.evaluate(() => { const b = document.querySelector('[data-sweep="1"]'); if (b) { b.click(); b.removeAttribute('data-sweep'); } }).catch((e) => errs.push('clickFail ' + e.message.slice(0, 80)));
      await p.waitForTimeout(220);
      n++; total++;
      if (errs.length > before) fails.push(`「${label.label}」→ ${errs.slice(before).slice(0, 2).join(' | ')}`);
    }
    await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const st = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__?.getState?.() || {}; const bad = ['gold', 'dust', 'exp', 'level', 'stage', 'soulCrystals', 'petEssence', 'skillPoints', 'protectStones'].filter((k) => s[k] !== undefined && !Number.isFinite(s[k])); return { bad, sc: window.__G.scene.getScenes(true).map((x) => x.scene.key).join(',') }; });
    if (fails.length || st.bad.length) bad++;
    console.log(`${fails.length || st.bad.length ? 'FAIL' : 'ok  '} ${name}（點擊 ${n}）scenes=${st.sc}${st.bad.length ? ' NaN欄位=' + st.bad.join(',') : ''}`);
    fails.slice(0, 4).forEach((f) => console.log('       ' + f));
  }
  console.log(`\n共點擊 ${total} 次，${bad} 個視窗有問題`);
  await browser.close();
})();
