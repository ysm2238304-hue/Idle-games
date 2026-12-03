// 成長模擬器（V329）：純公式、不開瀏覽器，模擬單一職業 N 小時的等級、裝備、強化、輪迴、關卡曲線。
// 直接呼叫遊戲本身的函式（recalcPlayerStats／createWaveSquad／generateLoot／rollEnhance…），所以改了公式不用改模擬器。
//
// 用法：node tools/sim/growth.mjs --root <專案根> --ver <版本號> [--class warrior] [--hours 1000] [--seed 1]
//        [--rebirth 100] [--every 25] [--out run.csv] [--eff 1.5] [--ttk 2.0] [--surv 5] [--cap 2.0] [--quiet]
//   --rebirth N  最高關卡達 N 時輪迴（0＝不輪迴；預設 100）
//   --eff        打小怪的有效傷害效率（≥1 是因為遊戲的 DPS 欄位不含主動技能傷害；用 fresh.js 前 20 分鐘六職業實測網格校準，預設 1.5）
//   --ttk        單隻小怪可接受的擊殺秒數上限（決定能推到幾關；預設 2.0）
//   --expf/--goldf  經驗與金幣的校準倍率（連擊、藥水、滾動生怪等未模擬的加成；預設 2；與 eff 同一組網格校準）
//   --tier k=v,…   覆寫階級參數（hp,atk,armor,exp,gold,loot,lootPct,rebirthCrystalPerTier），掃參數校準用
//   --peakexp E   覆寫 Lv.100 之後的經驗曲線指數（balance.exp.peak.exponent），掃參數校準用
//   --tierstage N  階級選擇：最高已解鎖階起算，第一個至少能推到第 N 關的階級（預設 10）
//   --stall N    最高關卡連續 N 小時沒有推進、且可得魂晶 ≥ 1 時也輪迴（0＝只依 --rebirth 門檻；預設 20）
//   --bossttk    首領可接受的擊殺秒數上限（預設 90）
//   --surv       生命至少為怪物攻擊力的幾倍才敢推該關（預設 5）
//   --cap        每秒最多擊殺數（生怪速度上限；預設依職業，見 CLASS_CAP）
//   --rebirthlv L  輪迴策略「先衝等級」：等級達 L 之前不因解鎖階級而輪迴（停滯時仍會輪迴）；0＝依原策略（用來校準 Lv.100→300 的時數）
//   --holdtier N  已解鎖階級 ≥ N 之後不再因解鎖階級而輪迴（模擬「到後期改衝等級」的玩法；停滯時仍會輪迴）；0＝不啟用
//   --noreroll   不模擬鐵匠洗鍊金幣去處
//   --sys <系統id>  套用開局系統的平衡模型（src/data/systems/simModels.js）；沒給＝基準
//   --nopush     一直留在第 1 關（對照 tools/qa/fresh.js 的實測，用來校準效率係數）
//
// 已模擬：基礎／裝備屬性、技能樹被動點數、金幣強化、裝備 +1～+10 強化、掉落與自動換裝、分解換金幣粉塵、輪迴與魂晶。
// 未模擬（以效率係數吸收，數值為相對趨勢而非絕對時間）：主動技能傷害、寵物、藥水、巔峰盤／雕紋、倉庫、神話特效。
import { pathToFileURL } from 'url';
const A = process.argv.slice(2);
const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const ROOT = arg('root', process.cwd()), VER = arg('ver', '329');
const CLASS = arg('class', 'warrior'), HOURS = Number(arg('hours', 1000)), SEED = Number(arg('seed', 1));
const REBIRTH_AT = Number(arg('rebirth', 100)), EVERY = Number(arg('every', 25)), OUT = arg('out', '');
// 各職業在第 1 關的實測最高擊殺速度（隻／秒；來源：tools/qa/fresh.js 20 分鐘實測，召喚物與位移讓職業差異很大）
const CLASS_CAP = { warrior: 1.2, ranger: 1.0, mage: 0.7, paladin: 0.8, necro: 2.6, assassin: 1.8 };
const EFF = Number(arg('eff', 1.5)), EFF_BOSS = Number(arg('effboss', 1.4)), TTK = Number(arg('ttk', 2.0)), SURV = Number(arg('surv', 5)), CAP = Number(arg('cap', CLASS_CAP[CLASS] || 1.2));
const EXPF = Number(arg('expf', 2.0)), GOLDF = Number(arg('goldf', 2.0));
const TIER_MIN_STAGE = Number(arg('tierstage', 10));
const STALL_H = Number(arg('stall', 20));
const REBIRTH_LV = Number(arg('rebirthlv', 0));
const HOLD_TIER = Number(arg('holdtier', 0));
const BOSS_TTK = Number(arg('bossttk', 90));
const QUIET = A.includes('--quiet'), NOPUSH = A.includes('--nopush'), REROLL_SINK = !A.includes('--noreroll');

