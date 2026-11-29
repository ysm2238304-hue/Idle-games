// V337 職業第二機制（4.5）：輪迴達標才解鎖的「秘傳」，每職業 3 個選項、同時只能啟用 1 個。
// 效果 = 常駐屬性（stats，鍵值同 getClassMechanicStatBonuses）＋ 一個施放觸發（proc）：
//   everyN：每第 n 次施放技能，該次傷害 +pct%；heal：每次施放回復最大生命 pct%；cdRefund：每次施放縮短其餘槽位冷卻 ms；mana：每次施放回復最大魔力 pct%。
export const SECOND_MECHANIC = {
  warrior: [
    { id: 'ws_echo',    name: '戰吼迴響', need: 1,  badge: '節奏爆發', color: '#f87171', stats: { atkSpeedPct: 8 },    proc: { kind: 'everyN', n: 5, pct: 80 } },
    { id: 'ws_revive',  name: '血怒復甦', need: 5,  badge: '續戰吸血', color: '#ef4444', stats: { lifesteal: 4 },      proc: { kind: 'heal', pct: 2.5 } },
    { id: 'ws_cadence', name: '戰神節拍', need: 10, badge: '冷卻循環', color: '#fbbf24', stats: { skillDmgPct: 15 },   proc: { kind: 'cdRefund', ms: 500 } },
  ],
  ranger: [
    { id: 'rs_rhythm',  name: '獵手節奏', need: 1,  badge: '節奏爆發', color: '#34d399', stats: { critRate: 6 },       proc: { kind: 'everyN', n: 4, pct: 70 } },
    { id: 'rs_wind',    name: '風之祝福', need: 5,  badge: '冷卻循環', color: '#67e8f9', stats: { atkSpeedPct: 10 },   proc: { kind: 'cdRefund', ms: 400 } },
    { id: 'rs_focus',   name: '鷹眼貫注', need: 10, badge: '精力回流', color: '#a7f3d0', stats: { critDmg: 40 },       proc: { kind: 'mana', pct: 5 } },
  ],
  mage: [
    { id: 'ms_resonance', name: '奧術共鳴', need: 1,  badge: '魔力回流', color: '#c084fc', stats: { mpRegenPct: 25 },  proc: { kind: 'mana', pct: 4 } },
    { id: 'ms_saturate',  name: '元素飽和', need: 5,  badge: '節奏爆發', color: '#fb923c', stats: { skillDmgPct: 18 }, proc: { kind: 'everyN', n: 4, pct: 90 } },
    { id: 'ms_vortex',    name: '時空漩渦', need: 10, badge: '冷卻循環', color: '#7dd3fc', stats: { luckyPct: 6 },     proc: { kind: 'cdRefund', ms: 700 } },
  ],
  paladin: [
    { id: 'ps_blessing', name: '聖光庇佑', need: 1,  badge: '續戰回復', color: '#fde047', stats: { armorPct: 15 },     proc: { kind: 'heal', pct: 2 } },
    { id: 'ps_judge',    name: '審判節拍', need: 5,  badge: '節奏爆發', color: '#38bdf8', stats: { overpowerPct: 8 },  proc: { kind: 'everyN', n: 5, pct: 100 } },
    { id: 'ps_revival',  name: '神聖復甦', need: 10, badge: '續戰回復', color: '#86efac', stats: { maxHpPct: 15 },     proc: { kind: 'heal', pct: 3.5 } },
  ],
  necro: [
    { id: 'ns_whisper', name: '亡者低語', need: 1,  badge: '魂能回流', color: '#5eead4', stats: { mpRegenPct: 20 },   proc: { kind: 'mana', pct: 5 } },
    { id: 'ns_tide',    name: '骨潮',     need: 5,  badge: '節奏爆發', color: '#e2e8f0', stats: { skillDmgPct: 20 },  proc: { kind: 'everyN', n: 5, pct: 80 } },
    { id: 'ns_drain',   name: '靈魂汲取', need: 10, badge: '續戰吸血', color: '#fb7185', stats: { lifesteal: 6 },     proc: { kind: 'heal', pct: 2 } },
  ],
  assassin: [
    { id: 'as_dance',   name: '影舞',     need: 1,  badge: '冷卻循環', color: '#c084fc', stats: { atkSpeedPct: 12 },  proc: { kind: 'cdRefund', ms: 400 } },
    { id: 'as_mark',    name: '致命標記', need: 5,  badge: '節奏爆發', color: '#fb7185', stats: { critRate: 8 },      proc: { kind: 'everyN', n: 4, pct: 90 } },
    { id: 'as_venom',   name: '毒霧纏繞', need: 10, badge: '精力回流', color: '#4ade80', stats: { luckyPct: 10 },     proc: { kind: 'mana', pct: 4 } },
  ],
};

export function describeSecond(opt) {
  const L = { atkSpeedPct: '攻速', critRate: '暴擊率', critDmg: '暴擊傷害', armorPct: '護甲', maxHpPct: '最大生命', mpRegenPct: '魔力回復', lifesteal: '吸血', skillDmgPct: '技能傷害', overpowerPct: '強力一擊', luckyPct: '幸運一擊' };
  const st = Object.entries(opt.stats).map(([k, v]) => `${L[k] || k} +${v}%`).join('、');
  const p = opt.proc;
  const pr = p.kind === 'everyN' ? `每第 ${p.n} 次施放技能，該次傷害 +${p.pct}%`
    : p.kind === 'heal' ? `每次施放技能回復 ${p.pct}% 最大生命`
    : p.kind === 'cdRefund' ? `每次施放技能縮短其餘技能冷卻 ${(p.ms / 1000).toFixed(1)} 秒`
    : `每次施放技能回復 ${p.pct}% 最大魔力`;
  return `${st}；${pr}`;
}
