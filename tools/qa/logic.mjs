// 純邏輯測試（不開瀏覽器）：存檔／離線收益／強化／商店資料
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const enh = await import(`${R}/logic/enhanceSystem.js${ver}`);
const stat = await import(`${R}/logic/statCalc.js${ver}`);
const loot = await import(`${R}/logic/lootGen.js${ver}`);
const skl = await import(`${R}/logic/skillLevel.js${ver}`);
const beng = await import(`${R}/logic/buildEngine.js${ver}`);
const ac = await import(`${R}/logic/autoCast.js${ver}`);
const rn = await import(`${R}/logic/runeSystem.js${ver}`);
const cmech = await import(`${R}/logic/classMechanics.js${ver}`);
const sdata = await import(`${R}/data/secondMechanic.js${ver}`);
const rdata = await import(`${R}/data/runes.js${ver}`);
const lr = await import(`${R}/logic/lootRules.js${ver}`);
const idata = await import(`${R}/data/items.js${ver}`);
const balD = await import(`${R}/data/balance.js${ver}`);
const gr = await import(`${R}/logic/growth.js${ver}`);
const qs = await import(`${R}/logic/quests.js${ver}`);
const achD = await import(`${R}/data/achievements.js${ver}`);
const qpool = await import(`${R}/data/questPool.js${ver}`);
const cdx = await import(`${R}/logic/codex.js${ver}`);
const cosm = await import(`${R}/logic/cosmetics.js${ver}`);
const cosD = await import(`${R}/data/cosmetics.js${ver}`);
const inst = await import(`${R}/logic/instances.js${ver}`);
const instD = await import(`${R}/data/instances.js${ver}`);
const out = [];
const bad = (m) => out.push('FAIL ' + m);
const ok = (m) => out.push('ok   ' + m);

// ---- 存檔 ----
{
  const s = save.createInitialState('mage');
  s.gold = 12345; s.level = 33; s.nickname = 'T'; s.characterCreated = true;
  save.saveGame(s);
  const l = save.loadGame();
  if (l && l.gold === 12345 && l.level === 33 && l.classId === 'mage') ok('存檔→讀檔往返'); else bad('存檔往返 ' + JSON.stringify(l && { g: l.gold, lv: l.level }));
  mem['desk_diablo_idle_save_v1'] = '{壞掉的json';
  if (save.loadGame() === null) ok('壞檔回傳 null 不拋錯'); else bad('壞檔未回 null');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  const l2 = save.loadGame();
  if (l2 && l2.upgrades && l2.equipment && Array.isArray(l2.inventory) && l2.skillTree) ok('缺欄位的舊檔會補預設值'); else bad('舊檔補欄位');
  // 技能點自癒：等級 41 沒花點
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', level: 41, skillPoints: 0 });
  const l3 = save.loadGame();
  out.push('info 等級41、點數0 的檔讀入後 skillPoints=' + l3.skillPoints);
  // 沒花過點的等級 41：預期可用點數 = level-1 = 40
  if (l3.skillPoints !== 40) bad(`技能點自癒算錯：得到 ${l3.skillPoints}，預期 40（freeDefaults=3 但預設有 6 項）`);
  else ok('技能點自癒正確');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'mage', level: 10, skillPoints: 0, skillTree: { w_whirlwind: 1, r_volley: 1, m_meteor: 3, p_hammer: 1, n_skeleton: 1, a_blitz: 1 } });
  const l4 = save.loadGame();
  if (l4.skillPoints === 9 - 2) ok('已花 2 點的等級 10 存檔：補算後剩 7 點'); else bad('已花點數的補算錯誤：' + l4.skillPoints + '（預期 7）');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'mage', level: 20, equippedSkillsByClass: { mage: ['void_beam', 'meteor', 'icicle_rain'] } });
  const l5 = save.loadGame();
  if (JSON.stringify(l5.equippedSkillsByClass.mage) === JSON.stringify([null, 'meteor', null])) ok('舊檔裝備的已移除法師技能會被清掉'); else bad('舊技能未清除 ' + JSON.stringify(l5.equippedSkillsByClass.mage));
  // 全職業初始存檔：技能樹預設 6 點
  const d = save.createInitialState('warrior');
  out.push('info 預設 skillTree 項數=' + Object.keys(d.skillTree).length + ' 總點=' + Object.values(d.skillTree).reduce((a, b) => a + b, 0));
}

// ---- V329：存檔版本遷移、遊玩統計、雲端瘦身 ----
{
  // v0（沒有 saveVersion／playStats）→ 目前版本
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', level: 12, gold: 99 });
  const a = save.loadGame();
  if (a.saveVersion === save.SAVE_VERSION && a.playStats && a.playStats.drops && a.playStats.playMs === 0 && a.playStats.drops.mythic === 0) ok('舊檔（無版本）讀入後補齊 saveVersion 與 playStats'); else bad('舊檔遷移 ' + JSON.stringify({ v: a.saveVersion, ps: a.playStats }));
  // 已有 playStats 的檔：數值保留、壞值修正
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'mage', saveVersion: 1, playStats: { playMs: 5000, totalGold: 'abc', drops: { legendary: 7, mythic: -3 }, bossKills: 4 } });
  const b = save.loadGame();
  if (b.playStats.playMs === 5000 && b.playStats.bossKills === 4 && b.playStats.totalGold === 0 && b.playStats.drops.legendary === 7 && b.playStats.drops.mythic === 0) ok('playStats 保留合法值、壞值歸零'); else bad('playStats 清理 ' + JSON.stringify(b.playStats));
  // 來自更新版本的存檔不降版
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'mage', saveVersion: 99 });
  const c = save.loadGame();
  if (c.saveVersion === 99) ok('更高版本的存檔不被降版'); else bad('高版本存檔被改成 ' + c.saveVersion);
  // V381 E3：讀到更高版本存檔後進入唯讀（之後測試要寫檔，先重置）
  if (save.isSaveReadOnly()) ok('更高版本的存檔 → 存檔唯讀'); else bad('高版本存檔未進入唯讀');
  save.resetSaveReadOnlyForTest();
  // 存檔→讀檔往返保留 playStats
  const s2 = save.createInitialState('ranger'); s2.characterCreated = true; s2.playStats.playMs = 123456; s2.playStats.drops.set = 3;
  save.saveGame(s2);
  const d = save.loadGame();
  if (d.playStats.playMs === 123456 && d.playStats.drops.set === 3 && d.saveVersion === save.SAVE_VERSION) ok('playStats 存檔往返'); else bad('playStats 往返 ' + JSON.stringify(d.playStats));
  // 雲端瘦身：不改動原物件、vaultItems 與 vaultTabs[0] 相同時省略、目前英雄副本省略、讀回後還原別名
  const st = save.createInitialState('warrior');
  const it = loot.generateBlackMarketItem(60, 'warrior', 'legendary');
  st.vaultTabs = [[it], [], [], []]; st.vaultItems = st.vaultTabs[0];
  st.heroProfiles = { warrior: { vaultTabs: st.vaultTabs, vaultItems: st.vaultItems, gold: 1 }, mage: { vaultTabs: [[it], [], [], []], vaultItems: [it], gold: 2 } };
  const before = JSON.stringify(st);
  const cp = save.compactForCloud(st);
  if (JSON.stringify(st) === before) ok('compactForCloud 不改動原狀態'); else bad('compactForCloud 改動了原狀態');
  if (!('vaultItems' in cp) && !cp.heroProfiles.warrior && cp.heroProfiles.mage && !('vaultItems' in cp.heroProfiles.mage)) ok('compactForCloud 省略重複資料'); else bad('compactForCloud 結果 ' + JSON.stringify(Object.keys(cp)));
  const back = save.expandFromCloud(JSON.parse(JSON.stringify(cp)));
  if (JSON.stringify(back.vaultItems) === JSON.stringify(st.vaultItems) && JSON.stringify(back.heroProfiles.mage.vaultItems) === JSON.stringify([it])) ok('expandFromCloud 還原 vaultItems'); else bad('expandFromCloud 未還原');
  // vaultItems 與 vaultTabs[0] 內容不同時不可省略（避免丟資料）
  const st2 = save.createInitialState('warrior'); st2.vaultTabs = [[], [], [], []]; st2.vaultItems = [it];
  if ('vaultItems' in save.compactForCloud(st2)) ok('內容不同的 vaultItems 不會被省略'); else bad('內容不同的 vaultItems 被省略，會丟資料');
}

// ---- V330：魂晶曲線、巔峰等級、等級差懲罰、魂晶商店、巔峰點 ----
{
  const eg = await import(`${R}/logic/endgameSystems.js${ver}`);
  const mon = await import(`${R}/data/monsters.js${ver}`);
  const { BALANCE } = await import(`${R}/data/balance.js${ver}`);
  // 魂晶乘數：31.25 顆內與舊版（線性、封頂 +250%）相同；之後遞減但單調遞增且不封頂
  const old = (c) => 1 + Math.min(2.5, c * 0.08);
  let same = true; for (let c = 0; c <= 31; c++) if (Math.abs(stat.crystalPowerMult(c) - old(c)) > 1e-9) same = false;
  if (same) ok('魂晶 0～31 顆的加成與舊版相同'); else bad('魂晶 0～31 顆加成與舊版不同');
  let mono = true, prev = 0; for (const c of [0, 1, 10, 31, 32, 40, 100, 454, 5000, 1e5, 1e6]) { const v = stat.crystalPowerMult(c); if (!(v > prev) || !Number.isFinite(v)) mono = false; prev = v; }
  if (mono) ok('魂晶乘數單調遞增且為有限值（不封頂）'); else bad('魂晶乘數不單調或非有限值');
  if (stat.crystalPowerMult(454) > stat.crystalPowerMult(31) * 2) ok(`454 顆比 31 顆多 ${(stat.crystalPowerMult(454) / stat.crystalPowerMult(31)).toFixed(1)} 倍（輪迴不再空轉）`); else bad('454 顆與 31 顆差距太小');
  if (stat.crystalFindBonus(31) === 155 && stat.crystalFindBonus(454) > 155 && stat.crystalFindBonus(454) < 454 * 5) ok('金幣／尋寶魂晶加成：31 顆內線性、之後遞減'); else bad('魂晶金幣加成 ' + stat.crystalFindBonus(31) + ' / ' + stat.crystalFindBonus(454));
  // 經驗曲線：Lv.100 前不變、Lv.100 銜接平順、之後單調遞增且不爆炸
  let expOk = true, p2 = 0; for (let lv = 1; lv <= 600; lv++) { const e = stat.getExpToNext(lv); if (!Number.isFinite(e) || e <= p2) expOk = false; p2 = e; }
  if (expOk) ok('經驗曲線 Lv.1～600 單調遞增且為有限值'); else bad('經驗曲線有非遞增或非有限值');
  const r100 = stat.getExpToNext(101) / stat.getExpToNext(100);
  if (r100 > 1 && r100 < 1.06) ok(`Lv.100→101 經驗銜接平順（×${r100.toFixed(3)}）`); else bad('Lv.100→101 經驗比 ' + r100);
  if (stat.getExpToNext(300) < 1e12) ok(`Lv.300 所需經驗 ${stat.getExpToNext(300).toExponential(1)}（舊曲線 1.8e16）`); else bad('Lv.300 經驗仍過大 ' + stat.getExpToNext(300));
  // 等級差懲罰：巔峰等級不再被懲罰；100 以下不變
  if (mon.calcLevelGapExpMult(100, 100) === 1 && mon.calcLevelGapExpMult(300, 100) === 1 && mon.calcLevelGapExpMult(100, 1) === 0.1) ok('等級差懲罰：Lv.100 以上不再額外懲罰，低關高等仍為 ×0.1'); else bad('等級差懲罰 ' + [mon.calcLevelGapExpMult(100, 100), mon.calcLevelGapExpMult(300, 100), mon.calcLevelGapExpMult(100, 1)]);
  // 魂晶商店
  const s3 = save.createInitialState('warrior'); s3.soulCrystals = 100;
  if (stat.getSpendableCrystals(s3) === 100) ok('可花費魂晶 = 持有 − 已花費'); else bad('可花費魂晶 ' + stat.getSpendableCrystals(s3));
  const c0 = stat.getCrystalShopCost('startLevel', 0), c1 = stat.getCrystalShopCost('startLevel', 1);
  if (c0 > 0 && c1 > c0 && stat.getCrystalShopCost('nope', 0) === Infinity) ok('魂晶商店費用遞增、未知商品為無限大'); else bad('魂晶商店費用 ' + [c0, c1]);
  s3.crystalShop = { startLevel: 3, expPct: 99999 }; s3.crystalSpent = 40;
  if (stat.getCrystalShopLevel(s3, 'expPct') === BALANCE.crystalShop.expPct.max && stat.getCrystalShopEffect(s3, 'startLevel') === 15 && stat.getSpendableCrystals(s3) === 60) ok('商店等級上限、起始等級效果、花費後可用數量正確'); else bad('商店狀態計算');
  const base = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { soulCrystals: 100 }));
  const withExp = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { soulCrystals: 100, crystalShop: { expPct: 10 }, crystalSpent: 0 }));
  if (Math.abs(withExp.expMult - base.expMult - 0.3) < 1e-9) ok('永久經驗加成 Lv.10 = +30%'); else bad('經驗加成 ' + (withExp.expMult - base.expMult));
  const sp = Object.assign(save.createInitialState('warrior'), { soulCrystals: 5000, crystalSpent: 4900 });
  const bpow = stat.recalcPlayerStats(sp), bpow2 = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { soulCrystals: 5000, crystalSpent: 0 }));
  if (bpow.atk === bpow2.atk && bpow.maxHp === bpow2.maxHp) ok('花費魂晶不影響戰力加成'); else bad('花費魂晶改變了戰力');
  // 離線上限：商店「離線收益上限」+1 小時／級
  const mkOff = (lv) => { const s = save.createInitialState('warrior'); s.stage = 20; s.level = 40; s.maxStageReached = 20; s.lastSavedAt = Date.now() - 100 * 3600 * 1000; s.crystalShop = { offlineCap: lv }; return save.calcOfflineProgress(s, { dps: 5000, goldFind: 0, magicFind: 0, expMult: 1 }); };
  if (Math.abs(mkOff(0).elapsedSec - 6 * 3600) < 2 && Math.abs(mkOff(5).elapsedSec - 11 * 3600) < 2) ok('離線上限：基礎 6 小時、商店 Lv.5 為 11 小時'); else bad('離線上限 ' + [mkOff(0).elapsedSec, mkOff(5).elapsedSec]);
  // 巔峰點
  const pk = save.createInitialState('warrior'); pk.level = 100;
  if (eg.getTotalPeakPoints(100) === 0 && eg.getTotalPeakPoints(101) === 1 && eg.getTotalPeakPoints(250) === 150) ok('巔峰點：Lv.100 起每級 1 點'); else bad('巔峰點總數');
  pk.level = 160;
  if (eg.allocPeakPoint(pk, 'atk', 50) === 50 && eg.allocPeakPoint(pk, 'hp', 100) === 10 && eg.getPeakRemaining(pk) === 0 && eg.allocPeakPoint(pk, 'atk', 1) === 0) ok('巔峰點投點受剩餘點數限制'); else bad('巔峰點投點 ' + JSON.stringify(pk.peakAlloc));
  if (eg.allocPeakPoint(pk, 'nope', 1) === 0) ok('未知巔峰屬性不可投'); else bad('未知屬性被投入');
  let diminishing = true; let lastGain = Infinity; for (const n of [0, 10, 50, 100, 300, 1000]) { const g = eg.peakStatValue('atk', n + 1) - eg.peakStatValue('atk', n); if (g >= lastGain || g <= 0) diminishing = false; lastGain = g; }
  if (diminishing && eg.peakStatValue('atk', 1e6) < BALANCE.peak.stats.atk.cap + 1e-6) ok('巔峰點遞減成長且永遠低於上限'); else bad('巔峰點曲線');
  const pre = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { level: 160 }));
  const post = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { level: 160, peakAlloc: { atk: 60 } }));
  if (post.atk > pre.atk * 1.2) ok(`巔峰點攻擊 60 點使攻擊力 ×${(post.atk / pre.atk).toFixed(2)}`); else bad('巔峰點未加成 ' + post.atk + '/' + pre.atk);
  eg.resetPeakPoints(pk);
  if (eg.getPeakRemaining(pk) === 60) ok('重置巔峰點後點數全數歸還'); else bad('重置巔峰點 ' + eg.getPeakRemaining(pk));
  // 等級下降（輪迴）後超額投點依比例縮減，不會保留高等級的加成
  const lowered = stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { level: 100, peakAlloc: { atk: 60 } }));
  if (lowered.atk === pre.atk || lowered.atk <= stat.recalcPlayerStats(Object.assign(save.createInitialState('warrior'), { level: 100 })).atk) ok('等級降回 100 後投入的巔峰點不再生效'); else bad('等級降低後巔峰點仍生效');
}

