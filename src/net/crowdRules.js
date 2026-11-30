// 人多時（廣場可能上百人）的顯示規則：純常數與純函式，沒有任何瀏覽器相依，所以 Node 單元測試可以直接 import（tools/qa/mpcrowd.mjs）。
// ── 人多時的顯示規則（純函式，tools/qa/mpcrowd.mjs 單元測試）──
export const MP_MAX_VISIBLE = 40;     // 同屏最多畫幾位其他玩家（離我最近的）
export const MP_KEEP_EXTRA = 8;       // 已顯示的玩家只要還在「最近 N+8 名」內就不換掉，避免排名邊緣來回閃
export const MP_LABEL_NEAR = 12;      // 只有最近 12 位顯示名牌
export const MP_NEAR_FADE = 96;       // 離英雄 < 96px：半透明、不吃點擊（可穿過、不擋點擊）
export const MP_HEARTBEAT_MS = 20000; // 站著不動的心跳間隔
export const MP_REMOTE_SCALE = 0.56;  // 與自己的英雄相同

/** 離 (x,y) 最近的 n 位（回傳新陣列，不改原陣列） */
export function pickNearest(players, x, y, n) {
  return players
    .map((p) => ({ p, d: (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((o) => o.p);
}

/** 這一幀要不要送出自己的位置：強制、心跳（站著不動超過 20 秒）、或「距上次 ≥ 450ms 且移動 ≥ 24px」 */
export function needsPublish({ now, lastAt, moved, force = false }) {
  if (force) return true;
  if (now - lastAt >= MP_HEARTBEAT_MS) return true;
  return now - lastAt >= 450 && moved >= 24;
}

/** 在已顯示的玩家中，哪些 uid 顯示名牌（離英雄最近的 n 位） */
export function labelUids(actors, hx, hy, n = MP_LABEL_NEAR) {
  return new Set(actors
    .map((a) => ({ uid: a.uid, d: (a.x - hx) * (a.x - hx) + (a.y - hy) * (a.y - hy) }))
    .sort((a, b) => a.d - b.d).slice(0, n).map((o) => o.uid));
}
