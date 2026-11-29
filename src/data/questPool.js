// V340 階段 6.2：每日／每週任務池。metric 對應 playStats 的累計值（見 logic/quests.js 的 METRICS）。
// 每個「槽」從 group 內挑 1 項（以日期為種子，同一天所有英雄看到相同任務）。
// goal 為基準值，實際目標會依輪迴次數／階級／等級放大（建立當下就固定，不會當天變動）。

export const QUEST_METRIC_LABEL = {
  kills: '擊殺怪物', boss: '擊破首領', clears: '通關關卡', rare: '稀有以上裝備', legend: '傳奇／套裝裝備',
  enh: '強化嘗試', salv: '分解裝備', minutes: '遊玩分鐘', runes: '符文合成',
};

export const DAILY_SLOTS = [
  [{ id: 'd_kills', metric: 'kills', goal: 400, text: (n) => `擊殺 ${n} 隻怪物` }],
  [{ id: 'd_boss', metric: 'boss', goal: 4, text: (n) => `擊破 ${n} 隻首領` }, { id: 'd_clear', metric: 'clears', goal: 3, text: (n) => `通關 ${n} 個關卡` }],
  [{ id: 'd_rare', metric: 'rare', goal: 3, text: (n) => `獲得 ${n} 件稀有以上裝備` }, { id: 'd_legend', metric: 'legend', goal: 1, text: (n) => `獲得 ${n} 件傳奇或套裝裝備` }],
  [{ id: 'd_enh', metric: 'enh', goal: 5, text: (n) => `嘗試強化裝備 ${n} 次` }, { id: 'd_salv', metric: 'salv', goal: 15, text: (n) => `分解 ${n} 件裝備` }],
  [{ id: 'd_min', metric: 'minutes', goal: 20, text: (n) => `遊玩 ${n} 分鐘` }],
];

export const WEEKLY_SLOTS = [
  [{ id: 'w_kills', metric: 'kills', goal: 4000, text: (n) => `擊殺 ${n} 隻怪物` }],
  [{ id: 'w_boss', metric: 'boss', goal: 40, text: (n) => `擊破 ${n} 隻首領` }, { id: 'w_clear', metric: 'clears', goal: 30, text: (n) => `通關 ${n} 個關卡` }],
  [{ id: 'w_rare', metric: 'rare', goal: 30, text: (n) => `獲得 ${n} 件稀有以上裝備` }, { id: 'w_legend', metric: 'legend', goal: 8, text: (n) => `獲得 ${n} 件傳奇或套裝裝備` }],
  [{ id: 'w_enh', metric: 'enh', goal: 40, text: (n) => `嘗試強化裝備 ${n} 次` }, { id: 'w_salv', metric: 'salv', goal: 150, text: (n) => `分解 ${n} 件裝備` }],
  [{ id: 'w_min', metric: 'minutes', goal: 240, text: (n) => `遊玩 ${n} 分鐘` }],
];

// 每個任務的獎勵；全部完成另有額外獎勵（bonus）
export const DAILY_REWARD = { crystals: 1, protectStones: 1, runeTier: 1 };
export const DAILY_BONUS = { crystals: 5, runeTier: 2, dust: 300 };
export const WEEKLY_REWARD = { crystals: 8, protectStones: 2, runeTier: 2 };
export const WEEKLY_BONUS = { crystals: 40, runeTier: 3, protectStones: 6, petEssence: 120 };
