// 懸賞告示板全流程：每章、四個分頁（討伐／首領／成長／每日）接取 → 領取，驗證領取一次、獎勵發放、追蹤欄、背包滿時不出錯
// 用法：node tools/qa/bounty.js <S> <BASE> <seed.json> [章節,…]
const { boot } = require('./lib.js');
const [,, S, BASE, SEEDFILE, CHS] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  let bad = 0;
  for (const ch of (CHS || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number)) {
    const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: (ch - 1) * 10 + 1, level: 100, maxStageReached: 100 } });
    const out = [];
    const rec = (n, ok, x = '') => { if (!ok) bad++; out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
    await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.kills = 99999; s.bountyProgress = { kills: 99999, bossKills: 999, claimed: {} }; s.acceptedQuests = []; s.acceptedQuestDefs = {}; });
    const before = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { gold: s.gold, inv: s.inventory.length, sp: s.skillPoints || 0, ess: s.petEssence || 0, cr: s.soulCrystals || 0 }; });
    const open = () => p.evaluate(() => { const sc = window.__G.scene.getScene('TownScene'); const x = sc.interactables.find((i) => i.action === 'modal_bounty'); sc.callbacks.onTownAction(x.action, x.data); });
    await open(); await p.waitForTimeout(1500);
    let accepted = 0, claimed = 0;
    for (const tab of ['hunt', 'boss', 'growth', 'daily']) {
      await p.evaluate((t) => document.querySelector(`#modal-town-facility [data-qtab="${t}"]`)?.click(), tab); await p.waitForTimeout(500);
      for (let i = 0; i < 6; i++) {
        const did = await p.evaluate(() => { const bt = document.querySelector('#modal-town-facility [data-accept-quest]:not([disabled])'); if (!bt) return false; bt.click(); return true; });
        if (!did) break; accepted++; await p.waitForTimeout(450);
      }
      for (let i = 0; i < 6; i++) {
        const did = await p.evaluate(() => { const bt = document.querySelector('#modal-town-facility [data-bounty-v223]:not([disabled])'); if (!bt) return false; bt.click(); bt.click(); return true; });  // 連點兩次
        if (!did) break; claimed++; await p.waitForTimeout(600);
      }
    }
    const after = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const cl = (s.bountyProgress || {}).claimed || {}; return { gold: s.gold, inv: s.inventory.length, sp: s.skillPoints || 0, ess: s.petEssence || 0, cr: s.soulCrystals || 0, nClaimed: Object.keys(cl).length, accepted: (s.acceptedQuests || []).length, bad: ['gold', 'dust', 'skillPoints', 'petEssence', 'soulCrystals', 'protectStones'].filter((k) => s[k] !== undefined && !Number.isFinite(s[k])) }; });
    rec(`第 ${ch} 章：可接取並領取任務`, claimed > 0, `接取 ${accepted}、領取 ${claimed}（紀錄 ${after.nClaimed} 筆）`);
    rec(`第 ${ch} 章：連點領取不重複發放（領取筆數 = 紀錄筆數）`, claimed === after.nClaimed, `${claimed} vs ${after.nClaimed}`);
    rec(`第 ${ch} 章：獎勵已發放`, after.gold > before.gold || after.sp > before.sp || after.ess > before.ess || after.cr > before.cr || after.inv > before.inv, JSON.stringify({ before, after }));
    rec(`第 ${ch} 章：資源沒有 NaN、領完後追蹤欄無殘留`, after.bad.length === 0 && after.accepted === 0, `bad=${after.bad} 殘留追蹤=${after.accepted}`);
    // 背包滿時領取裝備箱
    const full = await p.evaluate(async () => {
      const s = window.__IDLE_ARPG_BRIDGE__.getState();
      const proto = s.inventory[0] || Object.values(s.equipment).find(Boolean);
      if (!proto) return { skip: true };
      while (s.inventory.length < 60) s.inventory.push({ ...proto, uid: 'fill_' + s.inventory.length + '_' + Math.random() });
      const n0 = s.inventory.length;
      s.bountyProgress.claimed = {};
      const r = window.__IDLE_ARPG_BRIDGE__.claimCategorizedQuest({ id: 'full_test_' + Math.random(), title: 'T', rewards: { legendaryBox: true, rareBox: true, gold: 1 } });
      await new Promise((r2) => setTimeout(r2, 400));
      return { ok: r, n0, n1: s.inventory.length };
    });
    if (!full.skip) rec(`第 ${ch} 章：背包滿 60 格時領取裝備箱不出錯`, full.ok === true && full.n1 <= 70, JSON.stringify(full));
    console.log(`== 第 ${ch} 章\n${out.join('\n')}${errs.length ? '\n錯誤 ' + [...new Set(errs)].slice(0, 4).join(' | ') : ''}`);
    if (errs.length) bad++;
    await b.close();
  }
  console.log(`\n共 ${bad} 項需要注意`);
})();