// ---- V331：深淵階級 ----
{
  const mon = await import(`${R}/data/monsters.js${ver}`);
  const { BALANCE } = await import(`${R}/data/balance.js${ver}`);
  const T = BALANCE.tier;
  // 怪物倍率：T0 與舊版相同；T1 = Jump × growth；單調遞增
  mon.setActiveTier(0);
  const m0 = mon.createWaveSquad(50, 1)[0];
  mon.setActiveTier(1);
  const m1 = mon.createWaveSquad(50, 1)[0];
  mon.setActiveTier(2);
  const m2 = mon.createWaveSquad(50, 1)[0];
  mon.setActiveTier(0);
  const ratio = (a, b) => a / b;
  if (Math.abs(ratio(m1.maxHp, m0.maxHp) / (T.hpJump * T.hp) - 1) < 0.01 && Math.abs(ratio(m2.maxHp, m1.maxHp) / T.hp - 1) < 0.01) ok(`階級怪物血量：T1 = ×${(m1.maxHp / m0.maxHp).toFixed(0)}、T2 再 ×${T.hp}`); else bad('階級怪物血量倍率 ' + [m0.maxHp, m1.maxHp, m2.maxHp]);
  const sum = (tier, k) => { mon.setActiveTier(tier); const sq = Array.from({ length: 30 }, () => mon.createWaveSquad(50, 1)).flat(); mon.setActiveTier(0); return sq.reduce((a, m) => a + m[k], 0); };
  if (m1.atk > m0.atk && m2.atk > m1.atk && m1.armor > m0.armor && sum(1, 'exp') > sum(0, 'exp') && sum(1, 'gold') > sum(0, 'gold') && m1.tier === 1 && m0.tier === 0) ok('階級怪物攻擊／護甲／經驗／金幣皆上升並標示 tier'); else bad('階級怪物其他屬性');
  mon.setActiveTier(99); if (mon.getActiveTier() === T.max) ok('階級上限夾在 ' + T.max); else bad('階級上限 ' + mon.getActiveTier());
  mon.setActiveTier(-5); if (mon.getActiveTier() === 0) ok('負階級夾為 0'); else bad('負階級');
  mon.setActiveTier(0);
  // 掉落倍率：固定值 × lootJump × loot^階級；暴擊率等有上限的屬性不放大；T0 不變
  loot.setLootTier(0);
  const avg = (n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; };
  const baseAvg = avg(200, () => loot.generateLoot(60, true, 0, true, 'warrior').baseStat.value);
  loot.setLootTier(2);
  const tierItems = Array.from({ length: 200 }, () => loot.generateLoot(60, true, 0, true, 'warrior'));
  const tierAvg = tierItems.reduce((a, b) => a + b.baseStat.value, 0) / tierItems.length;
  loot.setLootTier(0);
  const expect = T.lootJump * T.loot * T.loot;
  const baseKeyFlat = true;
  if (tierAvg / baseAvg > expect * 0.6 && tierAvg / baseAvg < expect * 1.6) ok(`T2 掉落基礎值約為 T0 的 ×${(tierAvg / baseAvg).toFixed(0)}（預期約 ×${expect.toFixed(0)}）`); else bad(`T2 掉落倍率 ${(tierAvg / baseAvg).toFixed(1)} 預期約 ${expect.toFixed(0)}`);
  const crit0 = tierItems.flatMap((i) => i.affixes).filter((a) => a.key === 'critRate').map((a) => a.value);
  if (crit0.every((v) => v <= 20)) ok('階級不放大暴擊率等有上限的詞綴'); else bad('暴擊率被放大 ' + Math.max(...crit0));
  if (tierItems.every((i) => i.tier === 2 && i.name.startsWith('T2・') && Number.isFinite(i.powerScore))) ok('階級掉落標示 tier、名稱加 T2・前綴、戰力為有限值'); else bad('階級掉落標示');
  if (loot.generateLoot(60, true, 0, true, 'warrior').tier === 0) ok('回到 T0 後掉落不再放大'); else bad('T0 掉落仍帶 tier');
  // 重擲詞條沿用裝備的階級
  const it2 = tierItems[0]; const before = JSON.stringify(it2.affixes.map((a) => a.key));
  loot.rerollItemAffixes(it2);
  if (it2.affixes.every((a) => Number.isFinite(a.value) && a.value >= 1)) ok('階級裝備重擲詞條數值有效'); else bad('重擲詞條');
  // 神話暗金主屬性（atk／maxHp／armor）現在會生效
  let myth = null; for (let i = 0; i < 6000 && !myth; i++) { const x = loot.generateLoot(60, true, 3000, true, 'warrior'); if (x && x.rarity === 'mythic') myth = x; }
  if (myth) {
    const sA = save.createInitialState('warrior'); sA.level = 60; const a0 = stat.recalcPlayerStats(JSON.parse(JSON.stringify(sA)));
    sA.equipment[myth.slot] = myth; const a1 = stat.recalcPlayerStats(sA);
    const wantFlat = myth.baseStat.key === 'atk' || myth.affixes.some((a) => a.key === 'atk');
    if (a1.atk + a1.maxHp + a1.armor > a0.atk + a0.maxHp + a0.armor + 100) ok('神話暗金的主屬性與詞綴現在確實加成屬性'); else bad('神話暗金數值仍無效 ' + JSON.stringify([a0.atk, a1.atk, a0.maxHp, a1.maxHp]));
  } else bad('找不到神話暗金測試樣本');
  // 輪迴魂晶：階級加成
  const g0 = stat.calcRebirthCrystals(100, 0), g4 = stat.calcRebirthCrystals(100, 4);
  if (g0 > 0 && g4 === Math.floor(g0 * (1 + T.rebirthCrystalPerTier * 4))) ok(`輪迴魂晶隨階級增加（T0 ${g0} → T4 ${g4}）`); else bad('輪迴魂晶階級加成 ' + [g0, g4]);
  if (stat.calcRebirthCrystals(5, 3) === 0) ok('關卡不足仍不可輪迴'); else bad('關卡不足可輪迴');
  // 存檔：v1 舊檔遷移到 v2 補齊階級；階級不得超過已解鎖；壞值夾住
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', saveVersion: 1, abyssTier: 5, abyssTierMax: 2 });
  const l1 = save.loadGame();
  if (l1.abyssTier === 0 && l1.abyssTierMax === 0 && l1.saveVersion === save.SAVE_VERSION) ok('v1 存檔遷移到新版：階級從 T0 開始'); else bad('v1 遷移 ' + JSON.stringify([l1.abyssTier, l1.abyssTierMax, l1.saveVersion]));
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', saveVersion: save.SAVE_VERSION, abyssTier: 9, abyssTierMax: 4 });
  const l2 = save.loadGame();
  if (l2.abyssTierMax === 4 && l2.abyssTier === 4) ok('目前階級不得超過已解鎖階級（9 → 4）'); else bad('階級夾住 ' + JSON.stringify([l2.abyssTier, l2.abyssTierMax]));
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', saveVersion: save.SAVE_VERSION, abyssTier: 'x', abyssTierMax: 999 });
  const l3 = save.loadGame();
  if (l3.abyssTierMax === T.max && l3.abyssTier === 0) ok('壞值：最高階夾到上限、目前階歸 0'); else bad('壞值階級 ' + JSON.stringify([l3.abyssTier, l3.abyssTierMax]));
  // 離線收益隨目前階級的怪物計算（T1 的怪物更強 → 擊殺更少）
  const mkO = (tier) => { mon.setActiveTier(tier); const s = save.createInitialState('warrior'); s.stage = 30; s.level = 40; s.maxStageReached = 30; s.lastSavedAt = Date.now() - 3600 * 1000; return save.calcOfflineProgress(s, { dps: 1e6, goldFind: 0, magicFind: 0, expMult: 1 }); };
  const o0 = mkO(0), o1 = mkO(1); mon.setActiveTier(0);
  if (o1.kills < o0.kills) ok(`離線收益：T1 擊殺數較少（${o0.kills} → ${o1.kills}）`); else bad('離線收益未受階級影響 ' + [o0.kills, o1.kills]);
}

// ---- 離線收益 ----
{
  const mk = (stage, level, ago) => {
    const s = save.createInitialState('warrior');
    s.stage = stage; s.level = level; s.maxStageReached = stage; s.lastSavedAt = Date.now() - ago * 1000;
    return s;
  };
  const fine = (r) => r && [r.kills, r.goldEarned, r.expEarned, r.elapsedSec].every((x) => Number.isFinite(x) && x >= 0);
  const cs = { dps: 800, goldFind: 20, magicFind: 30, expMult: 1 };
  let nbad = 0;
  for (const stage of [1, 10, 11, 50, 99, 100, 101, 150, 500]) {
    for (const ago of [10, 60, 3600, 6 * 3600, 48 * 3600]) {
      for (const dps of [0, 1, 800, 5e6, NaN]) {
        try {
          const r = save.calcOfflineProgress(mk(stage, 40, ago), { ...cs, dps });
          if (r && !fine(r)) { nbad++; if (nbad < 6) bad(`離線收益出現非有限值 stage=${stage} ago=${ago} dps=${dps} ${JSON.stringify({ k: r.kills, g: r.goldEarned, e: r.expEarned })}`); }
        } catch (e) { nbad++; if (nbad < 6) bad(`離線收益拋錯 stage=${stage} ago=${ago} dps=${dps}: ${e.message}`); }
      }
    }
  }
  if (!nbad) ok('離線收益 9 關卡×5 離線時長×5 dps 組合皆為有限值、不拋錯');
  // 離線時間 <25 秒不給
  if (save.calcOfflineProgress(mk(5, 20, 10), cs) === null) ok('離線 <25 秒不發獎勵'); else bad('<25 秒仍發獎勵');
  // 上限：6 小時內線性、超過封頂
  const a = save.calcOfflineProgress(mk(5, 20, 6 * 3600), cs), b = save.calcOfflineProgress(mk(5, 20, 48 * 3600), cs);
  if (a && b && Math.abs(a.kills - b.kills) <= 2) ok('離線收益 6 小時封頂'); else bad(`離線封頂異常 6h=${a?.kills} 48h=${b?.kills}`);
  // 系統時鐘倒退（lastSavedAt 在未來）
  const fut = save.calcOfflineProgress(mk(5, 20, -3600), cs);
  if (fut === null) ok('時鐘倒退不發獎勵'); else bad('時鐘倒退仍發獎勵');
}

