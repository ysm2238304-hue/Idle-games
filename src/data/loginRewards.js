// V360：每日登入簽到。資料表只放「要發什麼」，規則在 logic/loginReward.js。
//
// 設計原則（數值合理性）：
//  1. 簽到是「回來玩的理由」，不是收入主體。魂晶（最貴的資源）每 7 天只給 8 顆，
//     而每日任務（5 項×1＋全勤 5 = 10 顆／天）與每週任務（8×5＋40 = 80 顆／週）合計約 150 顆／週。
//     簽到佔其中約 5%；連續登入里程碑再加 ≤ 4%。tools/qa/logic.mjs 有預算檢查，超過 12% 會失敗。
//  2. 七天循環「照領取次數前進」，不因漏簽而歸零（漏簽不扣光已累積的第 N 天，避免挫折）。
//     「連續天數」另外計算，只用來領里程碑，斷掉就重新累積。
//  3. 每累積 7 次領取有 1 次「寬限」：剛好漏 1 天時連續天數不中斷。
//  4. 不發金幣：金幣的價值隨等級暴漲，固定數字在前期太多、後期太少；改發不隨進度貶值的粉塵／保護石／精華／符文。
//  5. 第 7 天是一週的高潮：魂晶 4 顆＋2 階符文＋保護石＋精華。

/** 七天循環（第 1～7 天）。欄位同 quests.js 的 giveReward：crystals／protectStones／dust／petEssence／runeTier */
export const LOGIN_CYCLE = [
  { dust: 150 },
  { crystals: 1 },
  { protectStones: 1, dust: 100 },
  { crystals: 1, runeTier: 1 },
  { petEssence: 40, dust: 150 },
  { crystals: 2, protectStones: 1 },
  { crystals: 4, protectStones: 2, runeTier: 2, petEssence: 60 },
];

/**
 * 連續登入里程碑（連續領取天數達到時自動一起發放）。
 * once：true＝帳號只領一次（較大的里程碑）；false＝每次連續紀錄達到都可再領（小里程碑，每輪最多 8 顆魂晶）。
 */
export const LOGIN_MILESTONES = [
  { days: 3,   once: false, reward: { dust: 200 } },
  { days: 7,   once: false, reward: { crystals: 3 } },
  { days: 14,  once: false, reward: { crystals: 5, runeTier: 2 } },
  { days: 30,  once: true,  reward: { crystals: 12, protectStones: 5, petEssence: 150 } },
  { days: 60,  once: true,  reward: { crystals: 20, protectStones: 8, dust: 1500 } },
  { days: 100, once: true,  reward: { crystals: 35, petEssence: 400, runeTier: 3 } },
  { days: 200, once: true,  reward: { crystals: 60, protectStones: 15 } },
  { days: 365, once: true,  reward: { crystals: 100, petEssence: 1000, runeTier: 3 } },
];

/** 每累積多少次領取，可再使用 1 次寬限（漏簽剛好 1 天不斷連續） */
export const LOGIN_GRACE_EVERY = 7;

/** 預算上限：簽到魂晶（含里程碑）佔「每日＋每週任務魂晶」的比例，QA 會檢查 */
export const LOGIN_CRYSTAL_BUDGET_RATIO = 0.12;
