// V334 自動施放條件（4.4）：每個技能槽可設「施放條件」與「優先序」，掛機輪替時依條件過濾、排序。
export const AUTOCAST_SLOTS = 6; // 戰鬥最多輪替 6 個槽位（面板目前顯示前 3 個）
export const AUTOCAST_CONDS = [
  { id: 'always',   label: '隨時' },
  { id: 'boss',     label: '首領／精英在場' },
  { id: 'pack',     label: '怪物 ≥ 4 隻' },
  { id: 'hpBelow50', label: '生命 < 50%' },
  { id: 'hpBelow30', label: '生命 < 30%' },
  { id: 'mpAbove60', label: '魔力 > 60%' },
  { id: 'mpAbove30', label: '魔力 > 30%' },
  { id: 'manual',   label: '只手動（不自動施放）' },
];
export const AUTOCAST_PRIOS = [
  { id: 'smart', label: '智慧排序' },
  { id: 'first', label: '優先施放' },
  { id: 'last',  label: '墊底施放' },
];
const COND_IDS = new Set(AUTOCAST_CONDS.map((c) => c.id));
const PRIO_IDS = new Set(AUTOCAST_PRIOS.map((p) => p.id));

/** 取得某職業 3 個槽位的規則（壞資料一律補成預設）。 */
export function getAutoCastRules(state, cid) {
  const raw = state?.autoCastByClass?.[cid];
  const out = [];
  for (let i = 0; i < AUTOCAST_SLOTS; i++) {
    const r = Array.isArray(raw) ? raw[i] : null;
    out.push({
      cond: r && COND_IDS.has(r.cond) ? r.cond : 'always',
      prio: r && PRIO_IDS.has(r.prio) ? r.prio : 'smart',
    });
  }
  return out;
}

/** 設定單一槽位規則（回傳是否有變動）。 */
export function setAutoCastRule(state, cid, slot, patch) {
  if (!state || slot < 0 || slot >= AUTOCAST_SLOTS) return false;
  if (!state.autoCastByClass || typeof state.autoCastByClass !== 'object') state.autoCastByClass = {};
  const rules = getAutoCastRules(state, cid);
  const before = JSON.stringify(rules[slot]);
  if (patch.cond && COND_IDS.has(patch.cond)) rules[slot].cond = patch.cond;
  if (patch.prio && PRIO_IDS.has(patch.prio)) rules[slot].prio = patch.prio;
  state.autoCastByClass[cid] = rules;
  return JSON.stringify(rules[slot]) !== before;
}

/** ctx = { hpPct, mpPct, hasBoss, packCount }（比例為 0～100） */
export function autoCastCondOk(cond, ctx) {
  switch (cond) {
    case 'boss': return !!ctx.hasBoss;
    case 'pack': return (ctx.packCount || 0) >= 4;
    case 'hpBelow50': return (ctx.hpPct ?? 100) < 50;
    case 'hpBelow30': return (ctx.hpPct ?? 100) < 30;
    case 'mpAbove60': return (ctx.mpPct ?? 0) > 60;
    case 'mpAbove30': return (ctx.mpPct ?? 0) > 30;
    case 'manual': return false;
    default: return true;
  }
}

/** 把智慧排序的槽位序列依規則過濾並調整先後：first 排最前、last 排最後，其餘維持原順序。 */
export function applyAutoCastRules(order, rules, ctx) {
  const ok = (order || []).filter((i) => autoCastCondOk(rules?.[i]?.cond || 'always', ctx));
  const rank = (i) => (rules?.[i]?.prio === 'first' ? 0 : (rules?.[i]?.prio === 'last' ? 2 : 1));
  return ok.map((slotIdx, k) => ({ slotIdx, k })).sort((a, b) => rank(a.slotIdx) - rank(b.slotIdx) || a.k - b.k).map((x) => x.slotIdx);
}
