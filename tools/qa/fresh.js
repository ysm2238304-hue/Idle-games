// 新角色成長曲線（平衡粗檢）：從 Lv.1／第 1 關開始自動遊玩，期間定時把金幣花在強化視窗的可用升級、技能點花在技能樹，
// 每 20 秒取樣等級／關卡／擊殺／金幣／生命；標出卡關（連續 3 分鐘關卡沒前進）、頻繁死亡、等級停滯。
// 用法：node tools/qa/fresh.js <S> <BASE> <職業> <分鐘> [輸出資料夾]
const { boot } = require('./lib.js');
const [,, S, BASE, CLS, MIN, OUT] = process.argv;
(async () => {
  const seed = { classId: CLS, nickname: 'Fresh' + CLS, characterCreated: true };
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 8000 });
  const snap = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const sc = window.__G.scene.getScene('BattleScene'); const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return { lv: s.level, stage: s.stage, kills: s.kills || 0, gold: s.gold, sp: s.skillPoints || 0, php: Math.round(sc.playerHp), mhp: Math.round(sc.playerMaxHp || t.maxHp), dps: Math.round(t.dps), inv: s.inventory.length, boss: !!(sc.monsters || []).find((m) => m.isBoss && m.hp > 0), scenes: window.__G.scene.getScenes(true).map((x) => x.scene.key).join(',') }; });
  const spend = async () => {
    await p.keyboard.press('KeyU'); await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelectorAll('#v294-win-upgrade button:not([disabled])').forEach((b) => { if (!/關閉|close|×/i.test(b.textContent + b.className)) { for (let i = 0; i < 6; i++) b.click(); } }); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    await p.keyboard.press('KeyK'); await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelectorAll('#v294-win-tree button:not([disabled])').forEach((b) => { if (/升級|\+|學習|投入/.test(b.textContent) && !/關閉|重置/.test(b.textContent)) b.click(); }); });
    await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    // 自動換上更好的裝備（背包裡戰力高於已穿戴者）
    await p.evaluate(async () => { const m = await import(`/src/logic/lootGen.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/)||[])[1]}`); const s = window.__IDLE_ARPG_BRIDGE__.getState(); for (const it of [...s.inventory]) { const cur = s.equipment[it.slot]; if (it.slot && (!cur || m.calcItemPower(it) > m.calcItemPower(cur))) { const i = s.inventory.indexOf(it); s.inventory.splice(i, 1); if (cur) s.inventory.unshift(cur); s.equipment[it.slot] = it; } } window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  };
  const rows = []; const t0 = Date.now(); let lastStage = 1, lastStageT = t0; let stuckFlag = false; let deaths = 0, prevHp = 1;
  while (Date.now() - t0 < Number(MIN) * 60000) {
    await spend();
    for (let k = 0; k < 4; k++) {
      await p.waitForTimeout(5000);
      const hp = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return sc.playerHp; });
      if (hp <= 0 && prevHp > 0) deaths++; prevHp = hp;
    }
    const s = await snap(); rows.push({ t: Math.round((Date.now() - t0) / 1000), ...s });
    if (s.stage > lastStage) { lastStage = s.stage; lastStageT = Date.now(); }
    if (Date.now() - lastStageT > 180000) stuckFlag = true;
  }
  const last = rows[rows.length - 1];
  console.log(`=== ${CLS}（${MIN} 分鐘）`);
  rows.filter((_, i) => i % 3 === 0 || i === rows.length - 1).forEach((r) => console.log(`${String(r.t).padStart(5)}s Lv.${String(r.lv).padStart(3)} 關${String(r.stage).padStart(3)} 擊殺${String(r.kills).padStart(5)} 金${String(r.gold).padStart(8)} 技能點${String(r.sp).padStart(3)} 血${r.php}/${r.mhp} dps=${r.dps} 背包${r.inv}${r.boss ? ' [首領戰]' : ''} ${r.scenes}`));
  console.log(`結果：Lv.${last.lv}、第 ${last.stage} 關、擊殺 ${last.kills}、死亡約 ${deaths} 次、${stuckFlag ? '⚠️ 曾連續 3 分鐘關卡沒前進' : '關卡持續前進'}、錯誤 ${errs.length}`);
  if (errs.length) console.log([...new Set(errs)].slice(0, 5).join('\n'));
  if (OUT) require('fs').writeFileSync(`${OUT}/fresh_${CLS}.json`, JSON.stringify(rows));
  await b.close();
})();
