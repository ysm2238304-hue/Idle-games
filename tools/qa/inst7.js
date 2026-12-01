// V342 階段 7（真實點擊）：圖鑑分頁、外觀分頁與名片外框／光環、輪迴身份列、
// 限時挑戰規則強制執行（嘗試違規）、週首領機制（護盾免疫／狂暴／召喚／回復）、通關獎勵與返回主城、時限失敗。
// 用法：node tools/qa/inst7.js <S> <BASE> <seedgear 檔>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, SEED] = process.argv;
let __out = null;
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEED, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 40, maxStageReached: 60, rebirthCount: 10, abyssTierMax: 3 }, startBattle: true });
  const out = []; __out = out;
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const W = (ms) => p.waitForTimeout(ms);
  const openTab = async (t) => { await p.evaluate((t) => { document.getElementById('btn-open-ach-tower')?.click(); document.querySelector(`.acht-tab-btn[data-achtab="${t}"]`)?.click(); }, t); await W(450); };

  // ---- 分頁 ----
  await p.keyboard.press('KeyJ'); await W(700);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.acht-tab-btn')].map((x) => x.dataset.achtab));
  rec('成就視窗有 8 個分頁（含 V360 榜單）', JSON.stringify(tabs) === '["ach","quest","growth","codex","cosmetic","instance","rank","tower"]', JSON.stringify(tabs));

  // ---- 圖鑑 ----
  await openTab('codex');
  const c0 = await p.evaluate(() => ({ chips: document.querySelectorAll('[data-cdx-book]').length, cells: document.querySelectorAll('#ach-tower-body .set-section ~ div > div').length, txt: document.querySelector('#ach-tower-body').innerText.slice(0, 120) }));
  rec('圖鑑分頁：5 本圖鑑、條目格、進度條', c0.chips === 5 && c0.cells > 50, JSON.stringify({ chips: c0.chips, cells: c0.cells }));
  const k0 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().playStats.codex.monster.ch1_wolf || 0);
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.callbacks.onMonsterKilled({ id: 'ch1_wolf', name: '腐化野狼', stage: 5, isBoss: false, gold: 1, exp: 1 }, false); });
  const k1 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().playStats.codex.monster.ch1_wolf || 0);
  rec('擊殺怪物後怪物圖鑑解鎖並累計', k1 === k0 + 1, `${k0}→${k1}`);
  await p.evaluate(() => document.querySelector('[data-cdx-book="mythic"]').click()); await W(300);
  const mythCells = await p.evaluate(() => [...document.querySelectorAll('#ach-tower-body div')].filter((d) => d.textContent.trim() === '？？？').length);
  rec('神話圖鑑：未解鎖顯示「？？？」', mythCells >= 30, String(mythCells));
  // 撿到神話 → 解鎖（含被自動分解的裝備）
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.callbacks.onLootPickedUp({ uid: 'cdx1', name: '祖父・深淵巨劍', mythicId: 'mythic_grandfather', slot: 'weapon', rarity: 'mythic', classReq: 'all', level: 60, tier: 0, upgradeLevel: 0, perfection: 1, baseStat: { key: 'atk', value: 5 }, affixes: [], powerScore: 100, mythicEffect: { name: 'x', desc: 'y' }, mythicStats: { atkPct: 45 }, greaterCount: 1 }); });
  const mc = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().playStats.codex.mythic.mythic_grandfather);
  rec('撿到神話後神話圖鑑解鎖（記錄完美度）', mc === 1, String(mc));
  // 撿到普通裝備即使被過濾分解也解鎖
  const gearRes = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
    st.dropFilter.enabled = true; st.dropFilter.sets[0].minRarity = 'legendary'; st.dropFilter.active = 0;
    const n0 = Object.keys(st.playStats.codex.gear).length; const inv0 = st.inventory.length;
    sc.callbacks.onLootPickedUp({ uid: 'cdx2', name: 'T1・遠古・生鏽長劍', slot: 'weapon', rarity: 'common', classReq: 'warrior', level: 5, tier: 1, upgradeLevel: 0, baseStat: { key: 'atkFlat', value: 5 }, affixes: [], powerScore: 5 });
    const r = { n0, n1: Object.keys(st.playStats.codex.gear).length, inv0, inv1: st.inventory.length };
    st.dropFilter.enabled = false; return r;
  });
  rec('被撿取過濾自動分解的裝備也會解鎖裝備圖鑑', gearRes.n1 === gearRes.n0 + 1 && gearRes.inv1 === gearRes.inv0, JSON.stringify(gearRes));

  // ---- 外觀 ----
  await p.evaluate(() => { const st = window.__IDLE_ARPG_BRIDGE__.getState(); st.abyssTierMax = 3; st.rebirthCount = 10; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await openTab('cosmetic');
  const cos0 = await p.evaluate(() => ({ cards: document.querySelectorAll('.cos-card').length, on: document.querySelectorAll('[data-cos]:not([disabled])').length }));
  rec('外觀分頁：光環與外框卡片、已解鎖的可配戴（輪迴 10 次）', cos0.cards >= 28 && cos0.on >= 4, JSON.stringify(cos0));
  await p.evaluate(() => document.querySelector('[data-cos="frame:frame_rb10"]').click()); await W(300);
  await p.evaluate(() => document.querySelector('[data-cos="aura:aura_frost"]').click()); await W(300);
  await p.evaluate(() => document.querySelector('[data-cos="aura:aura_void"]')?.click()); await W(200); // 未解鎖：按鈕停用，點了也不會穿
  const cos1 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const ring = document.querySelector('#hud-top-left .hero-avatar-ring'); return { cos: s.cosmetic, frame: ring?.dataset.frame, id: document.getElementById('hud-identity')?.textContent }; });
  rec('配戴外框後名片頭像出現外框、身份列顯示輪迴與階級', cos1.cos.frame === 'frame_rb10' && cos1.cos.aura === 'aura_frost' && cos1.frame === 'frame_rb10' && /↻10/.test(cos1.id) && /T3/.test(cos1.id), JSON.stringify(cos1));
  await W(800);
  const aura = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return { has: !!sc.heroAura, id: sc._auraId }; });
  rec('戰鬥場景英雄腳下出現光環物件', aura.has && aura.id === 'aura_frost', JSON.stringify(aura));
  await p.evaluate(() => document.querySelector('[data-cos="aura:aura_frost"]').click()); await W(900);
  const aura2 = await p.evaluate(() => !!window.__G.scene.getScene('BattleScene').heroAura);
  rec('取下光環後光環物件移除', aura2 === false);
  const eq = await p.evaluate(() => { const st = window.__IDLE_ARPG_BRIDGE__.getState(); const before = JSON.stringify(window.__IDLE_ARPG_BRIDGE__.getStats()); st.cosmetic = { aura: '', frame: '' }; window.__IDLE_ARPG_BRIDGE__.refreshUI(); const a = JSON.stringify(window.__IDLE_ARPG_BRIDGE__.getStats()); return before === a; });
  rec('配戴外觀與否，戰鬥屬性完全相同', eq === true);

  // ---- 副本 ----
  await openTab('instance');
  const it0 = await p.evaluate(() => ({ weekly: !!document.getElementById('btn-weekly-start'), chal: document.querySelectorAll('[data-chal]').length, txt: document.querySelector('#ach-tower-body').innerText.slice(0, 90) }));
  rec('週首領／挑戰分頁：本週首領與 5 種挑戰', it0.weekly && it0.chal === 5 && /本週首領/.test(it0.txt), JSON.stringify(it0));
  await p.evaluate(() => document.querySelector('#modal-ach-tower #btn-close-ach-tower')?.click()); await W(200);

  // 啟動挑戰的輔助：直接呼叫場景（等同按鈕），等待怪物圖集載入
  const ensureBattle = async () => {
    for (let i = 0; i < 12; i++) {
      const scn = await p.evaluate(() => window.__G.scene.getScenes(true).map((x) => x.scene.key).join(','));
      if (!/TownScene/.test(scn) && /BattleScene/.test(scn)) return true;
      if (/TownScene/.test(scn)) await p.keyboard.press('KeyG');
      await W(1500);
    }
    return false;
  };
  const startRun = async (def) => {
    await ensureBattle();
    await p.evaluate((d) => { const sc = window.__G.scene.getScene('BattleScene'); sc.startInstanceRun(d); }, def);
    for (let i = 0; i < 20; i++) { await W(1000); const r = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return sc.instance ? { sp: sc.instance.spawned, ex: sc.instance.expected } : null; }); if (r && r.sp > 0 && r.sp === r.ex) { return p.evaluate(() => window.__G.scene.getScene('BattleScene').monsters.filter((m) => m.hp > 0 && m.isInstance).length); } }
    return 0;
  };
  const chDef = (id, rule, mobs = 4, timeSec = 120) => ({ kind: 'challenge', id, name: id, stage: 20, timeSec, mobs, rule, desc: '' });

  // 1) 寂靜修行：不能回血
  let n = await startRun(chDef('ch_silent', { noHeal: true }));
  rec('挑戰開始：進入副本模式、怪物生成、倒數列顯示', n >= 2 && await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return sc.towerMode && !!sc.instance && !document.getElementById('tower-hud-banner').classList.contains('hidden'); }), String(n));
  const silent = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); sc.playerHp = 10; sc.potionCharges = 3;
    const useRes = sc.usePotion(true); sc.healHero(500);
    sc.playerMp = sc.playerMaxMp; return { useRes, hp: sc.playerHp, charges: sc.potionCharges };
  });
  rec('寂靜修行：嘗試喝藥水與治療都無效（違規被擋下）', silent.useRes === false && silent.hp === 10 && silent.charges === 3, JSON.stringify(silent));
  // 離開（時限到）
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.endAt = 0; }); await W(2500);
  const ex1 = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return { inst: !!sc.instance, tower: sc.towerMode, banner: document.getElementById('tower-hud-banner').classList.contains('hidden'), hpFull: sc.playerHp === sc.playerMaxHp, claimed: window.__IDLE_ARPG_BRIDGE__.getState().playStats.challenges?.cleared?.ch_silent || 0 }; });
  rec('時限到：挑戰失敗、不給獎勵、副本狀態清除、血量還原', !ex1.inst && !ex1.tower && ex1.banner && ex1.hpFull && ex1.claimed === 0, JSON.stringify(ex1));
  await W(2500);

  // 2) 一技之長／徒手搏鬥：技能格限制
  n = await startRun(chDef('ch_single', { allowSlots: [0] }));
  const single = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); sc.playerMp = sc.playerMaxMp; sc.slotCdTimers = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9];
    const r1 = sc.castSkillSlot(1, true), r2 = sc.castSkillSlot(2, true), r0 = sc.castSkillSlot(0, true);
    return { r1, r2, r0 };
  });
  rec('一技之長：第 2、3 格技能被擋下，第 1 格可施放', single.r1 === false && single.r2 === false && single.r0 === true, JSON.stringify(single));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.def.rule = { allowSlots: [] }; sc.slotCdTimers = [1e9, 1e9, 1e9, 1e9, 1e9, 1e9]; sc.playerMp = sc.playerMaxMp; });
  const basic = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return [0, 1, 2, 3, 4, 5].map((i) => sc.castSkillSlot(i, true)); });
  rec('徒手搏鬥：6 格技能全部被擋下', basic.every((x) => x === false), JSON.stringify(basic));
  // 玻璃大砲：最大生命 30%
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.def.rule = { hpCap: 0.3 }; sc.syncMaxHp(); });
  const glass = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const full = window.__IDLE_ARPG_BRIDGE__.getStats().maxHp; return { max: sc.playerMaxHp, full, ratio: sc.playerMaxHp / full }; });
  rec('玻璃大砲：最大生命降為 30%', Math.abs(glass.ratio - 0.3) < 0.01, JSON.stringify(glass));
  // 通關：殺光所有怪 → 獎勵一次、旗標、紀錄
  const stBefore = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { crystals: s.soulCrystals || 0, prot: s.protectStones || 0, runes: Object.values(s.runes.bag).reduce((a, c) => a + c, 0), kills: s.playStats.kills }; });
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.def.id = 'ch_single'; sc.instance.def.rule = { allowSlots: [0] }; sc.monsters.filter((m) => m.hp > 0 && m.isInstance).forEach((m) => sc.damageMonster(m, 1e12, true, false)); });
  await W(1200);
  const cleared = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { cl: s.playStats.challenges.cleared.ch_single, flag: !!s.playStats.unlocks.challenge_any, crystals: s.soulCrystals || 0, prot: s.protectStones || 0, runes: Object.values(s.runes.bag).reduce((a, c) => a + c, 0), kills: s.playStats.kills, cc: s.playStats.challengeClears }; });
  rec('挑戰通關：記錄最佳時間、外觀旗標、魂晶／保護石／符文入帳', cleared.cl > 0 && cleared.flag && cleared.crystals > stBefore.crystals && cleared.prot > stBefore.prot && cleared.runes >= stBefore.runes + 2 && cleared.cc === 1, JSON.stringify({ stBefore, cleared }));
  rec('副本中的怪不計一般擊殺統計', cleared.kills === stBefore.kills, `${stBefore.kills}→${cleared.kills}`);
  await W(3200);
  const ex2 = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return { inst: !!sc.instance, tower: sc.towerMode }; });
  rec('通關後自動結束副本', !ex2.inst && !ex2.tower, JSON.stringify(ex2));
  await W(2500);

  // 3) 週首領機制
  const wkDef = (mech) => ({ kind: 'weekly', id: 'wb_test', name: '測試首領', tpl: 'boss_demon', mechanic: mech, stage: 30, timeSec: 150, bossHp: 20000000000, atkMult: 1, desc: '', rule: {} });
  n = await startRun(wkDef('shield'));
  rec('週首領開場：只有 1 隻首領、血量 = 設定值', n === 1 && await p.evaluate(() => { const m = window.__G.scene.getScene('BattleScene').monsters.find((x) => x.isWeeklyBoss); return m && m.maxHp === 20000000000; }));
  const shield = await p.evaluate(async () => {
    const sc = window.__G.scene.getScene('BattleScene'); const boss = sc.monsters.find((x) => x.isWeeklyBoss);
    sc.instance.nextShield = 0; await new Promise((r) => setTimeout(r, 400));
    const inv = boss.invulnUntil > sc.time.now; const hp0 = boss.hp; sc.damageMonster(boss, 5000, false, false); const hpShield = boss.hp;
    boss.invulnUntil = 0; sc.damageMonster(boss, 5000, false, false);
    return { inv, hp0, hpShield, hpAfter: boss.hp };
  });
  rec('護盾機制：護盾期間傷害無效，結束後可受傷', shield.inv && shield.hpShield === shield.hp0 && shield.hpAfter < shield.hpShield, JSON.stringify(shield));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.def.mechanic = 'enrage'; });
  const enr = await p.evaluate(async () => { const sc = window.__G.scene.getScene('BattleScene'); const boss = sc.monsters.find((x) => x.isWeeklyBoss); const a0 = boss.atk; boss.hp = Math.floor(boss.maxHp * 0.4); await new Promise((r) => setTimeout(r, 500)); return { a0, a1: boss.atk, enraged: sc.instance.enraged }; });
  rec('狂暴機制：血量低於 50% 攻擊提高 1.6 倍（只觸發一次）', enr.enraged && enr.a1 === Math.round(enr.a0 * 1.6), JSON.stringify(enr));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); window.__minions = 0; const orig = sc.spawnMonsterInstance.bind(sc); sc.spawnMonsterInstance = (d, ...a) => { const r = orig(d, ...a); if (d && d.isMinion && r !== null) window.__minions++; return r; }; sc.instance.def.mechanic = 'summon'; sc.instance.nextSummon = 0; });
  await W(4500);
  const summ = await p.evaluate(() => window.__minions);
  rec('召喚機制：召喚 3 隻爪牙（圖集未載入時會重試，不會空等 14 秒）', summ >= 3, String(summ));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.instance.def.mechanic = 'regen'; sc.instance.nextRegen = 0; const boss = sc.monsters.find((x) => x.isWeeklyBoss); boss.hp = Math.floor(boss.maxHp * 0.5); window.__regen0 = boss.hp; });
  await W(1300);
  const reg = await p.evaluate(() => { const boss = window.__G.scene.getScene('BattleScene').monsters.find((x) => x.isWeeklyBoss); return { before: window.__regen0, after: boss.hp }; });
  rec('回復機制：血量低於 70% 時每秒回復', reg.after > reg.before, JSON.stringify(reg));
  // 擊殺首領 → 通關獎勵（首次）
  const wb0 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { crystals: s.soulCrystals || 0, wc: s.playStats.weeklyClears || 0 }; });
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const boss = sc.monsters.find((x) => x.isWeeklyBoss); boss.invulnUntil = 0; sc.damageMonster(boss, 1e12, true, false); });
  await W(1500);
  const wb1 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { crystals: s.soulCrystals || 0, wc: s.playStats.weeklyClears || 0, clears: s.playStats.weekly.clears, flag: !!s.playStats.unlocks.weekly_any }; });
  rec('擊敗週首領：本週通關 1 次、魂晶與外觀旗標入帳', wb1.wc === wb0.wc + 1 && wb1.clears === 1 && wb1.flag && wb1.crystals > wb0.crystals, JSON.stringify({ wb0, wb1 }));
  await W(2500);
  // 死亡 → 失敗
  n = await startRun(wkDef('regen'));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const boss = sc.monsters.find((x) => x.isWeeklyBoss); for (let i = 0; i < 60 && sc.instance; i++) { sc.playerHp = 1; sc.performMonsterAttack(boss, sc.getStats(), 50, true); } }); // 有閃避率，重複到真的被打死為止
  await W(1500);
  const dead = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); return { inst: !!sc.instance, wc: window.__IDLE_ARPG_BRIDGE__.getState().playStats.weeklyClears }; });
  rec('副本中死亡：安全返回、副本結束、不計通關', !dead.inst && dead.wc === wb1.wc, JSON.stringify(dead));
  // 存檔
  const saved = await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.saveNow?.(); const raw = JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || '{}'); return { w: raw.playStats?.weekly?.clears, c: raw.playStats?.challenges?.cleared?.ch_single > 0, u: raw.playStats?.unlocks?.weekly_any, codex: Object.keys(raw.playStats?.codex?.monster || {}).length, cos: raw.cosmetic }; });
  rec('週首領／挑戰／圖鑑／外觀寫入存檔', saved.w === 1 && saved.c && saved.u && saved.codex >= 1, JSON.stringify(saved));
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})().catch((e) => { console.log((__out || []).join('\n')); console.log('CRASH', String(e.stack || e).slice(0, 600)); process.exit(1); });
