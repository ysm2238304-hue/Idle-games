// V360：榜單。五個榜，數值一律用「個人最佳」（只增不減，輪迴重置等級也不會掉榜）。
// min＝達到這個值才會送上線（避免剛建角的 1 級也佔一列）。這裡的 cap／base／perMin 必須和 tools/qa/fbemu/firestore.rules.proposed 的 lb 規則一致（tools/qa/leaderboard.mjs 會檢查）：
//   第一次寫入：value ≤ cap
//   之後更新：value 只增不減，且 value − 舊值 ≤ base + perMin × 距上次寫入的分鐘數；兩次寫入至少相隔 20 秒
// 這是「軟防作弊」：擋得住直接把數字改成天文數字、擋得住倒退與暴衝，但擋不了「一開始就寫上限內的假數字」。
// 嚴格防作弊需要伺服器端驗證（見 docs/leaderboard.md）。站長可在 Firestore 的 lb_ban 集合新增 {uid} 文件，把作弊者從榜單隱藏並擋寫入。
export const BOARDS = [
  { id: 'tower',   name: '深淵塔',   icon: '🌀', unit: '層', cap: 300,  min: 1, base: 5,  perMin: 6,   desc: '無盡深淵挑戰塔最高層數' },
  { id: 'tier',    name: '深淵階級', icon: '🔥', unit: '階', cap: 16,   min: 1, base: 1,  perMin: 0.1, desc: '已解鎖的最高深淵階級（T0～T16）', fmt: (v) => `T${v}` },
  { id: 'level',   name: '英雄等級', icon: '⭐', unit: '級', cap: 300,  min: 5, base: 10, perMin: 15,  desc: '歷史最高英雄等級（含巔峰等級，輪迴不會掉）' },
  { id: 'rebirth', name: '輪迴次數', icon: '♻️', unit: '次', cap: 5000, min: 1, base: 3,  perMin: 2,   desc: '深淵輪迴累計次數' },
  { id: 'mythic',  name: '神話收藏', icon: '🌌', unit: '種', cap: 32,   min: 1, base: 3,  perMin: 1,   desc: '收集過的神話暗金種類（圖鑑，永久）' },
];
export const BOARD_BY_ID = Object.fromEntries(BOARDS.map((b) => [b.id, b]));

/** 同一個榜至少隔多久才送出一次（客戶端節流；伺服器規則另有 20 秒下限） */
export const LB_PUBLISH_GAP_MS = 60000;
export const LB_RULE_GAP_S = 20;
export const LB_TOP_N = 50;
