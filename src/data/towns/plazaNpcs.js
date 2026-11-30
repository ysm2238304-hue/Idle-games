// 王都廣場 NPC 資料（世界座標，8192×5120）。美術：assets/towns/atlas_town_npc_plaza.*（舊式 idle／walk）與 atlas_town_npc_dir_plaza.*（方向走路／待機）。
// 幀名：plaza_npc_<role>_idle_0..3、plaza_npc_<role>_walk_0..3；方向圖集 plaza_npc_<role>_walk_<side|front|back>_0..5、_idle_<side|back>_0..3。
// 站位、巡邏路線已用 tools/qa 的導航格驗證（淨空 ≥ 40px、相鄰路點直線可走）。座標改了要重驗：node tools/qa/townlayout.mjs --dir next plaza。
// 章節門守衛沿用各章既有 guard 圖（atlas_town_npc_chN 的 chN_npc_guard），站在門旁。
export const PLAZA_NPC_SCALE = 0.62;   // 與章節 NPC 相同

// 設施 NPC：站在設施門旁，只播待機（正面定稿）；點擊 → 打招呼並開啟該設施功能
export const PLAZA_FACILITY_NPCS = [
  { role: 'steward', frame: 'plaza_npc_steward', name: '議事官', title: '深淵議事廳', facility: 'hall', x: 3986, y: 2042, greeting: '公告在這裡，組隊也在這裡。想站多久都行。' },
  { role: 'master', frame: 'plaza_npc_master', name: '技能導師', title: '技能神殿', facility: 'temple', x: 4795, y: 2083, greeting: '招式不是背的，是流過汗才記得住。' },
  { role: 'forger', frame: 'plaza_npc_forger', name: '裂隙鍛造師', title: '黑曜鍛造所', facility: 'smith', x: 5517, y: 2554, greeting: '把裝備交給火，別交給運氣。' },
  { role: 'mixer', frame: 'plaza_npc_mixer', name: '餘燼煉金師', title: '餘燼煉金坊', facility: 'alchemy', x: 5435, y: 3072, greeting: '一滴就夠，兩滴就要負責清理。' },
  { role: 'merchant', frame: 'plaza_npc_merchant', name: '萬界商人', title: '萬界市集', facility: 'market', x: 4534, y: 3400, greeting: '十個世界的貨，只有這裡湊得齊！' },
  { role: 'marshal', frame: 'plaza_npc_marshal', name: '懸賞官', title: '懸賞公告碑', facility: 'bounty', x: 3735, y: 3398, greeting: '名字、價碼、死活。你挑一個。' },
  { role: 'keeper', frame: 'plaza_npc_keeper', name: '金庫管事', title: '深淵金庫', facility: 'vault', x: 3059, y: 3025, greeting: '放進來的東西，我連你自己都不讓碰。' },
  { role: 'seer', frame: 'plaza_npc_seer', name: '輪迴祭司', title: '輪迴祭壇', facility: 'altar', x: 2844, y: 2530, greeting: '結束不是終點，只是下一次的起點。' },
  { role: 'navigator', frame: 'plaza_npc_navigator', name: '星門領航員', title: '星門傳送陣', facility: 'waypoint', x: 3315, y: 2136, greeting: '報上目的地，剩下的路我來走。' },
];

// 巡邏 NPC：全方向走路圖（walk_side／front／back）；到站停 1.5～3 秒
export const PLAZA_PATROL_NPCS = [
  { role: 'warden', frame: 'plaza_npc_warden', name: '裂隙守望者', title: '廣場巡邏', greeting: '裂隙今晚很安靜。別讓它聽見你的名字。', speed: 52, pause: [1500, 3000],
    path: [[3195, 2232], [3686, 2314], [4096, 2253], [4506, 2314], [4997, 2376], [4956, 2642], [4608, 2724], [4096, 2785], [3584, 2744], [3195, 2642]] },
  { role: 'herald', frame: 'plaza_npc_herald', name: '引路人', title: '登入落點', greeting: '新來的？十道門通往十個世界，從哪一道開始都行。', speed: 52, pause: [1500, 3000],
    path: [[3727, 4465], [3830, 4219], [4096, 4137], [4383, 4219], [4485, 4444], [4280, 4557], [3912, 4557]] },
];

// 章節門守衛：沿用該章的 guard 圖，站在門旁；點擊 → 進入該章主城
export const PLAZA_GATE_GUARDS = [
  { chapter: 1, gate: 'gate_1', frame: 'ch1_npc_guard', x: 2204, y: 4803 },
  { chapter: 2, gate: 'gate_2', frame: 'ch2_npc_guard', x: 1277, y: 3625 },
  { chapter: 3, gate: 'gate_3', frame: 'ch3_npc_guard', x: 827, y: 1776 },
  { chapter: 4, gate: 'gate_4', frame: 'ch4_npc_guard', x: 1508, y: 1202 },
  { chapter: 5, gate: 'gate_5', frame: 'ch5_npc_guard', x: 2450, y: 752 },
  { chapter: 6, gate: 'gate_6', frame: 'ch6_npc_guard', x: 5768, y: 881 },
  { chapter: 7, gate: 'gate_7', frame: 'ch7_npc_guard', x: 6843, y: 1331 },
  { chapter: 8, gate: 'gate_8', frame: 'ch8_npc_guard', x: 7590, y: 2048 },
  { chapter: 9, gate: 'gate_9', frame: 'ch9_npc_guard', x: 7242, y: 3625 },
  { chapter: 10, gate: 'gate_10', frame: 'ch10_npc_guard', x: 5829, y: 4526 },
];
