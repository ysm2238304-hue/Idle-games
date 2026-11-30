// V344：十章主城「點擊移動」全點對實測（真實 TownScene，逐幀驅動 update，不需等即時）。
// 每章：出生點→各互動點、各互動點↔各互動點，記錄是否抵達、卡住、繞路比。--legacy 會關掉 A*（對照舊版直線硬走）。
// 用法：node tools/qa/townnav_live.js <S> <BASE> <seedgear.json> [章節,章節…] [--legacy]
const { boot } = require('./lib.js');
const fs = require('fs');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const legacy = process.argv.includes('--legacy');
const [S, BASE, SEEDF, CHS] = args;
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const chapters = CHS ? CHS.split(',').map((x) => (x === 'plaza' ? 'plaza' : Number(x))) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];   // 'plaza'＝王都廣場
  const lines = []; let anyFail = false; let totals = { n: 0, ok: 0 };
  for (const ch of chapters) {
    const isPlaza = ch === 'plaza';
    const { b, p, errs } = await boot({ S, BASE, plaza: isPlaza, seed: { ...seed, stage: isPlaza ? 12 : (ch - 1) * 10 + 1, maxStageReached: isPlaza ? 100 : ch * 10 }, startBattle: false, waitAfterStart: 6000, viewport: { width: 1600, height: 1000 } });
    await p.waitForTimeout(2000);
    const r = await p.evaluate(({ legacy }) => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      if (!sc || !sc.hero) return { err: 'no TownScene' };
      if (legacy) sc.nav = null;
      const td = sc.townData;
      const fired = []; sc.executeInteraction = (o) => { fired.push(o.id); };
      const targets = [{ id: 'spawn', x: td.spawn.x, y: td.spawn.y }, ...sc.interactables.filter((i) => !String(i.id).startsWith('patrol_')).map((i) => ({ id: i.id, x: i.x, y: i.y + 38, obj: i }))];
      const fails = []; let n = 0, ok = 0, detours = [];
      let T = 0;
      const place = (x, y) => { sc.hero.x = x; sc.hero.y = y; sc.moveTarget = null; };
      // 起點＝玩家實際會站的位置：先從出生點走過去，取系統算出的終點（站不住的互動點會被吸附到最近可站處）
      const standAt = {};
      for (const t of targets) {
        place(td.spawn.x, td.spawn.y);
        if (!sc._heroCanStand(td.spawn.x, td.spawn.y)) { const q = sc._pushOutOfObstacles(td.spawn.x, td.spawn.y, 22); place(q.x, q.y); }
        sc._setMoveTarget(t.x, t.y, null);
        standAt[t.id] = sc.moveTarget ? { x: sc.moveTarget.x, y: sc.moveTarget.y } : { x: t.x, y: t.y };
      }
      for (let i = 0; i < targets.length; i++) {
        for (let j = 0; j < targets.length; j++) {
          if (i === j || targets[j].id === 'spawn') continue;
          const s0 = targets[i];
          place(standAt[s0.id].x, standAt[s0.id].y);
          const startX = sc.hero.x, startY = sc.hero.y;
          fired.length = 0;
          sc._setMoveTarget(targets[j].x, targets[j].y, targets[j].obj || null);
          const destX = sc.moveTarget ? sc.moveTarget.x : targets[j].x, destY = sc.moveTarget ? sc.moveTarget.y : targets[j].y;
          let frames = 0, walked = 0, lx = sc.hero.x, ly = sc.hero.y; const tr = [];
          while (frames < (td.mapWidth > 6000 ? 4500 : 1500) && sc.moveTarget) {   // 廣場 8192 寬：最遠一對要走約 11000px
            T += 16.7; sc.update(T, 16.7); frames++;
            if (frames % 150 === 0) tr.push([frames, Math.round(sc.hero.x), Math.round(sc.hero.y), sc.moveTarget ? (sc.moveTarget.path ? sc.moveTarget.path.length : -1) : null, sc.moveTarget ? sc.moveTarget.replans : null]);
            walked += Math.hypot(sc.hero.x - lx, sc.hero.y - ly); lx = sc.hero.x; ly = sc.hero.y;
          }
          n++;
          const arrivedDist = Math.hypot(sc.hero.x - destX, sc.hero.y - destY);
          const good = !sc.moveTarget && (targets[j].obj ? fired.includes(targets[j].id) : arrivedDist <= 24);
          // 「到達」＝觸發了互動；且停下的位置離互動點不能太遠（吸附太遠等於沒到）
          const farFromObj = targets[j].obj ? Math.hypot(sc.hero.x - targets[j].obj.x, sc.hero.y - targets[j].obj.y) : 0;
          const reallyOk = good && (!targets[j].obj || farFromObj <= Math.max(220, targets[j].obj.radius + 60));
          if (reallyOk) { ok++; const straight = Math.hypot(destX - startX, destY - startY) || 1; detours.push(walked / straight); }
          else fails.push({ from: s0.id, to: targets[j].id, frames, trace: tr.slice(0, 6), start: [Math.round(startX), Math.round(startY)], dest: [Math.round(destX), Math.round(destY)], left: !!sc.moveTarget, block: { walkUp: sc._isWalkable(sc.hero.x, sc.hero.y - 6, 20), obsUp: sc._isBlockedByObstacle(sc.hero.x, sc.hero.y - 6, 22), near: (sc.obstacles || []).filter((o) => Math.hypot(o.x - sc.hero.x, o.y - sc.hero.y) < 160).map((o) => [Math.round(o.x), Math.round(o.y), o.radius]), rects: (sc.rectObstacles || []).filter((r) => sc.hero.x > r.x1 - 90 && sc.hero.x < r.x2 + 90 && sc.hero.y > r.y1 - 90 && sc.hero.y < r.y2 + 90).map((r) => [Math.round(r.x1), Math.round(r.y1), Math.round(r.x2), Math.round(r.y2)]) }, arrivedDist: Math.round(arrivedDist), farFromObj: Math.round(farFromObj), fired: fired.slice() });
        }
      }
      detours.sort((a, b) => a - b);
      return { ch: td.chapterIdx + 1, name: td.name, interactables: sc.interactables.length, n, ok, fails: fails.slice(0, 6), failCount: fails.length, detourAvg: detours.length ? +(detours.reduce((a, b) => a + b, 0) / detours.length).toFixed(2) : 0, detourP95: detours.length ? +detours[Math.floor(detours.length * 0.95)].toFixed(2) : 0, nav: !!sc.nav };
    }, { legacy });
    if (r.err) { lines.push(`FAIL 第 ${ch} 章：${r.err}`); anyFail = true; await b.close(); continue; }
    totals.n += r.n; totals.ok += r.ok;
    const rate = ((r.ok / r.n) * 100).toFixed(1);
    const pass = r.failCount === 0 && errs.length === 0;
    if (!pass) anyFail = true;
    lines.push(`${pass ? 'ok  ' : 'FAIL'} 第 ${ch} 章 ${r.name}：${r.ok}/${r.n} 成功（${rate}%）互動點 ${r.interactables}、繞路比 平均 ${r.detourAvg}／P95 ${r.detourP95}、nav=${r.nav}、錯誤 ${errs.length}` + (r.failCount ? `\n     失敗樣本：${JSON.stringify(r.fails)}` : ''));
    await b.close();
  }
  lines.push(`總計 ${totals.ok}/${totals.n}（${((totals.ok / totals.n) * 100).toFixed(1)}%）${legacy ? '〔舊版直線模式〕' : ''}`);
  console.log(lines.join('\n'));
  console.log(anyFail ? '有失敗項目' : '全部通過');
})();
