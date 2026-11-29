// 跨章傳送與出城／回城流程：從第 1 章主城用傳送陣依序傳送到 2～10 章主城（驗證每章主城載入、不拋錯、章節正確），
// 再回到各章用「出城打第 X 關」進戰鬥、按 G 回城，最後進出實戰演武場。用法：node tools/qa/travel.js <S> <BASE> <seed.json>
const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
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
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...base, stage: 1, maxStageReached: 100, lastSavedAt: Date.now() }]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(500);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(9000);
  const where = () => p.evaluate(() => { const g = window.__G; const act = g.scene.getScenes(true).map((s) => s.scene.key).join(','); const t = g.scene.getScene('TownScene'); const st = window.__IDLE_ARPG_BRIDGE__?.getState?.() || {}; return { act, ch: t?.townData ? t.townData.chapterIdx + 1 : null, stage: st.stage }; });
  const out = [];
  const step = async (name, fn, waitMs = 6000) => {
    errs = [];
    try { await fn(); } catch (e) { errs.push('stepFail ' + e.message.slice(0, 120)); }
    await p.waitForTimeout(waitMs);
    const w = await where();
    out.push({ name, ...w, errs: [...new Set(errs)].slice(0, 3) });
  };
  const openWaypoint = () => p.evaluate(() => { const sc = window.__G.scene.getScene('TownScene'); const x = sc.interactables.find((i) => i.action === 'open_waypoint'); sc.callbacks.onTownAction(x.action, x.data); });
  const clickSel = (sel) => p.evaluate((s) => { const b = document.querySelector(s); if (!b) throw new Error('找不到 ' + s); b.click(); }, sel);
  // 1) 逐章傳送
  for (let c = 2; c <= 10; c++) {
    await step(`傳送→第 ${c} 章主城`, async () => { await openWaypoint(); await p.waitForTimeout(900); await clickSel(`[data-wp-ch="${c - 1}"], [data-wp-ch="${c}"]`.split(', ').find(() => true)); }, 7000);
  }
  // 2) 在目前章節：出城打關 → G 回城
  await step('傳送陣：出城打第一個關卡', async () => { await openWaypoint(); await p.waitForTimeout(900); await clickSel('[data-wp-stg]'); }, 6000);
  await step('按 G 返回主城', async () => { await p.keyboard.press('KeyG'); }, 6000);
  await step('按 G 再出城', async () => { await p.keyboard.press('KeyG'); }, 5000);
  await step('按 G 再回城', async () => { await p.keyboard.press('KeyG'); }, 5000);
  // 3) 演武場
  await step('進入實戰演武場', async () => { await p.evaluate(() => { const sc = window.__G.scene.getScene('TownScene'); const x = sc.interactables.find((i) => i.action === 'modal_trainer' || i.action === 'drawer_skills'); sc.callbacks.onTownAction(x.action, x.data); }); await p.waitForTimeout(1000); await clickSel('#btn-enter-arena, [data-action="enter-arena"], [id*="arena"]'); }, 6000);
  await step('離開演武場（G）', async () => { await p.keyboard.press('KeyG'); }, 6000);
  let bad = 0;
  out.forEach((o) => { const flag = o.errs.length ? 'FAIL' : 'ok  '; if (o.errs.length) bad++; console.log(`${flag} ${o.name.padEnd(22)} → scenes=${o.act} 章=${o.ch} 關=${o.stage}${o.errs.length ? '\n       ' + o.errs.join('\n       ') : ''}`); });
  console.log(bad ? `${bad} 步有錯誤` : '全部步驟無錯誤');
  await browser.close();
})();
