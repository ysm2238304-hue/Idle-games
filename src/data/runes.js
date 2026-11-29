// V336 通用符文（4.2）：24 種符文，每個技能最多裝 1 個。效果透過 computeSkillBuildMods 套用，不必為每個技能各寫一套。
// effect 欄位：dmgPct 傷害％、cdPct 冷卻縮短％（負數＝變慢）、overpowerPct 強力一擊機率％、luckyPct 幸運一擊機率％、addStatus 附加異常。
// roles：可裝在哪些類型的技能（any＝全部；support＝增益／防禦／戰術類）。
export const RUNE_TIER_NAMES = ['', '殘破', '普通', '精良', '完美'];
export const RUNE_TIER_MULT = [0, 1, 1.6, 2.4, 3.5];
export const RUNE_TIER_COLORS = ['', '#94a3b8', '#60a5fa', '#c084fc', '#fbbf24'];
export const RUNE_MAX_TIER = 4;
export const SUPPORT_ROLES = ['buff', 'defensive', 'tactical'];

export const RUNES = {
  // 異常符文：附加狀態並小幅增傷
  r_flame:   { id: 'r_flame',   name: '烈焰符文', group: '異常', icon: '🔥', effect: { dmgPct: 4, addStatus: 'burn' },       roles: 'any' },
  r_frost:   { id: 'r_frost',   name: '寒霜符文', group: '異常', icon: '❄️', effect: { dmgPct: 4, addStatus: 'freeze' },     roles: 'any' },
  r_thunder: { id: 'r_thunder', name: '雷鳴符文', group: '異常', icon: '⚡', effect: { dmgPct: 4, addStatus: 'shock' },      roles: 'any' },
  r_venom:   { id: 'r_venom',   name: '劇毒符文', group: '異常', icon: '☠️', effect: { dmgPct: 4, addStatus: 'poison' },     roles: 'any' },
  r_rend:    { id: 'r_rend',    name: '裂傷符文', group: '異常', icon: '🩸', effect: { dmgPct: 4, addStatus: 'bleed' },      roles: 'any' },
  r_sunder:  { id: 'r_sunder',  name: '破甲符文', group: '異常', icon: '🛡️', effect: { dmgPct: 4, addStatus: 'vulnerable' }, roles: 'any' },
  // 威力符文
  r_might:   { id: 'r_might',   name: '蠻力符文', group: '威力', icon: '💪', effect: { dmgPct: 10 },                          roles: 'any' },
  r_fury:    { id: 'r_fury',    name: '狂怒符文', group: '威力', icon: '😠', effect: { dmgPct: 7, overpowerPct: 2 },          roles: 'any' },
  r_precise: { id: 'r_precise', name: '精準符文', group: '威力', icon: '🎯', effect: { overpowerPct: 5 },                     roles: 'any' },
  r_fortune: { id: 'r_fortune', name: '幸運符文', group: '威力', icon: '🍀', effect: { luckyPct: 5 },                         roles: 'any' },
  r_ruin:    { id: 'r_ruin',    name: '毀滅符文', group: '威力', icon: '💥', effect: { dmgPct: 16, cdPct: -6 },               roles: 'any' },
  r_tyrant:  { id: 'r_tyrant',  name: '暴君符文', group: '威力', icon: '👑', effect: { dmgPct: 6, luckyPct: 3, overpowerPct: 2 }, roles: 'any' },
  // 節奏符文
  r_swift:   { id: 'r_swift',   name: '迅捷符文', group: '節奏', icon: '💨', effect: { cdPct: 8 },                            roles: 'any' },
  r_combo:   { id: 'r_combo',   name: '連擊符文', group: '節奏', icon: '🔁', effect: { cdPct: 5, dmgPct: 3 },                 roles: 'any' },
  r_focus:   { id: 'r_focus',   name: '專注符文', group: '節奏', icon: '🧘', effect: { dmgPct: 4, cdPct: 4 },                 roles: 'any' },
  r_instant: { id: 'r_instant', name: '瞬發符文', group: '節奏', icon: '⏱️', effect: { cdPct: 12, dmgPct: -4 },               roles: 'any' },
  r_rhythm:  { id: 'r_rhythm',  name: '節奏符文', group: '節奏', icon: '🎵', effect: { cdPct: 6, luckyPct: 2 },               roles: 'any' },
  r_echo:    { id: 'r_echo',    name: '回響符文', group: '節奏', icon: '🔔', effect: { cdPct: 3, overpowerPct: 3 },           roles: 'any' },
  // 輔助符文：只能裝在增益／防禦／戰術類技能
  r_guard:   { id: 'r_guard',   name: '守護符文', group: '輔助', icon: '🏰', effect: { cdPct: 10 },                           roles: 'support' },
  r_resolve: { id: 'r_resolve', name: '堅韌符文', group: '輔助', icon: '🪨', effect: { cdPct: 6, dmgPct: 2 },                 roles: 'support' },
  r_sage:    { id: 'r_sage',    name: '賢者符文', group: '輔助', icon: '📖', effect: { cdPct: 8, luckyPct: 2 },               roles: 'support' },
  r_oracle:  { id: 'r_oracle',  name: '先知符文', group: '輔助', icon: '🔮', effect: { luckyPct: 6 },                         roles: 'support' },
  r_bulwark: { id: 'r_bulwark', name: '鐵壁符文', group: '輔助', icon: '🧱', effect: { cdPct: 5, overpowerPct: 2 },           roles: 'support' },
  r_grace:   { id: 'r_grace',   name: '恩典符文', group: '輔助', icon: '🕊️', effect: { cdPct: 7, dmgPct: 3 },                 roles: 'support' },
};
export const RUNE_IDS = Object.keys(RUNES);
