// V344：卡住保險實測：路徑規劃後在英雄前方憑空放一堵牆（導航格不知道），英雄必須在合理時間內放棄而不是無限卡住。
// 用法：node tools/qa/townnav_stuck.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
(async () => {
  const [,, S, BASE, SEEDF] = process.argv;
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 1, maxStageReached: 10 }, startBattle: false, waitAfterStart: 6000, viewport: { width: 1600, height: 1000 } });
  await p.waitForTimeout(2000);
  const r = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const td = sc.townData;
    sc.executeInteraction = () => {};
    const f = td.facilities[0]; let T = 0;
    sc.hero.x = td.spawn.x; sc.hero.y = td.spawn.y; sc.moveTarget = null;
    sc._setMoveTarget(f.x, f.y + 120, null);
    for (let i = 0; i < 25; i++) { T += 16.7; sc.update(T, 16.7); }
    // 在英雄前方憑空放一堵牆（導航格不知道）
    const hx = sc.hero.x, hy = sc.hero.y; const ang = Math.atan2(sc.moveTarget.path[0].y - hy, sc.moveTarget.path[0].x - hx);
    const wx = hx + Math.cos(ang) * 90, wy = hy + Math.sin(ang) * 90;
    sc.rectObstacles.push({ x1: wx - 400, y1: wy - 400, x2: wx + 400, y2: wy + 400 });
    let frames = 0; while (sc.moveTarget && frames < 900) { T += 16.7; sc.update(T, 16.7); frames++; }
    return { cancelled: !sc.moveTarget, frames, hero: [Math.round(sc.hero.x), Math.round(sc.hero.y)] };
  });
  console.log(JSON.stringify(r), 'errs', errs.length);
  console.log(r.cancelled && r.frames < 400 && errs.length === 0 ? 'ok   動態新增障礙：英雄不會無限卡住，約 ' + (r.frames / 60).toFixed(1) + ' 秒內放棄' : 'FAIL 沒有在合理時間內放棄');
  await b.close();
})();
