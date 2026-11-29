// V340 階段 6.1：成長面板用的統計快照與報表（帳號層級，存放在 playStats.growth）
// 設計：以「快照」記錄累計值，期間成果 = 現在 − 期間起點快照。換日／換週以「本地時間」判定。

export const GROWTH_HIST_MAX = 80;      // 每小時一筆，約 3.3 天
export const GROWTH_HIST_GAP_MS = 3600 * 1000;

const pad = (n) => String(n).padStart(2, '0');

/** 本地日期鍵 YYYY-MM-DD */
export function localDayKey(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 本地「週」鍵：該週星期一的日期（週一為一週之始） */
export function localWeekKey(ts = Date.now()) {
  const d = new Date(ts);
  const dow = (d.getDay() + 6) % 7; // 週一 = 0
  const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
  return localDayKey(mon.getTime());
}

const fin = (v, d = 0) => (Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : d);

export function makeSnapshot(state, ts = Date.now()) {
  const ps = state?.playStats || {};
  const dr = ps.drops || {};
  return {
    t: ts,
    exp: fin(ps.totalExp), gold: fin(ps.totalGold), kills: fin(ps.kills), boss: fin(ps.bossKills),
    rare: fin(dr.rare) + fin(dr.legendary) + fin(dr.set) + fin(dr.mythic),
    mythic: fin(ps.mythicTotal), playMs: fin(ps.playMs),
    level: fin(state?.level, 1), dps: Math.round(fin(state?.__dps)), cls: String(state?.classId || ''),
  };
}

export function sanitizeSnapshot(s) {
  if (!s || typeof s !== 'object') return null;
  const t = Number(s.t);
  if (!Number.isFinite(t) || t <= 0) return null;
  return {
    t, exp: fin(s.exp), gold: fin(s.gold), kills: fin(s.kills), boss: fin(s.boss), rare: fin(s.rare), mythic: fin(s.mythic),
    playMs: fin(s.playMs), level: fin(s.level, 1), dps: fin(s.dps), cls: typeof s.cls === 'string' ? s.cls.slice(0, 16) : '',
  };
}

export function sanitizeGrowth(g) {
  const src = (g && typeof g === 'object') ? g : {};
  const hist = Array.isArray(src.hist) ? src.hist.map(sanitizeSnapshot).filter(Boolean).slice(-GROWTH_HIST_MAX) : [];
  return {
    dayKey: typeof src.dayKey === 'string' ? src.dayKey.slice(0, 10) : '',
    dayStart: sanitizeSnapshot(src.dayStart),
    weekKey: typeof src.weekKey === 'string' ? src.weekKey.slice(0, 10) : '',
    weekStart: sanitizeSnapshot(src.weekStart),
    hist,
  };
}

let _session = null; // 本次遊玩起點（只存記憶體，重新整理網頁就重新開始）
export function resetSession() { _session = null; }

/** 每秒或每分鐘呼叫一次：換日／換週重設起點、每小時存一筆歷史。dps 為目前戰力指標。 */
export function tickGrowth(state, dps = 0, ts = Date.now()) {
  if (!state || !state.playStats) return null;
  const ps = state.playStats;
  const g = ps.growth = sanitizeGrowth(ps.growth);
  const snap = makeSnapshot({ ...state, __dps: dps }, ts);
  if (!_session) _session = snap;
  const dk = localDayKey(ts), wk = localWeekKey(ts);
  if (g.dayKey !== dk || !g.dayStart) { g.dayKey = dk; g.dayStart = snap; }
  if (g.weekKey !== wk || !g.weekStart) { g.weekKey = wk; g.weekStart = snap; }
  const last = g.hist[g.hist.length - 1];
  if (!last || ts - last.t >= GROWTH_HIST_GAP_MS || ts < last.t) {
    g.hist.push(snap);
    if (g.hist.length > GROWTH_HIST_MAX) g.hist.splice(0, g.hist.length - GROWTH_HIST_MAX);
  }
  return snap;
}

function diff(now, base) {
  const d = (k) => Math.max(0, (now[k] || 0) - (base[k] || 0));
  const sameHero = !!base.cls && base.cls === now.cls;
  return {
    exp: d('exp'), gold: d('gold'), kills: d('kills'), boss: d('boss'), rare: d('rare'), mythic: d('mythic'), playMs: d('playMs'),
    levelDelta: sameHero ? (now.level || 1) - (base.level || 1) : null,
    dpsDelta: sameHero ? (now.dps || 0) - (base.dps || 0) : null,
    sinceMs: Math.max(0, now.t - base.t),
  };
}

/** 回傳 { periods:[{id,label,...diff}], compare:[{id,label,found,...diff}] } */
export function growthReport(state, dps = 0, ts = Date.now()) {
  const g = sanitizeGrowth(state?.playStats?.growth);
  const now = makeSnapshot({ ...state, __dps: dps }, ts);
  const periods = [];
  if (_session) periods.push({ id: 'session', label: '本次遊玩', ...diff(now, _session) });
  if (g.dayStart) periods.push({ id: 'day', label: '今日', ...diff(now, g.dayStart) });
  if (g.weekStart) periods.push({ id: 'week', label: '本週', ...diff(now, g.weekStart) });
  const pick = (ms) => {
    let best = null;
    for (const h of g.hist) if (h.t <= ts - ms * 0.9 && (!best || h.t > best.t)) best = h;
    return best;
  };
  const compare = [];
  for (const [id, label, ms] of [['h1', '1 小時前', 3600e3], ['d1', '1 天前', 86400e3]]) {
    const b = pick(ms);
    compare.push(b ? { id, label, found: true, ...diff(now, b) } : { id, label, found: false });
  }
  return { periods, compare, now };
}

export function fmtDuration(ms) {
  const s = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h} 小時 ${m} 分` : `${m} 分`;
}
