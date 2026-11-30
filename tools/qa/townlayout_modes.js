// V344：新版／舊版主城切換與退路：版面模式 → 強制舊版重啟（模擬載入失敗的退路）→ 再回版面模式；兩邊都要能進城、互動點齊全、點擊移動正常、無錯誤。
// 用法：node tools/qa/townlayout_modes.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, SEEDF] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const out = []; let bad = false;
  const rec = (n, ok, x = '') => { if (!ok) bad = true; out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  for (const ch of [1, 4]) {
    const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: (ch - 1) * 10 + 1, maxStageReached: ch * 10 }, startBattle: false, waitAfterStart: 7000, viewport: { width: 1400, height: 900 } });
    await p.waitForTimeout(1500);
    const probe = () => p.evaluate(() => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
      if (!sc || !sc.hero) return { err: 'no town' };
      let T = 0; sc.executeInteraction = () => {};
      const target = sc.interactables.find((i) => i.action && i.action.startsWith('drawer_'));
      sc._setMoveTarget(target.x, target.y + 38, target);
      const start = [sc.hero.x, sc.hero.y]; for (let i = 0; i < 1500 && sc.moveTarget; i++) { T += 16.7; sc.update(T, 16.7); }
      const wps = sc.getWaypointList(); const badWp = wps.filter((w) => !sc._heroCanStand(w.x, w.y)).map((w) => w.label);
      return { mode: !!sc._layoutMode, wp: wps.length, badWp, mapW: sc.townData.mapWidth, inter: sc.interactables.length, moved: Math.hypot(sc.hero.x - start[0], sc.hero.y - start[1]) > 50, done: !sc.moveTarget, bg: sc.textures.exists(sc.townData.bgKey) };
    });
    const a = await probe();
    rec(`第 ${ch} 章 版面模式：進城、互動點齊全、點擊移動`, a.mode === true && a.inter >= 10 && a.moved && a.done && a.bg, JSON.stringify(a));
    rec(`第 ${ch} 章 版面模式：城內瞬移清單的落點都站得住`, a.wp >= 6 && a.badWp.length === 0, JSON.stringify({ n: a.wp, bad: a.badWp }));
    await p.evaluate((ch) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.scene.restart({ chapterIdx: ch - 1, callbacks: sc.callbacks, forceLegacy: true }); }, ch);
    await p.waitForTimeout(6000);
    const l = await probe();
    rec(`第 ${ch} 章 強制舊版重啟（載入失敗的退路）：舊版主城可用`, l.mode === false && l.mapW === 4096 && l.inter >= 10 && l.moved && l.done && l.bg, JSON.stringify(l));
    await p.evaluate((ch) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.scene.restart({ chapterIdx: ch - 1, callbacks: sc.callbacks }); }, ch);
    await p.waitForTimeout(6000);
    const a2 = await probe();
    rec(`第 ${ch} 章 再回版面模式`, a2.mode === true && a2.mapW === 3072 && a2.moved && a2.done, JSON.stringify(a2));
    rec(`第 ${ch} 章 全程無錯誤`, errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    await b.close();
  }
  console.log(out.join('\n')); console.log(bad ? '有失敗項目' : '全部通過');
})();
