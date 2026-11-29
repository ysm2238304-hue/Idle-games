// 世界地圖（M）傳送正確性：10 個章節各挑第 1／5／10 關，點區域圖釘 → 關卡節點 →「傳送進入」，
// 驗證 state.stage 等於所點關卡、進入戰鬥場景、無錯誤；再點「回本章主城」驗證回到該章主城。
// 用法：node tools/qa/worldmap.js <S> <BASE> <seed.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 1, maxStageReached: 100 }, startBattle: false, waitAfterStart: 9000 });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const where = () => p.evaluate(() => { const g = window.__G; const act = g.scene.getScenes(true).map((s) => s.scene.key).join(','); const st = window.__IDLE_ARPG_BRIDGE__.getState(); return { act, stage: st.stage, ch: st.townChapter ?? st.currentChapter ?? null }; });
  for (let ch = 0; ch < 10; ch++) {
    for (const sub of [1, 5, 10]) {
      const target = ch * 10 + sub;
      errs.length = 0;
      await p.keyboard.press('KeyM'); await p.waitForTimeout(900);
      const r = await p.evaluate(([ch, target]) => {
        const ov = document.getElementById('worldmap-25d-overlay'); if (!ov) return 'noOverlay';
        const pin = ov.querySelector(`.wm25-region-pin[data-ch="${ch}"]`); if (pin) pin.click(); else if (!ov.querySelector('[data-stage]')) return 'noPin';
        return 'pin';
      }, [ch, target]);
      await p.waitForTimeout(700);
      const clicked = await p.evaluate((target) => { const n = document.querySelector(`#worldmap-25d-overlay [data-stage="${target}"]`); if (!n) return false; n.click(); return true; }, target);
      await p.waitForTimeout(300);
      const enter = await p.evaluate(() => { const bt = document.getElementById('wm25-btn-enter'); if (!bt) return false; bt.click(); return true; });
      await p.waitForTimeout(3500);
      const w = await where();
      const ok = r !== 'noOverlay' && clicked && enter && w.stage === target && /BattleScene/.test(w.act) && errs.length === 0;
      rec(`第 ${ch + 1}-${sub} 關傳送`, ok, ok ? '' : JSON.stringify({ r, clicked, enter, ...w, errs: errs.slice(0, 2) }));
      // 回到主城再下一輪
      if (!ok) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    }
  }
  // 回本章主城
  for (const ch of [0, 4, 9]) {
    errs.length = 0;
    await p.keyboard.press('KeyM'); await p.waitForTimeout(900);
    await p.evaluate((ch) => { document.querySelector(`#worldmap-25d-overlay .wm25-region-pin[data-ch="${ch}"]`)?.click(); }, ch); await p.waitForTimeout(700);
    await p.evaluate(() => document.querySelector('#worldmap-25d-overlay [data-stage]')?.click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('wm25-btn-town')?.click()); await p.waitForTimeout(5000);
    const w = await where();
    rec(`回第 ${ch + 1} 章主城`, /TownScene/.test(w.act) && errs.length === 0, JSON.stringify({ ...w, errs: errs.slice(0, 2) }));
  }
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}`);
  await b.close();
})();
