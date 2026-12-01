// V371：技能檔位判定（純函式）。BattleScene 的耗魔、冷卻加值與介面顯示共用同一份。
// 檔位：primer（起手、0 耗魔）／ultimate（大招）／heavy（重型、召喚）／utility（輔助、防禦）／core（核心輸出）
const BASICPRIMER = new Set([
      // 秘法師／死靈法師基礎產能招
      'm_fire_bolt', 'm_frost_bolt', 'm_arc_lash', 'm_spark',
      'n_reap_scythe', 'n_bone_splinters', 'n_hemorrhage', 'n_decompose',
      // 戰士／遊俠／聖騎／刺客基礎產能與 0 耗回能招
      'w_rend_slash', 'w_lunging_strike', 'w_frenzy_flurry', 'w_bash_crush', 'w_cleave', 'w_frenzy', 'w_bash',
      'r_shadow_imbue', 'r_puncture', 'r_heartseeker', 'r_forceful_arrow', 'r_quick_shot',
      'p_smite', 'p_zeal', 'p_smite_lash', 'p_zeal_strike', 'p_holy_bolt', 'p_justice_hammer',
      'a_twin_fang', 'a_blade_shift', 'a_venom_slash', 'a_shuriken_fan', 'a_quick_stab', 'a_invigorating',
      'mana_overload', 'undead_frenzy',
    ]);
const ULTIMATE = new Set([
      'm_inferno', 'm_deep_freeze', 'm_unstable_currents', 'm_supernova',
      'n_army_scourge', 'n_blood_wave', 'n_bone_storm', 'n_soul_rift',
      'bladestorm', 'phantombow', 'void_beam', 'judgment', 'shadow_execute',
      'w_call_ancients', 'w_wrath_berserker', 'execute_cleave', 'w_iron_maelstrom', 'phantombow', 'r_abyss_barrage', 'r_void_hunter', 'r_death_trap', 'w_cataclysm', 'r_rain_arrows', 'p_seraph_verdict', 'p_seraph_descent', 'p_heavens_verdict', 'p_valkyrie_avatar', 'p_akarats_wrath', 'a_death_trap',
    ]);
const SUMMONORHEAVY = new Set([
      'm_hydra', 'm_ice_blades', 'm_lightning_spear', 'm_familiar', 'm_meteor', 'm_blizzard',
      'raise_skeleton', 'blood_golem', 'wraith_army', 'bone_prison',
      'execute_cleave', 'earth_stomp', 'shadow_clones', 'death_mark', 'black_hole',
      'consecration', 'holy_aegis', 'venom_burst', 'lethal_fangs',
    ]);
const DEFENSIVEUTILITY = new Set([
      'm_flame_shield', 'm_ice_armor', 'm_teleport', 'm_frost_nova',
      'n_blood_mist', 'n_bone_shield', 'decrepify', 'n_iron_maiden', 'n_corpse_tendrils',
      'shadow_blitz', 'a_shadow_backstab', 'smoke_veil', 'a_blood_cloak', 'venom_burst', 'a_crimson_mist', 'a_garrote_bind', 'a_shadow_decoy_bomb', 'shadowstep', 'windwalk', 'r_smoke_decoy', 'r_dark_shroud', 'caltrops', 'r_razor_snare', 'r_poison_trap', 'r_smoke_grenade', 'frost_nova', 'w_iron_skin', 'warcry', 'w_challenging_shout', 'w_rallying_cry', 'w_leap_slam', 'w_chain_grasp', 'earth_stomp', 'bloodcharge', 'holy_aegis', 'p_redemption_prayer', 'shield_bash', 'p_sanctuary_ward', 'p_condemn_pull', 'p_falling_sword', 'p_crusader_charge',
    ]);

export function classifySkillTier(sid, slotIdx = 0) {
  if (BASICPRIMER.has(sid)) return 'primer';
  if (ULTIMATE.has(sid) || slotIdx === 5) return 'ultimate';
  if (SUMMONORHEAVY.has(sid) || slotIdx === 4) return 'heavy';
  if (DEFENSIVEUTILITY.has(sid) || slotIdx === 2 || slotIdx === 3) return 'utility';
  return 'core';
}

/** 實際冷卻（毫秒）＝（基礎冷卻＋檔位加值）× 冷卻縮減；聖騎非起手技少加 paladinLess */
export function effectiveCooldownMs(baseMs, tier, cid, cdrMult, cdCfg) {
  const add = ((cdCfg && cdCfg.addMs && cdCfg.addMs[tier]) || 0) - (cid === 'paladin' && tier !== 'primer' ? ((cdCfg && cdCfg.paladinLess) || 0) : 0);
  return Math.round((Number(baseMs) + add) * (Number(cdrMult) || 1));
}

export const TIER_LABEL = { primer: '起手', core: '核心', utility: '輔助', heavy: '重型', ultimate: '大招' };
