// V364 首領階段真實瀏覽器測試：把一隻怪升格成首領，驗證二階段護盾（奇數章）／震波（偶數章）、三階段狂怒、
// 護盾吸收傷害、站著不動被震波打中 vs 跑出圈外算閃避、擊殺結算手動獎勵、頁面無錯誤。
// 用法：node tools/qa/bossphase_ui.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const mk = (page, stage) => page.evaluate((stage) => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = (sc.monsters || []).find((x) => x && x.hp > 0 && !x.isBoss);
    if (!m) return false;
    Object.assign(m, { isBoss: true, stage, name: '測試首領', maxHp: 1e9, hp: 1e9, isAggressive: true, _v278Init: false, atk: 1, _shield: 0 });
    sc.hero.setPosition(m.sprite.x + 60, m.sprite.y); window.__M = m; sc.playerHp = sc.playerMaxHp; return true;
  }, stage);
  const info = (page) => page.evaluate(() => { const m = window.__M, sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); return { p2: !!m._bossPhase2, p3: !!m._bossPhase3, sh: m._shield || 0, dodges: sc._bossDodges, hits: sc._bossHits, hp: m.hp }; });
  const setHpPct = (page, pct) => page.evaluate((pct) => { window.__M.hp = Math.round(window.__M.maxHp * pct); }, pct);

  // ---- 奇數章（第 1 章，stage 5）：護盾 ----
  let { b, p, errs, st } = await boot({ S, BASE, seed: { ...seed, stage: 5, maxStageReached: 20 }, startBattle: true, waitAfterStart: 8000 });
  await p.waitForTimeout(2500);
  check('升格首領成功', await mk(p, 5));
  await p.waitForTimeout(1200);
  let i = await info(p);
  check('一開始：沒有階段、沒有護盾', !i.p2 && !i.p3 && i.sh === 0 && i.dodges === 0 && i.hits === 0, JSON.stringify(i));
  await setHpPct(p, 0.49); await p.waitForTimeout(1500);
  i = await info(p);
  check('血量 ≤50%：二階段＋獲得護盾（10% 血量）', i.p2 && i.sh > 5e7 && i.sh <= 1e8, JSON.stringify(i));
  const dmg = await p.evaluate(() => { const m = window.__M, sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); const hp0 = m.hp, sh0 = m._shield; sc.damageMonster(m, 5000, false, true); return { dhp: hp0 - m.hp, dsh: sh0 - m._shield }; });
  check('護盾先吸收傷害（血量沒減少、護盾減少）', dmg.dhp === 0 && dmg.dsh > 0, JSON.stringify(dmg));
  await p.evaluate(() => { window.__M._shield = 1; const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); sc.damageMonster(window.__M, 5000, false, true); });
  i = await info(p); check('護盾打穿後，傷害開始扣血', i.sh === 0 && i.hp < 0.49e9, JSON.stringify(i));
  await setHpPct(p, 0.24); await p.waitForTimeout(1500);
  i = await info(p);
  check('血量 ≤25%：三階段狂怒＋再次獲得護盾（奇數章）', i.p3 && i.sh > 0, JSON.stringify(i));
  const cd = await p.evaluate(() => window.__M._skillCdMs);
  check('三階段技能冷卻縮短到 ≤2200ms', cd <= 2200, String(cd));
  await p.screenshot({ path: S + '/boss_p3.png' });
  // 擊殺結算：先製造 3 次閃避、0 次被打中，再殺死
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); sc._bossDodges = 3; sc._bossHits = 0; const g = window.__IDLE_ARPG_BRIDGE__.getState(); window.__d0 = g.dust || 0; window.__m0 = JSON.stringify(g.playStats.manual); window.__M._shield = 0; sc.damageMonster(window.__M, 1e12, false, true); });
  await p.waitForTimeout(1500);
  const ps = await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); return { dust: (g.dust || 0) - window.__d0, manual: g.playStats.manual }; });
  check('擊殺首領：無傷擊殺獎勵 30×1＋5×3 = 45 粉塵（另含掉落粉塵時 ≥45）', ps.dust >= 45 && ps.manual.flawless === 1, JSON.stringify(ps));
  check('奇數章頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();

  // ---- 偶數章（第 2 章，stage 15）：震波 ----
  ({ b, p, errs, st } = await boot({ S, BASE, seed: { ...seed, stage: 15, maxStageReached: 20 }, startBattle: true, waitAfterStart: 8000 }));
  await p.waitForTimeout(2500);
  check('偶數章：升格首領成功', await mk(p, 15));
  await p.waitForTimeout(800);
  // 英雄站在首領旁不動 → 被震波打中
  await setHpPct(p, 0.49);
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); window.__stay = setInterval(() => { sc.hero.setPosition(window.__M.sprite.x + 40, window.__M.sprite.y); sc.playerHp = sc.playerMaxHp; }, 100); });
  await p.waitForTimeout(2600);
  i = await info(p);
  check('二階段（偶數章）：放出震波、沒有護盾；站在圈內被打中', i.p2 && i.sh === 0 && i.hits >= 1, JSON.stringify(i));
  await p.screenshot({ path: S + '/boss_nova.png' });
  await p.evaluate(() => clearInterval(window.__stay));
  // 英雄跑遠 → 閃開
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); sc._bossHits = 0; sc._bossDodges = 0; window.__far = setInterval(() => { sc.hero.setPosition(Math.min(3900, window.__M.sprite.x + 700), window.__M.sprite.y); sc.playerHp = sc.playerMaxHp; }, 100); window.__M._skillTimer = 1e6; window.__M._isCastingSkill = false; sc.monsterSkills._bossNova(window.__M, sc.getStats()); });
  await p.waitForTimeout(2200);
  i = await info(p);
  check('跑出圈外：震波判定為閃避（閃避 +1、沒被打中）並寫入統計', i.dodges >= 1 && i.hits === 0 && (await st()).playStats.manual.dodges >= 1, JSON.stringify(i));
  await p.evaluate(() => clearInterval(window.__far));
  await setHpPct(p, 0.24); await p.waitForTimeout(1500);
  i = await info(p);
  check('三階段（偶數章）：狂怒、不再加護盾', i.p3 && i.sh === 0, JSON.stringify(i));
  check('偶數章頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  process.exit(fail ? 1 : 0);
})();
