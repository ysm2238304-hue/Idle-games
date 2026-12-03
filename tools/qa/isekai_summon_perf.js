// V389：召喚類系統（自律砲台廠／限額亡靈爐）的瀏覽器實測：上限、壽命、清理、傷害、每幀成本。
// 用法：QA_FF=isekai node tools/qa/isekai_summon_perf.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  for (const sysId of ['auto_turret', 'undead_furnace']) {
    const seed = { classId: 'ranger', nickname: 'Sum' + sysId.slice(0, 5), characterCreated: true, saveVersion: 3, isekai: { awakening: { stage: 'awakened' }, system: { id: sysId, tier: 0, seed: 1 }, gender: 'm' } };
    const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 5000 });
    const kind = sysId === 'auto_turret' ? 'turret' : 'minion';
    const cfg = sysId === 'auto_turret' ? { cap: 2, lifeMs: 20000, intervalMs: 1200, range: 320, atkPct: 8 } : { cap: 2, lifeMs: 15000, intervalMs: 1500, range: 360, atkPct: 10 };
    const r = await p.evaluate(({ kind, cfg }) => {
      const sc = window.__G.scene.getScene('BattleScene'); const o = {};
      sc.isAutoAttackEnabled = () => false;   // 讓英雄不自己打，才量得到召喚物的傷害
      sc.clearSysSummons();
      let spawned = 0; for (let i = 0; i < 30; i++) if (sc.spawnSysSummon(kind, cfg)) spawned++;
      o.spawned = spawned; o.count = sc._sysSummons.length;
      // 傷害：讓一隻怪站在 100px 內、血量無限，數 3 秒的傷害次數
      const m = (sc.monsters || []).find((x) => x.hp > 0 && x.sprite); m.maxHp = m.hp = 1e12; m.armor = 0; m.sprite.x = sc.hero.x + 90; m.sprite.y = sc.hero.y;
      o.hp0 = m.hp; o.m = !!m;
      // 每幀成本：量 updateSysSummons 600 次
      const t0 = performance.now(); for (let i = 0; i < 600; i++) sc.updateSysSummons(sc.time.now + i * 16); o.perCallMs = (performance.now() - t0) / 600;
      o.dealt = o.hp0 - m.hp;
      // 壽命與清理
      sc._sysSummons.forEach((e) => { e.bornAt = sc.time.now - cfg.lifeMs - 1; }); sc.updateSysSummons(sc.time.now + 1);
      o.afterLife = sc._sysSummons.length;
      // 換系統清理
      sc.spawnSysSummon(kind, cfg); o.beforeSwap = sc._sysSummons.length; sc.getState().isekai.system.id = 'blood_pact';
      return o;
    }, { kind, cfg });
    await p.waitForTimeout(1500);
    const swapped = await p.evaluate(() => window.__G.scene.getScene('BattleScene')._sysSummons.length);
    ok(r.spawned === 2 && r.count === 2, `${sysId}：連續要求召喚 30 次，實際只出現 ${r.count} 個（上限 2）`);
    ok(r.dealt > 0, `${sysId}：召喚物造成傷害 ${Math.round(r.dealt)}`);
    ok(r.perCallMs < 0.5, `${sysId}：每幀成本 ${r.perCallMs.toFixed(3)} ms（2 個召喚物、場上全部怪物）`);
    ok(r.afterLife === 0, `${sysId}：超過壽命後全數清除`);
    ok(r.beforeSwap === 1 && swapped === 0, `${sysId}：換成其他系統後 1.5 秒內清空（${r.beforeSwap} → ${swapped}）`);
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, `${sysId}：無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  process.exit(fail ? 1 : 0);
})();
