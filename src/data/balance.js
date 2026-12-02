// 平衡參數集中表（V329）。所有「數值手感」相關的係數放在這裡，改版時只動這一處。
// 注意：本檔不得 import 任何東西（模擬器與 Node 測試會直接載入），數值改動請同步跑 tools/sim/growth.mjs 看長線曲線。
export const BALANCE = {
  // 升級經驗：四段式曲線 exp(lv) = base × growth^(lv - from)
  exp: {
    base: 520,
    seg: [
      { upTo: 20, growth: 1.23 },   // Lv.1～20（從 base 起算）
      { upTo: 50, growth: 1.108 },  // Lv.21～50
      { upTo: 80, growth: 1.076 },  // Lv.51～80
      { upTo: 100, growth: 1.105 },  // Lv.81～100
    ],
    // V330：Lv.100 之後改為多項式 need(lv) = need(100) × (lv/100)^exponent，取代原本每級 ×1.105 的指數牆
    // （原曲線 Lv.200 需 8.3e11、Lv.300 需 1.8e16，實際上不可能到達）。
    // V343 校準：指數 1.5 → 1.2，配合階級經驗倍率 1.12 → 1.24（見 docs/sim-calibration-v343.md）。
    peak: { startLevel: 100, exponent: 1.2 },
  },
  // 等級差經驗懲罰：高於「推薦等級 = 關卡 × 0.95」5 級以上，每多 1 級 -9%（最低 ×0.1）。
  // V330：計算時玩家等級最多算到 peakCap（巔峰等級不再被關卡 100 的推薦等級懲罰到幾乎無經驗）。
  levelGap: { freeDiff: 5, perLevel: 0.09, floor: 0.10, peakCap: 100, underDiff: -3, underOffset: 2, underPerLevel: 0.05, underCap: 1.40, recPerStage: 0.95 },
  // 金幣強化（攻擊／生命／暴擊／攻速）
  upgrade: {
    baseCost: { atk: 24, hp: 20, crit: 40, speed: 45 },
    defaultBase: 25,
    costGrowth: 1.42,
    perLevel: { atk: 3.5, hp: 20, crit: 1.4, speed: 3.5 },
  },
  // 深淵輪迴
  rebirth: {
    minStage: 10,       // 最高關卡低於此值不可輪迴
    offset: 7,
    exponent: 1.35,     // 魂晶 = floor((最高關卡 - offset) ^ exponent)
  },
  // 魂晶對戰力的加成
  // V330：魂晶 ≤ softCap（= atkHpCap ÷ atkHpPerCrystal ≈ 31 顆）時與舊版完全相同（線性）；
  // 超過後改為遞減但不封頂：加成 = atkHpCap × (魂晶 ÷ softCap)^overcapExponent。
  crystal: {
    atkHpPerCrystal: 0.08,   // 攻擊與生命：每顆 +8%（軟上限內）
    atkHpCap: 2.5,           // 軟上限處的加成 +250%
    overcapExponent: 0.45,   // 超過軟上限後的遞減指數（0＝封頂，1＝維持線性）
    findPerCrystal: 5,       // 金幣與尋寶：每顆 +5%（軟上限內）
    findOvercapExponent: 0.5,
  },
  // 魂晶商店（V330）：魂晶「花掉」只增加 crystalSpent，不會降低 soulCrystals，所以不影響上面的永久加成
  crystalShop: {
    startLevel: { label: '輪迴起始等級', desc: '輪迴後從 Lv.1 + 5×等級 開始', max: 10, costBase: 6, costGrowth: 1.55, perLevel: 5 },
    startGold:  { label: '輪迴起始金幣', desc: '輪迴後獲得 3000 × 等級 金幣', max: 10, costBase: 4, costGrowth: 1.45, perLevel: 3000 },
    expPct:     { label: '永久經驗加成', desc: '經驗值 +3% × 等級', max: 20, costBase: 8, costGrowth: 1.35, perLevel: 3 },
    offlineCap: { label: '離線收益上限', desc: '離線收益時數上限 +1 小時 × 等級', max: 12, costBase: 10, costGrowth: 1.4, perLevel: 1 },
    // V333：永遠花得完的魂晶去處。加成遞減（上限 +100%），但等級沒有上限，每級費用 ×1.12
    blessing:   { label: '深淵加護', desc: '攻擊與生命 +% （遞減趨近 +100%，可無限升級）', max: 9999, costBase: 30, costGrowth: 1.12, perLevel: 0, diminish: { cap: 100, tau: 60 } },
  },
  // 巔峰點（V330）：Lv.100 之後每升 1 級得 1 點，投入 6 項通用屬性；每項「加成 = cap × (1 − e^(−點數/tau))」遞減但不封頂，可免費重置
  peak: {
    startLevel: 100,
    stats: {
      atk:   { key: 'atkPct',      label: '攻擊力',   cap: 200, tau: 150 },
      hp:    { key: 'maxHpPct',    label: '最大生命', cap: 200, tau: 150 },
      crit:  { key: 'critDmg',     label: '暴擊傷害', cap: 150, tau: 150 },
      skill: { key: 'skillDmgPct', label: '技能傷害', cap: 100, tau: 200 },
      speed: { key: 'atkSpeedPct', label: '攻擊速度', cap: 60,  tau: 200 },
      armor: { key: 'armorPct',    label: '護甲',     cap: 150, tau: 150 },
    },
  },
  // 深淵階級（V331）：T0～T16。階級只放大「怪物」與「掉落裝備」，關卡編號仍是 1～100。
  // 掉落裝備：「…Flat」類（攻擊／生命／護甲等固定值）× loot^階級；百分比類 × (1 + lootPct × 階級)；暴擊率、攻速、吸血、閃避、冷卻、移速等有上限的屬性不放大。
  // 倍率 = (T≥1 時再乘 xxxJump) × xxx^階級，所以 T1 就比 T0 難一大截（避免 T0 的 100 關內容遠弱於後期玩家，前幾階形同虛設）。
  // 怪物血量／攻擊／護甲 = hp／atk／armor；經驗 exp、金幣 gold 只小幅放大（等級靠這個爆炸會讓巔峰等級失去意義）；掉落裝備固定值 = loot；輪迴魂晶 +rebirthCrystalPerTier。
  // 在目前階級擊破第 100 關首領（第 10 章最終首領）即解鎖下一階。參數由 tools/sim 依實際成長曲線校準。
  tier: { max: 16, hp: 2.0, atk: 1.74, armor: 1.41, exp: 1.24, gold: 1.3, loot: 1.25, lootPct: 0.12, hpJump: 2000, atkJump: 21, armorJump: 4.6, lootJump: 1400, rebirthCrystalPerTier: 0.25, unlockStage: 100 },
  // 裝備與寵物強化
  enhance: {
    // 索引 = 目前強化等級（0 → +1 的機率為第 0 格）；+10 之後為「突破」階段（V333）
    rates: [100, 100, 100, 100, 100, 40, 30, 20, 10, 1, 6, 5, 4, 3, 2.5, 2, 1.5, 1, 0.7, 0.5],
    max: 20,
    softMax: 10,            // 到此為止是一般強化，之後是突破
    equip: { goldBase: 180, goldGrowth: 1.55, goldPerItemLevel: 25, dustFromLv: 5, dustBase: 12, dustGrowth: 1.45 },
    pet: { goldBase: 250, goldGrowth: 1.5, essenceBase: 4, essencePerLv: 3, rarityMult: { common: 1, magic: 1.2, rare: 1.5, legendary: 1.9, set: 2.3 } },
    protectFromLv: 6,        // +6 以上失敗才會降階／消耗保護石
    demoteChance: 0.5,
    demoteFloor: 5,
    // 突破（+10 以上）：費用另乘每級倍率；失敗必降 1 階（保護石可擋）；連續失敗累積保底加成
    breakthrough: {
      goldMult: 1.8, dustMult: 1.35, essenceMult: 1.4,
      demoteChance: 1, demoteFloor: 10,
      pityStep: 0.5, pityCap: 20,      // 每連續失敗 1 次 +0.5%，最多 +20%
      equipPerLv: 0.06, petPerLv: 0.09, // 每級增益（+10 之前：裝備 0.12、寵物 0.18）
    },
    equipPerLv: 0.12, petPerLv: 0.18,
  },
  // 技能等級（V334）：上限 10 → 20；+10 之前的強度與舊版相同，之後每級只算 slope 級的基礎傷害，另有里程碑加成
  // 魔力（V371）：技能／普攻回魔的職業倍率；1＝與舊版相同。調低 → 大招更常因魔力不足而等待
  // 非起手技的傷害補償（冷卻變長、放得少，每發要更重）
  skillCompMult: 1.25,
  // 自動施放排序的等待加權（V373）：冷卻好了每多等 1 秒加 perSec 點優先度，最多加 max 點（防禦類 55＋42＝97，仍低於大招 98）
  autoCast: { agingPerSec: 12, agingMax: 42 },
  // 個別技能傷害微調（V371：兩輪量測都占單套流派傷害過半的削 15%，兩輪都近乎 0 貢獻的補 15%；只動數字）
  skillDmgAdj: {
    shadow_blitz: 0.9, m_astral_supernova: 0.85, death_mark: 0.85, corpse_explosion: 0.85,
    lethal_fangs: 1.15, raise_skeleton: 1.15, m_frozen_orb: 1.15, a_shadow_decoy_bomb: 1.15, caltrops: 1.15,
  },
  mp: {
    // 技能耗魔的職業倍率（魔力太寬鬆的職業調高；1＝不變）
    costMult: { mage: 1.3 },
    gainMult: { warrior: 1.3, ranger: 1.1, mage: 0.8, paladin: 1.35, necro: 0.7, assassin: 1.3 },
  },
  // 冷卻回補限流（V371）：整體每秒最多回補 refundPerMs×1000 ms、最多存 refundBucketMs
  cd: {
    refundPerMs: 0.5, refundBucketMs: 3000,
    // 基礎冷卻的檔位加值（毫秒）：先加再乘冷卻縮減，所以裝備縮減仍有效。聖騎非起手技少加 paladinLess
    addMs: { primer: 500, core: 2000, utility: 2000, heavy: 2500, ultimate: 3000 },
    paladinLess: 500,
  },
  skill: {
    maxLevel: 20,
    softLevel: 10,
    slope: 0.5,
    milestones: [
      { lv: 12, dmgPct: 6 },
      { lv: 14, cdPct: 4 },
      { lv: 16, dmgPct: 8, overpowerPct: 2 },
      { lv: 18, cdPct: 4 },
      { lv: 20, dmgPct: 15, luckyPct: 4 },
    ],
  },
  // 鐵匠：詞綴重擲與重鑄（V333）
  forge: {
    // 洗鍊全部詞綴（可鎖定一條）：金幣 = 等級 × 120（傳奇／套裝 ×2），鎖定 ×1.5＋15 粉塵
    rerollAll: { goldPerLv: 120, minGold: 200, highRarityMult: 2, lockMult: 1.5, lockDust: 15 },
    // 單條詞綴重擲：次數越多越貴（每件裝備獨立計次，上限 40 次後不再增加）
    rerollOne: { goldPerLv: 80, minGold: 300, growth: 1.28, dustBase: 6, dustPerCount: 3, countCap: 40 },
    // 重鑄：換同部位新底材，保留詞綴與稀有度；強化等級保留 keepPct，其餘退回
    reforge: { goldPerLv: 400, minGold: 2000, dustBase: 40, dustPerLv: 2, essence: 0, keepPct: 0.6 },
  },
  // 神話暗金
  mythic: {
    minStage: 41,
    bossChance: 0.012,
    mobChance: 0.0018,
    mfDivisor: 150,
    mfCapMult: 2.5,
    // V338 保底：連續首領無神話達 start 次後，每多一次首領機率 +step（加算）；達 hard 次必出
    pity: { start: 80, step: 0.003, hard: 250 },
    // V338 完美度：同一神話重複掉落會升級（1→2→3），屬性乘數如下；滿級後再掉落轉為獎勵
    perfection: { max: 3, mult: [1, 1.12, 1.25], dupeCrystal: 3, dupeDust: 400 },
  },
  // V338 魔法尋寶遞減：0~knee1 全額；knee1~knee2 只算 rate1；超過 knee2 只算 rate2
  magicFind: { knee1: 150, rate1: 0.5, knee2: 400, rate2: 0.25 },
  // V338 詞綴「完美」判定：骰值落在區間上緣 top 比例內；神話滿值判定同
  perfectAffix: { top: 0.9 },
  // V338 高階底材：階級 ≥ minTier 的高關卡（stage ≥ minStage）才會出現，數值比最高階底材高 mult 倍
  endgameBase: { minStage: 91, prefixes: [
    { prefix: '深淵・', minTier: 1, mult: 1.25 },
    { prefix: '虛空・', minTier: 3, mult: 1.55 },
    { prefix: '終焉・', minTier: 6, mult: 1.9 },
  ], baseChance: 0.25, perTier: 0.1, maxChance: 0.7 },
  // V343 戰力疊加上限（神話暗金、關鍵被動、秘傳全疊滿時避免單一路線爆表；見 tools/qa/stack.mjs）
  cap: { lifesteal: 60, armorToAtkPct: 300, skillDmgKnee: 300, skillDmgRate: 0.5 },
  // 離線收益
  offline: {
    minElapsedSec: 25,
    baseCapHours: 6,
    baseRate: 0.50,
    perTreeLevel: { capHours: 1, rate: 0.08 },
    minSecPerKill: 1.8,
    killOverheadSec: 0.9,
    expFactor: 0.45,
    // V340：離線效率上限（永遠低於在線）；離線掉落箱每次最多擲 maxRolls 次掉落（超出的擊殺不再擲，只會更少）
    maxRate: 0.95,
    maxRolls: 2400,
  },
};
