// V397 S6：劇情系統的小型持久資料與公式（純邏輯）。目前：淬鍊血刃的各章刀鋒、首殺遺物探測儀的每章領取旗標。
// 資料都放在 state.isekai 裡（blood／scripts.flags），旗標關閉時完全不被讀取。
export const BLOOD = { perKillPct: 0.005, maxKillsPerChapter: 500, chapterCapPct: [1.0, 2.5], globalCapPct: 25, stepPct: 0.25 };
const lerpT = (a, b, tier) => a + (b - a) * Math.max(0, Math.min(9, tier || 0)) / 9;

/** 某章累積的擊殺數 → 該章提供的攻擊％（受該章軟上限限制，上限隨系統階級成長） */
export const bloodChapterPct = (kills, tier) => Math.min(lerpT(BLOOD.chapterCapPct[0], BLOOD.chapterCapPct[1], tier), (kills || 0) * BLOOD.perKillPct);
/** 全部章節加總（全局 +25% 紅線）。blood＝{ c1: 擊殺數, ... } */
export function bloodTotalPct(blood, tier) {
  let t = 0;
  for (const k of Object.keys(blood || {})) t += bloodChapterPct(blood[k], tier);
  return Math.min(BLOOD.globalCapPct, t);
}
/** 記一次擊殺（回傳目前總加成；呼叫端依 stepPct 決定要不要重算屬性） */
export function bloodAdd(isekai, chapter, tier) {
  if (!isekai) return 0;
  isekai.blood = isekai.blood || {};
  const key = `c${Math.max(1, Math.min(12, chapter || 1))}`;
  const before = bloodTotalPct(isekai.blood, tier);
  isekai.blood[key] = Math.min(BLOOD.maxKillsPerChapter, (isekai.blood[key] || 0) + 1);
  return { before, after: bloodTotalPct(isekai.blood, tier) };
}
export const bloodStepCrossed = (r) => !!r && Math.floor(r.after / BLOOD.stepPct) !== Math.floor(r.before / BLOOD.stepPct);

/** 首殺遺物：每章只領一次（旗標存在 scripts.flags）。回傳 true＝這次可以領並已記下 */
export function relicClaim(isekai, chapter) {
  if (!isekai) return false;
  const f = `relic_c${chapter}`;
  if (isekai.scripts.flags[f]) return false;
  isekai.scripts.flags[f] = true;
  return true;
}
export const isChapterBoss = (mob) => !!(mob && mob.isBoss && (mob.stage || 0) > 0 && mob.stage % 10 === 0);
