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
      { upTo: Infinity, growth: 1.105 }, // Lv.81 起
    ],
  },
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
  crystal: {
    atkHpPerCrystal: 0.08,   // 攻擊與生命：每顆 +8%
    atkHpCap: 2.5,           // 上限 +250%（31 顆即封頂；階段 1 會改成不封頂的遞減曲線）
    findPerCrystal: 5,       // 金幣與尋寶：每顆 +5%（目前無上限）
  },
  // 裝備與寵物強化
  enhance: {
    rates: [100, 100, 100, 100, 100, 40, 30, 20, 10, 1],
    max: 10,
    equip: { goldBase: 180, goldGrowth: 1.55, goldPerItemLevel: 25, dustFromLv: 5, dustBase: 12, dustGrowth: 1.45 },
    pet: { goldBase: 250, goldGrowth: 1.5, essenceBase: 4, essencePerLv: 3, rarityMult: { common: 1, magic: 1.2, rare: 1.5, legendary: 1.9, set: 2.3 } },
    protectFromLv: 6,        // +6 以上失敗才會降階／消耗保護石
    demoteChance: 0.5,
    demoteFloor: 5,
  },
  // 神話暗金
  mythic: {
    minStage: 41,
    bossChance: 0.018,
    mobChance: 0.0018,
    mfDivisor: 150,
    mfCapMult: 2.5,
  },
  // 離線收益
  offline: {
    minElapsedSec: 25,
    baseCapHours: 6,
    baseRate: 0.50,
    perTreeLevel: { capHours: 1, rate: 0.08 },
    minSecPerKill: 1.8,
    killOverheadSec: 0.9,
    expFactor: 0.45,
  },
};
