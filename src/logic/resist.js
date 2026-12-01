// V365（R6）：元素抗性與階級詞綴（純函式）。
//   四種元素：火焰、冰霜、雷電、劇毒。怪物的元素攻擊吃「元素抗性」：傷害 ×(1 − 抗性%)，抗性上限 75%。
//   深淵階級越高，元素攻擊越痛：×(1 + 5% × 階級)（T16 約 ×1.8）；階級 0 完全不變 → 既有放置玩家與舊存檔不受影響，
//   抗性來自裝備詞綴（resFire/resIce/resLightning/resPoison/resAll）。
//   階級詞綴：菁英／稀有怪在高階級額外配發（護盾 T2、狂暴 T4、再生 T6、元素強襲 T8）；首領不配發（首領已有章節機制）。
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const ELEMS = ['fire', 'ice', 'lightning', 'poison'];
export const ELEM_META = {
  fire: { name: '火焰', icon: '🔥', color: '#fb923c', key: 'resFire' },
  ice: { name: '冰霜', icon: '❄️', color: '#7dd3fc', key: 'resIce' },
  lightning: { name: '雷電', icon: '⚡', color: '#fde047', key: 'resLightning' },
  poison: { name: '劇毒', icon: '☠️', color: '#4ade80', key: 'resPoison' },
};
export const RES_CAP = 75;
export const ELEM_TIER_STEP = 0.05;
export const RES_KEYS = ['resFire', 'resIce', 'resLightning', 'resPoison', 'resAll'];

/** 裝備累計 → 各元素抗性（%，0～RES_CAP）。src 可含 resFire/resIce/resLightning/resPoison/resAll */
export function calcResists(src) {
  const s = src || {}, all = num(s.resAll);
  const out = {};
  for (const e of ELEMS) out[e] = Math.max(0, Math.min(RES_CAP, Math.round((num(s[ELEM_META[e].key]) + all) * 10) / 10));
  return out;
}

export const tierElemMult = (tier) => 1 + ELEM_TIER_STEP * Math.max(0, Math.min(16, Math.floor(num(tier))));

/** 元素傷害結算：回傳 { dmg, resisted(被抗掉的比例 0~1) }；elem 不是四元素＝物理，不動 */
export function elemDamage(dmg, elem, resists, tier = 0) {
  const d = Math.max(0, num(dmg));
  if (!ELEMS.includes(elem)) return { dmg: d, resisted: 0 };
  if (d <= 0) return { dmg: 0, resisted: 0 };
  const res = Math.max(0, Math.min(RES_CAP, num(resists && resists[elem]))) / 100;
  return { dmg: Math.max(1, Math.round(d * tierElemMult(tier) * (1 - res))), resisted: res };
}

/** 怪物攻擊技能／詞綴 → 元素 */
export const STYLE_ELEM = { imp_fire: 'fire', venom: 'poison', necro_orb: 'lightning' };
export const AFFIX_ELEM = { arcane_enchanted: 'lightning', frozen_pulse: 'ice', molten: 'fire', plague_bearer: 'poison' };
export const HAZARD_ELEM = { molten: 'fire', acid: 'poison' };
export const PROJ_ELEM = { proj_e_venom_spit: 'poison', proj_e_soul_bolt: 'lightning', proj_e_fireball: 'fire' };
const BOSS_CHAPTER_ELEM = { 4: 'fire', 5: 'fire', 6: 'ice', 7: 'poison', 8: 'lightning', 10: 'lightning' };

/** 怪物本身的元素（首領：依章節；元素強襲詞綴：隨機定下的元素；一般怪：依攻擊型態）；沒有＝null（物理） */
export function monsterElem(m) {
  if (!m) return null;
  if (m._elemAffixElem) return m._elemAffixElem;
  if (m.isBoss) { const ch = Math.max(1, Math.min(10, Math.ceil(num(m.stage, 1) / 10))); return BOSS_CHAPTER_ELEM[ch] || null; }
  return STYLE_ELEM[m.atkStyle] || null;
}

// ── 階級詞綴 ──
export const TIER_AFFIXES = [
  { id: 'guarded',   label: '🛡️護盾',   color: '#93c5fd', minTier: 2 },
  { id: 'berserk',   label: '💢狂暴',   color: '#f87171', minTier: 4 },
  { id: 'regen',     label: '💚再生',   color: '#86efac', minTier: 6 },
  { id: 'elemental', label: '🌈元素強襲', color: '#f0abfc', minTier: 8 },
];
export const GUARD_PCT = 0.15;
export const BERSERK_HP = 0.4, BERSERK_ATK = 1.3, BERSERK_CD = 0.7;
export const REGEN_PCT = 0.02, REGEN_EVERY_MS = 2000, REGEN_IDLE_MS = 3000;
export const ELEM_ASSAULT_MULT = 1.35;

/** 這個階級可配發的詞綴 */
export const tierAffixPool = (tier) => TIER_AFFIXES.filter((a) => a.minTier <= Math.max(0, Math.floor(num(tier))));

/** 菁英配 1 個、稀有配 2 個（階級 <6 稀有也只配 1 個）；首領與階級 <2 不配。rng 回傳 0~1 */
export function rollTierAffixes(tier, { isElite = false, isRare = false, isBoss = false } = {}, rng = Math.random) {
  if (isBoss || !(isElite || isRare)) return [];
  const pool = tierAffixPool(tier).slice();
  if (!pool.length) return [];
  const cnt = Math.min(pool.length, (isRare && tier >= 6) ? 2 : 1);
  const out = [];
  for (let i = 0; i < cnt; i++) out.push(pool.splice(Math.min(pool.length - 1, Math.floor(rng() * pool.length)), 1)[0]);
  return out;
}

/** 狂暴是否該啟動（血量 ≤40%） */
export const berserkDue = (hp, maxHp) => num(maxHp) > 0 && num(hp) > 0 && num(hp) <= num(maxHp) * BERSERK_HP;

/** 再生：回傳這次要補的血量（0＝還不到時間）；now/lastHitAt/lastRegenAt 皆為毫秒 */
export function regenTick(m, now) {
  if (!m || !(m.hp > 0) || !(m.maxHp > 0) || m.hp >= m.maxHp) return 0;
  if (now - num(m._lastHitAt) < REGEN_IDLE_MS || now - num(m._lastRegenAt) < REGEN_EVERY_MS) return 0;
  m._lastRegenAt = now;
  return Math.min(m.maxHp - m.hp, Math.max(1, Math.round(m.maxHp * REGEN_PCT)));
}
