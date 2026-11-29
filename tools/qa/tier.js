// V331 深淵階級：在 T0 擊破第 100 關首領會解鎖 T1；世界地圖可切換階級；切換後怪物血量與掉落依階級放大；
// 輪迴魂晶隨階級增加；HUD 顯示階級。用法：node tools/qa/tier.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 100, maxStageReached: 100, abyssTier: 0, abyssTierMax: 0 }, startBattle: true });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const sc = window.__G.scene.getScene('BattleScene'); const mm = (sc.monsters || []).filter((m) => m.hp > 0); return { tier: s.abyssTier, max: s.abyssTierMax, stage: s.stage, hp: mm.length ? Math.max(...mm.map((m) => m.maxHp)) : 0, n: mm.length, kills: s.kills, ver: s.saveVersion }; });
  const a0 = await st();
  rec('起始：T0、已解鎖 T0', a0.tier === 0 && a0.max === 0, JSON.stringify(a0));
  // 1) 擊破第 100 關首領解鎖 T1：直接呼叫戰鬥場景的「擊殺」回呼（與真實擊殺同一條程式路徑；真的打 16M 血首領太久）
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.callbacks.onMonsterKilled({ gold: 1, exp: 1, isBoss: true, stage: 100, id: 'boss_demon' }, true); });
  await p.waitForTimeout(800);
  let last = await st(); const unlocked = last.max >= 1;
  rec('在 T0 擊破第 100 關首領後解鎖 T1', unlocked, JSON.stringify(last));
  // 在較低階級擊破第 100 關不會多解鎖（目前階級 < 最高階時不給）
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.abyssTier = 0; });
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.callbacks.onMonsterKilled({ gold: 1, exp: 1, isBoss: true, stage: 100, id: 'boss_demon' }, true); });
  await p.waitForTimeout(500);
  rec('在低於最高階的階級通關第 100 關不會再多解鎖', (await st()).max === 1, JSON.stringify(await st()));
  const logHit = await p.evaluate(() => /解鎖 T1/.test(document.getElementById('floating-log')?.innerText || document.body.innerText));
  rec('戰鬥日誌顯示解鎖訊息', logHit);
  // 2) 世界地圖切換階級
  const hp0 = (await st()).hp;
  await p.keyboard.press('KeyM'); await p.waitForTimeout(900);
  const lbl0 = await p.evaluate(() => document.getElementById('wm25-tier-lbl')?.textContent);
  rec('世界地圖顯示階級（T0/1）', /T0/.test(lbl0 || '') && /1/.test(lbl0 || ''), lbl0);
  await p.evaluate(() => document.getElementById('wm25-tier-plus')?.click()); await p.waitForTimeout(1500);
  const s1 = await st();
  const lbl1 = await p.evaluate(() => document.getElementById('wm25-tier-lbl')?.textContent);
  rec('點「＋」切到 T1，狀態與標籤同步', s1.tier === 1 && /T1/.test(lbl1 || ''), `${JSON.stringify(s1)} ${lbl1}`);
  const plusDisabled = await p.evaluate(() => document.getElementById('wm25-tier-plus')?.disabled);
  rec('已到最高解鎖階級時「＋」停用', plusDisabled === true);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('KeyM').catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(() => { const o = document.getElementById('worldmap-25d-overlay'); if (o && !o.classList.contains('hidden')) document.getElementById('wm25-close')?.click(); });
  await p.waitForTimeout(3500);
  const s2 = await st();
  rec('T1 的怪物血量約為 T0 的 4000 倍', s2.hp > 0 && hp0 > 0 && s2.hp / hp0 > 1500 && s2.hp / hp0 < 12000, `T0 ${hp0} → T1 ${s2.hp}（×${(s2.hp / Math.max(1, hp0)).toFixed(0)}）`);
  const hud = await p.evaluate(() => (document.getElementById('minimap-ch-badge')?.textContent || '') + '|' + (document.getElementById('minimap-zone-name')?.textContent || ''));
  rec('小地圖章節徽章顯示 T1', /T1/.test(hud), hud);
  // 3) 掉落：T1 掉落帶階級標示與倍率
  const drop = await p.evaluate(async () => { const v = (document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/) || [])[1]; const m = await import(`/src/logic/lootGen.js?v=${v}`); const x = m.generateLoot(60, true, 0, true, 'warrior'); return { tier: x.tier, name: x.name, lootTier: m.getLootTier() }; });
  rec('目前階級的掉落帶 tier 與 T1・名稱', drop.tier === 1 && /^T1・/.test(drop.name) && drop.lootTier === 1, JSON.stringify(drop));
  // 4) 降階
  const r = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.setAbyssTier(0)); await p.waitForTimeout(500);
  const s3 = await st();
  rec('可降回 T0，已解鎖的最高階不變', r === true && s3.tier === 0 && s3.max === 1, JSON.stringify(s3));
  const over = await p.evaluate(() => { const r1 = window.__IDLE_ARPG_BRIDGE__.setAbyssTier(9); return { r1, now: window.__IDLE_ARPG_BRIDGE__.getAbyssTier() }; });
  rec('不能切到未解鎖的階級（9 → 夾到最高解鎖 1）', over.now.tier === 1 && over.now.max === 1, JSON.stringify(over));
  // 5) 輪迴面板：魂晶隨階級增加
  await p.keyboard.press('KeyV'); await p.waitForTimeout(900);
  const gain = await p.evaluate(() => { const m = (document.querySelector('#v294-win-rebirth')?.innerText || '').match(/立即輪迴（獲得 \+(\d+) 魂晶）/); return m ? Number(m[1]) : null; });
  rec('T1 的輪迴魂晶 = T0 的 1.25 倍（stage 100 → 454 × 1.25）', gain === Math.floor(454 * 1.25), String(gain));
  rec('存檔版本為 2', (await st()).ver === 2);
  rec('全程無錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}`);
  await b.close();
})();
