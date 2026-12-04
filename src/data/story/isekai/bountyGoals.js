// V393 S4：委託（systemBounty）各「類型」的機器可讀目標。手寫，對應 Gemini 文案 bountyTemplates 的 type。
// 每個系統有 2 個模板，展開成 24 階（模板輪流使用，各 12 次），之後 Lv.100 起接無盡懸賞。
//   key  ：計數器（見 sysArc.COUNTERS；委託不分章節，所以不用 @ 章節）
//   lo/hi：該模板第 1 次與第 12 次使用時的數量（geo＝等比成長、lin＝等差成長）
//   state：true＝讀現況（例如裝備最高強化等級），不靠事件
//   streak：true＝連續紀錄（死亡歸零，取歷史最大）
// 數量是我依實測節奏估的（見 docs/isekai-story-integration.md §S4），不合意改這個檔就好。
export const BOUNTY_TIERS = 24;          // 一般委託階數（每個模板 12 次）
export const BOUNTY_INF_LEVEL = 100;     // 無盡懸賞開放等級
export const bountyGateLv = (i) => 1 + Math.round(i * 4);   // 第 i（0 起算）階的等級門檻：Lv.1 → Lv.93

export const BOUNTY_GOALS = {
  crit_hits: { key: 'crit', lo: 50, hi: 8000 },
  boss_crit: { key: 'crit_elite', lo: 20, hi: 1500 },
  enhance_count: { key: 'enhance', lo: 5, hi: 400 },
  enhance_level: { key: 'st_enh', lo: 6, hi: 17, mode: 'lin', state: true },
  steal_count: { key: 'steal', lo: 10, hi: 1500 },
  elite_steal: { key: 'steal_big', lo: 5, hi: 400 },
  minion_kills: { key: 'kill_minion', lo: 30, hi: 5000 },
  minion_uptime: { key: 'wave_2m', lo: 3, hi: 200 },
  turret_damage: { key: 'kill_turret', lo: 30, hi: 5000 },
  turret_deploy: { key: 'turret_deploy', lo: 8, hi: 600 },
  revenge_kill: { key: 'kill_elite_echo', lo: 2, hi: 120 },
  survive_waves: { key: 'streak_wave', lo: 8, hi: 80, mode: 'lin', streak: true },
  offline_claim: { key: 'offline_claim', lo: 2, hi: 40 },
  fast_clear: { key: 'wave_fast', lo: 5, hi: 400 },
  echo_casts: { key: 'mirror', lo: 20, hi: 3000 },
  skill_kills: { key: 'kill_skill', lo: 50, hi: 8000 },
  shield_triggers: { key: 'shield', lo: 3, hi: 300 },
  low_hp_kills: { key: 'kill_lowhp', lo: 20, hi: 2000 },
  // V397 S6 第 1 批
  glass_kills: { key: 'kill', lo: 80, hi: 12000 },
  fast_burst: { key: 'wave_fast', lo: 5, hi: 400 },
  boss_first_clear: { key: 'kill_boss', lo: 3, hi: 150 },
  elite_scan: { key: 'kill_elite', lo: 10, hi: 1500 },
  clone_summon: { key: 'clone_summon', lo: 10, hi: 1200 },
  clone_kills: { key: 'kill_clone', lo: 40, hi: 6000 },
  cdr_triggers: { key: 'cdr_trigger', lo: 15, hi: 2000 },
  skill_spam: { key: 'skill_cast', lo: 60, hi: 9000 },
  blood_kills: { key: 'kill', lo: 100, hi: 15000 },
  blood_elites: { key: 'kill_elite', lo: 8, hi: 1200 },
  // V398 S6 第 2 批
  luck_stack: { key: 'luck_drop', lo: 15, hi: 2500 },
  legendary_drop: { key: 'luck_pity', lo: 2, hi: 150 },
  auto_smelt: { key: 'smelt', lo: 20, hi: 4000 },
  gold_hoard: { key: 'st_gold', lo: 5000, hi: 5000000, state: true },
  element_burst: { key: 'burst', lo: 15, hi: 2500 },
  status_elites: { key: 'kill_elite_burst', lo: 5, hi: 600 },
  xp_bank_release: { key: 'xp_release', lo: 2, hi: 120 },
  burst_boss: { key: 'kill_xp_elite', lo: 3, hi: 300 },
};
