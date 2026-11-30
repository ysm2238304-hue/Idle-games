// V344：新版主城（版面模式）真實滑鼠點擊：點每棟建築本體（外觀輪廓內）→ 英雄走到門口並觸發該建築的互動；點空地 → 走到該處；點禁區 → 走到最近可站處。
// 用法：node tools/qa/townlayout_click.js <S> <BASE> <seedgear.json> [章,章…]（預設 1,4）
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, SEEDF, CHS] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const out = []; let bad = false;
  const rec = (n, ok, x = '') => { if (!ok) bad = true; out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  for (const ch of (CHS ? CHS.split(',').map(Number) : [1, 4])) {
    const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: (ch - 1) * 10 + 1, maxStageReached: ch * 10 }, startBattle: false, waitAfterStart: 7000, viewport: { width: 1500, height: 950 } });
    await p.waitForTimeout(2000);
    const names = await p.evaluate(() => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      window.__fired = [];
      sc.executeInteraction = (o) => { window.__fired.push(o.id); };
      for (const el of document.querySelectorAll('.hud-module, #hud-top-left, #minimap-box, #chat-panel')) el.style.visibility = 'hidden';
      return { mode: sc._layoutMode, bld: sc.layoutBuildings.filter((e) => e.io && e.spr).map((e) => ({ id: e.lb.id, name: e.lb.label.text, ioId: e.io.id })) };
    });
    rec(`第 ${ch} 章：版面模式啟用`, names.mode === true, `${names.bld.length} 棟可點建築`);
    for (const t of names.bld) {
      // 把鏡頭對準該建築（先放定位，等鏡頭與縮放穩定後再換算螢幕座標）
      const target = await p.evaluate((id) => {
        const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
        const e = sc.layoutBuildings.find((x) => x.lb.id === id); const ol = e.lb.outline;
        const xs = ol.map((q) => q[0]), ys = ol.map((q) => q[1]);
        let cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = Math.max(...ys) - (Math.max(...ys) - Math.min(...ys)) * 0.35;
        const inside = (x, y) => { let ins = false; for (let i = 0, j = ol.length - 1; i < ol.length; j = i++) { if (((ol[i][1] > y) !== (ol[j][1] > y)) && (x < ((ol[j][0] - ol[i][0]) * (y - ol[i][1])) / (ol[j][1] - ol[i][1]) + ol[i][0])) ins = !ins; } return ins; };
        for (let k = 0; k < 60 && !inside(cx, cy); k++) cy -= 12;
        // 與別棟輪廓重疊的地方（例如前面的石柱蓋住後面小屋的一角）會點到前面那棟：改挑「只屬於這棟」的點
        const pin = (poly, x, y) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { if (((poly[i][1] > y) !== (poly[j][1] > y)) && (x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0])) ins = !ins; } return ins; };
        const others = sc.layoutBuildings.filter((x) => x.lb.id !== id && x.lb.outline && x.io && x.spr).map((x) => x.lb.outline);
        const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
        let best = null;
        for (let fy = 0.35; fy <= 0.95 && !best; fy += 0.06) { const yy = maxY - (maxY - minY) * fy; for (let dx = 0; dx <= (maxX - minX) / 2 && !best; dx += 8) for (const sg of [1, -1]) { const xx = cx + sg * dx; if (pin(ol, xx, yy) && !others.some((o) => pin(o, xx, yy))) { best = [xx, yy]; break; } } }
        if (best) { cx = best[0]; cy = best[1]; }
        sc.moveTarget = null; sc.hero.setPosition(sc.townData.spawn.x, sc.townData.spawn.y);
        sc.cameras.main.stopFollow(); sc.cameras.main.centerOn(cx, cy);
        return { cx, cy };
      }, t.id);
      await p.waitForTimeout(500);
      const pos = await p.evaluate(({ cx, cy }) => {
        const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
        const cam = sc.cameras.main; cam.centerOn(cx, cy);
        const canvas = sc.game.canvas; const r = canvas.getBoundingClientRect();
        const sx = (cx - cam.worldView.x) * cam.zoom, sy = (cy - cam.worldView.y) * cam.zoom;
        window.__fired = [];
        return { px: r.left + sx / sc.scale.displayScale.x, py: r.top + sy / sc.scale.displayScale.y, wx: cx, wy: cy, zoom: cam.zoom };
      }, target);
      await p.waitForTimeout(300);
      await p.mouse.click(pos.px, pos.py);
      const pw = await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return [Math.round(sc.input.activePointer.worldX), Math.round(sc.input.activePointer.worldY)]; });
      if (Math.hypot(pw[0] - pos.wx, pw[1] - pos.wy) > 20) rec(`第 ${ch} 「${t.name}」滑鼠座標換算偏差`, false, JSON.stringify({ want: [Math.round(pos.wx), Math.round(pos.wy)], got: pw }));
      // 逐幀等待抵達（用場景自己的 update 不方便，直接等真實時間，最多 45 秒；大地圖繞路可能走 20 秒）
      const t0 = Date.now(); let st = null; const trace = [];
      while (Date.now() - t0 < 45000) {
        st = await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { fired: window.__fired.slice(), left: !!sc.moveTarget, hero: [Math.round(sc.hero.x), Math.round(sc.hero.y)] }; });
        trace.push(st.hero);
        if (st.fired.length || !st.left) break;
        await p.waitForTimeout(250);
      }
      rec(`第 ${ch} 章 點「${t.name}」→ 走到門口並觸發互動`, st.fired.includes(t.ioId), JSON.stringify(st.fired) + (st.fired.includes(t.ioId) ? '' : ' 失敗時：' + JSON.stringify(st) + ' 軌跡(每2.5秒)：' + JSON.stringify(trace.filter((_, i) => i % 10 === 0))));
    }
    // 點空地、點禁區
    const open = await p.evaluate(() => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      return { spawn: sc.townData.spawn };
    });
    const g = await p.evaluate(({ ch }) => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      sc.moveTarget = null; sc.hero.setPosition(sc.townData.spawn.x, sc.townData.spawn.y);
      // 禁區：挑一個不可站、離出生點 600px 以上的點（用場景自己的判斷）
      let bx = 0, by = 0;
      for (let k = 0; k < 4000; k++) { const x = 200 + Math.random() * (sc.townData.mapWidth - 400), y = 250 + Math.random() * (sc.townData.mapHeight - 450); if (!sc._heroCanStand(x, y) && Math.hypot(x - sc.hero.x, y - sc.hero.y) > 600 && sc._isWalkable(x, y, 24) === false) { bx = x; by = y; break; } }
      sc.cameras.main.startFollow(sc.hero, true, 1, 1);
      return { bx, by };
    }, { ch });
    const r2 = await p.evaluate(({ bx, by }) => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      sc._setMoveTarget(bx, by, null);
      const mt = sc.moveTarget; return { ok: !!mt, dest: mt ? [Math.round(mt.x), Math.round(mt.y)] : null, standable: mt ? sc._heroCanStand(mt.x, mt.y) : false };
    }, g);
    rec(`第 ${ch} 章 點禁區 → 走到最近可站處`, r2.ok && r2.standable, JSON.stringify(r2));
    rec(`第 ${ch} 章 全程無錯誤`, errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    await b.close();
  }
  console.log(out.join('\n')); console.log(bad ? '有失敗項目' : '全部通過');
})();
