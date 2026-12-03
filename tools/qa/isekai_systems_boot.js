// V383 M1b：旗標開啟＋3 個系統各進戰鬥：吸血實測（命中回血）、無頁面錯誤。用法：QA_FF=isekai node tools/qa/isekai_systems_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const ALL = (process.env.SYS || 'blood_pact,gold_magnet,enhance_guard,exp_crystal,thorn_reflect,fate_coin,quest_bonus,crit_core,shield_gen,offline_clock,cooldown_rewind,soul_reaper,hunt_mark,last_stand_core,gambler_chip,kill_chain,chain_lightning,poison_mist,time_slow,death_echo,adaptive_all,pet_resonance,material_doubler,lucky_dice,luck_thief,auto_turret,undead_furnace,mirror_cast').split(',');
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
    if (['kill_chain', 'chain_lightning', 'poison_mist', 'time_slow'].includes(sysId)) {
      const r4 = await p.evaluate((sid) => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const stats = B.getStats();
        const alive = () => (sc.monsters || []).filter((m) => m.hp > 0 && m.sprite);
        const o = {};
        if (sid === 'kill_chain') {
          const dead = alive()[0]; for (let i = 0; i < 7; i++) sc.applySysKillEffects({ killChain: { perStackPct: 4, maxStacks: 5, windowMs: 3000 } }, dead, stats);
          o.stacks = sc._kcStacks; o.pct = sc._kcPct; sc._kcUntil = 0;
        } else if (sid === 'chain_lightning') {
          const ms = alive(); const dead = ms[0]; const others = ms.slice(1); others.forEach((m) => { m.maxHp = m.hp = 1e9; });
          const before = others.map((m) => m.hp); sc.applySysKillEffects({ chain: { targets: 3, atkPct: 60 } }, dead, stats);
          o.hit = others.filter((m, i) => m.hp < before[i]).length; o.others = others.length;
        } else if (sid === 'poison_mist') {
          const m = alive()[0]; m.maxHp = m.hp = 1e9; m.sprite.x = sc.hero.x + 40; m.sprite.y = sc.hero.y; const h0 = m.hp;
          sc.applySysMist({ atkPctPerSec: 8, radius: 160, bossMult: 0.5 }, stats); o.dmg = h0 - m.hp;
          m.sprite.x = sc.hero.x + 900; const h1 = m.hp; sc.applySysMist({ atkPctPerSec: 8, radius: 160, bossMult: 0.5 }, stats); o.far = h1 - m.hp;
        } else {
          const m = alive()[0]; m.sprite.x = sc.hero.x + 100; m.sprite.y = sc.hero.y; m.atk = 1; sc.playerHp = sc.playerMaxHp;
          const hpBig = sc.playerMaxHp; const st2 = { ...stats }; m.atk = 1e9; const rnd = Math.random; Math.random = () => 0.99;
          sc.performMonsterAttack(m, { ...stats, dodge: 0, block: 0, blockChance: 0 }, 1, true); Math.random = rnd;
          o.slowed = sc.time.now < (m._sysSlowUntil || 0); o.pct = m._sysSlowPct; m.atk = 1; sc.playerHp = sc.playerMaxHp; if (sc.mageShieldHp) sc.mageShieldHp = 0;
        }
        return o;
      }, sysId);
      if (sysId === 'kill_chain') ok(r4.stacks === 5 && r4.pct === 20, `擊殺連鎖：7 連殺疊到 ${r4.stacks} 層（上限 5）、攻速 +${r4.pct}%`);
      if (sysId === 'chain_lightning') ok(r4.hit === Math.min(3, r4.others), `連鎖閃電核：打中 ${r4.hit} 隻（場上其餘 ${r4.others}，上限 3）`);
      if (sysId === 'poison_mist') ok(r4.dmg > 0 && r4.far === 0, `毒霧領域：近身怪受傷 ${r4.dmg}、遠處怪 ${r4.far}`);
      if (sysId === 'time_slow') ok(r4.slowed && r4.pct === 30, `時間減速場：重擊後怪物被減速 ${r4.pct}%`);
    }
    if (['death_echo', 'adaptive_all', 'pet_resonance'].includes(sysId)) {
      const r5 = await p.evaluate((sid) => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const stats = B.getStats(); const o = {};
        const m = (sc.monsters || []).find((x) => x.hp > 0 && x.sprite);
        if (sid === 'death_echo') {
          for (let i = 0; i < 5; i++) sc.addDeathEcho({ perStackPct: 6, maxStacks: 3 }); o.stacks = sc._echoStacks;
          const hp = m.hp = m.maxHp = 1e12; m.armor = 0; sc._echoStacks = 0; sc.damageMonster(m, 1000, false, false); const d0 = hp - m.hp;
          m.hp = hp; sc._echoStacks = 3; sc._echoPct = 6; sc.damageMonster(m, 1000, false, false); const d3 = hp - m.hp; o.ratio = d3 / Math.max(1, d0); m.hp = 0;
        } else if (sid === 'adaptive_all') {
          let rnd = Math.random; Math.random = () => 0; const dm = [];
          m.atk = 30; sc.handleHeroDefeat = () => {}; const st = { ...stats, dodge: 0, block: 0, blockChance: 0 };
          for (let i = 0; i < 7; i++) { sc.playerHp = sc.playerMaxHp; sc.mageShieldHp = 0; const b = sc.playerHp; sc.performMonsterAttack(m, st, 1, true); dm.push(b - sc.playerHp); }
          Math.random = rnd; delete sc.handleHeroDefeat; o.first = dm[0]; o.last = dm[6]; o.ratio = dm[6] / dm[0]; sc.playerHp = sc.playerMaxHp; m.atk = 1;
        } else {
          sc._petAutoAtkAt = 0; o.mult = sc._sysPetCdMult;
        }
        return o;
      }, sysId);
      if (sysId === 'death_echo') ok(r5.stacks === 3 && Math.abs(r5.ratio - 1.18) < 0.03, `死亡回溯印記：連死 5 次疊到 ${r5.stacks} 層；3 層傷害 ×${r5.ratio.toFixed(3)}（期望 ≈1.18）`);
      if (sysId === 'adaptive_all') ok(r5.ratio > 0.8 && r5.ratio < 0.9, `全能適應：同類傷害第 7 次為第 1 次的 ${(r5.ratio * 100).toFixed(1)}%（期望 ≈85%）`);
      if (sysId === 'pet_resonance') { await p.waitForTimeout(1500); const v = await p.evaluate(() => window.__G.scene.getScene('BattleScene')._sysPetCdMult); ok(v === 0.85, `寵物共鳴：場景冷卻倍率 ${v}`); }
    }
    if (sysId === 'luck_thief,auto_turret,undead_furnace,mirror_cast') {
      const r6 = await p.evaluate(() => {
        const B = window.__IDLE_ARPG_BRIDGE__; const sc = window.__G.scene.getScene('BattleScene'); const st = B.getState();
        const m = (sc.monsters || []).find((x) => x.hp > 0 && x.sprite); const d0 = st.dust || 0, p0 = sc.potionCharges || 0;
        sc.potionCharges = 0; sc.potionMaxCharges = Math.max(sc.potionMaxCharges || 0, 5);
        let steals = 0, dust = 0, pot = 0;
        for (let i = 0; i < 60; i++) { sc.potionCharges = 0; const d1 = st.dust || 0, p1 = 0; sc.applySysSteal({ _stolen: false }); if ((st.dust || 0) > d1) dust++; if ((sc.potionCharges || 0) > p1) pot++; steals++; }
        return { steals, dust, pot, once: m && (sc.applySysSteal(m), m._stolen) };
      });
      ok(r6.dust > 10 && r6.pot > 5 && r6.dust + r6.pot === r6.steals && r6.once, `氣運偷竊之手：60 次偷竊 粉塵 ${r6.dust} 次／藥水充能 ${r6.pot} 次，且標記該怪已被偷`);
    }
    if (sysId === 'mirror_cast') {
      const r7 = await p.evaluate(() => {
        const sc = window.__G.scene.getScene('BattleScene'); const ms = (sc.monsters || []).filter((x) => x.hp > 0 && x.sprite).slice(0, 3);
        ms.forEach((m) => { m.maxHp = m.hp = 1e12; m.armor = 0; }); const now = sc.time.now;
        sc._activeDamageSource = '測試技能'; sc._activeDamageSourceUntil = now + 1000; sc._mirrorRec = { until: now + 900, name: '測試技能', hits: new Map() };
        const before = ms.map((m) => m.hp); ms.forEach((m) => sc.damageMonster(m, 1000, false, false));
        const dealt = ms.map((m, i) => before[i] - m.hp); const mid = ms.map((m) => m.hp);
        const total = sc.flushMirror(45); const mir = ms.map((m, i) => mid[i] - m.hp);
        // 鏡像本身不應再被記錄或再鏡像；普通攻擊（名稱不同）不被記錄
        sc._mirrorRec = { until: now + 900, name: '測試技能', hits: new Map() }; sc._activeDamageSource = '別的來源'; sc.damageMonster(ms[0], 1000, false, false); const rec2 = sc._mirrorRec.hits.size; sc._mirrorRec = null;
        sc.shouldAutoCastSkill = () => false;   // 之後的真實施放測試要等 ICD 結束，先停掉自動施放
        return { n: ms.length, dealt, mir, total, rec2 };
      });
      await p.waitForTimeout(6500);
      const r7b = await p.evaluate(() => {
        const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
        st.skillTree = { ...(st.skillTree || {}), m_fire_bolt: 5 }; st.equippedSkillsByClass = { ...(st.equippedSkillsByClass || {}), mage: ['m_fire_bolt', null, null] };
        sc.playerMp = sc.playerMaxMp; sc.slotCdTimers[0] = 1e9; sc._mirrorRec = null;
        let cast = false, recSet = false; try { cast = sc.castSkillSlot(0, true); recSet = !!sc._mirrorRec; } catch (e) { cast = 'ERR ' + e.message; }
        return { cast, recSet };
      });
      Object.assign(r7, r7b);
      const okRatio = r7.n > 0 && r7.dealt.every((d, i) => d > 0 && Math.abs(r7.mir[i] / d - 0.45) < 0.02);
      ok(okRatio && r7.rec2 === 0, `鏡像雙重詠：${r7.n} 個目標，鏡像傷害＝實際傷害 ×${(r7.mir[0] / r7.dealt[0]).toFixed(3)}（期望 0.45）；不同來源不被記錄；真實施放 ${r7.cast === true ? '成功' : r7.cast}、建立鏡像記錄 ${r7.recSet}`);
      ok(r7.cast === true && r7.recSet, '鏡像雙重詠：真實施放技能後會建立鏡像記錄');
    }
    await p.waitForTimeout(25000);
    const r = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { kills: s.kills || 0, gold: s.gold }; });
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(r.kills > 0 && bad.length === 0, `${sysId}：戰鬥 30 秒擊殺 ${r.kills}、無頁面錯誤${bad.length ? ' ' + JSON.stringify(bad.slice(0, 2)) : ''}`);
    await b.close();
  }
  process.exit(fail ? 1 : 0);
})();
