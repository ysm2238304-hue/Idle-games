// V382 穿越重構：30 個系統的「平衡模擬模型」（等效倍率）。給 tools/sim 使用，不影響遊戲執行。
// 欄位（預設 1／0）：dps＝輸出倍率、surv＝生存（有效生命）倍率、gold＝金幣收入倍率、exp＝經驗倍率、mf＝掉寶加成點數
// byClass 可覆寫個別職業；exempt＝不納入通關速度驗收（離線、便利、劇情類，另有專屬檢查）。
// 數字是「依硬上限與冷卻估出的平均等效效果」，是平衡的調整旋鈕；遊戲內實作必須落在同一個範圍內。
const M = (o = {}) => ({ dps: 1, surv: 1, gold: 1, exp: 1, mf: 0, exempt: false, byClass: {}, ...o });

export const SIM_MODELS = {
  enhance_guard: M({ dps: 1.04 }),                       // 高階強化不降級：平均強化等級較高
  death_echo: M({ dps: 1.03, surv: 1.05 }),              // 殘響疊 3 層（+18%）的平均
  crit_core: M({ dps: 1.08 }),                           // 暴率大增，攻速 −20%：淨增
  luck_thief: M({ gold: 1.04 }),                         // 偷材料換成的粉塵與金幣
  undead_furnace: M({ dps: 1.10, byClass: { necro: { dps: 1.03 } } }), // 死靈已有召喚物
  auto_turret: M({ dps: 1.08 }),                         // 站樁條件，使用率約 70%
  mirror_cast: M({ dps: 1.09, byClass: { mage: { dps: 1.12 }, warrior: { dps: 1.07 } } }),
  last_stand_core: M({ surv: 1.10 }),
  script_preview: M({ exempt: true }),
  offline_clock: M({ exempt: true }),                    // 離線結算，另以 calcOfflineProgress 檢查（封頂 +35%）
  blood_pact: M({ surv: 1.08, byClass: { warrior: { surv: 1.06 } } }),
  thorn_reflect: M({ dps: 1.03, surv: 1.04 }),
  chain_lightning: M({ dps: 1.10 }),
  hunt_mark: M({ dps: 1.06 }),                           // 只對精英與首領
  gold_magnet: M({ gold: 1.20 }),
  material_doubler: M({ gold: 1.04 }),
  exp_crystal: M({ exp: 1.09 }),
  cooldown_rewind: M({ dps: 1.07, byClass: { mage: { dps: 1.10 } } }),
  quest_bonus: M({ gold: 1.02, exp: 1.02 }),
  lucky_dice: M({ mf: 6 }),
  shield_gen: M({ surv: 1.07 }),
  time_slow: M({ surv: 1.08 }),
  kill_chain: M({ dps: 1.09 }),
  star_chart: M({ exempt: true }),
  pet_resonance: M({ dps: 1.04 }),
  poison_mist: M({ dps: 1.09 }),
  gambler_chip: M({ gold: 1.03 }),
  fate_coin: M({ surv: 1.10 }),
  soul_reaper: M({ surv: 1.05 }),
  adaptive_all: M({ surv: 1.10 }),
  // V397 S6 第 1 批（劇情系統）
  stat_swap: M({ dps: 1.08, surv: 0.94 }),               // 護甲 −30～−60% 換最多 +35% 攻擊：淨輸出高、較脆
  relic_probe: M({ gold: 1.02 }),                        // 每章一次遺物箱：幾乎不影響通關速度
  spirit_clone: M({ dps: 1.07 }),                        // 18 秒一次、8 秒一隻、40～60% 攻擊
  blood_blade: M({ dps: 1.06 }),
  // V398 S6 第 2 批
  luck_stack: M({ mf: 12 }),                             // 掉寶額外擲骰：傳說率最高約 ×2，歸零後重新累積，平均約 +40%
  gold_forge: M({ dps: 1.08, gold: 1.05 }),              // 對數金幣轉攻擊（中期約 +10～20%）＋熔煉裝備金幣
  element_resonance: M({ dps: 1.08 }),                   // 命中疊層、5 秒一次爆破（含 3 目標濺射）
  xp_bank: M({ dps: 1.04, surv: 1.04 }),                 // 10 分鐘全屬性最高 +20%，需手動操作，平均使用率約 30%                         // 每章軟上限 +1～2.5%，全局 +25%：後期才吃滿
};

export function getSimModel(id, classId) {
  const m = SIM_MODELS[id];
  if (!m) return null;
  return { ...m, ...(m.byClass?.[classId] || {}) };
}
