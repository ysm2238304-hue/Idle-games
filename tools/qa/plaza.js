// 王都廣場端到端實測（真實瀏覽器）：
//  1. 開機直接落在廣場（town_plaza）、出生點、33 個互動點、2 位巡邏、方向動畫已註冊
//  2. 地面圖塊串流：出生點附近的圖塊已載入；傳送到四個角落與中央後，英雄腳下的圖塊都會載入；縮到最小（0.4）不爆量；總圖塊數受上限約束
//  3. 十道章節門：逐一觸發 enter_chapter → 進入對應章節主城；再用傳送陣視窗的「王都廣場」按鈕回到廣場
//  4. G 鍵：廣場 → 戰鬥 → 廣場
// 用法：node tools/qa/plaza.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, plaza: true, seed: { ...seed, stage: 12, maxStageReached: 25 }, startBattle: false, waitAfterStart: 9000, viewport: { width: 1600, height: 1000 } });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const town = () => p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return sc ? { id: sc.townData.id, ch: sc.townData.chapterIdx, name: sc.townData.name, hero: [Math.round(sc.hero?.x || 0), Math.round(sc.hero?.y || 0)] } : null; });

  // 1
  await p.waitForTimeout(2500);
  const t0 = await town();
  check('開機落在王都廣場', t0?.id === 'town_plaza' && t0.ch === 10, JSON.stringify(t0));
  const s1 = await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); return { n: sc.interactables.length, patrols: sc.patrolActors.length, layout: sc._layoutMode, anims: ['plaza_npc_warden_walk_side', 'plaza_npc_warden_walk_front', 'plaza_npc_warden_walk_back', 'plaza_npc_herald_idle_side', 'plaza_npc_steward_idle'].map((k) => sc.anims.exists(k)), gates: sc.interactables.filter((i) => String(i.id).startsWith('gate_')).length, locked: sc.interactables.filter((i) => i.locked).map((i) => i.id), guards: sc.interactables.filter((i) => i.action === 'enter_chapter' && !String(i.id).startsWith('gate_')).map((i) => [i.id, i.data.chapterIdx, !!i.data.locked]) }; });
  check('互動點 33（含 10 位章節門守衛）、巡邏 2、版面模式', s1.n === 33 && s1.patrols === 2 && s1.layout, JSON.stringify(s1));
  check('方向動畫已註冊', s1.anims.every(Boolean), s1.anims.join(','));
  check('十道章節門；進度第 3 章 → 第 4～10 章是暗門', s1.gates === 10 && s1.locked.length === 7, s1.locked.join(','));
  check('10 位章節門守衛：名字不重複、章節對、第 4～10 章標記為未解鎖', s1.guards.length === 10 && new Set(s1.guards.map((g) => g[0])).size === 10 && s1.guards.every((g) => g[2] === (g[1] >= 3)), JSON.stringify(s1.guards.map((g) => g.join(':'))));

  // 2 圖塊串流
  const tiles = () => p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); return sc._tileGround.stats(); });
  const st0 = await tiles();
  check('出生點附近圖塊已載入（≥ 6 塊）', st0.ready >= 6, JSON.stringify(st0));
  const spots = [[300, 300], [7900, 300], [300, 4800], [7900, 4800], [4096, 2500]];
  for (const [x, y] of spots) {
    await p.evaluate(([x, y]) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(x, y); sc.cameras.main.centerOn(x, y); }, [x, y]);
    await p.waitForTimeout(2200);
    const under = await p.evaluate(([x, y]) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const c = Math.floor(x / 1024), r = Math.floor(y / 1024); const t = sc._tileGround.tiles.get(`${c},${r}`); return { has: !!t, state: t?.state, stats: sc._tileGround.stats(), tex: sc.textures.getTextureKeys().filter((k) => k.startsWith('plaza_tile_')).length }; }, [x, y]);
    check(`傳送到 (${x},${y})：腳下圖塊載入完成`, under.has && under.state === 'ready', JSON.stringify(under));
  }
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.cameraZoom.setTargetZoom(0.4); });
  await p.waitForTimeout(3000);
  const stz = await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); return { st: sc._tileGround.stats(), zoom: +sc.cameras.main.zoom.toFixed(3), tex: sc.textures.getTextureKeys().filter((k) => k.startsWith('plaza_tile_')).length }; });
  check('縮到 0.4：鏡頭看得到的圖塊都有載入、貼圖總數受控（≤ 40）', stz.tex <= 40 && stz.st.ready >= 6 && Math.abs(stz.zoom - 0.4) < 0.02, JSON.stringify(stz));
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); sc.cameraZoom.setTargetZoom(0.88); sc.hero.setPosition(4096, 4482); });
  await p.waitForTimeout(1500);

  // 3 章節門
  for (let i = 1; i <= 10; i++) {
    await p.evaluate((i) => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.callbacks.onTownAction('enter_chapter', { chapterIdx: i - 1 }); }, i);
    await p.waitForTimeout(5500);
    const t = await town();
    check(`章節門 ${i} → 第 ${i} 章主城`, t?.ch === i - 1 && t.id !== 'town_plaza', JSON.stringify(t));
    // 回廣場：傳送陣視窗的「王都廣場」按鈕
    await p.evaluate(() => document.getElementById('btn-top-waypoint')?.click());
    await p.waitForTimeout(700);
    const clicked = await p.evaluate(() => { const bt = document.querySelector('button[data-wp-ch="10"]'); if (!bt || bt.disabled) return false; bt.click(); return true; });
    await p.waitForTimeout(5500);
    const back = await town();
    check(`第 ${i} 章 → 傳送陣視窗「王都廣場」→ 回廣場`, clicked && back?.id === 'town_plaza', JSON.stringify(back));
    if (!clicked || back?.id !== 'town_plaza') break;
  }

  // 3b 章節門守衛：點守衛也進該章
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); sc.executeInteraction(sc.interactables.find((i) => i.id === 'enter_chapter_熔爐衛兵')); });
  await p.waitForTimeout(5500);
  const tg = await town();
  check('點「熔爐衛兵」→ 第 4 章主城', tg?.ch === 3 && tg.id !== 'town_plaza', JSON.stringify(tg));
  await p.evaluate(() => document.getElementById('btn-top-waypoint')?.click()); await p.waitForTimeout(700);
  await p.evaluate(() => { const bt = document.querySelector('button[data-wp-ch="10"]'); if (bt && !bt.disabled) bt.click(); });
  await p.waitForTimeout(5500);

  // 4 G 鍵
  await p.keyboard.press('KeyG');
  let inBattle = false;
  for (let i = 0; i < 16 && !inBattle; i++) { await p.waitForTimeout(500); inBattle = await p.evaluate(() => window.__G.scene.getScenes(true).some((s) => s.scene.key === 'BattleScene')); }   // 最多等 8 秒
  check('G：廣場 → 戰鬥', inBattle);
  await p.keyboard.press('KeyG');
  let t4 = null;
  for (let i = 0; i < 20 && t4?.id !== 'town_plaza'; i++) { await p.waitForTimeout(500); t4 = await town(); }   // 最多等 10 秒
  check('G：戰鬥 → 廣場', t4?.id === 'town_plaza', JSON.stringify(t4));

  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