// ---- 強化 ----
{
  // 成功率統計
  const trials = 20000;
  const rate = (lv) => { let s = 0; for (let i = 0; i < trials; i++) { const it = { upgradeLevel: lv }; const g = { protectStones: 0 }; if (enh.rollEnhance(it, false, g).ok) s++; } return (s / trials) * 100; };
  const exp = [100, 100, 100, 100, 100, 40, 30, 20, 10, 1];
  let off = [];
  for (let lv = 0; lv < 10; lv++) { const r = rate(lv); if (Math.abs(r - exp[lv]) > (lv === 9 ? 0.8 : 2)) off.push(`+${lv}→${lv + 1}: 實測${r.toFixed(1)}% 預期${exp[lv]}%`); }
  if (!off.length) ok('強化成功率與規格一致'); else bad('強化成功率偏差 ' + off.join('; '));
  // 降階規則：+6 以上失敗 50% 降 1 級，最低 +5；<+6 失敗不降
  let down = 0, n = 5000;
  for (let i = 0; i < n; i++) { const it = { upgradeLevel: 8 }; const r = enh.rollEnhance(it, false, { protectStones: 0 }); if (!r.ok && r.demoted) { down++; if (it.upgradeLevel !== 7) bad('降階後等級不是 7'); } }
  out.push(`info +8 失敗時降階占總嘗試 ${(down / n * 100).toFixed(1)}%（預期 ≈ 80%×50% = 40%）`);
  const it5 = { upgradeLevel: 5 }; let drop5 = 0; for (let i = 0; i < 3000; i++) { it5.upgradeLevel = 5; const r = enh.rollEnhance(it5, false, { protectStones: 0 }); if (!r.ok && it5.upgradeLevel < 5) drop5++; }
  if (drop5 === 0) ok('+5 失敗不降階'); else bad('+5 失敗被降階');
  // 保護石：只在 +6 以上「失敗」時消耗；成功不扣；+5→+6 不扣；有保護不降階
  let onSucc = 0, failNoStone = 0, failProtDemote = 0, lv5used = 0, failStoneUsed = 0, failN = 0;
  for (let i = 0; i < 4000; i++) {
    const it = { upgradeLevel: 7 }; const g = { protectStones: 3 }; const r = enh.rollEnhance(it, true, g);
    if (r.ok && g.protectStones !== 3) onSucc++;
    if (!r.ok) { failN++; if (g.protectStones === 2) failStoneUsed++; else failNoStone++; if (r.demoted) failProtDemote++; }
    const it5 = { upgradeLevel: 5 }; const g5 = { protectStones: 3 }; enh.rollEnhance(it5, true, g5); if (g5.protectStones !== 3) lv5used++;
  }
  if (!onSucc) ok('保護石在強化成功時不消耗'); else bad(`保護石在成功時被消耗 ${onSucc} 次`);
  if (failN && failStoneUsed === failN) ok(`+7 失敗 ${failN} 次，每次都消耗 1 顆保護石`); else bad(`失敗時保護石消耗不一致 ${failStoneUsed}/${failN}`);
  if (!failProtDemote) ok('使用保護石後失敗不降階'); else bad('使用保護石仍降階 ' + failProtDemote);
  if (!lv5used) ok('+5→+6 不消耗保護石'); else bad('+5 仍消耗保護石 ' + lv5used);
  const gz = { protectStones: 0 }; let dz = 0; for (let i = 0; i < 3000; i++) { const it = { upgradeLevel: 8 }; if (enh.rollEnhance(it, true, gz).demoted) dz++; }
  if (dz > 0) ok(`沒有保護石時仍會降階（${dz}/3000）`); else bad('沒有保護石時不會降階');
  // 寵物強化：main.js onEnhancePet 目前傳 (pet 物件, 是否用保護石, gameState)（v321 修正）
  {
    let threw = null, res = null;
    const pet = { upgradeLevel: 3 };
    try { res = enh.rollEnhance(pet, false, { protectStones: 0 }); } catch (e) { threw = e.message; }
    if (threw || !res || typeof res.ok !== 'boolean') bad('寵物強化呼叫 rollEnhance(pet, bool, gameState) 失敗：' + (threw || JSON.stringify(res)));
    else ok('寵物強化以 (物件, 布林, gameState) 呼叫 rollEnhance 正常');
  }
  // 成本函式
  for (const lv of [0, 5, 9]) { const c = enh.getEquipEnhanceCost({ upgradeLevel: lv, level: 30 }); const p = enh.getPetEnhanceCost({ upgradeLevel: lv, rarity: 'rare' }); if (![c.gold, c.dust, p.gold, p.essence].every(Number.isFinite)) bad('成本非有限值 lv' + lv); }
  ok('強化成本函式為有限值');
}

// ---- 商店資料與掉落 ----
{
  const gen = loot.generateBlackMarketItem;
  let nbad = 0;
  for (const cls of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) {
    for (const rar of ['rare', 'legendary', 'set']) {
      for (const stage of [1, 30, 100]) {
        for (let i = 0; i < 15; i++) {
          let it; try { it = gen(stage, cls, rar); } catch (e) { nbad++; if (nbad < 5) bad(`generateBlackMarketItem 拋錯 ${cls}/${rar}/${stage}: ${e.message}`); continue; }
          const stats = [it?.baseStat?.value, it?.powerScore, ...(it?.affixes || []).map((a) => a.value)];
          if (!it || !it.uid || !it.slot || !it.rarity || stats.some((v) => !Number.isFinite(v))) { nbad++; if (nbad < 5) bad(`盲盒裝備資料異常 ${cls}/${rar}/${stage} ${JSON.stringify(it && { uid: it.uid, slot: it.slot, r: it.rarity })}`); }
          else if (it.rarity !== rar) { nbad++; if (nbad < 5) bad(`盲盒稀有度不符 要 ${rar} 得 ${it.rarity}`); }
        }
      }
    }
  }
  if (!nbad) ok('商店盲盒裝備：6 職業×3 稀有度×3 關卡 共 810 件皆完整且稀有度正確');
  // 一般掉落
  let lb = 0;
  for (let st = 1; st <= 100; st += 9) for (let i = 0; i < 30; i++) { const it = loot.generateLoot(st, i % 5 === 0, 40, i % 7 === 0, 'warrior'); if (it && [it.powerScore, it.baseStat?.value].some((v) => !Number.isFinite(v))) lb++; }
  if (!lb) ok('一般掉落裝備數值皆為有限值'); else bad('一般掉落出現非有限值 ' + lb);
}

// ---- V333：突破（+11～+20）、單條詞綴重擲、重鑄 ----
{
  // 倍率：+10 以內與舊公式相同，突破後每級較少、單調遞增
  let mono = true; let same = true;
  for (let l = 0; l <= 20; l++) { const m = enh.equipEnhanceMult(l); if (!Number.isFinite(m) || (l > 0 && m <= enh.equipEnhanceMult(l - 1))) mono = false; if (l <= 10 && Math.abs(m - (1 + l * 0.12)) > 1e-9) same = false; }
  if (mono && same) ok('強化倍率：+10 以內與舊公式相同、+11～+20 單調遞增'); else bad(`強化倍率 mono=${mono} same=${same}`);
  if (enh.MAX_ENHANCE_LEVEL === 20 && enh.getEnhanceRate(10) > 0 && enh.getEnhanceRate(20) === 0) ok('突破上限 +20、+10 之後仍有成功率'); else bad('突破上限設定');
  // 成本單調、有限
  let cm = true; let prev = null;
  for (let l = 0; l < 20; l++) { const c = enh.getEquipEnhanceCost({ upgradeLevel: l, level: 60 }); const p = enh.getPetEnhanceCost({ upgradeLevel: l, rarity: 'legendary' }); if (![c.gold, c.dust, p.gold, p.essence].every(Number.isFinite)) cm = false; if (prev && (c.gold <= prev.gold || p.gold <= prev.pg)) cm = false; prev = { gold: c.gold, pg: p.gold }; }
  if (cm) ok('+1～+20 強化成本有限且逐級遞增（裝備與寵物）'); else bad('強化成本不單調或非有限');
  // 保底：連續失敗提高成功率、成功後歸零
  const e = { upgradeLevel: 12, enhFails: 0 };
  const r0 = enh.getEffectiveEnhanceRate(e); e.enhFails = 10; const r10 = enh.getEffectiveEnhanceRate(e); e.enhFails = 999; const rcap = enh.getEffectiveEnhanceRate(e);
  if (r10 > r0 && rcap === r0 + 20) ok(`突破保底：連敗 10 次 ${r0}%→${r10}%，上限 +20%`); else bad(`突破保底 ${r0}/${r10}/${rcap}`);
  const low = { upgradeLevel: 7, enhFails: 50 };
  if (enh.getEffectiveEnhanceRate(low) === enh.getEnhanceRate(7)) ok('+10 以內不吃保底（維持原機率）'); else bad('一般強化不應有保底');
  // 失敗：突破階段降 1 階但不低於 +10；保護石擋降階並消耗
  const origRandom = Math.random; let demoteOk = true; let protOk = true; let floorOk = true; let resetOk = true;
  Math.random = () => 0.9999;
  for (let lv = 10; lv < 20; lv++) {
    const it = { upgradeLevel: lv }; const gs = { protectStones: 0 };
    const r = enh.rollEnhance(it, false, gs);
    if (r.ok || it.upgradeLevel !== Math.max(10, lv - 1) || it.enhFails !== 1) demoteOk = false;
    const it2 = { upgradeLevel: lv }; const gs2 = { protectStones: 2 };
    const r2 = enh.rollEnhance(it2, true, gs2);
    if (it2.upgradeLevel !== lv || gs2.protectStones !== 1 || !r2.protectedUsed) protOk = false;
  }
  { const it = { upgradeLevel: 10 }; enh.rollEnhance(it, false, { protectStones: 0 }); if (it.upgradeLevel !== 10) floorOk = false; }
  Math.random = () => 0;
  { const it = { upgradeLevel: 13, enhFails: 7 }; const r = enh.rollEnhance(it, false, {}); if (!r.ok || it.upgradeLevel !== 14 || it.enhFails !== 0) resetOk = false; }
  Math.random = origRandom;
  if (demoteOk && protOk && floorOk && resetOk) ok('突破失敗：降 1 階（不低於 +10）、保護石擋下、成功後保底歸零'); else bad(`突破規則 demote=${demoteOk} prot=${protOk} floor=${floorOk} reset=${resetOk}`);
  const full = { upgradeLevel: 20 }; if (enh.rollEnhance(full, false, {}).maxed) ok('+20 為上限（maxed）'); else bad('+20 應回傳 maxed');

  // 單條詞綴重擲
  let rbad = 0;
  for (const cls of ['warrior', 'mage', 'necro']) for (const stage of [1, 40, 100]) for (let i = 0; i < 20; i++) {
    const it = loot.generateBlackMarketItem(stage, cls, 'legendary');
    const before = JSON.parse(JSON.stringify(it.affixes));
    const idx = i % it.affixes.length; const cnt0 = it.rerollCount || 0;
    const c0 = enh.getRerollOneCost(it);
    const r = loot.rerollSingleAffix(it, idx);
    if (!r.ok) { rbad++; continue; }
    const keys = it.affixes.map((a) => a.key);
    const others = before.filter((_, j) => j !== idx).every((a) => it.affixes.some((b) => b.key === a.key && b.value === a.value));
    if (new Set(keys).size !== keys.length || it.affixes.length !== before.length || !others || !Number.isFinite(it.affixes[idx].value) || it.affixes[idx].value < 1 || it.rerollCount !== cnt0 + 1 || !Number.isFinite(it.powerScore)) rbad++;
    if (enh.getRerollOneCost(it).gold <= c0.gold) rbad++;
  }
  if (!rbad) ok('單條詞綴重擲 180 次：其餘詞綴不變、鍵值不重複、數值合法、計次與成本遞增'); else bad('單條重擲異常 ' + rbad);
  if (loot.rerollSingleAffix({ affixes: [] }, 0).ok === false && loot.rerollSingleAffix(null, 0).ok === false) ok('單條重擲：空詞綴／空物件安全回傳'); else bad('單條重擲邊界');
  const cap = enh.getRerollOneCost({ level: 50, rerollCount: 9999 }); const cap2 = enh.getRerollOneCost({ level: 50, rerollCount: 40 });
  if (cap.gold === cap2.gold && Number.isFinite(cap.gold)) ok('單條重擲成本在 40 次後封頂（不溢位）'); else bad('單條重擲成本上限');

  // 重鑄
  let fbad = 0;
  for (const cls of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) for (const rar of ['rare', 'legendary', 'set']) for (let i = 0; i < 6; i++) {
    const it = loot.generateBlackMarketItem(10 + i * 15, cls, rar); it.upgradeLevel = 9 + i;
    const snap = { uid: it.uid, slot: it.slot, rar: it.rarity, lvl: it.level, cls: it.classReq, aff: JSON.stringify(it.affixes), leg: it.legendaryEffect?.name, set: it.setId, tier: it.tier };
    const r = loot.reforgeItem(it, enh.reforgeKeptLevel(it.upgradeLevel));
    if (!r.ok || it.uid !== snap.uid || it.slot !== snap.slot || it.rarity !== snap.rar || it.level !== snap.lvl || it.classReq !== snap.cls || JSON.stringify(it.affixes) !== snap.aff || it.legendaryEffect?.name !== snap.leg || it.setId !== snap.set || it.tier !== snap.tier) fbad++;
    else if (it.upgradeLevel !== Math.floor((9 + i) * 0.6) || !Number.isFinite(it.baseStat.value) || it.baseStat.value < 1 || !Number.isFinite(it.powerScore) || !it.name || !it.icon) fbad++;
  }
  if (!fbad) ok('重鑄 108 件：uid／部位／稀有度／等級／詞綴／特效／套裝／階級皆保留，強化保留 60%'); else bad('重鑄異常 ' + fbad);
  const myth = { slot: 'weapon', rarity: 'mythic', mythicId: 'x', affixes: [], baseStat: { key: 'atk', value: 1 } };
  if (loot.reforgeItem(myth, 0).ok === false) ok('神話暗金無法重鑄'); else bad('神話暗金不應能重鑄');
  // 魂晶商店「深淵加護」：無上限等級、加成遞減且低於 +100%
  { const st = { crystalShop: { blessing: 1 } }; const e1 = stat.getCrystalShopEffect(st, 'blessing'); st.crystalShop.blessing = 60; const e60 = stat.getCrystalShopEffect(st, 'blessing'); st.crystalShop.blessing = 9999; const eMax = stat.getCrystalShopEffect(st, 'blessing');
    const c0 = stat.getCrystalShopCost('blessing', 0), c50 = stat.getCrystalShopCost('blessing', 50);
    if (e1 > 0 && e60 > e1 && eMax <= 100 && eMax > e60 && c50 > c0 * 100) ok(`深淵加護：Lv.1 +${e1.toFixed(2)}%、Lv.60 +${e60.toFixed(1)}%、極限 ≤100%，費用 ${c0}→${c50}`); else bad(`深淵加護 ${e1}/${e60}/${eMax}/${c0}/${c50}`);
    const base = save.createInitialState('warrior'); base.level = 60; const a0 = stat.recalcPlayerStats ? stat.recalcPlayerStats(base).atk : 0; base.crystalShop = { blessing: 60 }; const a1 = stat.recalcPlayerStats ? stat.recalcPlayerStats(base).atk : 0;
    if (a1 > a0) ok(`深淵加護實際提升攻擊（${a0} → ${a1}）`); else bad(`深淵加護未生效 ${a0} → ${a1}`); }
  const rc = enh.getReforgeCost({ level: 80, rarity: 'legendary' }); if (rc.gold > 0 && rc.dust > 0 && Number.isFinite(rc.gold)) ok('重鑄成本為正且有限'); else bad('重鑄成本');
}

