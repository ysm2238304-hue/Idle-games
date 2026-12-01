// V364：支線產生器。居民委託／設施委託：對見證者說話接任務，完成後回報（回報有對白）；傳聞：條件達成自動接取，達成就完成（對白在城裡播）。
export function sideChapter(c, witness, spec) {
  const L = (arr) => ({ lines: arr.map((t) => ({ sp: witness, t })) });
  const quests = [], dialogues = {};
  spec.forEach((s, i) => {
    const id = `s${c}_${i + 1}`, rumor = !!s.req;
    dialogues[`d_${id}_d`] = L(s.done);
    const q = { id, kind: 'side', chapter: 100 + c, title: s.t, journal: s.j, objectives: s.obj, reward: s.reward, dialogue: { done: `d_${id}_d` } };
    if (rumor) { Object.assign(q, { giver: null, turnIn: null, requires: { quests: [s.req] } }); q.reward = { ...s.reward, title: s.title }; }
    else { dialogues[`d_${id}_s`] = L(s.start); Object.assign(q, { giver: { npc: witness }, turnIn: { npc: witness }, requires: { quests: [`m${c}_1`] }, dialogue: { start: `d_${id}_s`, done: `d_${id}_d` } }); }
    quests.push(q);
  });
  return { chapter: 100 + c, name: `支線・第 ${c} 章`, subtitle: '居民的故事', quests, dialogues, lore: {} };
}

const ROYAL = [
  ['sp_1', 'forger', '詞綴洗鍊', '裂隙鍛造師教你鍛造所的深層用法。', [{ type: 'facility', fns: ['drawer_upgrade'], text: '到鍛造所強化或洗鍊裝備' }], ['鍛造所不只會強化，還能洗鍊詞綴。', '再來找我一次，我開給你看。'], ['鎖定一條，其餘重洗。這就是洗鍊。', '想要的詞綴，一條一條留下來。'], { dust: 500 }],
  ['sp_2', 'mixer', '一滴就夠', '餘燼煉金師要你製作一瓶藥水。', [{ type: 'facility', fns: ['modal_alchemy'], text: '到煉金坊製作藥水' }], ['一滴就夠，兩滴就要負責清理。', '去煉金坊做一瓶。'], ['不錯，沒炸。', '下次可以試試三滴。'], { dust: 500 }],
  ['sp_3', 'merchant', '萬界的貨', '萬界商人請你逛一趟市集。', [{ type: 'facility', fns: ['modal_market'], text: '到市集購買物品' }], ['十個世界的貨，這裡湊得齊。', '買一件，讓我看看你的眼光。'], ['眼光不壞。', '東西帶走了，故事我留著。'], { dust: 500 }],
  ['sp_4', 'keeper', '放進來的東西', '金庫管事要你把物品放進金庫。', [{ type: 'facility', fns: ['drawer_bag'], text: '開啟金庫整理物品' }], ['放進來的東西，我連你自己都不讓碰。', '開金庫，放一件進去。'], ['很好。它會在這裡，等你回來。', '我不過問它是什麼。'], { dust: 500 }],
  ['sp_5', 'marshal', '名字、價碼、死活', '懸賞官要你看一張懸賞。', [{ type: 'facility', fns: ['modal_bounty'], text: '查看懸賞公告碑' }, { type: 'metric', metric: 'kills', n: 30, text: '擊殺 30 隻怪物' }], ['名字、價碼、死活。你挑一個。', '看過公告碑，再去做一點事。'], ['你挑了價碼，也挑了名字。', '懸賞不問你為什麼。'], { dust: 800, protectStones: 1 }],
  ['sp_6', 'master', '流過汗才記得住', '技能導師要你練一練技能。', [{ type: 'facility', fns: ['drawer_skills'], text: '開啟技能面板配技能' }, { type: 'metric', metric: 'kills', n: 50, text: '擊殺 50 隻怪物' }], ['招式不是背的，是流過汗才記得住。', '去配技能，打五十隻。'], ['汗是誠實的。', '招式記住了，你就不需要我了。'], { dust: 800, petEssence: 40 }],
];

export function royalSide() {
  const quests = [], dialogues = {};
  ROYAL.forEach(([id, npc, t, j, obj, start, done, reward], i) => {
    dialogues[`d_${id}_s`] = { lines: start.map((x) => ({ sp: npc, t: x })) };
    dialogues[`d_${id}_d`] = { lines: done.map((x) => ({ sp: npc, t: x })) };
    quests.push({ id, kind: 'side', chapter: 200, title: t, journal: j, giver: { npc }, turnIn: { npc }, requires: { quests: ['m2_5'] }, objectives: obj, reward: i === 5 ? { ...reward, title: '設施通' } : reward, dialogue: { start: `d_${id}_s`, done: `d_${id}_d` } });
  });
  return { chapter: 200, name: '支線・王都', subtitle: '設施的故事', quests, dialogues, lore: {} };
}
