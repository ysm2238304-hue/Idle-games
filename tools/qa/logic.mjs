// 純邏輯測試（不開瀏覽器）：存檔／離線收益／強化／商店資料
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const enh = await import(`${R}/logic/enhanceSystem.js${ver}`);
const stat = await import(`${R}/logic/statCalc.js${ver}`);
const loot = await import(`${R}/logic/lootGen.js${ver}`);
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

console.log(out.join('\n'));
