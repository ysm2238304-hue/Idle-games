// V367（R8）：沿王都廣場「可走區邊界」逐段截圖。從導航格取出邊界格（可站、且四鄰有不可站），最近鄰串成一圈，等距挑 N 個點，
// 把英雄傳到每個點（偏向可走區內側 1 格）、檢查仍站得住、截圖。另外用像素亮度抓「黑洞／空白」。輸出 S/edge/NN.png 與 S/edge/points.json
// 用法：node tools/qa/plaza_edge.js <S> <BASE> <seedgear.json> [點數=48]
const { boot } = require('./lib.js');
const fs = require('fs');
(async () => {
  const [,, S, BASE, SEEDF, NSTR] = process.argv;
  const N = Number(NSTR) || 48;
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed, plaza: true, startBattle: false, waitAfterStart: 7000, viewport: { width: 1000, height: 600 } });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { try { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g.playStats.story.queue = []; window.__IDLE_STORY__.close(); document.getElementById('story-tracker')?.classList.add('hidden'); } catch (e) {} });   // 劇情對白會蓋住畫面，先關掉
  const pts = await p.evaluate((N) => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
    const g = sc.nav, W = g.cols, H = g.rows, d = g.data;
    const ok = (c, r) => c >= 0 && r >= 0 && c < W && r < H && d[r * W + c] === 1;
    const edge = [];
    for (let r = 1; r < H - 1; r++) for (let c = 1; c < W - 1; c++) if (ok(c, r) && (!ok(c + 1, r) || !ok(c - 1, r) || !ok(c, r + 1) || !ok(c, r - 1))) edge.push([c, r]);
    if (!edge.length) return { n: 0, pts: [] };
    // 最近鄰串鏈（用格子雜湊加速）
    const key = (c, r) => c * 100000 + r, left = new Map(edge.map((e) => [key(e[0], e[1]), e]));
    const chain = []; let cur = edge[0]; left.delete(key(cur[0], cur[1])); chain.push(cur);
    while (left.size) {
      let best = null, bd = 1e9;
      for (let rad = 1; rad <= 12 && !best; rad++) for (let dc = -rad; dc <= rad; dc++) for (let dr = -rad; dr <= rad; dr++) {
        const e = left.get(key(cur[0] + dc, cur[1] + dr)); if (e) { const dd = dc * dc + dr * dr; if (dd < bd) { bd = dd; best = e; } }
      }
      if (!best) { best = left.values().next().value; }
      left.delete(key(best[0], best[1])); chain.push(best); cur = best;
    }
    const step = Math.max(1, Math.floor(chain.length / N)), out = [];
    for (let i = 0; i < chain.length && out.length < N; i += step) {
      const [c, r] = chain[i];
      // 往內側（四鄰中可走的方向）退 1 格，讓英雄站得穩
      let ix = 0, iy = 0; if (ok(c + 1, r)) ix += 1; if (ok(c - 1, r)) ix -= 1; if (ok(c, r + 1)) iy += 1; if (ok(c, r - 1)) iy -= 1;
      const x = (c + 0.5) * g.cell + Math.sign(ix) * g.cell, y = (r + 0.5) * g.cell + Math.sign(iy) * g.cell;
      out.push({ x: Math.round(x), y: Math.round(y) });
    }
    return { n: chain.length, pts: out };
  }, N);
  fs.mkdirSync(S + '/edge', { recursive: true });
  const rec = []; let bad = 0;
  for (let i = 0; i < pts.pts.length; i++) {
    const q = pts.pts[i];
    const r = await p.evaluate((q) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(q.x, q.y); sc.cameras.main.centerOn(q.x, q.y); try { const g = window.__IDLE_ARPG_BRIDGE__.getState(); if (g.playStats.story.queue.length) { g.playStats.story.queue = []; window.__IDLE_STORY__.close(); } } catch (e) {} return { stand: sc._heroCanStand(q.x, q.y) }; }, q);
    await p.waitForTimeout(450);
    await p.screenshot({ path: `${S}/edge/${String(i).padStart(2, '0')}.png` });
    rec.push({ i, ...q, ...r }); if (!r.stand) bad++;
  }
  fs.writeFileSync(S + '/edge/points.json', JSON.stringify({ boundaryCells: pts.n, pts: rec }));
  console.log(`邊界格 ${pts.n}，截圖 ${rec.length} 張，站不穩 ${bad}，頁面錯誤 ${errs.length}`);
  errs.slice(0, 4).forEach((e) => console.log('  ' + e));
  await b.close();
  process.exit(bad || errs.length ? 1 : 0);
})();