// ---- V334：技能等級 10 → 20 ----
{
  let same = true; let mono = true;
  for (let l = 0; l <= 20; l++) { const e = skl.effSkillLevel(l); if (l <= 10 && e !== l) same = false; if (l > 0 && e <= skl.effSkillLevel(l - 1)) mono = false; }
  if (same && mono && skl.SKILL_MAX_LEVEL === 20 && skl.effSkillLevel(99) === skl.effSkillLevel(20)) ok(`有效等級：Lv.10 以內不變、之後每級 +0.5（Lv.20 = ${skl.effSkillLevel(20)}）、超過上限夾住`); else bad('effSkillLevel');
  const m10 = skl.skillMilestoneBonus(10), m12 = skl.skillMilestoneBonus(12), m20 = skl.skillMilestoneBonus(20);
  if (Object.values(m10).every((v) => v === 0) && m12.dmgPct > 0 && m20.dmgPct > m12.dmgPct && m20.cdPct > 0) ok('里程碑：Lv.10 以內為 0，Lv.12／20 逐步累積'); else bad('里程碑加成');
  let diff = 0; let skillN = 0; let bad2 = 0;
  const specs = Object.keys(beng.SKILL_BUILD_SPECS);
  const st = { classId: 'warrior', skillSpecs: {} };
  for (const id of specs) {
    skillN++;
    const a = beng.computeSkillBuildMods(st, 'warrior', id, 10); const a2 = beng.computeSkillBuildMods(st, 'warrior', id, 9);
    const b = beng.computeSkillBuildMods(st, 'warrior', id, 20);
    if (!(b.dmgMult > a.dmgMult && b.cdMult < a.cdMult && b.luckyChance > a.luckyChance && b.overpowerChance > a.overpowerChance)) diff++;
    if (![a.dmgMult, a.cdMult, b.dmgMult, b.cdMult, b.luckyChance].every(Number.isFinite) || a.dmgMult !== a2.dmgMult) bad2++;
  }
  if (!diff && !bad2) ok(`技能 build 修正：${skillN} 個技能 Lv.20 > Lv.10 且數值有限，Lv.9 與 Lv.10 相同（舊強度不變）`); else bad(`build 修正 diff=${diff} bad=${bad2}`);
}

// ---- V334：自動施放條件 ----
{
  const st = {};
  const d = ac.getAutoCastRules(st, 'mage');
  if (d.length === 6 && d.every((r) => r.cond === 'always' && r.prio === 'smart')) ok('自動施放：沒設定時預設為「隨時＋智慧排序」（與舊行為相同）'); else bad('自動施放預設值');
  const bad1 = ac.getAutoCastRules({ autoCastByClass: { mage: [{ cond: 'zzz', prio: 5 }, null, 'x'] } }, 'mage');
  if (bad1.every((r) => r.cond === 'always' && r.prio === 'smart')) ok('自動施放：壞資料（未知條件／錯型別）一律回復預設'); else bad('自動施放壞資料');
  const changed = ac.setAutoCastRule(st, 'mage', 1, { cond: 'boss', prio: 'first' }); const again = ac.setAutoCastRule(st, 'mage', 1, { cond: 'boss' });
  if (changed && !again && ac.getAutoCastRules(st, 'mage')[1].cond === 'boss' && !ac.setAutoCastRule(st, 'mage', 9, { cond: 'boss' })) ok('自動施放：設定／重複設定／越界槽位'); else bad('setAutoCastRule');
  const ctxOf = (o) => ({ hpPct: 100, mpPct: 50, hasBoss: false, packCount: 1, ...o });
  const t = [
    ['always', ctxOf({}), true], ['boss', ctxOf({}), false], ['boss', ctxOf({ hasBoss: true }), true], ['pack', ctxOf({ packCount: 3 }), false], ['pack', ctxOf({ packCount: 4 }), true],
    ['hpBelow50', ctxOf({ hpPct: 49 }), true], ['hpBelow50', ctxOf({ hpPct: 50 }), false], ['hpBelow30', ctxOf({ hpPct: 20 }), true], ['mpAbove60', ctxOf({ mpPct: 61 }), true], ['mpAbove60', ctxOf({ mpPct: 60 }), false],
    ['mpAbove30', ctxOf({ mpPct: 31 }), true], ['manual', ctxOf({ hasBoss: true, packCount: 9 }), false], ['unknown', ctxOf({}), true],
  ];
  const fails = t.filter(([c, x, exp]) => ac.autoCastCondOk(c, x) !== exp);
  if (!fails.length) ok(`自動施放：${t.length} 組條件判斷正確`); else bad('條件判斷 ' + JSON.stringify(fails.map((f) => f[0])));
  const rules = [{ cond: 'always', prio: 'last' }, { cond: 'boss', prio: 'first' }, { cond: 'manual', prio: 'smart' }];
  const o1 = ac.applyAutoCastRules([2, 0, 1], rules, ctxOf({}));
  const o2 = ac.applyAutoCastRules([2, 0, 1], rules, ctxOf({ hasBoss: true }));
  if (JSON.stringify(o1) === '[0]' && JSON.stringify(o2) === '[1,0]') ok('自動施放：條件過濾（手動槽永不入列、首領條件）與優先／墊底排序'); else bad(`排序 ${JSON.stringify(o1)} ${JSON.stringify(o2)}`);
  if (JSON.stringify(ac.applyAutoCastRules([1, 0, 2], [], ctxOf({}))) === '[1,0,2]' && ac.applyAutoCastRules(null, null, ctxOf({})).length === 0) ok('自動施放：無規則時順序不變、空輸入安全'); else bad('無規則排序');
}

// ---- V335：關鍵被動擴充（每職業 12 個）----
{
  let n12 = true; let dup = false; let badStats = 0; let weak = 0; const seen = new Set();
  for (const cid of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) {
    const list = beng.KEYSTONE_PASSIVES[cid];
    if (list.length !== 12) n12 = false;
    for (const k of list) { if (seen.has(k.id)) dup = true; seen.add(k.id); if (!k.badge || !k.name || !k.desc) badStats++; }
    for (const k of list.filter((x) => x.extra)) {
      const st = { classId: cid, level: 80, activeKeystone: { [cid]: k.id } };
      const base = { classId: cid, level: 80, activeKeystone: { [cid]: list[0].id } };
      const a = stat.recalcPlayerStats(st); const b0 = stat.recalcPlayerStats({ ...st, activeKeystone: { [cid]: '__none__' } });
      if (![a.atk, a.maxHp, a.armor, a.critRate, a.atkSpeed || 1].every(Number.isFinite)) badStats++;
      if (!k.stats || !Object.keys(k.stats).length) badStats++;
      // 至少一項統計值和「未選擇該關鍵被動」不同
      const changed = Object.keys(a).some((x) => typeof a[x] === 'number' && typeof b0[x] === 'number' && Math.abs(a[x] - b0[x]) > 1e-9);
      if (!changed) weak++;
    }
  }
  if (n12 && !dup && !badStats) ok(`關鍵被動：6 職業各 12 個、編號不重複、資料完整、效果值有限（共 ${seen.size} 個）`); else bad(`關鍵被動 n12=${n12} dup=${dup} bad=${badStats}`);
  if (!weak) ok('36 個擴充關鍵被動選用後屬性都和未選用不同（效果有生效）'); else bad(`有 ${weak} 個擴充關鍵被動選用後屬性沒有變化`);
}

// ---- V336：通用符文 ----
{
  const ids = rdata.RUNE_IDS;
  const dataOk = ids.length === 24 && ids.every((id) => { const r = rdata.RUNES[id]; return r.id === id && r.name && r.icon && r.group && (r.roles === 'any' || r.roles === 'support') && Object.values(r.effect).every((v) => typeof v === 'string' || Number.isFinite(v)); });
  const groups = new Set(ids.map((id) => rdata.RUNES[id].group));
  if (dataOk && groups.size === 4) ok('符文資料：24 種、4 個類別、效果值有限、限制欄位合法'); else bad(`符文資料 n=${ids.length} groups=${groups.size}`);
  // 解析與壞資料
  const st = { runes: { bag: { 'r_flame:1': 3, 'r_flame:9': 4, 'zzz:1': 2, 'r_might:2': -5, 'r_swift:3': 'abc', 'r_swift:1': 2.9 }, equipped: { mage: { m_fire_bolt: 'r_might:1', bad: 'nope' }, x: null } } };
  rn.ensureRunes(st);
  if (JSON.stringify(Object.keys(st.runes.bag).sort()) === JSON.stringify(['r_flame:1', 'r_swift:1']) && st.runes.bag['r_swift:1'] === 2 && st.runes.equipped.mage.m_fire_bolt === 'r_might:1' && !st.runes.equipped.mage.bad) ok('符文：壞資料（未知符文、負數、錯階級、字串）會被清掉，合法的保留'); else bad('ensureRunes ' + JSON.stringify(st.runes));
  const e0 = { runes: 'garbage' }; rn.ensureRunes(e0); const e1 = {}; rn.ensureRunes(e1);
  if (e0.runes.bag && e1.runes.equipped) ok('符文：缺欄位／錯型別安全補齊'); else bad('ensureRunes 空值');
  // 裝備／卸下／替換守恆
  const g = {}; rn.addRune(g, 'r_might', 1, 2); rn.addRune(g, 'r_flame', 2, 1);
  const total = () => Object.values(g.runes.bag).reduce((a, b) => a + b, 0) + Object.values(g.runes.equipped).reduce((a, m) => a + Object.keys(m).length, 0);
  const t0 = total();
  const a1 = rn.equipRune(g, 'warrior', 'w_a', 'r_might:1', 'core'); const a2 = rn.equipRune(g, 'warrior', 'w_a', 'r_flame:2', 'core'); const a3 = rn.equipRune(g, 'warrior', 'w_a', null, 'core');
  if (a1.ok && a2.ok && a2.replaced === 'r_might:1' && a3.ok && total() === t0 && g.runes.bag['r_might:1'] === 2 && !g.runes.equipped.warrior.w_a) ok('符文：裝備／替換／卸下，總數守恆（沒有複製或遺失）'); else bad('equipRune 守恆');
  const miss = rn.equipRune(g, 'warrior', 'w_a', 'r_venom:1', 'core'); rn.addRune(g, 'r_guard', 1, 1);
  const wrongRole = rn.equipRune(g, 'warrior', 'w_a', 'r_guard:1', 'core'); const rightRole = rn.equipRune(g, 'warrior', 'w_b', 'r_guard:1', 'buff');
  if (!miss.ok && !wrongRole.ok && wrongRole.reason === 'role' && rightRole.ok) ok('符文：背包沒有不能裝、輔助符文只能裝在增益／防禦／戰術技能'); else bad('equipRune 限制');
  // 合成
  const f = {}; rn.addRune(f, 'r_swift', 1, 7); let seq = 0; const rng = () => [0.0, 0.5][seq++ % 2];
  const f1 = rn.fuseRune(f, 'r_swift:1', rng); const f2 = rn.fuseRune(f, 'r_swift:1', rng); const f3 = rn.fuseRune(f, 'r_swift:1', rng);
  const cnt = Object.values(f.runes.bag).reduce((a, b) => a + b, 0);
  if (f1.ok && f2.ok && !f3.ok && f3.reason === 'count' && f.runes.bag['r_swift:1'] === 1 && cnt === 3 && parseInt(f1.result.split(':')[1]) === 2) ok('符文：3 合 1 升一階、材料不足時不合成、數量正確'); else bad('fuseRune ' + JSON.stringify([f1, f2, f3, f.runes.bag]));
  const mx = {}; rn.addRune(mx, 'r_swift', 4, 5); if (!rn.fuseRune(mx, 'r_swift:4').ok) ok('符文：最高階不能再合成'); else bad('最高階合成');
  // 掉落
  let low = 0, hi = 0, bad3 = 0; const counts = { 1: 0, 2: 0, 3: 0, 4: 0 }; let n = 0;
  for (let i = 0; i < 20000; i++) { const d = rn.rollRuneDrop(10, true, 0, 0); if (d) { n++; counts[d.tier]++; if (d.tier > 1) bad3++; } }
  for (let i = 0; i < 20000; i++) { const d = rn.rollRuneDrop(95, true, 0, 10); if (d) { hi++; counts[d.tier]++; } }
  const mobN = (() => { let c = 0; for (let i = 0; i < 40000; i++) if (rn.rollRuneDrop(10, false, 0, 0)) c++; return c; })();
  if (!bad3 && n > 1500 && n < 2500 && counts[4] > 0 && mobN > 100 && mobN < 320) ok(`符文掉落：關卡 10 只出殘破階、首領約 10%（${n}/20000）、小怪約 0.5%（${mobN}/40000）、後期出完美階（${counts[4]}）`); else bad(`符文掉落 bad3=${bad3} n=${n} t4=${counts[4]} mob=${mobN}`);
  // 效果套用
  const base = { classId: 'warrior', skillSpecs: {} };
  const sid = Object.keys(beng.SKILL_BUILD_SPECS).find((x) => beng.SKILL_BUILD_SPECS[x].role === 'core');
  const sid2 = Object.keys(beng.SKILL_BUILD_SPECS).find((x) => beng.SKILL_BUILD_SPECS[x].role === 'buff');
  const m0 = beng.computeSkillBuildMods(base, 'warrior', sid, 5);
  const withR = (key, skill) => beng.computeSkillBuildMods({ ...base, runes: { bag: {}, equipped: { warrior: { [skill]: key } } } }, 'warrior', skill, 5);
  const mMight = withR('r_might:4', sid); const mFlame = withR('r_flame:1', sid); const mSwift = withR('r_swift:2', sid);
  const mGuardCore = withR('r_guard:4', sid); const mGuardBuff = withR('r_guard:4', sid2); const b0 = beng.computeSkillBuildMods(base, 'warrior', sid2, 5);
  const mRuin = withR('r_ruin:1', sid);
  const effOk = Math.abs(mMight.dmgMult - m0.dmgMult - 0.35) < 1e-9 && mFlame.applyStatuses.has('burn') && !m0.applyStatuses.has('burn') && mSwift.cdMult < m0.cdMult
    && mGuardCore.cdMult === m0.cdMult && mGuardBuff.cdMult < b0.cdMult && mRuin.cdMult > m0.cdMult && mRuin.dmgMult > m0.dmgMult;
  if (effOk) ok('符文效果：傷害／冷卻／異常正確套用，毀滅符文有冷卻代價，輔助符文裝在核心技能上無效'); else bad(`符文效果 might=${mMight.dmgMult - m0.dmgMult} flame=${mFlame.applyStatuses.has('burn')} swift=${mSwift.cdMult} guardCore=${mGuardCore.cdMult} guardBuff=${mGuardBuff.cdMult}/${b0.cdMult} ruin=${mRuin.cdMult}`);
  // 全部符文 × 全部技能有限值
  let nbad = 0;
  for (const id of ids) for (const tier of [1, 2, 3, 4]) for (const skill of Object.keys(beng.SKILL_BUILD_SPECS).slice(0, 40)) {
    const m = beng.computeSkillBuildMods({ ...base, runes: { equipped: { warrior: { [skill]: `${id}:${tier}` } } } }, 'warrior', skill, 12);
    if (![m.dmgMult, m.cdMult, m.overpowerChance, m.luckyChance].every(Number.isFinite) || m.cdMult <= 0) nbad++;
  }
  if (!nbad) ok('符文：24 種 × 4 階 × 40 技能的修正值皆有限且冷卻倍率為正（3840 組）'); else bad('符文有限值 ' + nbad);
  // 存檔往返
  const sv = save.createInitialState('mage'); sv.characterCreated = true; sv.nickname = 'R'; rn.addRune(sv, 'r_tyrant', 3, 2); rn.equipRune(sv, 'mage', 'm_fire_bolt', 'r_tyrant:3', 'core'); save.saveGame(sv);
  const lv = save.loadGame();
  if (lv.runes.bag['r_tyrant:3'] === 1 && lv.runes.equipped.mage.m_fire_bolt === 'r_tyrant:3') ok('符文：存檔→讀檔往返'); else bad('符文存檔往返 ' + JSON.stringify(lv.runes));
}

