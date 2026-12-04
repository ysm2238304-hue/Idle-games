// V398 S6 第 2 批：4 個新系統進真實戰鬥。用法：QA_FF=isekai node tools/qa/isekai_story2_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const mkSeed = (sysId, tier = 0) => ({ classId: 'mage', nickname: 'S2' + sysId.slice(0, 5), characterCreated: true, saveVersion: 3, level: 8, isekai: { awakening: { stage: 'awakened' }, gender: 'm', system: { id: sysId, tier, seed: 1 }, scripts: { seen: { main_ch0_prologue: true, draw: true, main_isekai_lv02: true, main_isekai_lv04: true, main_isekai_lv06: true, main_isekai_awk_mage: true }, flags: {} } } });
  const killMany = (p, n, exp = 10, boss = false) => p.evaluate(({ n, exp, boss }) => { const sc = window.__G.scene.getScene('BattleScene'); for (let i = 0; i < n; i++) sc.callbacks.onMonsterKilled({ id: 'qa_m' + i, name: '測試怪', stage: 3, level: 3, exp, gold: 5, hp: 0, maxHp: 1, isBoss: boss }, false); }, { n, exp, boss });
  for (const sysId of ['luck_stack', 'gold_forge', 'element_resonance', 'xp_bank']) {
    const { b, p, errs } = await boot({ S, BASE, seed: mkSeed(sysId, sysId === 'xp_bank' ? 9 : 0), startBattle: true, waitAfterStart: 4000 });
    const get = () => p.evaluate(() => { const B = window.__IDLE_ARPG_BRIDGE__; const s = B.getState(); const st = B.getStats(); return { luck: s.isekai.luck, prog: s.isekai.arc.prog, gold: s.gold, level: s.level, exp: s.exp, xb: { ...s.isekai.xpbank }, inv: (s.inventory || []).map((i) => i.rarity), atk: st.atk, maxHp: st.maxHp, kills: s.kills }; });
    if (sysId === 'luck_stack') {
      await killMany(p, 60, 10, true); const r = await get();
      ok(Number.isFinite(r.luck) && r.luck >= 0, `幸運簽到機：60 隻首領後幸運值 ${r.luck}、已記掉落 ${JSON.stringify(r.prog)}`);
      ok((r.prog.g0t0 || 0) >= 1 || r.luck > 0, '幸運簽到機：第 1 幕「幸運增幅掉落」有計數或已累積');
    } else if (sysId === 'gold_forge') {
      const a = await get();
      // 強制掉白／藍／稀有各數件，走完整撿取流程（熔煉只吃白藍）
      await p.evaluate(() => { const B = window.__IDLE_ARPG_BRIDGE__; for (let i = 0; i < 6; i++) { B.debugDrop('common'); B.debugDrop('magic'); } B.debugDrop('rare'); });
      const r = await get();
      ok(r.gold > a.gold + 12, `煉成陣：金幣增加（${a.gold}→${r.gold}）`);
      ok(!r.inv.some((x) => x === 'common' || x === 'magic') && r.inv.includes('rare'), `煉成陣：白藍熔掉、稀有保留（${r.inv.join(',') || '空'}）`);
      ok((r.prog.g0t0 || 0) >= 12, `煉成陣：熔煉計數 ${JSON.stringify(r.prog)}`);
    } else if (sysId === 'element_resonance') {
      const out = await p.evaluate(() => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const stats = B.getStats();
        sc.isAutoAttackEnabled = () => false;
        const mob = (sc.monsters || []).find((m) => m.hp > 0 && m.sprite); if (!mob) return null;
        mob.hp = mob.maxHp = 1e12; sc._resBurstAt = 0; mob._resN = 0; const hp0 = mob.hp;
        for (let i = 0; i < 6; i++) sc.applyHitEffects(mob, 1, false, stats);
        const dealt = hp0 - mob.hp; const n = mob._resN; const sts = Object.keys(mob._statuses || {});
        // 冷卻中再疊滿不應爆破
        const bat = sc._resBurstAt; for (let i = 0; i < 6; i++) sc.applyHitEffects(mob, 1, false, stats);
        const dealt2 = (sc._resBurstAt === bat && mob._resN >= 6) ? 0 : 1;
        delete sc.isAutoAttackEnabled; mob.hp = 0; mob.maxHp = 1;
        return { dealt, n, sts, dealt2, atk: stats.atk };
      });
      ok(out && out.dealt > 0 && out.n === 0, `元素共振：疊滿 6 層後爆破（傷害 ${out?.dealt}、層數歸零 ${out?.n}、異常 ${out?.sts})`);
      ok(out && out.dealt2 === 0, '元素共振：5 秒冷卻內不會再爆破');
      const r = await get(); ok((r.prog.g0t0 || 0) >= 1, `元素共振：第 1 幕「爆破」計數 ${JSON.stringify(r.prog)}`);
    } else {
      await p.waitForTimeout(1500);
      const pill = () => p.evaluate(() => { const e = document.getElementById('isekai-xp-pill'); return e && !e.classList.contains('hidden') ? { t: e.innerText.replace(/\n/g, ' '), c: e.className } : null; });
      let v = await pill(); ok(!!v && /未上鎖/.test(v.t), `壓級鎖小卡出現（${v?.t}）`);
      await p.click('#isekai-xp-pill'); await p.waitForTimeout(500);
      const a = await get(); v = await pill(); ok(a.xb.on && /蓄能中/.test(v?.t || ''), `點擊後上鎖（${v?.t}）`);
      await killMany(p, 30, 5000); const m = await get();
      ok(m.xb.bank > 0 && m.level === a.level, `上鎖期間經驗存起來、不升級（存 ${m.xb.bank}、Lv.${a.level}→${m.level}）`);
      await p.click('#isekai-xp-pill'); await p.waitForTimeout(600);
      const r = await get(); v = await pill();
      ok(!r.xb.on && r.xb.pct > 0 && r.maxHp > a.maxHp - 1 && r.atk >= a.atk, `解鎖：爆發 +${r.xb.pct}%（atk ${a.atk}→${r.atk}、Lv.${r.level}、bank ${r.xb.bank}）`);
      ok(/爆發中/.test(v?.t || ''), `小卡顯示爆發中（${v?.t}）`);
      ok((r.prog.g0t0 || 0) >= 1, `壓級鎖：第 1 幕「釋放」計數 ${JSON.stringify(r.prog)}`);
      await p.screenshot({ path: `${S}/xp_bank_pill.png` });
    }
    const bad = (errs || []).filter((e) => !/favicon|404/.test(String(e)));
    ok(bad.length === 0, `${sysId}：無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
