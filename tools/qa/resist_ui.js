// V365 元素抗性與階級詞綴真實瀏覽器測試：T8 菁英會配發詞綴、各詞綴效果（護盾／狂暴／再生／元素強襲）、
// 元素傷害吃抗性（0% vs 50%）、浮動字帶元素與抗性、階級 0 傷害不變、頁面無錯誤。
// 用法：node tools/qa/resist_ui.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const SC = '(window.__G.scene.getScenes(true).find((s) => s.scene.key === "BattleScene"))';

  // ---- T8 ----
  let { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 5, maxStageReached: 20, abyssTier: 8, abyssTierMax: 8 }, startBattle: true, waitAfterStart: 8000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g.abyssTierMax = 8; window.__IDLE_ARPG_BRIDGE__.setAbyssTier(8); });
  await p.waitForTimeout(3500);
  const r1 = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const ms = (sc.monsters || []).filter((x) => x && x.hp > 0 && !x.isBoss);
    const out = { n: ms.length, tiers: ms.slice(0, 3).map((m) => m.tier) };
    const m = ms[0]; Object.assign(m, { isElite: true, isRare: false, _v278Init: false, _tierAffixes: undefined, _shield: 0 });
    sc.monsterSkills.ensureMonsterInit(m);
    out.elite = (m._tierAffixes || []).map((a) => a.id);
    const r = ms[1]; Object.assign(r, { isRare: true, isElite: false, _v278Init: false, _tierAffixes: undefined });
    sc.monsterSkills.ensureMonsterInit(r);
    out.rare = (r._tierAffixes || []).map((a) => a.id);
    const plain = ms[2]; plain._v278Init = false; plain.isElite = false; plain.isRare = false; plain._tierAffixes = undefined; sc.monsterSkills.ensureMonsterInit(plain);
    out.plain = (plain._tierAffixes || []).length;
    return out;
  });
  check('T8：怪物帶階級 8', r1.tiers.every((t) => t === 8), JSON.stringify(r1.tiers));
  check('T8：菁英配 1 個詞綴、稀有配 2 個、一般怪 0 個', r1.elite.length === 1 && r1.rare.length === 2 && r1.plain === 0, JSON.stringify(r1));
  // 護盾
  const g = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = sc.monsters.find((x) => x && x.hp > 0 && !x.isBoss && !x.isElite && !x.isRare);
    let got = 0; for (let i = 0; i < 200 && !got; i++) { Object.assign(m, { isElite: true, _v278Init: false, _tierAffixes: undefined, _shield: 0 }); sc.monsterSkills.ensureMonsterInit(m); if (m._tierAffixes.some((a) => a.id === 'guarded')) got = 1; }
    const sh = m._shield, hp0 = m.hp, mx = m.maxHp; sc.damageMonster(m, 3, false, true); return { got, sh, expect: Math.round(mx * 0.15), hp0, hp1: m.hp };
  });
  check('護盾詞綴：獲得 15% 最大血量護盾，小傷害被護盾吸收', g.got && g.sh === g.expect && g.hp1 === g.hp0, JSON.stringify(g));
  // 狂暴＆再生
  const br = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = sc.monsters.find((x) => x && x.hp > 0 && !x.isBoss);
    m._v278Init = true; m._skillCdMs = 4000; m.atk = 100; m.maxHp = 1000; m.hp = 900; m._berserkOn = false;
    m._tierAffixes = [{ id: 'berserk' }, { id: 'regen' }];
    sc.monsterSkills._tierAffixTick(m, 100000);
    const a0 = { atk: m.atk, hp: m.hp, on: !!m._berserkOn };
    m.hp = 300; m._lastHitAt = 0; m._lastRegenAt = 0; sc.monsterSkills._tierAffixTick(m, 100000);
    return { a0, atk: m.atk, cd: m._skillCdMs, hp: m.hp, on: m._berserkOn };
  });
  check('高血量時不狂暴也不加血（已滿 90% 會再生 +20，但不狂暴）', !br.a0.on && br.a0.atk === 100, JSON.stringify(br.a0));
  check('狂暴：血量 ≤40% 攻擊 ×1.3、技能冷卻 ×0.7（只觸發一次）', br.on && br.atk === 130 && br.cd === 2800, JSON.stringify(br));
  check('再生：隔 3 秒沒被打，每次補 2% 最大血量', br.hp === 320, JSON.stringify(br));
  // 元素傷害
  const dm = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = sc.monsters.find((x) => x && x.hp > 0 && !x.isBoss);
    Object.assign(m, { atk: 4000, stage: 1, mobLevel: 1, tier: 8, hp: 1e9, maxHp: 1e9 });
    sc.heroInvulnUntil = 0; sc.mageShieldHp = 0; sc.holyAegisHp = 0;
    const base = sc.getStats();
    const hit = (res, elem) => { const st = Object.assign({}, base, { dodge: 0, armor: 0, dmgReducePct: 0, res }); sc.dodgeBuffUntil = 0; sc.playerHp = sc.playerMaxHp = 1e9; sc.performMonsterAttack(m, st, 1, true, elem); return 1e9 - sc.playerHp; };
    const o = { phys: hit({}, null), fire0: hit({ fire: 0 }, 'fire'), fire50: hit({ fire: 50 }, 'fire'), fire75: hit({ fire: 75 }, 'fire'), ice50onfire: hit({ ice: 50 }, 'fire') };
    m.tier = 0; o.fireT0 = hit({ fire: 0 }, 'fire');
    m._elemAffixElem = 'ice'; m.tier = 8; o.assault = hit({ ice: 0 }, undefined); m._elemAffixElem = undefined;
    return o;
  });
  check('物理攻擊不受元素影響', dm.phys > 0 && Math.abs(dm.fireT0 - dm.phys) <= 1, JSON.stringify(dm));
  check('T8 無抗性：元素傷害 ×1.4', Math.abs(dm.fire0 / dm.phys - 1.4) < 0.02, JSON.stringify(dm));
  check('50% 抗性：傷害減半；75%：×0.25', Math.abs(dm.fire50 / dm.fire0 - 0.5) < 0.02 && Math.abs(dm.fire75 / dm.fire0 - 0.25) < 0.02, JSON.stringify(dm));
  check('別種元素的抗性不減火焰傷害', Math.abs(dm.ice50onfire - dm.fire0) <= 1, JSON.stringify(dm));
  check('元素強襲：怪物自帶元素 ×1.35、吃對應抗性', Math.abs(dm.assault / dm.fire0 - 1.35) < 0.03, JSON.stringify(dm));
  // 屬性面板
  const dash = await p.evaluate(() => { const s = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'BattleScene').getStats(); return s.res; });
  check('stats.res 存在四元素', dash && ['fire', 'ice', 'lightning', 'poison'].every((k) => typeof dash[k] === 'number'), JSON.stringify(dash));
  check('T8 頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await p.screenshot({ path: S + '/resist_t8.png' });
  await b.close();

  // ---- T0 ----
  ({ b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 5, maxStageReached: 20, abyssTier: 0 }, startBattle: true, waitAfterStart: 8000 }));
  await p.waitForTimeout(2500);
  const t0 = await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = sc.monsters.find((x) => x && x.hp > 0 && !x.isBoss);
    Object.assign(m, { isElite: true, _v278Init: false, _tierAffixes: undefined });
    sc.monsterSkills.ensureMonsterInit(m);
    const base = sc.getStats(); Object.assign(m, { atk: 4000, stage: 1, mobLevel: 1, hp: 1e9, maxHp: 1e9 });
    sc.heroInvulnUntil = 0; const hit = (elem) => { const st = Object.assign({}, base, { dodge: 0, armor: 0, dmgReducePct: 0, res: { fire: 0 } }); sc.playerHp = sc.playerMaxHp = 1e9; sc.performMonsterAttack(m, st, 1, true, elem); return 1e9 - sc.playerHp; };
    return { aff: (m._tierAffixes || []).length, phys: hit(null), fire: hit('fire') };
  });
  check('T0：菁英沒有階級詞綴、元素傷害等於物理（完全不變）', t0.aff === 0 && Math.abs(t0.fire - t0.phys) <= 1, JSON.stringify(t0));
  check('T0 頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  process.exit(fail ? 1 : 0);
})();
