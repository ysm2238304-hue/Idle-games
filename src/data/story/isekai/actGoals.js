// V392 S3：系統升階各幕的「機器可讀目標」。手寫，對應 Gemini 文案（systemActs）的 objective 文字。
// 所有系統共用同一組門檻（等級＋章節雙門檻）：第 1～8 幕 Lv 1/12/25/38/50/65/80/95、章節 0/1/2/4/5/7/8/10。
// 目標語法（陣列＝全部都要達成；字串內以 | 分隔＝多選一）：
//   key:n            計數器 key 累計 n
//   key@c:n          只計算在第 c 章發生的事件
//   item#名稱@c:n    收集任務道具（只會在第 c 章的擊殺中掉落）
//   crit_win@c:n     30 秒內打出 n 次暴擊（滑動視窗）
//   streak_wave@c:n  在第 c 章連續 n 波不死亡（死亡歸零）
//   st_*:n           狀態檢查（讀裝備等現況，不靠事件）
// 數字大多取自文案；文案寫「達標」「累計達標」而沒給數字的幕由我補上（見 docs/isekai-story-integration.md §9）。
// 離線領取次數（文案寫 5～8 次）縮減為 2～4 次：每次要真的離開一段時間，原數字等於幾天不能玩完這幕。
export const ACT_GATES = [
  { act: 1, lv: 1, ch: 0 }, { act: 2, lv: 12, ch: 1 }, { act: 3, lv: 25, ch: 2 }, { act: 4, lv: 38, ch: 4 },
  { act: 5, lv: 50, ch: 5 }, { act: 6, lv: 65, ch: 7 }, { act: 7, lv: 80, ch: 8 }, { act: 8, lv: 95, ch: 10 },
];

