// V397 S6 第 1 批：5 個新系統進真實戰鬥（英靈分身出現、血刃累積、遺物只領一次、無頁面錯誤）。
// 用法：QA_FF=isekai node tools/qa/isekai_story1_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const mkSeed = (sysId) => ({ classId: 'mage', nickname: 'S1' + sysId.slice(0, 5), characterCreated: true, saveVersion: 3, level: 8, isekai: { awakening: { stage: 'awakened' }, gender: 'm', system: { id: sysId, tier: 0, seed: 1 }, scripts: { seen: { main_ch0_prologue: true, draw: true, main_isekai_lv02: true, main_isekai_lv04: true, main_isekai_lv06: true, main_isekai_awk_mage: true }, flags: {} } } });
  for (const sysId of ['stat_swap', 'relic_probe', 'spirit_clone', 'cooldown_rewind', 'blood_blade']) {
    const { b, p, errs } = await boot({ S, BASE, seed: mkSeed(sysId), startBattle: true, waitAfterStart: 4000 });
    const get = () => p.evaluate(() => { const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const s = B.getState(); return { blood: s.isekai.blood || {}, prog: s.isekai.arc.prog, clones: (sc._sysSummons || []).filter((e) => e.kind === 'clone').length, kills: s.kills, dust: s.dust, flags: s.isekai.scripts.flags, atk: B.getStats().atk }; });
    if (sysId === 'spirit_clone') {
      let seen = 0, r; for (let i = 0; i < 40 && !seen; i++) { r = await get(); seen = r.clones; if (!seen) await p.waitForTimeout(1000); }
      ok(seen >= 1, `英靈分身：戰鬥中出現分身（${seen} 隻）`);
      await p.waitForTimeout(2000); r = await get();
      ok((r.prog.g0t0 || 0) >= 1, `英靈分身：第 1 幕「降臨」計數（${JSON.stringify(r.prog)}）`);
    } else if (sysId === 'blood_blade') {
      await p.waitForTimeout(25000); const r = await get();
      ok((r.blood.c1 || 0) >= 1 && r.blood.c1 <= r.kills, `血刃：第 1 章累積擊殺 ${r.blood.c1}（總擊殺 ${r.kills}）`);
    } else if (sysId === 'relic_probe') {
      const before = await get();
      const run = () => p.evaluate(() => { const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const s = B.getState();
        const mob = { id: 'qa_boss', name: '測試首領', stage: 10, level: 10, isBoss: true, exp: 10, gold: 10, hp: 0, maxHp: 1 };
        const inv0 = (s.inventory || []).length; sc.callbacks.onMonsterKilled(mob, false); return { inv: (s.inventory || []).length - inv0, dust: s.dust, flag: s.isekai.scripts.flags.relic_c1 }; });
      const a = await run(); const c = await run();
      ok(a.flag === true || a.flag === 1, `遺物探測儀：第 1 章首殺記下旗標（${JSON.stringify(a)}）`);
      ok(c.dust === a.dust, `遺物探測儀：同章第二次不再給粉塵（${a.dust}→${c.dust}）`);
    } else {
      await p.waitForTimeout(15000); const r = await get();
      ok(r.kills > 0, `${sysId}：戰鬥 ${r.kills} 擊殺、atk ${r.atk}`);
    }
    const bad = (errs || []).filter((e) => !/favicon|404/.test(String(e)));
    ok(bad.length === 0, `${sysId}：無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
