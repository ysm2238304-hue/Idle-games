// V367（R8）：王都廣場長時間掛機。英雄每 8 秒隨機走向一個可走格（沿用真實尋路）、每 60 秒開關一個設施視窗，
// 每 15 秒取樣記憶體／FPS／場景物件數／補間數／計時器數／紋理數／圖塊數，結尾比較前後段趨勢，並檢查頁面錯誤與英雄是否一直在可走區內。
// 用法：node tools/qa/plaza_soak.js <S> <BASE> <seedgear.json> <分鐘>
const { boot } = require('./lib.js');
const fs = require('fs');
(async () => {
  const [,, S, BASE, SEEDF, MIN] = process.argv;
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed, plaza: true, startBattle: false, waitAfterStart: 7000 });
  await p.waitForTimeout(2000);
  const sample = () => p.evaluate(() => {
    const g = window.__G, sc = g.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
    const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
    const n = (x) => (x ? x.length : 0);
    return { mem, fps: Math.round(g.loop.actualFps), obj: sc ? sc.children.list.length : -1, tw: g.scene.getScenes(true).reduce((a, s) => a + (s.tweens?.getTweens?.().length ?? 0), 0),
      ti: g.scene.getScenes(true).reduce((a, s) => a + (s.time?._active?.length ?? 0), 0), tex: Object.keys(g.textures.list).length,
      stand: sc && sc.hero ? !!sc._heroCanStand(sc.hero.x, sc.hero.y) : null, dom: document.getElementsByTagName('*').length };
  });
  const walk = () => p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const g = sc.nav; if (!g) return;
    for (let k = 0; k < 40; k++) { const c = Math.floor(Math.random() * g.cols), r = Math.floor(Math.random() * g.rows); if (g.data[r * g.cols + c] === 1) { sc._setMoveTarget((c + 0.5) * g.cell, (r + 0.5) * g.cell); return; } }
  });
  const facility = () => p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
    const o = sc.interactables.filter((x) => /^(modal_|drawer_)/.test(x.action || '') || /bounty|market|alchemy|forge|bag/.test(x.id || ''))[Math.floor(Math.random() * 6)];
    try { if (o) sc.executeInteraction(o); } catch (e) { return String(e).slice(0, 80); }
    return o ? o.id : null;
  });
  const closeAll = () => p.evaluate(() => { document.querySelectorAll('.modal-overlay:not(.hidden), [id^="btn-close"]').forEach((e) => { try { e.click(); } catch (_) {} }); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); try { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); } catch (_) {} });
  const rows = []; const t0 = Date.now(), total = Number(MIN) * 60000; let i = 0, offWalk = 0, fac = [];
  while (Date.now() - t0 < total) {
    if (i % 1 === 0) await walk();
    if (i % 4 === 3) { fac.push(await facility()); await p.waitForTimeout(1200); await closeAll(); }
    await p.waitForTimeout(7000);
    const r = await sample(); if (r.stand === false) offWalk++;
    rows.push({ t: Math.round((Date.now() - t0) / 1000), ...r }); i++;
    await p.waitForTimeout(1000);
  }
  rows.filter((_, k) => k % 3 === 0).forEach((r) => console.log(`${String(r.t).padStart(5)}s mem=${r.mem}MB fps=${r.fps} obj=${r.obj} tweens=${r.tw} timers=${r.ti} tex=${r.tex} dom=${r.dom}`));
  const m = rows.map((r) => r.mem).filter((x) => x != null), q = Math.max(1, Math.floor(m.length / 4));
  const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log(`記憶體：前段 ${avg(m.slice(0, q)).toFixed(0)}MB → 後段 ${avg(m.slice(-q)).toFixed(0)}MB（最大 ${Math.max(...m)}MB）`);
  const o = rows.map((r) => r.obj); console.log(`場景物件數：前段 ${avg(o.slice(0, q)).toFixed(0)} → 後段 ${avg(o.slice(-q)).toFixed(0)}；補間最大 ${Math.max(...rows.map((r) => r.tw))}；計時器最大 ${Math.max(...rows.map((r) => r.ti))}；紋理 ${rows[0].tex} → ${rows[rows.length - 1].tex}；DOM ${rows[0].dom} → ${rows[rows.length - 1].dom}`);
  console.log(`FPS 最低 ${Math.min(...rows.map((r) => r.fps))} 平均 ${Math.round(avg(rows.map((r) => r.fps)))}（無頭軟體算圖，看趨勢）；站在不可走區的取樣 ${offWalk} 次；開過設施 ${fac.filter(Boolean).length} 次`);
  console.log('errors', errs.length); errs.slice(0, 6).forEach((e) => console.log('  ' + e));
  await b.close(); process.exit(errs.length || offWalk ? 1 : 0);
})();