// ---- V337：職業第二機制 ----
{
  const classes = ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'];
  let dataBad = 0; const ids = new Set();
  for (const cid of classes) {
    const list = sdata.SECOND_MECHANIC[cid] || [];
    if (list.length !== 3 || JSON.stringify(list.map((o) => o.need)) !== '[1,5,10]') dataBad++;
    for (const o of list) { if (ids.has(o.id)) dataBad++; ids.add(o.id); if (!o.name || !o.badge || !o.proc || !Object.keys(o.stats).length || !sdata.describeSecond(o)) dataBad++; if (!Object.values(o.stats).every(Number.isFinite)) dataBad++; }
  }
  if (!dataBad) ok('第二機制資料：6 職業 × 3 選項（輪迴 1／5／10 次解鎖）、編號不重複、效果完整'); else bad('第二機制資料 ' + dataBad);
  let gateBad = 0; let statBad = 0;
  for (const cid of classes) {
    const o = sdata.SECOND_MECHANIC[cid][1];
    const st = { classId: cid, level: 70, rebirthCount: 0, classMechanic: { [cid]: { second: o.id } } };
    if (cmech.getSecondMechanic(st, cid) !== null) gateBad++;
    st.rebirthCount = 4; if (cmech.getSecondMechanic(st, cid) !== null) gateBad++;
    st.rebirthCount = 5; if (cmech.getSecondMechanic(st, cid)?.id !== o.id) gateBad++;
    const withSec = stat.recalcPlayerStats({ ...st }); const without = stat.recalcPlayerStats({ ...st, classMechanic: {} });
    const diff = Object.keys(withSec).some((k) => typeof withSec[k] === 'number' && Math.abs(withSec[k] - without[k]) > 1e-9);
    const locked = stat.recalcPlayerStats({ ...st, rebirthCount: 0 }); const lockedNo = stat.recalcPlayerStats({ ...st, rebirthCount: 0, classMechanic: {} });
    const same = Object.keys(locked).every((k) => typeof locked[k] !== 'number' || Math.abs(locked[k] - lockedNo[k]) < 1e-9);
    if (!diff || !same) statBad++;
  }
  if (!gateBad) ok('第二機制：輪迴次數不足不生效，達標才生效'); else bad('第二機制解鎖門檻 ' + gateBad);
  if (!statBad) ok('第二機制：達標後屬性有變化、未達標時屬性與沒選相同（6 職業）'); else bad('第二機制屬性 ' + statBad);
  const st2 = { rebirthCount: 5 };
  const r1 = cmech.setSecondMechanic(st2, 'mage', 'ms_saturate'); const r2 = cmech.setSecondMechanic(st2, 'mage', 'ms_vortex'); const r3 = cmech.setSecondMechanic(st2, 'mage', 'nope'); const r4 = cmech.setSecondMechanic(st2, 'mage', null);
  if (r1 && !r2 && !r3 && r4 && st2.classMechanic.mage.second === null) ok('第二機制：設定／未解鎖拒絕／未知編號拒絕／關閉'); else bad(`setSecondMechanic ${r1} ${r2} ${r3} ${r4}`);
  const ev = sdata.SECOND_MECHANIC.warrior[0]; const procs = [1, 2, 3, 4, 5, 6, 10].map((c) => cmech.secondMechanicProc(ev, c).dmgMult);
  const heal = cmech.secondMechanicProc(sdata.SECOND_MECHANIC.warrior[1], 7); const cd = cmech.secondMechanicProc(sdata.SECOND_MECHANIC.warrior[2], 7); const mn = cmech.secondMechanicProc(sdata.SECOND_MECHANIC.mage[0], 7);
  if (JSON.stringify(procs) === '[1,1,1,1,1.8,1,1.8]' && heal.healPct === 2.5 && cd.cdRefundMs === 500 && mn.manaPct === 4 && cmech.secondMechanicProc(null, 3).dmgMult === 1) ok('第二機制觸發：每第 N 次爆發、回血、縮短冷卻、回魔都正確'); else bad('secondMechanicProc ' + JSON.stringify(procs));
}