// 開局系統平衡模型（V382）：以等效倍率套用在 recalcPlayerStats 結果上
const SYSID = arg('sys', '');
let SYSM = null;
if (SYSID) { const sm = await import(pathToFileURL(`${ROOT}/src/data/systems/simModels.js`).href); SYSM = sm.getSimModel(SYSID, CLASS); if (!SYSM) { console.error('未知系統：' + SYSID); process.exit(2); } }
const applySys = (c) => (SYSM ? { ...c, dps: c.dps * SYSM.dps, maxHp: c.maxHp * SYSM.surv, expMult: (c.expMult || 1) * SYSM.exp, magicFind: (c.magicFind || 0) + SYSM.mf } : c);

// 可重現的亂數
let _s = SEED >>> 0;
Math.random = () => { _s = (_s + 0x6D2B79F5) >>> 0; let t = _s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mem = {}; globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const imp = (p) => import(pathToFileURL(`${ROOT}/src/${p}`).href + `?v=${VER}`);
const stat = await imp('logic/statCalc.js'), save = await imp('logic/saveSystem.js'), loot = await imp('logic/lootGen.js');
const enh = await imp('logic/enhanceSystem.js'), mon = await imp('data/monsters.js'), sk = await imp('data/skillTree.js');
const eg = await imp('logic/endgameSystems.js');
const { BALANCE } = await imp('data/balance.js');
// --tier hp=1.3,atk=1.2,loot=1.25 ：覆寫階級參數（用來掃參數校準，不改遊戲檔案）
{ const ov = arg('tier', ''); if (ov) for (const kv of ov.split(',')) { const [k, v] = kv.split('='); if (k in BALANCE.tier) BALANCE.tier[k] = Number(v); } }

{ const pe = arg('peakexp', ''); if (pe) BALANCE.exp.peak.exponent = Number(pe); }

// ---- 技能點分配：優先投「增傷／爆擊／生命」被動，再投其他通用被動 ----
const PRIORITY = {
  warrior: ['w_p_might', 'w_p_savage', 'fury_atk', 'fury_crit', 'w_p_iron', 'guard_hp'],
  ranger: ['r_p_focus', 'r_p_toxic', 'r_p_swift', 'fury_atk', 'fury_crit', 'guard_hp'],
  mage: ['m_p_arcane', 'm_p_sage', 'fury_atk', 'fury_crit', 'm_p_ward', 'guard_hp'],
  paladin: ['p_p_faith', 'p_p_zeal', 'fury_atk', 'fury_crit', 'p_p_bulwark', 'guard_hp'],
  necro: ['n_p_essence', 'n_p_summon', 'fury_atk', 'fury_crit', 'n_p_bone', 'guard_hp'],
  assassin: ['a_p_venom', 'a_p_weakpoint', 'a_p_swift', 'fury_atk', 'fury_crit', 'guard_hp'],
}[CLASS] || [];
const FALLBACK = ['guard_leech', 'guard_speed', 'guard_def', 'greed_exp', 'greed_gold', 'greed_mf', 'fury_aoe', 'greed_offline'];
const NODES = Object.fromEntries(sk.SKILL_TREE_NODES.map((n) => [n.id, n]));
let treeCapped = false;
function spendSkillPoints(st) {
  const order = [...PRIORITY, ...FALLBACK];
  let progressed = true;
  while ((st.skillPoints || 0) > 0 && progressed) {
    progressed = false;
    for (const id of order) {
      const n = NODES[id]; if (!n) continue;
      const cur = st.skillTree[id] || 0;
      if (cur >= n.maxLvl || !sk.isNodeUnlocked(n, st.skillTree)) continue;
      st.skillTree[id] = cur + 1; st.skillPoints -= 1; progressed = true; break;
    }
  }
  if ((st.skillPoints || 0) > 0) treeCapped = true;
}

// ---- 狀態 ----
const fresh = () => {
  const s = save.createInitialState(CLASS);
  s.characterCreated = true; s.nickname = 'Sim';
  return s;
};
let st = fresh();
let cs = applySys(stat.recalcPlayerStats(st));
const SLOTS = Object.keys(st.equipment);
const dropTally = { common: 0, magic: 0, rare: 0, legendary: 0, set: 0, mythic: 0 };
let dust = 0, kills = 0, rebirths = 0, firstRebirthH = null, totalGoldEarned = 0;
// V343 資源去處統計（金幣）：金幣強化／裝備強化／鐵匠洗鍊
const spent = { upgrade: 0, enhance: 0, reroll: 0, rerollN: 0 };
const stageFrontierHist = [];
const milestones = {};
const mark = (name, h) => { if (milestones[name] === undefined) milestones[name] = h; };
const rows = [];

function equipIfBetter(item) {
  if (!item || !SLOTS.includes(item.slot)) return false;
  if (item.classReq && item.classReq !== 'all' && item.classReq !== CLASS) return false;
  const cur = st.equipment[item.slot];
  if (!cur || loot.calcItemPower(item) > loot.calcItemPower(cur)) {
    if (cur) { const r = loot.getSalvageReward(cur); st.gold += r.gold; dust += r.dust; }
    st.equipment[item.slot] = item; return true;
  }
  const r = loot.getSalvageReward(item); st.gold += r.gold; dust += r.dust; return false;
}

function spendGold() {
  // 1) 金幣強化（攻擊／生命／暴擊／攻速）：永遠先買最便宜的
  for (let i = 0; i < 400; i++) {
    let best = null, bestCost = Infinity;
    for (const k of ['atk', 'hp', 'crit', 'speed']) { const c = stat.getUpgradeCost(k, st.upgrades[k] || 0); if (c < bestCost) { bestCost = c; best = k; } }
    if (st.gold < bestCost) break;
    st.gold -= bestCost; spent.upgrade += bestCost; st.upgrades[best] = (st.upgrades[best] || 0) + 1;
  }
  // 2) 裝備強化：每回合對「強化等級最低且有錢」的裝備嘗試，上限 120 次
  for (let i = 0; i < 120; i++) {
    let tgt = null;
    for (const slot of SLOTS) { const it = st.equipment[slot]; if (it && (it.upgradeLevel || 0) < enh.MAX_ENHANCE_LEVEL && (!tgt || (it.upgradeLevel || 0) < (tgt.upgradeLevel || 0))) tgt = it; }
    if (!tgt) break;
    const c = enh.getEquipEnhanceCost(tgt);
    if (st.gold < c.gold || dust < c.dust) break;
    st.gold -= c.gold; dust -= c.dust; spent.enhance += c.gold;
    enh.rollEnhance(tgt, false, st);
  }
  // 3) 鐵匠「洗鍊全部詞綴」：金幣有餘裕（保留 3 次洗鍊的備用金）時，對戰力最低的非神話裝備洗鍊，變差就還原（保留較好的）
  if (REROLL_SINK) for (let i = 0; i < 40; i++) {
    let tgt = null, tp = Infinity;
    for (const slot of SLOTS) { const it = st.equipment[slot]; if (it && it.rarity !== 'mythic' && it.affixes?.length) { const p = loot.calcItemPower(it); if (p < tp) { tp = p; tgt = it; } } }
    if (!tgt) break;
    const c = enh.getRerollAllCost(tgt);
    if (st.gold < c.gold * 4) break;
    st.gold -= c.gold; spent.reroll += c.gold; spent.rerollN += 1;
    const old = tgt.affixes.map((a) => ({ ...a })), oldP = loot.calcItemPower(tgt);
    loot.rerollItemAffixes(tgt);
    if (loot.calcItemPower(tgt) < oldP) { tgt.affixes = old; tgt.powerScore = oldP; }
  }
}

function applyTier(tr) {
  st.abyssTier = tr;
  if (mon.setActiveTier) mon.setActiveTier(tr);
  if (loot.setLootTier) loot.setLootTier(tr);
}

function levelGap(stage) { return mon.calcLevelGapExpMult(st.level, stage); }

function chooseStage() {
  if (NOPUSH) return 1;
  // 能推到的最高關：小怪擊殺時間與生存條件都要過；不超過 maxStageReached
  const top = Math.min(100, st.maxStageReached);
  for (let s = top; s >= 1; s--) {
    const m = mon.createWaveSquad(s, 1)[0];
    const ttk = m.maxHp / Math.max(1, cs.dps * EFF);
    const b = mon.createWaveSquad(s, 2).slice(-1)[0];
    if (ttk <= TTK && b.maxHp / Math.max(1, cs.dps * EFF_BOSS) <= BOSS_TTK && cs.maxHp >= SURV * m.atk) return s;
  }
  return 1;
}

const squadCache = new Map();
function stageInfo(s) {
  const key = s + ':' + (st.abyssTier || 0);
  if (!squadCache.has(key)) {
    const sq = mon.createWaveSquad(s, 1);
    const n = mon.getWaveTargetKills(s, 1);
    const boss = mon.createWaveSquad(s, 2).slice(-1)[0];
    const avg = (f) => sq.reduce((a, m) => a + f(m), 0) / sq.length;
    squadCache.set(key, { n, mobHp: avg((m) => m.maxHp), mobGold: avg((m) => m.gold), mobExp: avg((m) => m.exp), boss });
  }
  return squadCache.get(key);
}

function grantExp(amount, stage) {
  st.exp += Math.max(1, Math.round(amount * (cs.expMult || 1) * levelGap(stage)));
  let need = stat.getExpToNext(st.level);
  while (st.exp >= need) { st.exp -= need; st.level += 1; st.skillPoints += 1; need = stat.getExpToNext(st.level); }
}

// 魂晶商店：依序買 起始等級 → 永久經驗 → 起始金幣 → 離線上限（有就花，模擬「一般玩家會把魂晶花掉」）
function spendCrystals() {
  const order = ['startLevel', 'expPct', 'startGold', 'offlineCap'];
  const shop = BALANCE.crystalShop; if (!shop) return;
  for (let guard = 0; guard < 500; guard++) {
    let bought = false;
    for (const id of order) {
      const lv = stat.getCrystalShopLevel(st, id);
      if (lv >= shop[id].max) continue;
      const cost = stat.getCrystalShopCost(id, lv);
      if (stat.getSpendableCrystals(st) < cost) continue;
      st.crystalSpent = (st.crystalSpent || 0) + cost; st.crystalShop = { ...(st.crystalShop || {}), [id]: lv + 1 }; bought = true; break;
    }
    if (!bought) break;
  }
}
function spendPeak() {
  if (!eg.getTotalPeakPoints) return;
  const ids = ['atk', 'hp', 'crit', 'skill', 'speed', 'armor'];
  let rem = eg.getPeakRemaining(st), i = 0;
  while (rem > 0) { eg.allocPeakPoint(st, ids[i++ % ids.length], 1); rem -= 1; }
}

function doRebirth(h) {
  const gain = stat.calcRebirthCrystals(st.maxStageReached, st.abyssTier || 0);
  if (gain <= 0) return;
  st.soulCrystals += gain; st.rebirthCount += 1; rebirths += 1; if (firstRebirthH === null) firstRebirthH = h;
  spendCrystals();
  const startLv = 1 + (stat.getCrystalShopEffect ? stat.getCrystalShopEffect(st, 'startLevel') : 0);
  st.level = startLv; st.exp = 0; st.skillPoints = startLv; st.peakAlloc = {}; st.skillTree = { w_whirlwind: 1, r_volley: 1, m_meteor: 1, p_hammer: 1, n_skeleton: 1, a_blitz: 1 };
  st.gold = stat.getCrystalShopEffect ? stat.getCrystalShopEffect(st, 'startGold') : 0; st.stage = 1; st.maxStageReached = 1; st.upgrades = { atk: 0, hp: 0, crit: 0, speed: 0 };
  treeCapped = false;
}

// ---- 主迴圈 ----
let t = 0; // 秒
let lastProgressT = 0, lastMaxStage = 1, peakLevel = 1, peakDps = 0, justUnlocked = false;
const total = HOURS * 3600;
let lastSnapT = -1e9, lastDps = [], t0 = Date.now();
while (t < total) {
  const h = t / 3600;
  const dt = h < 3 ? 20 : (h < 60 ? 60 : 180);
  cs = applySys(stat.recalcPlayerStats(st));
  // 深淵階級：從最高已解鎖階往下找，第一個「至少能推到第 TIER_MIN_STAGE 關」的階級就去打；都不行就 T0
  let stage = 1;
  for (let tr = st.abyssTierMax || 0; tr >= 0; tr--) {
    applyTier(tr);
    stage = chooseStage();
    if (stage >= TIER_MIN_STAGE || tr === 0) break;
  }
  const info = stageInfo(stage);
  // 實測：小怪由「滾動生怪」持續刷出，首領戰與擊殺並行（fresh.js 顯示首領戰進行中擊殺數照樣上升），
  // 所以擊殺速度 = min(職業生怪上限, 效率 × DPS ÷ 小怪血量)，首領只是每 n 隻小怪多出 1 隻，不阻塞時間。
  const mobRate = Math.min(CAP, (cs.dps * EFF) / Math.max(1, info.mobHp));
  const mobKillsStep = mobRate * dt;
  const bossTime = info.boss.maxHp / Math.max(1, cs.dps * EFF_BOSS) + 1.5;
  const bossKillsStep = Math.min(mobKillsStep / info.n, dt / bossTime);
  const goldF = 1 + (cs.goldFind || 0) / 100;
  const gainGold = (SYSM ? SYSM.gold : 1) * GOLDF * (mobKillsStep * info.mobGold + bossKillsStep * info.boss.gold) * goldF;
  const gainExp = EXPF * (mobKillsStep * info.mobExp + bossKillsStep * info.boss.exp);
  const usedTime = dt;
  st.gold += Math.round(gainGold); totalGoldEarned += gainGold;
  grantExp(gainExp, stage);
  kills += mobKillsStep + bossKillsStep;
  // 掉落：每隻小怪與首領各擲一次（超過 300 次就抽樣再放大，避免大步長時過慢）
  const rolls = Math.round(mobKillsStep + bossKillsStep); const sample = Math.min(rolls, 300); const scale = sample > 0 ? rolls / sample : 0;
  for (let i = 0; i < sample; i++) {
    const isBoss = Math.random() < bossKillsStep / Math.max(1e-9, mobKillsStep + bossKillsStep);
    const it = loot.generateLoot(stage, isBoss, cs.magicFind || 0, false, CLASS);
    if (!it) continue;
    dropTally[it.rarity] = (dropTally[it.rarity] || 0) + scale;
    if (scale <= 1 || Math.random() < 1 / scale) equipIfBetter(it); else { const r = loot.getSalvageReward(it); st.gold += r.gold * scale; dust += r.dust * scale; }
  }
  // 推關：在最前線擊殺首領就解鎖下一關；小王／首領關額外 +1 技能點
  if (stage >= st.maxStageReached && st.maxStageReached < 100 && bossKillsStep >= 1) {
    st.maxStageReached = Math.min(100, st.maxStageReached + Math.floor(bossKillsStep >= 1 ? 1 : 0));
    const sub = ((st.maxStageReached - 1) % 10) + 1; if (sub === 5 || sub === 10) st.skillPoints += 1;
  } else if (stage >= st.maxStageReached && st.maxStageReached < 100 && Math.random() < bossKillsStep) {
    st.maxStageReached += 1;
    const sub = ((st.maxStageReached - 1) % 10) + 1; if (sub === 5 || sub === 10) st.skillPoints += 1;
  }
  // 擊破第 100 關首領 → 解鎖下一階（在目前最高階打才算）
  if (stage >= 100 && st.abyssTier >= (st.abyssTierMax || 0) && (st.abyssTierMax || 0) < BALANCE.tier.max && bossKillsStep >= 1) {
    st.abyssTierMax = (st.abyssTierMax || 0) + 1; mark('T' + st.abyssTierMax, t / 3600); justUnlocked = true;
  }
  st.stage = stage;
  spendSkillPoints(st); spendPeak(); spendGold();
  t += usedTime;
  const hh = t / 3600;
  peakLevel = Math.max(peakLevel, st.level);
  if (st.level >= 20) mark('Lv.20', hh); if (st.level >= 50) mark('Lv.50', hh); if (st.level >= 100) mark('Lv.100', hh); if (st.level >= 150) mark('Lv.150', hh); if (st.level >= 200) mark('Lv.200', hh); if (st.level >= 250) mark('Lv.250', hh); if (st.level >= 300) mark('Lv.300', hh);
  if (st.maxStageReached >= 10) mark('第10關', hh); if (st.maxStageReached >= 50) mark('第50關', hh); if (st.maxStageReached >= 100) mark('第100關', hh);
  if (st.maxStageReached > lastMaxStage) { lastMaxStage = st.maxStageReached; lastProgressT = t; }
  const stalled = STALL_H > 0 && (t - lastProgressT) / 3600 >= STALL_H && stat.calcRebirthCrystals(st.maxStageReached, st.abyssTier || 0) > 0;
  // 輪迴時機：剛解鎖新階級（通關第 100 關）、或最高階都解完且到第 100 關、或成長停滯；沒有階級系統的舊版（--ver 330 以前）仍依 --rebirth 門檻
  const hasTier = !!mon.setActiveTier;
  const wantRebirth = hasTier ? (justUnlocked || ((st.abyssTierMax || 0) >= BALANCE.tier.max && st.maxStageReached >= 100)) : (REBIRTH_AT > 0 && st.maxStageReached >= REBIRTH_AT);
  if ((REBIRTH_AT > 0 && wantRebirth && !(REBIRTH_LV > 0 && st.level < REBIRTH_LV) && !(HOLD_TIER > 0 && (st.abyssTierMax || 0) >= HOLD_TIER && st.level < 300)) || stalled) { doRebirth(hh); mark('首次輪迴', hh); lastMaxStage = 1; lastProgressT = t; justUnlocked = false; }
  if (t - lastSnapT >= EVERY * 3600) {
    lastSnapT = t;
    const eqPow = SLOTS.reduce((a, s) => a + (st.equipment[s] ? loot.calcItemPower(st.equipment[s]) : 0), 0);
    const avgEnh = SLOTS.reduce((a, s) => a + (st.equipment[s]?.upgradeLevel || 0), 0) / SLOTS.length;
    cs = applySys(stat.recalcPlayerStats(st));
    peakDps = Math.max(peakDps, cs.dps);
    const crystalMult = stat.crystalPowerMult ? stat.crystalPowerMult(st.soulCrystals) : 1 + Math.min(BALANCE.crystal.atkHpCap, st.soulCrystals * BALANCE.crystal.atkHpPerCrystal);
    rows.push({ hour: +hh.toFixed(1), tier: st.abyssTier || 0, tierMax: st.abyssTierMax || 0, level: st.level, maxStage: st.maxStageReached, farm: stage, rebirths, crystals: st.soulCrystals, crystalMult: +crystalMult.toFixed(2), dps: cs.dps, maxHp: cs.maxHp, eqPower: eqPow, avgEnh: +avgEnh.toFixed(1), upgSum: Object.values(st.upgrades).reduce((a, b) => a + b, 0), gold: Math.round(st.gold), kills, mythic: Math.round(dropTally.mythic), legendary: Math.round(dropTally.legendary), goldFind: cs.goldFind });
    lastDps.push([hh, cs.dps]);
    rows[rows.length - 1].peakLv = Math.max(0, st.level - 100);
  }
}

// ---- 輸出 ----
const fmt = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n));
if (!QUIET) {
  console.log(`成長模擬：${CLASS}　${HOURS} 小時　輪迴門檻關 ${REBIRTH_AT}　seed ${SEED}　（耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒）`);
  console.log('小時   階級 等級  最高關 打關  輪迴 魂晶  魂晶倍率  DPS       生命      裝備戰力  平均強化  金幣');
  rows.forEach((r) => console.log(`${String(r.hour).padStart(6)} ${('T' + r.tier + '/' + r.tierMax).padStart(6)} ${String(r.level).padStart(5)} ${String(r.maxStage).padStart(5)} ${String(r.farm).padStart(4)} ${String(r.rebirths).padStart(4)} ${String(r.crystals).padStart(5)} ${String(r.crystalMult).padStart(7)}  ${fmt(r.dps).padEnd(9)} ${fmt(r.maxHp).padEnd(9)} ${fmt(r.eqPower).padEnd(9)} ${String(r.avgEnh).padStart(6)}   ${fmt(r.gold)}`));
}
console.log(`\n終點：Lv.${st.level}（歷史最高 Lv.${peakLevel}）、最高關 ${st.maxStageReached}、擊殺 ${Math.round(kills)}、累計金幣 ${fmt(Math.round(totalGoldEarned))}、強化 ${Object.values(st.upgrades).join('/')}、魂晶 ${st.soulCrystals}、最高DPS ${peakDps}、最高解鎖階級 T${st.abyssTierMax || 0}`);
const fmtG = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : String(Math.round(n)));
console.log(`金幣去處：累計收入 ${fmtG(totalGoldEarned)}，金幣強化 ${fmtG(spent.upgrade)}（${(spent.upgrade / Math.max(1, totalGoldEarned) * 100).toFixed(1)}%）、裝備強化 ${fmtG(spent.enhance)}（${(spent.enhance / Math.max(1, totalGoldEarned) * 100).toFixed(1)}%）、鐵匠洗鍊 ${fmtG(spent.reroll)}（${(spent.reroll / Math.max(1, totalGoldEarned) * 100).toFixed(1)}%，${spent.rerollN} 次）、期末存量 ${fmtG(st.gold)}`);
console.log('里程碑（模擬小時）：' + (Object.entries(milestones).map(([k, v]) => `${k} ${v.toFixed(1)}h`).join('，') || '無'));
const last = rows[rows.length - 1] || {};
const findAt = (hh) => { let best = null; for (const [x, d] of lastDps) if (x <= hh) best = d; return best; };
const growth = (a, b) => (findAt(a) && findAt(b) ? findAt(b) / findAt(a) : null);
const g1 = growth(HOURS * 0.5, HOURS * 0.75), g2 = growth(HOURS * 0.75, HOURS);
console.log(`DPS 成長：${(HOURS * 0.5) | 0}h→${(HOURS * 0.75) | 0}h ×${g1 ? g1.toFixed(2) : '-'}；${(HOURS * 0.75) | 0}h→${HOURS}h ×${g2 ? g2.toFixed(2) : '-'}`);
const flags = [];
if (peakLevel < 100 && HOURS >= 300) flags.push(`${HOURS}h 內歷史最高等級僅 ${peakLevel}（等級牆）`);
if (g2 !== null && g2 < 1.05) flags.push('後 1/4 時間 DPS 幾乎不成長（成長停滯）');
if (treeCapped) flags.push('技能點用不完（技能樹已點滿）');
if (!stat.crystalPowerMult && st.soulCrystals * BALANCE.crystal.atkHpPerCrystal >= BALANCE.crystal.atkHpCap && rebirths > 0) flags.push(`魂晶加成已封頂（${st.soulCrystals} 顆 ≥ ${Math.ceil(BALANCE.crystal.atkHpCap / BALANCE.crystal.atkHpPerCrystal)} 顆），之後輪迴對戰力無幫助`);
if (stat.crystalPowerMult && rebirths >= 10) { const a = stat.crystalPowerMult(st.soulCrystals), b = stat.crystalPowerMult(st.soulCrystals * 0.9); if (a / b < 1.02) flags.push(`最後 10% 魂晶只讓戰力乘數增加 ${((a / b - 1) * 100).toFixed(1)}%（輪迴邊際效益過低）`); }
if (st.maxStageReached >= 100 && !REBIRTH_AT) flags.push('已到關卡上限 100，沒有新的推進內容');
console.log('警示：' + (flags.length ? '\n  - ' + flags.join('\n  - ') : '無'));
// 機器可讀輸出（tools/sim/system_matrix.mjs 使用）
{
  const finite = [st.level, st.gold, st.maxStageReached, totalGoldEarned, kills, peakDps, cs.dps, cs.maxHp].every((v) => Number.isFinite(v));
  console.log('SIMJSON ' + JSON.stringify({ cls: CLASS, sys: SYSID || null, hours: HOURS, level: st.level, peakLevel, maxStage: st.maxStageReached, kills: Math.round(kills), totalGold: totalGoldEarned, peakDps, milestones, rebirths, finite }));
}
if (OUT) {
  const fs = await import('fs');
  const head = Object.keys(rows[0] || {}).join(',');
  fs.writeFileSync(OUT, head + '\n' + rows.map((r) => Object.values(r).join(',')).join('\n') + '\n');
  console.log('已寫入 ' + OUT);
}
