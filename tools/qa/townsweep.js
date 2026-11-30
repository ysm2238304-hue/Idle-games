// 主城設施互動掃描：每章進入主城，對場景裡每個可互動設施（interactables）觸發 onTownAction，
// 檢查彈窗開啟是否拋錯、資源是否 404。用法：node tools/qa/townsweep.js <S> <BASE> <seed.json> [章節,章節…]
const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, CHS] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const chapters = (CHS || '1,2,3,4,5,6,7,8,9,10').split(',').map((x) => (x === 'plaza' ? 'plaza' : Number(x)));   // 'plaza'＝王都廣場（不加 ?plaza=0）
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
const SKIP = /^(exit|leave|enter_battle|portal_go|enter_chapter)/;   // enter_chapter（廣場章節門）會換場景，另由 plaza.js 測試
(async () => {
  const browser = await chromium.launch();
  let total = 0, bad = 0;
  for (const ch of chapters) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    let errs = [];
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 180)));
    p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d/.test(t)) errs.push('console ' + t.slice(0, 180)); });
    p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-90)); });
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
    const seed = { ...base, stage: ch === 'plaza' ? 12 : (ch - 1) * 10 + 1, lastSavedAt: Date.now() };
    await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seed]);
    await p.goto(BASE + '/index.html' + (ch === 'plaza' ? '' : '?plaza=0'), { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(500);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(9000);
    const list = await p.evaluate(() => {
      const sc = window.__G.scene.getScene('TownScene');
      return sc ? sc.interactables.map((it, i) => ({ i, id: it.id, action: it.action })) : null;
    });
    if (!list) { console.log(`ch${ch}: 不在主城`); bad++; await ctx.close(); continue; }
    const results = [];
    for (const it of list) {
      if (!it.action || SKIP.test(it.action)) continue;
      errs = [];
      await p.evaluate((i) => {
        const sc = window.__G.scene.getScene('TownScene');
        const x = sc.interactables[i];
        sc.callbacks.onTownAction(x.action, x.data);
      }, it.i).catch((e) => errs.push('evalFail ' + e.message.slice(0, 120)));
      await p.waitForTimeout(1300);
      const info = await p.evaluate(() => ({ modal: !![...document.querySelectorAll('.town-facility-modal, .modal-overlay, [id*="modal"]')].find((e) => e.offsetParent !== null && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 200) }));
      await p.keyboard.press('Escape'); await p.waitForTimeout(250); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
      total++;
      const ok = errs.length === 0;
      if (!ok) bad++;
      results.push(`${ok ? 'ok  ' : 'FAIL'} ${it.action}${ok ? '' : '\n        ' + [...new Set(errs)].slice(0, 3).join('\n        ')}`);
    }
    console.log(`== ch${ch}（${list.length} 個設施，已測 ${results.length}）`);
    results.filter((r) => r.startsWith('FAIL')).forEach((r) => console.log('  ' + r));
    if (!results.some((r) => r.startsWith('FAIL'))) console.log('  全部 ok：' + [...new Set(results.map((r) => r.slice(5)))].join(', '));
    await ctx.close();
  }
  console.log(`\n共 ${total} 次互動，失敗 ${bad}`);
  await browser.close();
})();