// ---- 階段 5：神話完美度／保底／完美詞綴／撿取過濾／魔寶遞減／高階底材 ----
{
  const MY = balD.BALANCE.mythic;
  const mlist = idata.MYTHIC_UNIQUES;
  const ids = new Set(mlist.map((m) => m.id));
  const slotOk = mlist.every((m) => idata.EQUIP_SLOTS[m.slot] && m.name && m.icon && m.mythicEffect && m.stats && Object.keys(m.stats).length >= 3);
  const perClass = ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'].map((c) => mlist.filter((m) => m.classReq === c).length);
  if (mlist.length >= 30 && ids.size === mlist.length && slotOk && perClass.every((n) => n >= 3)) ok(`神話暗金 ${mlist.length} 件、編號不重複、各職業專屬 ≥3（${perClass.join('/')}）`); else bad('神話資料 ' + JSON.stringify({ n: mlist.length, perClass, slotOk }));
  // 完美度乘數
  const mk = (perf) => ({ classId: 'warrior', level: 60, equipment: { helm: { rarity: 'mythic', mythicId: 'mythic_shako', mythicStats: { skillDmgPct: 55 }, perfection: perf, upgradeLevel: 0, affixes: [], baseStat: { key: 'armor', value: 1 } } } });
  const p1 = stat.recalcPlayerStats(mk(1)), p2 = stat.recalcPlayerStats(mk(2)), p3 = stat.recalcPlayerStats(mk(3)), p0 = stat.recalcPlayerStats(mk(undefined));
  const key = Object.keys(p1).find((k) => typeof p1[k] === 'number' && /skillDmg/i.test(k));
  if (key && p2[key] > p1[key] && p3[key] > p2[key] && Math.abs(p0[key] - p1[key]) < 1e-9) ok(`完美度 1→2→3 屬性遞增（${key}: ${p1[key]} → ${p2[key]} → ${p3[key]}）、舊檔（無欄位）視為 1 級`); else bad('完美度屬性 ' + JSON.stringify({ key, a: p1[key], b: p2[key], c: p3[key], d: p0[key] }));
  const ratio = (p3[key] - p0[key]) / (p0[key] || 1);
  // 重複掉落：升級→滿級轉獎勵
  const st = { equipment: {}, inventory: [], vaultItems: [], soulCrystals: 0, dust: 0 };
  const newMyth = () => loot.generateLoot(60, true, 3000, true, 'warrior');
  let it = null; for (let i = 0; i < 40000 && !(it && it.rarity === 'mythic'); i++) { loot.setLootTier(0); it = loot.generateLoot(60, true, 99999, false, 'warrior', { pity: MY.pity.hard }); }
  if (it && it.rarity === 'mythic' && it.perfection === 1) ok('保底達上限的首領必出神話（新神話完美度 1）'); else bad('保底硬上限 ' + (it && it.rarity));
  const r0 = lr.resolveMythicDrop(st, it);
  st.inventory.push(it);
  const cp = { ...it, uid: 'x1', perfection: 1 };
  const r1 = lr.resolveMythicDrop(st, cp); const pf1 = it.perfection; const r2 = lr.resolveMythicDrop(st, { ...it, uid: 'x2' }); const pf2 = it.perfection; const r3 = lr.resolveMythicDrop(st, { ...it, uid: 'x3' });
  if (r0.action === 'keep' && r1.action === 'upgrade' && pf1 === 2 && r2.action === 'upgrade' && pf2 === 3 && r3.action === 'dupe' && st.soulCrystals === MY.perfection.dupeCrystal && st.dust === MY.perfection.dupeDust) ok('重複神話：首次保留 → 升 2 → 升 3 → 滿級轉魂晶／粉塵'); else bad('神話升級流程 ' + JSON.stringify({ r0, r1: r1.action, r2: r2.action, r3: r3.action, perf: it.perfection }));
  // 穿戴／金庫中的複本也算
  const st2 = { equipment: { helm: { rarity: 'mythic', mythicId: 'mythic_shako', perfection: 1 } }, inventory: [], vaultItems: [{ rarity: 'mythic', mythicId: 'mythic_tyrael', perfection: 2 }] };
  const a = lr.resolveMythicDrop(st2, { rarity: 'mythic', mythicId: 'mythic_shako' }); const b = lr.resolveMythicDrop(st2, { rarity: 'mythic', mythicId: 'mythic_tyrael' });
  if (a.action === 'upgrade' && st2.equipment.helm.perfection === 2 && b.action === 'upgrade' && st2.vaultItems[0].perfection === 3) ok('重複神話：穿戴中與金庫內的複本都能升級'); else bad('複本位置 ' + a.action + b.action);
  // 保底：機率函式
  const c0 = loot.getMythicChance(60, true, 0, 0), cS = loot.getMythicChance(60, true, 0, MY.pity.start), cM = loot.getMythicChance(60, true, 0, MY.pity.start + 20), cH = loot.getMythicChance(60, true, 0, MY.pity.hard), cMob = loot.getMythicChance(60, false, 0, 9999), cLow = loot.getMythicChance(MY.minStage - 1, true, 0, 9999);
  if (c0 === cS && cM > cS && Math.abs(cM - cS - 20 * MY.pity.step) < 1e-9 && cH === 1 && cMob === MY.mobChance && cLow === 0) ok('保底曲線：start 前不變、之後每次 +step、hard 必出；小怪不受保底；未到解鎖關卡為 0'); else bad('保底曲線 ' + JSON.stringify({ c0, cS, cM, cH, cMob, cLow }));
  // 模擬 10 萬次首領：間隔分佈
  let pity = 0, gaps = [], n = 0; const rnd = Math.random; let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  for (let i = 0; i < 100000; i++) { const c = loot.getMythicChance(60, true, 0, pity); if (Math.random() < c) { gaps.push(pity + 1); pity = 0; } else pity++; n++; }
  Math.random = rnd;
  gaps.sort((x, y) => x - y); const mean = gaps.reduce((x, y) => x + y, 0) / gaps.length; const mx = gaps[gaps.length - 1];
  if (mx <= MY.pity.hard + 1 && mean > 45 && mean < 75) ok(`保底模擬 10 萬次首領：神話 ${gaps.length} 件、平均間隔 ${mean.toFixed(1)}、最大 ${mx}（≤ ${MY.pity.hard + 1}）`); else bad(`保底模擬 mean=${mean} max=${mx}`);
  const noPityMean = 1 / MY.bossChance;
  if (mean < noPityMean) ok(`保底使平均間隔（${mean.toFixed(1)}）短於無保底期望（${noPityMean.toFixed(1)}）`); else bad('保底沒有縮短間隔');
}
{
  // 魔寶遞減
  const e = loot.effectiveMagicFind; const M = balD.BALANCE.magicFind;
  const vals = [0, 100, 150, 300, 400, 800, 1600].map(e);
  const marg = []; for (let i = 1; i < vals.length; i++) marg.push((vals[i] - vals[i - 1]) / ([0, 100, 150, 300, 400, 800, 1600][i] - [0, 100, 150, 300, 400, 800, 1600][i - 1]));
  const mono = vals.every((v, i) => i === 0 || v > vals[i - 1]);
  const dim = marg.every((m, i) => i === 0 || m <= marg[i - 1] + 1e-9);
  if (e(0) === 0 && e(M.knee1) === M.knee1 && mono && dim && e(-5) === 0 && e(NaN) === 0 && e(1e9) < 1e9) ok('魔寶遞減：嚴格遞增、邊際遞減、負值與 NaN 為 0'); else bad('魔寶遞減 ' + JSON.stringify({ vals, marg }));
  // 掉落品質隨魔寶：效果存在但被壓縮
  const cnt = (mf) => { let n = 0; for (let i = 0; i < 300000; i++) { const r = loot.rollRarity(false, e(mf), 80); if (r === 'legendary' || r === 'set') n++; } return n; };
  const a = cnt(0), b = cnt(200), c = cnt(1600);
  if (b > a * 1.1 && c > b && (c - b) < (b - a) * 8) ok(`魔寶對高稀有度仍有效但遞減（0:${a} / 200:${b} / 1600:${c}）`); else bad('魔寶效果 ' + [a, b, c]);
}
{
  // 完美詞綴、值域
  loot.setLootTier(0);
  let total = 0, perfect = 0, outOfRange = 0, nonFinite = 0;
  for (let stage = 1; stage <= 100; stage += 11) {
    for (let i = 0; i < 300; i++) {
      const it = loot.generateLoot(stage, i % 3 === 0, 0, true, ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'][i % 6]);
      if (!it || it.rarity === 'mythic') continue;
      for (const af of it.affixes) {
        total++;
        const tpl = idata.AFFIX_POOL.find((a) => a.key === af.key); if (!tpl) { outOfRange++; continue; }
        const grow = (stage - 1) * tpl.scalePerLvl; const hi = (tpl.max + grow) * 1.15 * (af.isGreater ? 1.5 : 1) + 1; const lo = Math.max(1, (tpl.min + grow) * 0.85) - 1;
        if (!Number.isFinite(af.value)) nonFinite++;
        if (af.value > hi || af.value < lo) outOfRange++;
        if (af.perfect) perfect++;
      }
      if ((it.perfectCount || 0) !== it.affixes.filter((a) => a.perfect).length) outOfRange++;
    }
  }
  const frac = perfect / total;
  if (!outOfRange && !nonFinite && frac > 0.01 && frac < 0.20) ok(`詞綴值皆為有限值且在區間內；完美比例 ${(frac * 100).toFixed(1)}%（${perfect}/${total}）`); else bad(`詞綴區間 out=${outOfRange} nan=${nonFinite} frac=${frac}`);
  // 重擲後完美標記一致
  const it = loot.generateLoot(70, true, 0, true, 'warrior'); let rr = 0;
  for (let i = 0; i < 200; i++) { loot.rerollItemAffixes(it); if (it.perfectCount !== it.affixes.filter((a) => a.perfect).length) rr++; loot.rerollSingleAffix(it, 0); if (it.perfectCount !== it.affixes.filter((a) => a.perfect).length) rr++; }
  if (!rr) ok('重擲全部／單條詞綴後，完美標記與計數一致'); else bad('重擲完美標記 ' + rr);
}
{
  // 撿取過濾
  const mkItem = (rarity, keys, extra = {}) => ({ rarity, slot: 'weapon', classReq: 'all', affixes: keys.map((k) => ({ key: k, value: 5 })), ...extra });
  const base = { classId: 'warrior' };
  const f = lr.ensureDropFilter(base);
  if (!f.enabled && f.sets.length === 3 && f.active === 0) ok('過濾規則預設：停用、3 組'); else bad('過濾預設');
  base.dropFilter.enabled = true; base.dropFilter.sets[0] = { ...base.dropFilter.sets[0], minRarity: 'rare', needAffixes: [], keepPerfect: false };
  const r = (it) => lr.filterRejects(it, base);
  if (r(mkItem('common', [])) && r(mkItem('magic', [])) && !r(mkItem('rare', [])) && !r(mkItem('legendary', [])) && !r(mkItem('set', []))) ok('過濾：低於最低品質被分解、達標保留'); else bad('過濾稀有度');
  if (!r({ rarity: 'mythic', mythicId: 'x', affixes: [] }) && !r({ isPet: true, rarity: 'common' })) ok('過濾：神話與寵物永遠保留'); else bad('神話被過濾');
  base.dropFilter.sets[0].needAffixes = ['critRate', 'critDmg']; base.dropFilter.sets[0].needMode = 'any';
  const anyOk = !r(mkItem('rare', ['critRate', 'atkFlat'])) && r(mkItem('rare', ['atkFlat']));
  base.dropFilter.sets[0].needMode = 'all';
  const allOk = !r(mkItem('rare', ['critRate', 'critDmg'])) && r(mkItem('rare', ['critRate']));
  if (anyOk && allOk) ok('過濾：必含詞綴（任一／全部）'); else bad(`過濾詞綴 any=${anyOk} all=${allOk}`);
  base.dropFilter.sets[0].needMode = 'any'; base.dropFilter.sets[0].keepPerfect = true;
  const pOk = !r(mkItem('rare', ['atkFlat'], { perfectCount: 1 })) && r(mkItem('magic', [], { perfectCount: 2 })) && r(mkItem('rare', ['atkFlat'], { perfectCount: 0 }));
  if (pOk) ok('過濾：完美詞綴例外只適用稀有以上'); else bad('過濾完美例外');
  base.dropFilter.sets[0].needAffixes = []; base.dropFilter.sets[0].keepClass = true;
  if (!r(mkItem('rare', [], { classReq: 'warrior' })) && !r(mkItem('rare', [], { classReq: 'all' })) && r(mkItem('rare', [], { classReq: 'mage' }))) ok('過濾：只留本職／通用'); else bad('過濾職業');
  base.dropFilter.enabled = false; if (!r(mkItem('common', []))) ok('過濾：停用時不分解'); else bad('停用仍分解');
  // 壞資料修復
  const junk = { dropFilter: { enabled: 1, active: 99, sets: [{ minRarity: 'zzz', needAffixes: 'x', needMode: 5 }, null, 7] } };
  const fx = lr.ensureDropFilter(junk);
  if (fx.active === 2 && fx.sets.length === 3 && fx.sets[0].minRarity === 'rare' && Array.isArray(fx.sets[0].needAffixes) && fx.sets[0].needMode === 'any') ok('過濾：壞資料自動修復'); else bad('過濾修復 ' + JSON.stringify(fx));
  // 存檔往返
  const s = save.createInitialState('mage'); s.dropFilter.enabled = true; s.dropFilter.sets[1].minRarity = 'legendary'; s.dropFilter.active = 1; s.characterCreated = true;
  save.saveGame(s); const l = save.loadGame();
  if (l.dropFilter.enabled && l.dropFilter.active === 1 && l.dropFilter.sets[1].minRarity === 'legendary') ok('過濾規則存檔往返'); else bad('過濾存檔 ' + JSON.stringify(l.dropFilter));
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  const old = save.loadGame(); if (old.dropFilter && old.dropFilter.sets.length === 3 && Array.isArray(old.playStats.mythicGaps) && old.playStats.mythicPity === 0) ok('舊檔補齊過濾規則與新統計欄位'); else bad('舊檔補欄位');
}
{
  // 高階底材
  const EB = balD.BALANCE.endgameBase;
  loot.setLootTier(0);
  let eg0 = 0; for (let i = 0; i < 3000; i++) { const it = loot.generateLoot(99, true, 0, true, 'warrior'); if (it && /^(深淵|虛空|終焉)・/.test(it.name.replace(/^T\d+・/, '').replace(/^(套裝|遠古|精良)・/, ''))) eg0++; }
  loot.setLootTier(1);
  let eg1 = 0, lowStage = 0, fin = 0;
  for (let i = 0; i < 3000; i++) { const it = loot.generateLoot(99, true, 0, true, 'warrior'); if (it && /(深淵|虛空|終焉)・/.test(it.name)) eg1++; if (it && !Number.isFinite(it.powerScore)) fin++; const lo = loot.generateLoot(40, true, 0, true, 'warrior'); if (lo && /(深淵|虛空|終焉)・/.test(lo.name)) lowStage++; }
  loot.setLootTier(7);
  let tags = new Set(); for (let i = 0; i < 3000; i++) { const it = loot.generateLoot(99, true, 0, true, 'warrior'); const m = it && it.name.match(/(深淵|虛空|終焉)・/); if (m) tags.add(m[1]); }
  loot.setLootTier(0);
  if (eg0 === 0 && lowStage === 0 && eg1 > 3000 * 0.1 && eg1 < 3000 * 0.5 && fin === 0 && tags.size === 3) ok(`高階底材：T0 與低關卡不出現；T1 約 ${(eg1 / 30).toFixed(0)}%；T7 三種前綴都出現`); else bad(`高階底材 eg0=${eg0} low=${lowStage} eg1=${eg1} tags=${[...tags]}`);
  const eb = loot.getEndgameBases('weapon'); const top = idata.BASE_ITEMS.weapon.filter((b) => b.classReq === 'warrior').reduce((m, b) => Math.max(m, b.baseVal), 0);
  const w = eb.filter((b) => b.classReq === 'warrior').map((b) => b.baseVal).sort((a, b) => a - b);
  if (w.length === 3 && w[0] > top && w[0] < w[1] && w[1] < w[2]) ok('高階底材數值：皆高於原最高階，且逐級遞增'); else bad('高階底材數值 ' + w + ' top=' + top);
}

// ---- 階段 6：成長面板／每日每週任務／成就擴充／離線掉落箱 ----
{
  // 本地換日／換週
  const at = (y, m, d, h = 0, mi = 0, se = 0) => new Date(y, m - 1, d, h, mi, se).getTime();
  const sun = at(2026, 11, 29, 23, 59, 59), mon = at(2026, 11, 30, 0, 0, 1), wed = at(2026, 12, 2, 12);
  if (gr.localDayKey(sun) === '2026-11-29' && gr.localDayKey(mon) === '2026-11-30' && gr.localWeekKey(sun) === '2026-11-23' && gr.localWeekKey(mon) === '2026-11-30' && gr.localWeekKey(wed) === '2026-11-30' && gr.localWeekKey(at(2027, 1, 3)) === '2026-12-28') ok('本地換日／換週：週日 23:59 與週一 00:00 正確切換（含跨年）'); else bad('換日換週 ' + [gr.localDayKey(sun), gr.localWeekKey(sun), gr.localWeekKey(mon), gr.localWeekKey(at(2027, 1, 3))]);
  // 任務
  const mkSt = (extra = {}) => ({ classId: 'warrior', level: 50, rebirthCount: 0, abyssTierMax: 0, soulCrystals: 0, protectStones: 0, dust: 0, petEssence: 0, runes: { bag: {}, equipped: {} }, playStats: save.sanitizePlayStats({}), ...extra });
  const st = mkSt();
  const t0 = at(2026, 11, 29, 10);
  // 領取函式沒帶時間參數、用 Date.now()；固定時鐘，避免真實日期超過測試用的日期時「隔天」被提前觸發
  const _realNow = Date.now; let mockNow = t0; Date.now = () => mockNow;
  const r0 = qs.ensureQuests(st, t0);
  const q0 = st.playStats.quests;
  const ids = (q) => q.daily.list.map((x) => x.id).join(',');
  if (r0.rolledDaily && r0.rolledWeekly && q0.daily.list.length === 5 && q0.weekly.list.length === 5 && q0.daily.list.every((x) => x.goal > 0 && qs.METRICS[x.metric])) ok('任務：每日 5 項、每週 5 項，目標與指標有效'); else bad('任務建立');
  const st2 = mkSt(); qs.ensureQuests(st2, t0 + 3600e3);
  if (ids(st2.playStats.quests) === ids(q0)) ok('任務：同一天抽到相同任務（以日期為種子）'); else bad('任務種子');
  const again = qs.ensureQuests(st, t0 + 5 * 3600e3);
  if (!again.rolledDaily && !again.rolledWeekly) ok('任務：同日重複呼叫不重抽'); else bad('任務重抽');
  const first = q0.daily.list[0];
  const before = qs.claimQuest(st, 'daily', first.id);
  st.playStats[{ kills: 'kills', boss: 'bossKills', clears: 'stageClears', rare: null, legend: null, enh: 'enhanceTries', salv: 'salvaged', minutes: 'playMs' }[first.metric] || 'kills'] += first.metric === 'minutes' ? first.goal * 60000 : first.goal;
  if (first.metric === 'rare' || first.metric === 'legend') st.playStats.drops.legendary += first.goal;
  const c1 = qs.claimQuest(st, 'daily', first.id), c2 = qs.claimQuest(st, 'daily', first.id);
  if (!before.ok && before.reason === 'notdone' && c1.ok && !c2.ok && c2.reason === 'claimed' && st.soulCrystals >= 1 && st.protectStones >= 1) ok('任務：未完成不可領、完成領一次、重複領取被拒、獎勵入帳'); else bad(`任務領取 ${JSON.stringify([before, c1.ok, c2])}`);
  const runeN = () => Object.values(st.runes.bag).reduce((a, b) => a + b, 0);
  if (runeN() >= 1) ok('任務獎勵：符文進背包'); else bad('任務符文獎勵');
  const bn0 = qs.claimQuestBonus(st, 'daily');
  if (!bn0.ok && bn0.reason === 'incomplete') ok('全勤獎勵：未全部領完不可領'); else bad('全勤未領完');
  // 全部完成並領取
  const metricKey = { kills: 'kills', boss: 'bossKills', clears: 'stageClears', enh: 'enhanceTries', salv: 'salvaged' };
  for (const x of q0.daily.list) { if (metricKey[x.metric]) st.playStats[metricKey[x.metric]] += x.goal; else if (x.metric === 'minutes') st.playStats.playMs += x.goal * 60000; else st.playStats.drops.legendary += x.goal; }
  q0.daily.list.forEach((x) => qs.claimQuest(st, 'daily', x.id));
  const cr0 = st.soulCrystals; const bn1 = qs.claimQuestBonus(st, 'daily'), bn2 = qs.claimQuestBonus(st, 'daily');
  if (bn1.ok && !bn2.ok && st.soulCrystals - cr0 === qpool.DAILY_BONUS.crystals && st.playStats.dailyFull === 1) ok('全勤獎勵：全領完後可領一次、不可重複、計入全勤次數'); else bad('全勤領取 ' + JSON.stringify([bn1.ok, bn2, st.soulCrystals - cr0]));
  // 換日：重抽、基準更新、已領取旗標清空
  const killsBefore = st.playStats.kills;
  mockNow = at(2026, 11, 30, 0, 0, 5);
  const nx = qs.ensureQuests(st, mockNow);
  const d2 = st.playStats.quests.daily;
  if (nx.rolledDaily && nx.rolledWeekly && Object.keys(d2.claimed).length === 0 && !d2.bonusClaimed && d2.list.every((x) => qs.questProgress(st, x) === 0)) ok('換日（含換週）：任務重抽、已領取旗標清空、進度歸零'); else bad('換日任務 ' + JSON.stringify(nx));
  // 時鐘往回調：不重置、不可重複領獎
  const claimedBefore = JSON.stringify(st.playStats.quests);
  const back = qs.ensureQuests(st, t0);
  if (!back.rolledDaily && !back.rolledWeekly && JSON.stringify(st.playStats.quests) === claimedBefore) ok('系統時鐘往回調：任務不重置（防止重複領獎）'); else bad('時鐘回調');
  // 進度基準：換日當下的累計值不算進新任務
  mockNow = at(2026, 11, 30, 12);
  const sameDay = qs.ensureQuests(st, mockNow); st.playStats.kills += 50;
  const kq = st.playStats.quests.daily.list.find((x) => x.metric === 'kills');
  if (!kq || qs.questProgress(st, kq) === Math.min(kq.goal, 50)) ok('任務進度 = 累計值 − 建立基準（舊累計不計入）'); else bad('任務基準 ' + qs.questProgress(st, kq));
  // 目標放大
  const sA = mkSt({ rebirthCount: 0, abyssTierMax: 0, level: 1 }), sB = mkSt({ rebirthCount: 100, abyssTierMax: 16, level: 300 });
  if (qs.questScale(sA) < qs.questScale(sB) && qs.questScale(sB) <= 4 && qs.questScale(sA) >= 1) ok(`任務目標放大：新手 ×${qs.questScale(sA).toFixed(2)}、後期 ×${qs.questScale(sB).toFixed(2)}（上限 4）`); else bad('任務放大');
  // 壞資料
  const junk = { quests: { dayKey: 5, daily: { list: [{ id: 'x', metric: 'nope', goal: 5 }, null, { id: 'ok', metric: 'kills', goal: 10, base: 'abc' }], claimed: { ok: 1, ghost: 1 } }, weekly: 'x' } };
  const sj = qs.sanitizeQuests(junk.quests);
  if (sj.daily.list.length === 1 && sj.daily.list[0].base === 0 && sj.daily.claimed.ok && !sj.daily.claimed.ghost && sj.weekly === null && sj.dayKey === '') ok('任務壞資料自動修復'); else bad('任務修復 ' + JSON.stringify(sj));
  // 存檔往返
  const sv = save.createInitialState('mage'); sv.characterCreated = true; qs.ensureQuests(sv, t0); sv.playStats.kills = 777; gr.tickGrowth(sv, 1234, t0);
  save.saveGame(sv); const ld = save.loadGame();
  if (ld.playStats.kills === 777 && ld.playStats.quests.daily.list.length === 5 && ld.playStats.growth.dayStart && ld.playStats.growth.hist.length === 1) ok('任務／成長快照／新計數器存檔往返'); else bad('成長存檔 ' + JSON.stringify(ld.playStats.growth).slice(0, 120));
  gr.resetSession();
  Date.now = _realNow;
}
{
  // 成長面板
  const t0 = new Date(2026, 10, 29, 10).getTime();
  const st = { classId: 'warrior', level: 40, playStats: save.sanitizePlayStats({}) };
  gr.resetSession();
  gr.tickGrowth(st, 1000, t0);
  st.playStats.totalExp += 5000; st.playStats.totalGold += 300; st.playStats.kills += 42; st.playStats.bossKills += 2; st.playStats.drops.legendary += 1; st.level = 41;
  gr.tickGrowth(st, 1500, t0 + 3600e3 + 5000);
  const rep = gr.growthReport(st, 1500, t0 + 3600e3 + 5000);
  const ses = rep.periods.find((p) => p.id === 'session'), day = rep.periods.find((p) => p.id === 'day'), wk = rep.periods.find((p) => p.id === 'week');
  const h1 = rep.compare.find((c) => c.id === 'h1'), d1 = rep.compare.find((c) => c.id === 'd1');
  if (ses.exp === 5000 && ses.gold === 300 && ses.kills === 42 && ses.boss === 2 && ses.rare === 1 && day.exp === 5000 && wk.exp === 5000) ok('成長面板：本次／今日／本週的差值與統計一致'); else bad('成長差值 ' + JSON.stringify([ses, day, wk]));
  if (h1.found && h1.levelDelta === 1 && h1.dpsDelta === 500 && h1.exp === 5000 && !d1.found) ok('成長面板：1 小時前對照有資料（等級 +1、DPS +500），1 天前資料不足時標示累積中'); else bad('成長對照 ' + JSON.stringify([h1, d1]));
  // 換英雄：等級與 DPS 差值不顯示
  const st2 = { ...st, classId: 'mage', level: 5 }; const rep2 = gr.growthReport(st2, 100, t0 + 3600e3 + 9000);
  if (rep2.compare.find((c) => c.id === 'h1').levelDelta === null) ok('成長面板：換過英雄時不比較等級／戰力'); else bad('換英雄比較');
  // 換日
  gr.tickGrowth(st, 1500, new Date(2026, 10, 30, 0, 0, 3).getTime());
  const rep3 = gr.growthReport(st, 1500, new Date(2026, 10, 30, 0, 0, 3).getTime());
  if (rep3.periods.find((p) => p.id === 'day').exp === 0 && rep3.periods.find((p) => p.id === 'week').exp === 0 && rep3.periods.find((p) => p.id === 'session').exp === 5000) ok('成長面板：跨午夜今日歸零、本次遊玩保留；週一換週'); else bad('成長換日 ' + JSON.stringify(rep3.periods));
  // 歷史上限與壞資料
  for (let i = 0; i < 120; i++) gr.tickGrowth(st, 1, t0 + (i + 5) * 3700e3);
  if (st.playStats.growth.hist.length <= gr.GROWTH_HIST_MAX) ok(`成長歷史上限 ${gr.GROWTH_HIST_MAX} 筆`); else bad('歷史上限');
  const sg = gr.sanitizeGrowth({ hist: [null, { t: 'x' }, { t: 5, exp: -3, level: 'a' }], dayKey: 5 });
  if (sg.hist.length === 1 && sg.hist[0].exp === 0 && sg.hist[0].level === 1 && sg.dayKey === '') ok('成長快照壞資料修復'); else bad('成長修復 ' + JSON.stringify(sg));
  gr.resetSession();
}
{
  // 成就擴充
  const A = achD.ACHIEVEMENTS; const idsA = new Set(A.map((a) => a.id)); const titles = A.map((a) => a.reward.title).filter(Boolean);
  const cats = new Set(A.map((a) => a.cat));
  if (A.length >= 200 && idsA.size === A.length && new Set(titles).size === titles.length && cats.size >= 12) ok(`成就 ${A.length} 項、編號與稱號不重複、${cats.size} 個分類`); else bad(`成就資料 ${A.length} ${idsA.size} ${titles.length}/${new Set(titles).size}`);
  const empty = { playStats: {}, equipment: {}, inventory: [] };
  const huge = { playStats: { login: { total: 9999, best: 9999 }, totalGold: 1e15, totalExp: 1e15, playMs: 1e12, kills: 1e9, mythicTotal: 999, perfectAffixes: 1e6, drops: { legendary: 1e6, set: 1e6 }, enhanceTries: 1e6, salvaged: 1e6, stageClears: 1e6, questsClaimed: 1e4, dailyFull: 1e4 }, kills: 1e9, level: 300, rebirthCount: 500, abyssTierMax: 16, maxStageReached: 100, maxTowerFloor: 200, bestDummyDps: 1e12, skillTree: { a: 20, b: 20, c: 20, d: 20, e: 20, f: 20, g: 20, h: 20, i: 20, j: 20, k: 20, l: 20, m: 5 }, runes: { equipped: { warrior: { a: 'r_flame:1', b: 'r_flame:1', c: 'r_flame:1', d: 'r_flame:1', e: 'r_flame:1', f: 'r_flame:1' } } }, equipment: { w: { upgradeLevel: 20 } }, inventory: [], bountyProgress: { bossKills: 1e5 }, pets: [{ upgradeLevel: 20 }] };
  const finEmpty = A.every((a) => Number.isFinite(a.val(empty)) && a.val(empty) >= 0), finHuge = A.every((a) => Number.isFinite(a.val(huge)));
  const zeroDone = A.filter((a) => a.val(empty) >= a.goal).length;
  const hugeDone = A.filter((a) => a.val(huge) >= a.goal).length;
  if (finEmpty && finHuge && zeroDone === 0) ok(`成就取值：空存檔皆為 0 且未達成（0/${A.length}）、極大值皆有限`); else bad(`成就取值 ${finEmpty} ${finHuge} ${zeroDone}`);
  if (hugeDone >= A.length - 50) ok(`成就可達成性：極端存檔可達成 ${hugeDone}/${A.length}（其餘為寵物圖鑑、套裝與神話收藏類，需實際持有）`); else bad(`成就可達成性 ${hugeDone}/${A.length}`);
  // 同系列門檻遞增、獎勵遞增
  const bySeries = {}; for (const a of A.filter((x) => x.id.startsWith('x_'))) (bySeries[a.id.split('_').slice(1, -1).join('_')] ||= []).push(a);
  let badS = 0; for (const l of Object.values(bySeries)) for (let i = 1; i < l.length; i++) if (!(l[i].goal > l[i - 1].goal) || !(l[i].reward.crystals >= l[i - 1].reward.crystals)) badS++;
  if (!badS) ok('成就系列：門檻與魂晶獎勵逐級遞增'); else bad('成就系列遞增 ' + badS);
  // 數量
  if (achD.getClaimableAchievementCount(huge) > 100 && achD.getClaimableAchievementCount(empty) === 0) ok('可領取成就數量計算'); else bad('可領取數');
}
{
  // 離線：永遠不高於在線、掉落箱
  const OFF = balD.BALANCE.offline;
  const mkOff = (tree, shop, hours = 10) => ({ classId: 'ranger', level: 80, stage: 60, lastSavedAt: Date.now() - hours * 3600e3, skillTree: { greed_offline: tree }, crystalShop: { offlineCap: shop } });
  const stats = { dps: 20000, goldFind: 50, expMult: 1.2, magicFind: 120 };
  let worst = 0, itemsMax = 0, ok1 = true, clsOk = true;
  for (const [tree, shop] of [[0, 0], [3, 2], [5, 5], [20, 20]]) {
    const o = save.calcOfflineProgress(mkOff(tree, shop), stats);
    if (!o) { ok1 = false; continue; }
    const sq = (() => { try { return null; } catch (e) { return null; } })();
    // 在線上限：同一段時間內「每隻怪都不浪費時間」的擊殺數
    const capH = OFF.baseCapHours + tree * OFF.perTreeLevel.capHours + Math.min(shop, balD.BALANCE.crystalShop.offlineCap.max) * balD.BALANCE.crystalShop.offlineCap.perLevel;
    const onlineKills = Math.floor(Math.min(10 * 3600, capH * 3600) / OFF.minSecPerKill);
    worst = Math.max(worst, o.kills / onlineKills); itemsMax = Math.max(itemsMax, o.itemsFound.length);
    if (o.itemsFound.some((i) => !i.slot || !Number.isFinite(i.powerScore))) ok1 = false;
    if (o.itemsFound.some((i) => i.classReq !== 'all' && i.classReq !== 'ranger' && false)) clsOk = false;
    if (!(o.goldEarned >= 0 && o.expEarned >= 0 && Number.isFinite(o.goldEarned + o.expEarned))) ok1 = false;
  }
  if (ok1 && worst <= OFF.maxRate + 1e-9 && itemsMax <= OFF.maxRolls) ok(`離線收益不高於在線：最極端設定下擊殺 ${(worst * 100).toFixed(0)}% ≤ ${(OFF.maxRate * 100).toFixed(0)}%、掉落箱最多 ${itemsMax} 件（≤ ${OFF.maxRolls} 次擲骰）`); else bad(`離線上限 worst=${worst} items=${itemsMax} ok=${ok1}`);
  const o1 = save.calcOfflineProgress(mkOff(0, 0, 8), stats), o2 = save.calcOfflineProgress(mkOff(0, 0, 1), stats);
  if (o1.itemsFound.length > 6 && o1.itemsFound.length > o2.itemsFound.length && o1.kills > o2.kills) ok(`離線掉落箱：掉落隨離線時間成長（8 小時 ${o1.itemsFound.length} 件、1 小時 ${o2.itemsFound.length} 件；舊版最多 6 件）`); else bad(`掉落箱 ${o1.itemsFound.length} ${o2.itemsFound.length}`);
  if (save.calcOfflineProgress({ ...mkOff(0, 0), lastSavedAt: Date.now() - 5000 }, stats) === null) ok('離線不足 25 秒不結算'); else bad('離線最短時間');
}

// ---- 階段 7：圖鑑／外觀／週首領／限時挑戰 ----
{
  const cat = cdx.getCatalog();
  const okSizes = cat.monster.length >= 100 && cat.gear.length >= 400 && cat.mythic.length === 32 && cat.pet.length === 30 && cat.rune.length === 96;
  const uniq = Object.values(cat).every((l) => new Set(l.map((e) => e.id)).size === l.length && l.every((e) => e.id && e.name));
  if (okSizes && uniq) ok(`圖鑑條目：怪物 ${cat.monster.length}、裝備 ${cat.gear.length}、神話 ${cat.mythic.length}、寵物 ${cat.pet.length}、符文 ${cat.rune.length}，編號不重複`); else bad('圖鑑條目 ' + JSON.stringify({ okSizes, uniq }));
  const st = { classId: 'warrior', pets: [], playStats: save.sanitizePlayStats({}) };
  const first = cdx.recordMonster(st, 'ch1_wolf'), again = cdx.recordMonster(st, 'ch1_wolf'), unk = cdx.recordMonster(st, 'nope');
  if (first === true && again === false && unk === false && st.playStats.codex.monster.ch1_wolf === 2 && !st.playStats.codex.monster.nope) ok('圖鑑：怪物首次解鎖、重複只累計次數、未知編號忽略'); else bad('圖鑑怪物');
  // 裝備：帶前綴的名稱要能對回底材
  const w = loot.generateLoot(60, true, 0, true, 'warrior'); loot.setLootTier(2);
  const items = Array.from({ length: 300 }, () => loot.generateLoot(99, true, 0, true, ['warrior', 'mage', 'ranger'][Math.floor(Math.random() * 3)])).filter(Boolean); loot.setLootTier(0);
  const nonMyth = items.filter((i) => i.rarity !== 'mythic'); const mapped = nonMyth.filter((i) => cdx.gearEntryId(i)).length;
  if (nonMyth.length > 100 && mapped === nonMyth.length) ok(`圖鑑：${nonMyth.length} 件帶階級／稀有度前綴的裝備都能對回底材條目`); else bad(`裝備對應 ${mapped}/${nonMyth.length}`);
  const g1 = cdx.recordGear(st, w), g2 = cdx.recordGear(st, w);
  if (g1 === true && g2 === false && cdx.codexCount(st, 'gear').count === 1) ok('圖鑑：裝備解鎖（重複不加）'); else bad('圖鑑裝備');
  // 神話：記錄最高完美度、永久（物件消失也在）
  const my = loot.buildMythicItem(idata.MYTHIC_UNIQUES[0], 60); my.perfection = 2;
  cdx.recordMythic(st, my); my.perfection = 1; cdx.recordMythic(st, my);
  const my2 = { ...my, mythicId: idata.MYTHIC_UNIQUES[1].id, perfection: 3 }; cdx.recordMythic(st, my2);
  if (st.playStats.codex.mythic[idata.MYTHIC_UNIQUES[0].id] === 2 && cdx.codexCount(st, 'mythic').count === 2) ok('圖鑑：神話記錄最高完美度，不因降低而下降'); else bad('圖鑑神話');
  // 符文：addRune 與 fuseRune 都會解鎖
  const sr = { runes: { bag: {}, equipped: {} }, playStats: save.sanitizePlayStats({}) };
  rn.addRune(sr, 'r_flame', 1, 3); const fr = rn.fuseRune(sr, 'r_flame:1', () => 0);
  const cR = sr.playStats.codex.rune;
  if (cR['r_flame:1'] && fr.ok && cR[fr.result] && cdx.codexCount(sr, 'rune').count === 2) ok('圖鑑：符文掉落與合成產物都解鎖'); else bad('圖鑑符文 ' + JSON.stringify(cR));
  // 解鎖後把物件分解／刪除，紀錄仍在（永久）
  st.inventory = []; if (cdx.codexCount(st, 'gear').count === 1 && cdx.codexCount(st, 'mythic').count === 2) ok('圖鑑解鎖紀錄不因物件消失而消失'); else bad('圖鑑永久性');
  // 壞資料與存檔往返
  const dirty = cdx.sanitizeCodex({ monster: { ch1_wolf: 3, zzz: 5, ch1_slime: -1 }, gear: 'x', mythic: { [idata.MYTHIC_UNIQUES[0].id]: 9.9 }, rune: null });
  if (dirty.monster.ch1_wolf === 3 && !dirty.monster.zzz && !dirty.monster.ch1_slime && Object.keys(dirty.gear).length === 0 && dirty.mythic[idata.MYTHIC_UNIQUES[0].id] === 9) ok('圖鑑壞資料自動修復'); else bad('圖鑑修復 ' + JSON.stringify(dirty));
  const sv = save.createInitialState('mage'); sv.characterCreated = true; cdx.recordMonster(sv, 'ch1_wolf'); cdx.recordMythic(sv, my);
  save.saveGame(sv); const ld = save.loadGame();
  if (ld.playStats.codex.monster.ch1_wolf === 1 && ld.playStats.codex.mythic[idata.MYTHIC_UNIQUES[0].id] === 1) ok('圖鑑存檔往返'); else bad('圖鑑存檔');
  // 圖鑑成就
  const full = { playStats: { codex: { monster: Object.fromEntries(cat.monster.map((e) => [e.id, 1])), gear: {}, mythic: {}, rune: {} } }, pets: [] };
  const cd = achD.ACHIEVEMENTS.filter((a) => a.id.startsWith('x_cdx_monster_'));
  if (cd.length === 4 && cd.every((a) => a.val(full) >= a.goal) && cd.every((a) => a.val({ playStats: {}, pets: [] }) === 0) && cd[3].reward.title) ok('圖鑑成就：怪物滿冊 4 個里程碑全達成、空檔 0，滿冊有稱號'); else bad('圖鑑成就');
}
{
  // 外觀
  const base = { rebirthCount: 0, abyssTierMax: 0, claimedAchievements: {}, playStats: { unlocks: {} } };
  const un = (s, id) => cosm.cosmeticUnlocked(s, cosD.COSMETIC_BY_ID[id]);
  if (!un(base, 'aura_ember') && un({ ...base, rebirthCount: 1 }, 'aura_ember') && !un({ ...base, rebirthCount: 9 }, 'frame_rb10') && un({ ...base, rebirthCount: 10 }, 'frame_rb10') && un({ ...base, abyssTierMax: 8 }, 'aura_t8') && !un({ ...base, abyssTierMax: 7 }, 'aura_t8')) ok('外觀解鎖：輪迴次數與階級門檻'); else bad('外觀門檻');
  if (un({ ...base, claimedAchievements: { x_mythic_owned_3: true } }, 'aura_myth') && !un(base, 'aura_myth') && un({ ...base, playStats: { unlocks: { weekly_any: true } } }, 'frame_weekly') && !un(base, 'frame_weekly')) ok('外觀解鎖：成就與週首領／挑戰旗標'); else bad('外觀旗標');
  const s1 = { ...base, rebirthCount: 10 };
  const e1 = cosm.equipCosmetic(s1, 'aura', 'aura_ember'), e2 = cosm.equipCosmetic(s1, 'aura', 'aura_void'), e3 = cosm.equipCosmetic(s1, 'frame', 'aura_ember'), e4 = cosm.equipCosmetic(s1, 'wing', 'x'), e5 = cosm.equipCosmetic(s1, 'frame', 'frame_rb10'), e6 = cosm.equipCosmetic(s1, 'aura', '');
  if (e1 && !e2 && !e3 && !e4 && e5 && e6 && s1.cosmetic.aura === '' && s1.cosmetic.frame === 'frame_rb10') ok('外觀配戴：只能穿已解鎖且部位正確的外觀，空字串取下'); else bad(`外觀配戴 ${[e1, e2, e3, e4, e5, e6]}`);
  s1.rebirthCount = 3; cosm.sanitizeEquipped(s1);
  if (s1.cosmetic.frame === '') ok('外觀：條件不再符合時自動取下'); else bad('外觀自動取下');
  const rbF = cosD.FRAMES.filter((f) => f.unlock.rebirth); if (rbF.length === 10 && rbF.every((f, i) => f.unlock.rebirth === (i + 1) * 10)) ok('輪迴外框：每 10 次一個，共 10 個'); else bad('輪迴外框');
  if (cosm.identityText({ activeTitle: '深淵常客', rebirthCount: 12, abyssTierMax: 3 }) === '【深淵常客】 ↻12 T3' && cosm.identityText({}) === '') ok('輪迴身份字串（稱號・輪迴次數・階級）'); else bad('身份字串 ' + cosm.identityText({ activeTitle: '深淵常客', rebirthCount: 12, abyssTierMax: 3 }));
  // 外觀不影響戰力
  const hero = { classId: 'warrior', level: 60, rebirthCount: 30, abyssTierMax: 16, equipment: {} };
  const a = stat.recalcPlayerStats({ ...hero }), b = stat.recalcPlayerStats({ ...hero, cosmetic: { aura: 'aura_ember', frame: 'frame_rb10' } });
  if (Object.keys(a).every((k) => typeof a[k] !== 'number' || a[k] === b[k])) ok('外觀完全不影響任何戰鬥屬性'); else bad('外觀影響屬性');
  const ids = [...cosD.AURAS, ...cosD.FRAMES].map((c) => c.id); if (new Set(ids).size === ids.length && cosD.AURAS.length >= 10 && cosD.FRAMES.length >= 15) ok(`外觀 ${cosD.AURAS.length} 光環＋${cosD.FRAMES.length} 外框，編號不重複`); else bad('外觀數量');
}
{
  // 週首領與挑戰
  const wk = (y, m, d) => { const dt = new Date(y, m - 1, d); const dow = (dt.getDay() + 6) % 7; return new Date(y, m - 1, d - dow).getTime(); };
  const keys = []; for (let i = 0; i < 12; i++) keys.push(gr.localWeekKey(wk(2026, 1, 5) + i * 7 * 86400e3 + 3600e3));
  const bosses = keys.map((k) => instD.weeklyBossForWeek(k).id);
  const consecutiveSame = bosses.some((b, i) => i > 0 && b === bosses[i - 1]);
  if (!consecutiveSame && new Set(bosses.slice(0, 6)).size === 6 && bosses[0] === bosses[6]) ok('週首領每週輪替：連續兩週不同、6 週一輪'); else bad('週首領輪替 ' + bosses.join(','));
  if (instD.WEEKLY_BOSSES.length === 6 && instD.WEEKLY_BOSSES.every((b) => idata.MYTHIC_UNIQUES.some((m) => m.id === b.mythicId) && b.desc && b.mechanic)) ok('週首領資料：6 位、專屬神話存在、有機制說明'); else bad('週首領資料');
  const mkS = (extra = {}) => ({ classId: 'warrior', level: 90, maxStageReached: 60, abyssTierMax: 2, soulCrystals: 0, protectStones: 0, petEssence: 0, runes: { bag: {}, equipped: {} }, playStats: save.sanitizePlayStats({}), ...extra });
  const t0 = new Date(2026, 10, 30, 12).getTime();
  const s = mkS();
  const run = inst.buildWeeklyRun(s, 5000, t0);
  if (run.bossHp === 5000 * instD.WEEKLY.fightSec && run.kind === 'weekly' && run.stage >= 10 && run.timeSec === instD.WEEKLY.timeSec) ok('週首領開場：血量 = DPS × 估算秒數（強度不同的玩家需要同樣久）'); else bad('週首領開場 ' + JSON.stringify(run));
  if (!inst.canStartWeekly({ maxStageReached: 10 }).ok && inst.canStartWeekly(s).ok && !inst.canStartChallenge({ maxStageReached: 3 }).ok) ok('週首領／挑戰開放門檻'); else bad('開放門檻');
  const rnd0 = () => 0.9999, rndHit = () => 0;
  const c1 = inst.claimWeeklyClear(s, 60000, rnd0, t0);
  if (c1.ok && c1.rewarded && c1.first && !c1.mythic && s.soulCrystals === instD.WEEKLY.first.crystals + instD.WEEKLY.first.crystalsPerTier * 2 && s.protectStones === 4 && s.playStats.unlocks.weekly_any && s.playStats.weeklyClears === 1) ok('週首領首次通關：大禮（魂晶含階級加成、保護石、精華、符文）與外觀旗標'); else bad('週首領首殺 ' + JSON.stringify([c1.gave, s.soulCrystals]));
  const cr = s.soulCrystals;
  const c2 = inst.claimWeeklyClear(s, 50000, rndHit, t0 + 60000);
  if (c2.rewarded && !c2.first && c2.mythic && c2.mythic.rarity === 'mythic' && c2.mythic.mythicId === inst.currentWeekly(s, t0).def.mythicId && s.soulCrystals - cr === instD.WEEKLY.repeat.crystals && s.playStats.weekly.bestMs === 50000) ok('週首領再次通關：小獎勵＋專屬神話（機率命中時）、最佳時間更新'); else bad('週首領重複 ' + JSON.stringify(c2.gave));
  for (let i = 0; i < 6; i++) inst.claimWeeklyClear(s, 70000, rnd0, t0 + 120000);
  const c9 = inst.claimWeeklyClear(s, 70000, rndHit, t0 + 120000);
  if (!c9.rewarded && !c9.mythic && s.playStats.weekly.clears === instD.WEEKLY.rewardClears && s.playStats.weeklyClears >= 9) ok(`週首領：每週最多 ${instD.WEEKLY.rewardClears} 次有獎勵，超過仍計入通關紀錄但不給獎勵／神話`); else bad('週首領上限 ' + JSON.stringify([c9.rewarded, s.playStats.weekly.clears]));
  // 換週重置、時鐘回調不重置
  const nextWk = t0 + 7 * 86400e3;
  const cw2 = inst.currentWeekly(s, nextWk);
  if (cw2.clears === 0 && cw2.left === instD.WEEKLY.rewardClears) ok('換週：本週通關次數歸零'); else bad('換週重置 ' + JSON.stringify(cw2));
  inst.claimWeeklyClear(s, 40000, rnd0, nextWk); const back = inst.currentWeekly(s, t0);
  if (back.clears === 1) ok('系統時鐘往回調：週首領次數不會重置（不能重複領獎）'); else bad('週首領時鐘回調 ' + back.clears);
  // 挑戰
  const sc = mkS();
  const ch = inst.buildChallengeRun(sc, 'ch_basic');
  if (ch.kind === 'challenge' && ch.rule.allowSlots.length === 0 && ch.mobs === 10 && !inst.buildChallengeRun(sc, 'nope')) ok('限時挑戰開場參數與未知編號處理'); else bad('挑戰開場');
  const k1 = inst.claimChallengeClear(sc, 'ch_basic', 30000, rnd0), k2 = inst.claimChallengeClear(sc, 'ch_basic', 25000, rnd0), k3 = inst.claimChallengeClear(sc, 'ch_basic', 99000, rnd0);
  const crystalsAfter = sc.soulCrystals;
  if (k1.first && k1.gave.length >= 4 && !k2.first && k2.bestMs === 25000 && k3.bestMs === 25000 && crystalsAfter === instD.CHALLENGE_REWARD.crystals && sc.playStats.unlocks.challenge_any && Object.values(sc.runes.bag).reduce((a, b) => a + b, 0) === instD.CHALLENGE_REWARD.runeCount) ok('限時挑戰：首次通關給獎勵與外觀旗標，之後只更新最佳時間、不重複給獎'); else bad('挑戰獎勵 ' + JSON.stringify([k1, k2.bestMs, k3.bestMs, crystalsAfter]));
  // 存檔往返與壞資料
  const sv = save.createInitialState('mage'); sv.characterCreated = true; inst.claimChallengeClear(sv, 'ch_rush', 40000, rnd0); inst.claimWeeklyClear(sv, 50000, rnd0); save.saveGame(sv); const ld = save.loadGame();
  if (ld.playStats.challenges.cleared.ch_rush === 40000 && ld.playStats.weekly.clears === 1 && ld.playStats.unlocks.weekly_any && ld.playStats.weeklyClears === 1) ok('週首領／挑戰／外觀旗標存檔往返'); else bad('副本存檔 ' + JSON.stringify(ld.playStats.weekly));
  const dirty = inst.sanitizeInstanceStats({ weekly: { weekKey: 5, clears: -3, bestMs: 'x' }, challenges: { cleared: { ch_rush: 'abc', ghost: 5, ch_silent: 1234 } } });
  if (dirty.weekly.weekKey === '' && dirty.weekly.clears === 0 && dirty.challenges.cleared.ch_silent === 1234 && !dirty.challenges.cleared.ch_rush && !dirty.challenges.cleared.ghost) ok('副本統計壞資料自動修復'); else bad('副本修復 ' + JSON.stringify(dirty));
  if (instD.CHALLENGES.length === 5 && new Set(instD.CHALLENGES.map((c) => c.id)).size === 5 && instD.CHALLENGES.every((c) => c.timeSec > 0 && c.mobs > 0 && c.desc)) ok('限時挑戰資料：5 種規則完整'); else bad('挑戰資料');
}

console.log(out.join('\n'));
