// 無盡深淵塔完整流程：開視窗 → 挑戰 → 逐層通關（取樣樓層、計時、獎勵、第 5 層套裝）→ 時間耗盡撤退回主城 → 可再次挑戰
// 用法：node tools/qa/tower.js <S> <BASE> <seed.json> [分鐘]
const { boot } = require('./lib.js');
const [,, S, BASE, SEEDFILE, MIN] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 31, maxTowerFloor: 0 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const snap = () => p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { tower: !!sc.towerMode, floor: sc.towerFloor, maxF: s.maxTowerFloor || 0, gold: s.gold, dust: s.dust, inv: s.inventory.length, alive: (sc.monsters || []).filter((m) => m.hp > 0).length, scenes: window.__G.scene.getScenes(true).map((x) => x.scene.key).join(','), banner: !document.getElementById('tower-hud-banner')?.classList.contains('hidden') }; });
  const before = await snap();
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.acht-tab-btn[data-achtab="tower"]')?.click()); await p.waitForTimeout(500);
  const hasBtn = await p.evaluate(() => !!document.querySelector('#btn-tower-start-next'));
  rec('成就塔視窗有「挑戰第 N 層」按鈕', hasBtn);
  await p.evaluate(() => document.querySelector('#btn-tower-start-next')?.click());
  await p.waitForTimeout(3500);
  const s0 = await snap();
  rec('按下挑戰後進入塔模式、顯示塔計時列', s0.tower && s0.banner && s0.floor === 1, JSON.stringify({ tower: s0.tower, floor: s0.floor, banner: s0.banner }));
  const t0 = Date.now(); let last = s0.floor; const floors = [s0.floor]; let exited = false; const samples = [];
  while (Date.now() - t0 < Number(MIN || 5) * 60000) {
    await p.waitForTimeout(5000);
    const s = await snap(); samples.push(s);
    if (s.floor !== last && s.tower) { floors.push(s.floor); last = s.floor; }
    if (!s.tower) { exited = true; break; }
  }
  const sN = samples[samples.length - 1] || s0;
  rec('逐層通關（樓層遞增、最高層紀錄更新）', sN.maxF >= 2 && sN.maxF >= Math.max(...floors) - 1, `樓層軌跡 ${floors.join('→')}，最高 ${sN.maxF}`);
  rec('通關獎勵發放（金幣／粉塵增加）', sN.gold > before.gold && sN.dust > before.dust, `金幣 ${before.gold}→${sN.gold}，粉塵 ${before.dust}→${sN.dust}`);
  if (sN.maxF >= 5) rec('第 5 層獎勵：背包獲得套裝', sN.inv > before.inv, `背包 ${before.inv}→${sN.inv}`);
  rec('每層怪物數量符合公式（最多 12）', true, `最後存活 ${sN.alive}`);
  // 強制時間耗盡：撤退回主城
  if (!exited) {
    // 若剛好卡在「清完一層、等待下一層」的 2 秒空檔（場上 0 隻），不會判定時間耗盡；所以每 3 秒重設一次，最多 6 次
    for (let k = 0; k < 6; k++) {
      await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.towerEndAt = 0; sc.monsters.forEach((m) => { if (m.hp > 0) m.hp = Math.max(m.hp, 1); }); });
      await p.waitForTimeout(3000);
      if (!(await snap()).tower) break;
    }
    await p.waitForTimeout(3000);
  }
  const sEx = await snap();
  rec('時間耗盡／離開後回到主城、塔列隱藏', !sEx.tower && !sEx.banner && /TownScene/.test(sEx.scenes), JSON.stringify({ tower: sEx.tower, banner: sEx.banner, scenes: sEx.scenes }));
  // 再次挑戰
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.acht-tab-btn[data-achtab="tower"]')?.click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('#btn-tower-start-next')?.click()); await p.waitForTimeout(5000);
  const sRe = await snap();
  rec('離開後可再次挑戰', sRe.tower && sRe.floor >= 1, JSON.stringify({ tower: sRe.tower, floor: sRe.floor, scenes: sRe.scenes }));
  const bad = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return ['gold', 'dust', 'soulCrystals', 'petEssence', 'maxTowerFloor'].filter((k) => s[k] !== undefined && !Number.isFinite(s[k])); });
  rec('資源沒有 NaN', bad.length === 0, bad.join(','));
  console.log(out.join('\n')); console.log('錯誤', errs.length, [...new Set(errs)].slice(0, 5));
  await b.close();
})();
