// 議事廳「組隊布告欄」的純規則（沒有瀏覽器相依，Node 可直接測：tools/qa/party.mjs）。
// 每位玩家最多一則公告（文件 id = uid），30 分鐘後自動失效；格式限制與 firestore.rules.proposed 的 party_board 規則一致。
export const PARTY_TTL_MS = 30 * 60 * 1000;
export const PARTY_POST_COOLDOWN_MS = 10 * 1000;   // 連續發布的間隔（防洗版）
export const PARTY_MAX_NOTE = 30;
export const PARTY_MAX_SHOWN = 40;

export const PARTY_GOALS = [
  { id: 'boss', label: '⚔️ 挑戰首領' },
  { id: 'farm', label: '🗺️ 刷圖掛機' },
  { id: 'tower', label: '🌀 無盡深淵塔' },
  { id: 'weekly', label: '👑 週首領' },
  { id: 'chat', label: '💬 交流閒聊' },
  { id: 'any', label: '🤝 不限' },
];
export const goalLabel = (id) => (PARTY_GOALS.find((g) => g.id === id) || PARTY_GOALS[PARTY_GOALS.length - 1]).label;

/** 依玩家資料與表單內容組出要寫入的文件（欄位長度、數值範圍都在這裡收斂） */
export function buildListing(profile, goalId, note, now = Date.now()) {
  const goal = PARTY_GOALS.some((g) => g.id === goalId) ? goalId : 'any';
  const clean = String(note || '').replace(/[\r\n\t]+/g, ' ').replace(/[<>]/g, '').trim().slice(0, PARTY_MAX_NOTE);
  return {
    name: String(profile?.name || '冒險者').slice(0, 18),
    classId: String(profile?.classId || 'warrior'),
    level: Math.max(1, Math.min(9999, Math.floor(Number(profile?.level) || 1))),
    power: Math.max(0, Math.min(1e12, Math.floor(Number(profile?.power) || 0))),
    chapterIdx: Math.max(0, Math.min(9, Math.floor(Number(profile?.chapterIdx) || 0))),
    goal,
    note: clean,
    createdAt: now,
    expiresAt: now + PARTY_TTL_MS,
  };
}

/** 布告欄要顯示的清單：去掉過期與格式壞掉的、最新的在前、最多 40 則；自己的永遠排第一 */
export function visibleListings(list, now = Date.now(), myUid = null) {
  const seen = new Set();
  const ok = (list || []).filter((l) => l && l.uid && Number(l.expiresAt) > now && !seen.has(l.uid) && seen.add(l.uid));
  ok.sort((a, b) => ((b.uid === myUid) - (a.uid === myUid)) || ((b.createdAt || 0) - (a.createdAt || 0)));
  return ok.slice(0, PARTY_MAX_SHOWN);
}

export function ageText(createdAt, now = Date.now()) {
  const s = Math.max(0, Math.floor((now - createdAt) / 1000));
  if (s < 60) return '剛剛';
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} 分鐘前` : `${Math.floor(m / 60)} 小時前`;
}

export function remainText(expiresAt, now = Date.now()) {
  const m = Math.max(0, Math.ceil((expiresAt - now) / 60000));
  return m <= 0 ? '即將失效' : `剩 ${m} 分鐘`;
}

/** 距離可再次發布還要等幾秒（0＝可以發） */
export function postCooldownLeft(lastPostAt, now = Date.now()) {
  return Math.max(0, Math.ceil((lastPostAt + PARTY_POST_COOLDOWN_MS - now) / 1000));
}
