// 技能經濟量測（真實戰鬥，自動施放）：每個職業掛機 N 秒，記錄每個技能格的施放次數、因魔力不足被擋的次數、魔力使用率、CD 利用率、
// 技能「單體／範圍」命中分佈（一次施放平均打到幾隻怪）。用法：node tools/qa/skill_econ.js <S> <BASE> <seedDir> [職業,…] [秒]
const { boot } = require('./lib.js');
const fs = require('fs');
(async () => {
  const [,, S, BASE, SEEDDIR, CLS, SECS] = process.argv;
  const classes = (CLS || 'warrior,ranger,mage,paladin,necro,assassin').split(',');
  const secs = Number(SECS) || 60;
  for (const cid of classes) {
    const f = `${SEEDDIR}/seedgear_${cid}.json`; const fb = `${SEEDDIR}/seedgear.json`;
    const seed = JSON.parse(fs.readFileSync(fs.existsSync(f) ? f : fb, 'utf8'));
    const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, classId: cid, level: 100, stage: 41, maxStageReached: 60 }, startBattle: true, waitAfterStart: 8000 });
    await p.evaluate(() => {
      const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
      const L = window.__econ = { t0: sc.time.now, casts: {}, blocked: {}, mpSamples: [], hits: {}, hpMin: 1 };
      const orig = sc.castSkillSlot.bind(sc);
      sc.castSkillSlot = (i, m) => {
        const info = sc.getSlotSkillInfo(i); const mp0 = sc.playerMp; const alive0 = (sc.monsters || []).filter((x) => x.hp > 0);
        const hp0 = new Map(alive0.map((x) => [x, x.hp]));
        const r = orig(i, m);
        const k = `${i}:${info ? info.id : 'none'}`;
        if (r) { L.casts[k] = (L.casts[k] || 0) + 1; L.hits[k] = L.hits[k] || { n: 0, mob: 0, cost: info ? info.mpCost : 0, cd: info ? info.cooldownMs : 0, tier: info ? info.tier : '' }; L.hits[k].n++; }
        else if (info && sc.slotCdTimers[i] >= info.cooldownMs && info.mpCost > 0 && sc.playerMp < info.mpCost) L.blocked[k] = (L.blocked[k] || 0) + 1;
        return r;
      };
      window.__econTimer = setInterval(() => { L.mpSamples.push(sc.playerMp / Math.max(1, sc.playerMaxMp)); L.hpMin = Math.min(L.hpMin, sc.playerHp / Math.max(1, sc.playerMaxHp)); }, 500);
      sc.playerHp = sc.playerMaxHp = Math.max(sc.playerMaxHp, 1e9); // 不讓死亡中斷量測
    });
    await p.waitForTimeout(secs * 1000);
    const r = await p.evaluate(() => { clearInterval(window.__econTimer); const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); const L = window.__econ; const d = (sc.time.now - L.t0) / 1000; const ms = L.mpSamples; const avg = ms.reduce((a, b) => a + b, 0) / Math.max(1, ms.length); const lowFrac = ms.filter((x) => x < 0.2).length / Math.max(1, ms.length); return { d, casts: L.casts, blocked: L.blocked, hits: L.hits, mpAvg: avg, mpLow: lowFrac, maxMp: sc.playerMaxMp, regen: sc.getStats().mpRegenPerSec, kills: window.__IDLE_ARPG_BRIDGE__.getState().kills }; });
    console.log(`\n== ${cid}  ${r.d.toFixed(0)}s  maxMp=${r.maxMp} regen=${r.regen}/s  MP平均 ${(r.mpAvg * 100).toFixed(0)}%  低於20%的時間 ${(r.mpLow * 100).toFixed(0)}%`);
    for (const [k, n] of Object.entries(r.casts)) { const h = r.hits[k]; const maxPossible = h.cd ? Math.floor((r.d * 1000) / h.cd) : 0; console.log(`  ${k.padEnd(26)} 施放 ${String(n).padStart(3)} 次  CD ${String(h.cd).padStart(5)}ms（CD 利用率 ${maxPossible ? Math.round(n / maxPossible * 100) : '-'}%）  耗魔 ${h.cost}  ${h.tier}  魔力被擋 ${r.blocked[k] || 0}`); }
    console.log(`  總耗魔 ${Object.entries(r.casts).reduce((a, [k, n]) => a + n * (r.hits[k].cost || 0), 0)}（每秒 ${(Object.entries(r.casts).reduce((a, [k, n]) => a + n * (r.hits[k].cost || 0), 0) / r.d).toFixed(1)}）／回魔每秒 ${r.regen}`);
    await b.close();
  }
})();
