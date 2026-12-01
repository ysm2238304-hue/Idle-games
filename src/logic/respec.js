// V371：一鍵流派換套的技能點規則（純函式）。
//   換流派 → 舊流派 6 招「超過 Lv.1 的等級」當下退回技能點；新流派 6 招各補到 Lv.2（花 1 點，點數不足則停在 Lv.1）。
//   不在這 6 招裡的技能、星圖節點、改造、關鍵被動都不動。「已花點數 + 剩餘點數 = 總點數」恆成立。
const arr = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

/** 目前這個職業套用中的流派技能：優先用上次套用時記下的清單；舊存檔則只在「裝備的 6 招剛好等於某套預設」時才認定 */
export function currentSchoolSkills(state, cid, presets = []) {
  const rec = arr(state?.schoolSkills?.[cid]);
  if (rec.length) return rec;
  const eq = arr(state?.equippedSkillsByClass?.[cid]);
  const hit = presets.find((p) => same(arr(p.skills), eq));
  return hit ? arr(hit.skills) : [];
}

/** 套用新流派的技能點結算；回傳 { refunded, spent, unaffordable } */
export function applySchoolSkills(state, book, cid, newSkills, presets = []) {
  const nodeOf = (sid) => book?.[sid]?.treeNodeId || null;
  if (!state.skillTree) state.skillTree = {};
  const tree = state.skillTree;
  const next = arr(newSkills);
  const nextNodes = new Set(next.map(nodeOf).filter(Boolean));
  let refunded = 0, spent = 0, unaffordable = 0;
  for (const sid of currentSchoolSkills(state, cid, presets)) {
    const node = nodeOf(sid);
    if (!node || nextNodes.has(node)) continue;
    const lv = Number(tree[node] || 0);
    if (lv > 1) { refunded += lv - 1; tree[node] = 1; }
  }
  state.skillPoints = Math.max(0, Number(state.skillPoints) || 0) + refunded;
  for (const sid of next) {
    const node = nodeOf(sid);
    if (!node) continue;
    const lv = Number(tree[node] || 0);
    if (lv >= 2) continue;
    if (lv < 1) tree[node] = 1;
    if (state.skillPoints >= 1) { state.skillPoints -= 1; tree[node] = 2; spent += 1; } else unaffordable += 1;
  }
  if (!state.schoolSkills) state.schoolSkills = {};
  state.schoolSkills[cid] = next.slice();
  return { refunded, spent, unaffordable };
}
