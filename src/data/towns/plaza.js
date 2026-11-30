// 王都廣場「深淵環形大廣場」基礎資料（chapterIdx = 10）。版面（建築、門、可走區）在 assets/towns/layouts/plaza.json，
// 這裡提供設施／NPC／巡邏的「內容」（名稱、功能、招呼語、站位），由 TownScene 的版面模式套用。
import { PLAZA_FACILITY_NPCS, PLAZA_PATROL_NPCS, PLAZA_NPC_SCALE } from './plazaNpcs.js?v=355';

export const PLAZA_IDX = 10;

const FACILITIES = {
  temple: { name: '技能神殿', action: 'drawer_skills', actionLabel: '開啟技能神殿', workStyle: 'idle' },
  smith: { name: '黑曜鍛造所', action: 'drawer_upgrade', actionLabel: '開啟黑曜鍛造', workStyle: 'forge' },
  alchemy: { name: '餘燼煉金坊', action: 'modal_alchemy', actionLabel: '開啟餘燼煉金', workStyle: 'idle' },
  market: { name: '萬界市集', action: 'modal_market', actionLabel: '逛逛萬界市集', workStyle: 'idle' },
  bounty: { name: '懸賞公告碑', action: 'modal_bounty', actionLabel: '查看懸賞公告', workStyle: 'idle' },
  vault: { name: '深淵金庫', action: 'drawer_bag', actionLabel: '打開深淵金庫', workStyle: 'guild' },
  altar: { name: '輪迴祭壇', action: 'drawer_rebirth', actionLabel: '前往輪迴祭壇', workStyle: 'idle' },
};

const npcOf = (role) => PLAZA_FACILITY_NPCS.find((n) => n.role === role);

export const TOWN_PLAZA = {
  chapterIdx: PLAZA_IDX,
  id: 'town_plaza',
  name: '深淵環形大廣場',
  subtitle: '王都廣場・十道章節門與九座通用設施',
  styleTag: '黑曜石環形大廣場',
  mapWidth: 8192,
  mapHeight: 5120,
  // 廣場沒有舊式「建築圖集」；只有 NPC 圖集（atlas_town_npc_plaza.*）與方向圖集（atlas_town_npc_dir_plaza.*）
  atlasKey: 'town_atlas_plaza',
  atlasPng: './assets/towns/atlas_town_plaza.png',
  atlasJson: './assets/towns/atlas_town_plaza.json',
  noBuildingAtlas: true,
  minZoom: 0.4,
  ambientColor: 0x94a3b8,
  particleColor: 0xfb923c,
  spawn: { x: 4096, y: 4482 },
  landmark: {
    id: 'hall', name: '深淵議事廳', frame: null, x: 4096, y: 2000, scale: 1, radius: 130, action: 'town_board', tip: '公告與組隊布告欄（榜單之後開放）', icon: '📜',
    // 視窗上的議事官肖像（點議事廳本體與點議事官會開同一個視窗）
    atlasKey: 'town_npc_atlas_plaza', npc: { frame: 'plaza_npc_steward_idle_0', name: '議事官', title: '深淵議事廳', greeting: '公告在這裡，組隊也在這裡。想站多久都行。' },
  },
  facilities: Object.entries(FACILITIES).map(([id, f]) => {
    const n = npcOf({ temple: 'master', smith: 'forger', alchemy: 'mixer', market: 'merchant', bounty: 'marshal', vault: 'keeper', altar: 'seer' }[id]);
    return { id, name: f.name, action: f.action, actionLabel: f.actionLabel, workStyle: f.workStyle, radius: 130,
      npc: { frame: n.frame, name: n.name, title: n.title, x: n.x, y: n.y, scale: PLAZA_NPC_SCALE, workStyle: f.workStyle, greeting: n.greeting } };
  }),
  // 議事官（議事廳）與星門領航員（傳送陣）：沒有對應的「設施」，用章節限定 NPC 的方式站位
  extraNpcs: ['steward', 'navigator'].map((role) => {
    const n = npcOf(role);
    return { frame: n.frame, name: n.name, title: n.title, x: n.x, y: n.y, scale: PLAZA_NPC_SCALE, workStyle: 'idle', greeting: n.greeting,
      action: role === 'steward' ? 'town_board' : 'open_waypoint', actionLabel: role === 'steward' ? '查看公告與組隊' : '開啟星門傳送' };
  }),
  patrols: PLAZA_PATROL_NPCS.map((p) => ({ frame: p.frame, name: p.name, scale: PLAZA_NPC_SCALE, speed: p.speed, isGuard: p.role === 'warden',
    waypoints: p.path.map(([x, y]) => ({ x, y })) })),
  neighborhood: [],
  props: [],
};
