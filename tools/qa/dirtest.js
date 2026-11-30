const { chromium } = require('playwright');
const [,, S, BASE] = process.argv;
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !IGNORE.test(t)) errs.push(m.type() + ' ' + t.slice(0, 200)); });
  p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-70)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  await p.addInitScript(() => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify({ classId: 'warrior', level: 40, gold: 1e6, stage: 11, maxStageReached: 100, nickname: 'DirTest', characterCreated: true, lastSavedAt: Date.now() })); } } catch (e) {} });
  await p.goto(BASE + '/index.html?plaza=0', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(500);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(9000);
  const info = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('TownScene');
    const keys = ['ch2_npc_guard_walk_side', 'ch2_npc_guard_walk_front', 'ch2_npc_guard_walk_back', 'ch2_npc_guard_idle_side', 'ch2_npc_miner_walk_side', 'ch2_npc_smith_walk_side', 'ch2_npc_smith_idle_side', 'ch2_npc_smith_walk_front', 'ch2_npc_market_walk_side'];
    return { chap: sc.townData.chapterIdx + 1, anims: Object.fromEntries(keys.map((k) => [k, sc.anims.exists(k)])), dirTex: sc.textures.exists('town_npc_dir_atlas_' + sc.townData.atlasKey.replace('town_atlas_', '')) };
  });
  console.log(JSON.stringify(info));
  // 取樣：巡邏與設施 NPC 的位移向量 vs 動畫與翻轉
  await p.evaluate(() => { const sc = window.__G.scene.getScene('TownScene'); sc.hero.setPosition(60, 60); });
  const res = await p.evaluate(async () => {
    const sc = window.__G.scene.getScene('TownScene');
    const act = [];
    sc.patrolActors.forEach((a) => act.push({ sp: a.spr, frame: a.frame, kind: 'patrol' }));
    sc.livingNpcs.agents.forEach((a) => act.push({ sp: a.sprite, frame: a.frame, kind: 'npc' }));
    const st = act.map((a) => ({ last: { x: a.sp.x, y: a.sp.y }, tot: 0, ok: 0, bad: [], seen: {} }));
    const t0 = performance.now();
    while (performance.now() - t0 < 25000) {
      await new Promise((r) => requestAnimationFrame(r));
      act.forEach((a, i) => {
        const s = st[i]; const dx = a.sp.x - s.last.x, dy = a.sp.y - s.last.y; s.last = { x: a.sp.x, y: a.sp.y };
        if (Math.hypot(dx, dy) < 0.15) return;
        const key = a.sp.anims?.currentAnim?.key || ''; s.seen[key] = (s.seen[key] || 0) + 1; s.tot++;
        const hasDir = sc.anims.exists(`${a.frame}_walk_side`);
        if (!hasDir) { if (key === `${a.frame}_walk`) s.ok++; else s.bad.push('legacy:' + key); return; }
        const side = Math.abs(dx) >= Math.abs(dy) * 0.8;
        const want = side ? `${a.frame}_walk_side` : (dy > 0 ? `${a.frame}_walk_front` : `${a.frame}_walk_back`);
        const fallbackOk = !sc.anims.exists(want) && key === `${a.frame}_walk`;
        const flipOk = !sc.anims.exists(want) || !side || a.sp.flipX === (dx < 0);
        if ((key === want || fallbackOk) && flipOk) s.ok++; else if (s.bad.length < 3) s.bad.push(`${key} flip=${a.sp.flipX} dx=${dx.toFixed(2)} dy=${dy.toFixed(2)} want=${want}`);
      });
    }
    return act.map((a, i) => ({ frame: a.frame, kind: a.kind, moved: st[i].tot, ok: st[i].ok, bad: st[i].bad, seen: st[i].seen }));
  });
  res.filter((r) => r.moved > 0).forEach((r) => console.log(r.kind.padEnd(6), r.frame.padEnd(18), `moved=${r.moved} ok=${r.ok}`, JSON.stringify(r.seen), r.bad.length ? 'BAD ' + JSON.stringify(r.bad) : ''));
  await p.screenshot({ path: S + '/dirtest.png' });
  console.log('errors', errs.length, errs.slice(0, 5));
  await browser.close();
})();
