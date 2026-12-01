// V364：首領階段機制與「手動操作獎勵」（純函式）。
//   階段：≤50% 二階段（既有：召喚小鬼）、≤25% 三階段「狂怒」（技能冷卻縮短）。
//   章節招牌機制：奇數章＝護盾（進入二、三階段時首領獲得 10% 血量護盾，要先打破）；偶數章＝震波（進入二階段放一次、三階段每第 4 次施法放一次，
//   以首領為中心的大圈預警，英雄要跑出圈外）。
//   手動獎勵：預警技能「走位閃開」計入閃避；一場首領戰沒被預警技能打中且閃避 ≥1 次＝無傷擊殺，額外粉塵。
//   防農：5 分鐘冷卻、每日上限 12 次；放置玩家完全不受影響（沒有任何必須手動的門檻）。
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
export const P3_HP = 0.25;
export const SHIELD_PCT = 0.10;
export const NOVA_RADIUS = 255;
export const MANUAL_COOLDOWN_MS = 5 * 60 * 1000;
export const MANUAL_DAILY_CAP = 12;

export const chapterOfStage = (stage) => Math.max(1, Math.min(10, Math.ceil(num(stage, 1) / 10)));
export const chapterMech = (stage) => (chapterOfStage(stage) % 2 === 1 ? 'shield' : 'nova');
export const shieldAmount = (m) => Math.max(1, Math.round(num(m && m.maxHp) * SHIELD_PCT));

/** 護盾吸收傷害：回傳 { dmg: 穿透傷害, absorbed } 並扣掉護盾 */
export function absorbShield(m, dmg) {
  const sh = num(m && m._shield);
  if (sh <= 0 || dmg <= 0) return { dmg, absorbed: 0 };
  const a = Math.min(sh, dmg);
  m._shield = sh - a;
  return { dmg: dmg - a, absorbed: a };
}

export function sanitizeManual(x) {
  const s = (x && typeof x === 'object') ? x : {};
  return {
    dodges: Math.max(0, Math.min(1e9, Math.floor(num(s.dodges)))), flawless: Math.max(0, Math.min(1e9, Math.floor(num(s.flawless)))),
    lastAt: Math.max(0, num(s.lastAt)), dayKey: typeof s.dayKey === 'string' ? s.dayKey.slice(0, 10) : '', dayN: Math.max(0, Math.min(999, Math.floor(num(s.dayN)))),
  };
}

const dayKeyOf = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** 記一次閃避（任何時候） */
export function noteDodge(state, n = 1) {
  const m = state.playStats.manual = sanitizeManual(state.playStats.manual);
  m.dodges += n;
}

/**
 * 首領被擊殺時結算。dodges／hits＝這場首領戰的閃避數與被預警技能打中的次數。
 * 回傳 null 或 { dust, flawless, label }；已把粉塵加進 state。
 */
export function settleBossFight(state, stage, dodges, hits, now = Date.now()) {
  const m = state.playStats.manual = sanitizeManual(state.playStats.manual);
  const d = Math.max(0, Math.floor(num(dodges))), h = Math.max(0, Math.floor(num(hits)));
  if (d < 1) return null;
  const dk = dayKeyOf(now);
  if (m.dayKey !== dk) { m.dayKey = dk; m.dayN = 0; }
  if (m.dayN >= MANUAL_DAILY_CAP || now - m.lastAt < MANUAL_COOLDOWN_MS) return null;
  const flawless = h === 0;
  const dust = (flawless ? 30 * chapterOfStage(stage) : 0) + Math.min(d, 10) * 5;
  m.dayN += 1; m.lastAt = now; if (flawless) m.flawless += 1;
  state.dust = (state.dust || 0) + dust;
  return { dust, flawless, label: flawless ? `無傷擊殺！閃避 ${d} 次` : `閃避 ${d} 次` };
}
