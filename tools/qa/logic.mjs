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
