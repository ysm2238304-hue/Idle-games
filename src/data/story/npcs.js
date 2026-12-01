// V363：劇情 NPC。美術未到位前，立繪一律用既有 NPC 圖集的待機第 0 幀裁切（和新手引導的引路人同做法）；
// 之後有專屬立繪時，只要補上 portrait 欄位（檔案放 assets/story/portraits/）。
//   match：互動物件與這個 NPC 的對應（townId＋名稱）；place：只有「劇情專用 NPC」才有（在該主城放一個站樁 NPC）
export const STORY_NPCS = {
  herald: {
    name: '引路人', title: '登入落點', atlas: './assets/towns/atlas_town_npc_plaza', frame: 'plaza_npc_herald_idle_0', portrait: null,
    match: { town: 'town_plaza', names: ['引路人'] }, idle: ['十道門，十個錨。慢慢來，我陪你。'],
  },
  steward: {
    name: '議事官', title: '深淵議事廳', atlas: './assets/towns/atlas_town_npc_plaza', frame: 'plaza_npc_steward_idle_0', portrait: null,
    match: { town: 'town_plaza', names: ['議事官'], ids: ['hall'] }, idle: ['依規定，歸來者有任何發現都要回報議事廳。'],
  },
  hart: {
    name: '哈特·晨哨', title: '哨站老哨長', atlas: './assets/towns/atlas_town_npc_ch1', frame: 'ch1_npc_guard_idle_0', portrait: null,
    match: { town: 'town_ch1', names: ['哈特·晨哨'] },
    place: { town: 'town_ch1', frame: 'ch1_npc_guard', x: 2420, y: 1760, scale: 0.66, greeting: '外頭的火還沒亮起來……你看到了吧。' },
    idle: ['火還沒亮。不急，你先把外頭清乾淨。'],
  },
  lauren: { name: '邊境督軍', title: '勞倫·霍克', icon: '🔥', portrait: null, match: null, idle: [] },
  sys: { name: '', title: '', icon: '', portrait: null, match: null, idle: [] },      // 旁白（無頭像）
};

/** 互動物件 → 劇情 NPC key（找不到回傳 null）。obj 是 TownScene.interactables 的元素 */
export function npcKeyOf(obj, townId) {
  if (!obj) return null;
  const sn = obj.data && obj.data.storyNpc;
  if (sn && STORY_NPCS[sn]) return sn;
  if (obj.id) for (const [k, n] of Object.entries(STORY_NPCS)) if (n.match && n.match.town === townId && n.match.ids && n.match.ids.includes(obj.id)) return k;   // 點議事廳建築＝找議事官
  const nm = (obj.data && ((obj.data.npc && obj.data.npc.name) || obj.data.name)) || '';
  if (!nm) return null;
  for (const [k, n] of Object.entries(STORY_NPCS)) if (n.match && n.match.town === townId && n.match.names.includes(nm)) return k;
  return null;
}

/** 某主城要額外放置的劇情 NPC */
export function storyNpcsForTown(townId) {
  return Object.entries(STORY_NPCS).filter(([, n]) => n.place && n.place.town === townId)
    .map(([k, n]) => ({ id: `story_${k}`, frame: n.place.frame, name: n.name, title: n.title, x: n.place.x, y: n.place.y, scale: n.place.scale || 0.62,
      greeting: n.place.greeting || '', action: 'story_talk', actionLabel: `與${n.name.split('·')[0]}交談`, actionData: { storyNpc: k } }));
}

/** 這個劇情 NPC 所在的主城 id（巡路用）；廣場 NPC 回 'town_plaza' */
export const npcTown = (k) => (STORY_NPCS[k] && STORY_NPCS[k].match && STORY_NPCS[k].match.town) || null;
