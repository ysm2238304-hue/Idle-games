// V383 M1b：旗標開啟＋3 個系統各進戰鬥：吸血實測（命中回血）、無頁面錯誤。用法：QA_FF=isekai node tools/qa/isekai_systems_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const ALL = (process.env.SYS || 'blood_pact,gold_magnet,enhance_guard,exp_crystal,thorn_reflect,fate_coin,quest_bonus,crit_core,shield_gen,offline_clock,cooldown_rewind,soul_reaper,hunt_mark,last_stand_core,gambler_chip').split(',');
  for (const sysId of ALL) {
    const seed = { classId: 'mage', nickname: 'Sys' + sysId.slice(0, 5), characterCreated: true, saveVersion: 3, isekai: { awakening: { stage: 'awakened' }, system: { id: sysId, tier: 0, seed: 1 }, gender: 'm' } };
    const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 5000 });
    if (sysId === 'blood_pact') {
      const heal = await p.evaluate(() => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const st = B.getState(); const stats = B.getStats();
        const mob = (sc.monsters || []).find((m) => m.hp > 0); if (!mob) return null;
        const one = () => { sc.playerHp = 1; sc.healHero = (n) => { sc.__heal = (sc.__heal || 0) + n; }; sc.__heal = 0; sc.applyHitEffects(mob, 1000, false, stats); return sc.__heal; };
        const withSys = one(); st.isekai.system.id = null; const without = one(); st.isekai.system.id = 'blood_pact';
        return { withSys, without, ls: stats.lifesteal };
      });
      ok(heal && heal.withSys - heal.without === 40, `吸血契約：1000 傷害額外回血 ${heal && (heal.withSys - heal.without)}（期望 40；無系統 ${heal && heal.without}）`);
    }
    if (sysId === 'thorn_reflect' || sysId === 'fate_coin') {
      const r2 = await p.evaluate((sid) => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const stats = B.getStats();
        sc.isAutoAttackEnabled = () => false;
        const mob = (sc.monsters || []).find((m) => m.hp > 0); if (!mob) return null;
        if (sid === 'thorn_reflect') {
          mob.hp = mob.maxHp = 1e9; sc.playerHp = sc.playerMaxHp; const before = mob.hp;
          const _r = (() => { sc.performMonsterAttack(mob, stats, 1, true); return { reflected: before - mob.hp, hpLost: sc.playerMaxHp - sc.playerHp, maxHp: sc.playerMaxHp }; })();
          mob.hp = 0; mob.maxHp = 1; delete sc.isAutoAttackEnabled; sc.playerHp = sc.playerMaxHp;
          return _r;
          return { reflected: before - mob.hp, hpLost: sc.playerMaxHp - sc.playerHp, maxHp: sc.playerMaxHp };
        }
        let defeated = false; sc.handleHeroDefeat = () => { defeated = true; };
        const rnd = Math.random; Math.random = () => 0; // 強制命中免死機率
        mob.atk = 1e9; sc.playerHp = 5; sc.mageShieldHp = 0; sc.holyAegisHp = 0;
        const st0 = { ...stats, dodge: 0, block: 0, blockChance: 0 };
        sc.performMonsterAttack(mob, st0, 1, true);
        Math.random = rnd;
        const _o = { defeated, hp: sc.playerHp, max: sc.playerMaxHp };
        delete sc.isAutoAttackEnabled; delete sc.handleHeroDefeat; sc.playerHp = sc.playerMaxHp; mob.atk = 1;
        return _o;
      }, sysId);
      if (sysId === 'thorn_reflect') ok(r2 && r2.reflected > 0 && r2.reflected <= Math.ceil(r2.maxHp * 0.05) + 1, `荊棘反噬：怪物被反彈 ${r2 && r2.reflected}（本次受傷 ${r2 && r2.hpLost}，上限 ${r2 && Math.ceil(r2.maxHp * 0.05)}）`);
      else ok(r2 && !r2.defeated && r2.hp >= Math.round(r2.max * 0.3) - 1, `命運硬幣：致命一擊後免死，生命 ${r2 && r2.hp}/${r2 && r2.max}，未走戰敗流程`);
    }
    if (sysId === 'last_stand_core' || sysId === 'hunt_mark') {
      const r3 = await p.evaluate((sid) => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const stats = B.getStats();
        const mob = (sc.monsters || []).find((m) => m.hp > 0); if (!mob) return null;
        if (sid === 'last_stand_core') {
          sc.mageShieldHp = 0; sc.playerHp = Math.round(sc.playerMaxHp * 0.2); mob.atk = 1; const o = {};
          for (let i = 0; i < 40 && !(sc._lastStandUntil > sc.time.now); i++) { sc.playerHp = Math.round(sc.playerMaxHp * 0.2); sc.performMonsterAttack(mob, stats, 1, true); }
          o.active = sc._lastStandUntil > sc.time.now; o.shield = sc.mageShieldHp; o.max = sc.playerMaxHp; sc.playerHp = sc.playerMaxHp; return o;
        }
        mob.isBoss = true; mob.hp = mob.maxHp = 1e12; for (let i = 0; i < 8; i++) sc.applyHitEffects(mob, 10, false, stats);
        const o = { stacks: mob._huntMark, pct: mob._huntMarkPct }; mob.isBoss = false; mob.hp = 0; mob._huntMark = 0; return o;
      }, sysId);
      if (sysId === 'last_stand_core') ok(r3 && r3.active && r3.shield >= Math.round(r3.max * 0.15) - 1, `瀕死鎖血核：觸發護盾 ${r3 && r3.shield}（期望 ≥ ${r3 && Math.round(r3.max * 0.15)}）`);
      else ok(r3 && r3.stacks === 5 && r3.pct === 3, `狩獵標記：8 次命中疊到 ${r3 && r3.stacks} 層（上限 5）、每層 ${r3 && r3.pct}%`);
    }
    await p.waitForTimeout(25000);
    const r = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { kills: s.kills || 0, gold: s.gold }; });
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(r.kills > 0 && bad.length === 0, `${sysId}：戰鬥 30 秒擊殺 ${r.kills}、無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  process.exit(fail ? 1 : 0);
})();
