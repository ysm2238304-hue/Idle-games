// V334/V335 關鍵被動擴充（4.3）：每職業在原本 6 個之外再加 6 個，總共 12 個。
// 這批的效果完全由 stats 欄位決定（statCalc 直接加總），所以每一個都有可驗證的數值；badge 是流派標籤。
export const KEYSTONE_STAT_LABELS = {
  atkSpeedPct: '攻速', critRate: '暴擊率', critDmg: '暴擊傷害', armorPct: '護甲', maxHpPct: '最大生命', maxMpPct: '最大魔力',
  mpRegenPct: '魔力回復', lifesteal: '吸血', skillDmgPct: '技能傷害', overpowerPct: '強力一擊', luckyPct: '幸運一擊',
};

// [id, 名稱, 流派, 顏色, stats]
const RAW = {
  warrior: [
    ['wx_iron_wall',   '鋼鐵壁壘', '防禦流',   '#60a5fa', { armorPct: 40, maxHpPct: 25, lifesteal: 3 }],
    ['wx_skull_edge',  '裂顱狂刃', '暴擊流',   '#f87171', { critRate: 12, critDmg: 60 }],
    ['wx_warlord',     '戰爭領主', '領袖流',   '#fbbf24', { skillDmgPct: 30, atkSpeedPct: 12, overpowerPct: 10 }],
    ['wx_glass_cannon','玻璃重炮', '變異高危', '#fb923c', { maxHpPct: -40, armorPct: -30, skillDmgPct: 70, critDmg: 50 }],
    ['wx_blood_feast', '血飲狂宴', '吸血流',   '#ef4444', { lifesteal: 12, maxHpPct: 15 }],
    ['wx_lucky_king',  '幸運斧王', '幸運流',   '#a3e635', { luckyPct: 22, critRate: 8 }],
  ],
  ranger: [
    ['rx_hawk_eye',    '鷹眼獵手', '暴擊流',   '#34d399', { critRate: 14, critDmg: 55 }],
    ['rx_rain_storm',  '箭雨風暴', '速射流',   '#a7f3d0', { atkSpeedPct: 24, skillDmgPct: 15 }],
    ['rx_toxic_hunter','毒獵之心', '劇毒流',   '#a3e635', { skillDmgPct: 35, luckyPct: 10 }],
    ['rx_wind_walker', '風行者',   '機動流',   '#67e8f9', { atkSpeedPct: 18, armorPct: 20, maxHpPct: 10 }],
    ['rx_fragile_bow', '絕命弓手', '變異高危', '#fb923c', { maxHpPct: -35, armorPct: -25, critDmg: 90, skillDmgPct: 45 }],
    ['rx_lucky_arrow', '幸運之箭', '幸運流',   '#fde047', { luckyPct: 24, overpowerPct: 12 }],
  ],
  mage: [
    ['mx_frost_core',  '凍結核心', '冰系流',   '#7dd3fc', { skillDmgPct: 30, maxMpPct: 40, mpRegenPct: 30 }],
    ['mx_storm_caller','喚雷者',   '雷系流',   '#facc15', { atkSpeedPct: 20, critRate: 10, luckyPct: 8 }],
    ['mx_fire_heart',  '烈焰之心', '火系流',   '#fb923c', { skillDmgPct: 40, critDmg: 45 }],
    ['mx_arcane_tide', '奧術潮汐', '魔力流',   '#c084fc', { maxMpPct: 80, mpRegenPct: 60, skillDmgPct: 15 }],
    ['mx_glass_mind',  '玻璃心智', '變異高危', '#f472b6', { maxHpPct: -40, armorPct: -30, skillDmgPct: 75, overpowerPct: 15 }],
    ['mx_ward_keeper', '結界守護', '防禦流',   '#93c5fd', { armorPct: 35, maxHpPct: 25, mpRegenPct: 25 }],
  ],
  paladin: [
    ['px_holy_shield', '聖盾壁壘', '防禦流',   '#60a5fa', { armorPct: 50, maxHpPct: 30 }],
    ['px_radiance',    '榮光聖輝', '輸出流',   '#fde047', { skillDmgPct: 32, critRate: 8, critDmg: 30 }],
    ['px_lifebinder',  '生命聯結', '回復流',   '#86efac', { lifesteal: 10, maxHpPct: 20, armorPct: 15 }],
    ['px_zeal_blade',  '狂熱之刃', '速攻流',   '#fb923c', { atkSpeedPct: 24, overpowerPct: 12 }],
    ['px_martyr_oath', '殉道誓約', '變異高危', '#f87171', { maxHpPct: -35, skillDmgPct: 60, luckyPct: 15, lifesteal: 8 }],
    ['px_judgement',   '審判之日', '暴擊流',   '#38bdf8', { critRate: 12, critDmg: 65 }],
  ],
  necro: [
    ['nx_bone_wall',   '白骨壁壘', '防禦流',   '#e2e8f0', { armorPct: 40, maxHpPct: 25, lifesteal: 4 }],
    ['nx_soul_reaper', '靈魂收割', '輸出流',   '#2dd4bf', { skillDmgPct: 38, critRate: 8 }],
    ['nx_plague_lord', '瘟疫領主', '劇毒流',   '#a3e635', { skillDmgPct: 30, luckyPct: 14, mpRegenPct: 25 }],
    ['nx_blood_pact',  '血契交易', '吸血流',   '#fb7185', { lifesteal: 14, maxHpPct: 12, overpowerPct: 8 }],
    ['nx_hollow_king', '空殼王者', '變異高危', '#c084fc', { maxHpPct: -45, armorPct: -30, skillDmgPct: 80, critDmg: 50 }],
    ['nx_dark_tempo',  '暗影節奏', '速攻流',   '#5eead4', { atkSpeedPct: 22, critRate: 10, mpRegenPct: 20 }],
  ],
  assassin: [
    ['ax_shadow_step', '影步無聲', '機動流',   '#c084fc', { atkSpeedPct: 24, critRate: 8 }],
    ['ax_venom_blade', '毒刃宗師', '劇毒流',   '#4ade80', { skillDmgPct: 36, luckyPct: 12 }],
    ['ax_deathmark',   '死亡印記', '暴擊流',   '#fb7185', { critRate: 14, critDmg: 70 }],
    ['ax_smoke_veil',  '煙幕斗篷', '防禦流',   '#94a3b8', { armorPct: 30, maxHpPct: 20, lifesteal: 4 }],
    ['ax_one_shot',    '一擊必殺', '變異高危', '#f97316', { maxHpPct: -35, armorPct: -35, critDmg: 110, overpowerPct: 20 }],
    ['ax_lucky_thief', '幸運盜賊', '幸運流',   '#fde047', { luckyPct: 26, critRate: 6 }],
  ],
};

function describe(stats) {
  return Object.entries(stats).map(([k, v]) => `${KEYSTONE_STAT_LABELS[k] || k} ${v > 0 ? '+' : ''}${v}%`).join('、');
}

/** 回傳某職業的擴充關鍵被動；icon 沿用該職業既有關鍵被動圖示（之後有專屬圖再換）。 */
export function buildExtraKeystones(cid, fallbackIcon = '') {
  return (RAW[cid] || []).map(([id, name, badge, color, stats]) => ({
    id, name, icon: fallbackIcon, badge, color, stats, desc: `【${badge}】${describe(stats)}。`, extra: true,
  }));
}
export const EXTRA_KEYSTONE_CLASSES = Object.keys(RAW);
