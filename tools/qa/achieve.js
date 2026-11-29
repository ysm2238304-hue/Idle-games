// 成就全領取：把所有成就條件設為達成，開成就視窗逐一領取，驗證只領一次、獎勵正確發放、重複點擊不重複發放
const { boot } = require('./lib.js');
const [,, S, BASE, SEEDFILE] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  // 條件全達成
  const prep = await p.evaluate(() => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    s.kills = 60000; s.bountyProgress = { kills: 60000, bossKills: 60, claimed: {} }; s.maxStageReached = 100; s.maxTowerFloor = 20;
    s.claimedAchievements = {};
    Object.values(s.equipment).forEach((it) => { if (it) { it.upgradeLevel = 10; } });
    for (const k of ['weapon', 'helmet', 'chest', 'boots']) if (s.equipment[k]) s.equipment[k].rarity = 'set';
    s.pets = Array.from({ length: 30 }, (_, i) => ({ uid: 'p' + i, petId: 'pet_c' + (i + 1), name: 'P' + i, rarity: 'common', upgradeLevel: 10 }));
    window.__IDLE_ARPG_BRIDGE__.refreshUI();
    return { crystals: s.soulCrystals || 0, dust: s.dust || 0, ess: s.petEssence || 0 };
  });
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(1500);
  const claimable = await p.evaluate(() => document.querySelectorAll('#modal-ach-tower [data-claim-ach]:not([disabled])').length);
  rec('成就視窗列出可領取項目', claimable > 0, `可領 ${claimable} 項`);
  let clicked = 0;
  for (let i = 0; i < 60; i++) {
    const did = await p.evaluate(() => { const b = document.querySelector('#modal-ach-tower [data-claim-ach]:not([disabled])'); if (!b) return null; const id = b.dataset.claimAch; b.click(); b.click(); return id; });  // 故意連點兩次
    if (!did) break; clicked++; await p.waitForTimeout(150);
  }
  const after = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { claimed: Object.keys(s.claimedAchievements || {}).length, crystals: s.soulCrystals || 0, dust: s.dust || 0, ess: s.petEssence || 0, bad: ['gold', 'dust', 'soulCrystals', 'petEssence', 'skillPoints', 'protectStones'].filter((k) => s[k] !== undefined && !Number.isFinite(s[k])) }; });
  rec('全部可領項目都領取成功', clicked === claimable, `連點領取 ${clicked}/${claimable}，已領 ${after.claimed} 項`);
  rec('獎勵已發放（粉塵／魂晶／精華增加）', after.dust > prep.dust && (after.crystals > prep.crystals || after.ess > prep.ess), JSON.stringify({ prep, after }));
  rec('資源沒有 NaN', after.bad.length === 0, after.bad.join(','));
  // 重複領取防護：重設視窗後同一成就不應再出現領取鍵
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.keyboard.press('KeyJ'); await p.waitForTimeout(1200);
  const again = await p.evaluate(() => document.querySelectorAll('#modal-ach-tower [data-claim-ach]:not([disabled])').length);
  rec('已領成就不再出現領取鍵', again === 0, `剩 ${again}`);
  // 總量檢查：連點兩次不應造成獎勵翻倍（以「已領取」成就的獎勵總和檢核（V340 起共 200+ 項，種子存檔只達成其中一部分））
  const rewardSum = await p.evaluate(async () => { const m = await import(`/src/data/achievements.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/)||[])[1]}`); const t = { dust: 0, soulCrystals: 0, crystals: 0, petEssence: 0, gold: 0 }; const cl = window.__IDLE_ARPG_BRIDGE__.getState().claimedAchievements || {}; m.ACHIEVEMENTS.filter((a) => cl[a.id]).forEach((a) => Object.entries(a.reward || {}).forEach(([k, v]) => { if (typeof v === 'number') t[k] = (t[k] || 0) + v; })); return t; });
  const dustGain = after.dust - prep.dust;
  rec('粉塵增加量等於所有成就獎勵總和（沒有重複發放）', dustGain === rewardSum.dust, `增加 ${dustGain}，獎勵總和 ${rewardSum.dust}`);
  // 稱號
  const titles = await p.evaluate(() => [...document.querySelectorAll('#modal-ach-tower [data-equip-title], #modal-ach-tower button')].filter((x) => /稱號|裝備|佩戴/.test(x.textContent || '')).length);
  console.log(out.join('\n')); console.log('稱號相關按鈕數', titles, '| 錯誤', errs.length, [...new Set(errs)].slice(0, 5));
  await b.close();
})();
