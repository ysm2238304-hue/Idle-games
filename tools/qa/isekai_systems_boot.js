// V383 M1b：旗標開啟＋3 個系統各進戰鬥：吸血實測（命中回血）、無頁面錯誤。用法：QA_FF=isekai node tools/qa/isekai_systems_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  for (const sysId of ['blood_pact', 'gold_magnet', 'enhance_guard']) {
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
    await p.waitForTimeout(25000);
    const r = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { kills: s.kills || 0, gold: s.gold }; });
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(r.kills > 0 && bad.length === 0, `${sysId}：戰鬥 30 秒擊殺 ${r.kills}、無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  process.exit(fail ? 1 : 0);
})();
