// 主城設施彈窗內「每個按鈕都按一次」：對每個設施開啟彈窗，逐一點擊彈窗內可用按鈕（最多 30 顆），
// 自動接受確認對話框；檢查 pageerror／console 錯誤／資源 404。跳過會離開主城的按鈕（傳送、出城、關閉）。
// 用法：node tools/qa/townclick.js <S> <BASE> <seed.json> [章節,章節…]   （seed 建議用強裝、資源充足的存檔）
const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, CHS] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const chapters = (CHS || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
const SKIP_ACTION = /^(exit|leave|open_waypoint|hit_dummy)/;
const SKIP_BTN = /關閉|close|✕|×|出城|傳送|進入戰鬥|演武場|前往|星門|btn-portal|wp-/i;
(async () => {
  const browser = await chromium.launch();
  let clicks = 0, bad = 0;
  for (const ch of chapters) {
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
    const seed = { ...base, stage: (ch - 1) * 10 + 1, lastSavedAt: Date.now() };
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seed]);
    await p.goto(BASE + '/index.html?plaza=0', { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(500);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(9000);
    const list = await p.evaluate(() => window.__G.scene.getScene('TownScene')?.interactables.map((it, i) => ({ i, action: it.action })) || null);
    if (!list) { console.log(`ch${ch}: 不在主城`); bad++; await ctx.close(); continue; }
    const summary = [];
    for (const it of list) {
      if (!it.action || SKIP_ACTION.test(it.action) || it.action.startsWith('gimmick')) continue;
      let n = 0; const failures = [];
      for (let k = 0; k < 30; k++) {
        const opened = await p.evaluate((i) => {
          const root = document.getElementById('modal-town-facility');
          const visible = root && !root.classList.contains('hidden') && getComputedStyle(root).display !== 'none' && root.getBoundingClientRect().width > 200;
          if (visible) return true;
          const sc = window.__G.scene.getScene('TownScene'); if (!sc) return false;
          const x = sc.interactables[i]; sc.callbacks.onTownAction(x.action, x.data); return 'reopened';
        }, it.i).catch(() => false);
        if (opened === 'reopened') await p.waitForTimeout(900);
        const btn = await p.evaluate(([k, skipSrc]) => {
          const skip = new RegExp(skipSrc, 'i');
          const root = document.getElementById('modal-town-facility'); if (!root) return null;
          const bs = [...root.querySelectorAll('button:not([disabled]), [role="button"]:not([disabled])')].filter((b) => b.offsetParent !== null && b.getBoundingClientRect().width > 4 && !skip.test((b.textContent || '') + ' ' + (b.id || '') + ' ' + [...b.attributes].map((a) => a.name).join(' ')));
          const b = bs[k]; if (!b) return null;
          b.setAttribute('data-sweep', '1'); return (b.textContent || b.id || b.className || '').trim().slice(0, 24);
        }, [k, SKIP_BTN.source]).catch(() => null);
        if (btn === null) break;
        errs = [];
        await p.evaluate(() => { const b = document.querySelector('[data-sweep="1"]'); if (b) { b.click(); b.removeAttribute('data-sweep'); } }).catch((e) => errs.push('clickFail ' + e.message.slice(0, 100)));
        await p.waitForTimeout(260);
        n++; clicks++;
        if (errs.length) { bad++; failures.push(`「${btn}」→ ${[...new Set(errs)].slice(0, 2).join(' | ')}`); }
      }
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
      summary.push(`${it.action}:${n}${failures.length ? ' ✗' + failures.length : ''}`);
      failures.forEach((f) => console.log(`  FAIL ch${ch} ${it.action} ${f}`));
    }
    console.log(`== ch${ch} 按鈕點擊：${summary.join('  ')}`);
    await ctx.close();
  }
  console.log(`\n共點擊 ${clicks} 次，出錯 ${bad}`);
  await browser.close();
})();