export const ACT_GOALS = {
  // V398 S6 第 2 批
  luck_stack: [
    ['luck_drop:15'], ['luck_rare@1:3'], ['kill_boss@2:1'], ['luck_pity:5'], ['luck_drop@5:50'], ['kill_elite@7:4', 'luck_drop@7:3'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  gold_forge: [
    ['smelt:15'], ['st_gold:5000', 'kill_elite@1:3'], ['kill_boss@2:1'], ['smelt@4:80'], ['kill_elite@5:3', 'smelt@5:120'], ['item#第一紀元金磚@7:3'], ['kill_boss@8:1', 'st_gold:300000'], ['kill_boss@10:1'],
  ],
  element_resonance: [
    ['burst:10'], ['item#異變元素灰@1:4', 'kill_elite_burst@1:3'], ['burst@2:40'], ['kill_boss@4:1'], ['burst@5:100'], ['wave@7:3'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  xp_bank: [
    ['xp_release:1'], ['kill_xp_elite@1:3'], ['xp_release@2:4'], ['kill_xp_elite@4:1'], ['xp_release@5:8'], ['item#星錨調壓閥@7:1'], ['kill_xp_boss@8:1'], ['kill_boss@10:1'],
  ],
  // V397 S6 第 1 批
  stat_swap: [
    ['kill:20'], ['kill_elite@1:3'], ['streak_wave@2:20'], ['kill_elite@4:5'], ['kill_elite@5:3'], ['kill_elite@7:4'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  relic_probe: [
    ['kill_elite:3'], ['relic@1:1|kill_boss@1:1'], ['kill_elite@2:5'], ['kill_elite@4:8'], ['relic@5:1|kill_boss@5:1'], ['kill_elite@7:4'], ['kill_boss@8:1'], ['relic@10:1|kill_boss@10:1'],
  ],
  spirit_clone: [
    ['clone_summon:5', 'kill:15'], ['kill_elite_clone@1:3'], ['clone_summon@2:30'], ['kill_elite@4:3'], ['kill_clone@5:120'], ['kill_elite@7:4'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  cooldown_rewind: [
    ['cdr_trigger:10'], ['cdr_trigger@1:8', 'kill_elite@1:3'], ['kill_boss@2:1'], ['cdr_trigger@4:60'], ['cast_boss@5:25', 'kill_boss@5:1'], ['kill_elite@7:4'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  blood_blade: [
    ['kill:40'], ['kill@1:120', 'kill_elite@1:4'], ['kill@2:200'], ['kill_elite@4:3'], ['kill@5:300'], ['kill_elite@7:5'], ['kill_boss@8:1'], ['kill_boss@10:1'],
  ],
  crit_core: [
    ['crit:20'],
    ['kill_elite@1:3', 'crit_elite@1:15'],
    ['crit_win@2:25'],
    ['kill_elite@4:1', 'crit_elite@4:30'],
    ['crit@5:150', 'kill_elite@5:3'],
    ['crit_boss@7:20'],
    ['kill_boss@8:1', 'kill_crit@8:100'],
    ['kill_boss@10:1', 'crit@10:100'],
  ],
  enhance_guard: [
    ['enhance:3'],
    ['item#焦黑鍛造碎屑@1:5', 'st_enh:5'],
    ['kill_boss@2:1', 'enhance@2:15'],
    ['item#古代神匠殘錘@4:1', 'enhance_high@4:1'],
    ['item#深淵黑火炭@5:8', 'enhance@5:10'],
    ['kill_boss@7:1', 'st_high2:2'],
    ['item#星錨鍛鋼@8:3', 'st_enh:12'],
    ['kill_boss@10:1', 'st_equip_high:3'],
  ],
  luck_thief: [
    ['steal:10'],
    ['steal_elite@1:5'],
    ['item#加密帳本殘頁@2:1', 'steal@2:10'],
    ['steal@4:60', 'kill_boss@4:1'],
    ['steal@5:80', 'kill_elite@5:3'],
    ['steal_big@7:15'],
    ['item#虛空秘庫複本@8:1', 'steal_boss@8:1'],
    ['steal@10:20', 'kill_boss@10:1'],
  ],
  undead_furnace: [
    ['minion_summon:3'],
    ['kill_minion@1:30'],
    ['kill_elite_2m@2:2'],
    ['kill_minion@4:80'],
    ['kill_minion@5:120'],
    ['kill_elite_2m@7:4'],
    ['kill_boss@8:1', 'kill_minion@8:60'],
    ['kill_boss@10:1', 'minion_summon@10:10'],
  ],
  auto_turret: [
    ['turret_deploy:5', 'kill_turret:15'],
    ['item#殘破齒輪核心@1:5', 'kill_turret@1:40'],
    ['wave_2t@2:3'],
    ['kill_turret@4:100'],
    ['kill_turret@5:150'],
    ['item#古代導能齒輪@7:5', 'turret_deploy@7:20'],
    ['kill_boss_2t@8:1'],
    ['kill_boss@10:1', 'kill_turret@10:50'],
  ],
  death_echo: [
    ['wave:20|echo:1'],
    ['kill_elite@1:4', 'item#倒帶刻痕@1:1'],
    ['kill_boss@2:1'],
    ['streak_wave@4:25|kill_elite@4:3'],
    ['streak_wave@5:35|echo@5:1'],
    ['kill_elite@7:4', 'item#破損倒帶晶體@7:1'],
    ['kill_boss@8:1', 'wave@8:30'],
    ['kill_boss@10:1'],
  ],
  offline_clock: [
    ['offline_claim:1|idle_min:15'],
    ['wave_fast:5', 'offline_claim:2'],
    ['item#凝固時砂@2:3'],
    ['offline_claim:3', 'wave_fast@4:5'],
    ['offline_claim:4', 'wave_fast@5:10'],
    ['item#禁區時砂@7:5', 'offline_claim:2'],
    ['wave_fast@8:10', 'offline_claim:3'],
    ['kill_boss@10:1'],
  ],
  mirror_cast: [
    ['mirror:15'],
    ['kill_skill:40'],
    ['kill_elite@2:1', 'mirror@2:5'],
    ['mirror@4:60'],
    ['mirror@5:120'],
    ['kill_skill@7:100'],
    ['kill_boss@8:1', 'mirror@8:60'],
    ['kill_boss@10:1'],
  ],
  last_stand_core: [
    ['kill_lowhp:10|shield:1'],
    ['item#深淵寒霜液@1:4', 'kill_elite_lowhp@1:2'],
    ['shield@2:1', 'kill_boss@2:1'],
    ['shield@4:5|kill_lowhp@4:50'],
    ['shield@5:8|kill_lowhp@5:80'],
    ['kill_boss_lowhp@7:1'],
    ['kill_lowhp@8:120', 'kill_boss@8:1'],
    ['kill_boss@10:1'],
  ],
};
