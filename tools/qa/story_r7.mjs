// V365（R7）職業個人篇＋回聲篇純邏輯測試。用法：node tools/qa/story_r7.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const S = await import(`${R}/logic/story.js${ver}`);
const D = await import(`${R}/data/story/index.js${ver}`);
const C = await import(`${R}/logic/cosmetics.js${ver}`);
const out = []; let fail = 0;
const chk = (c, m, x = '') => { out.push((c ? 'ok   ' : 'FAIL ') + m + (!c && x ? '：' + x : '')); if (!c) fail++; };
const mk = (cls) => { const s = save.createInitialState(cls); s.characterCreated = true; s.playStats.guide = { inited: true, finished: true, idx: 13, done: {}, base: null }; s.maxStageReached = 120; S.ensureStory(s); return s; };
const drain = (s) => { let d; while ((d = S.nextDialogue(s))) S.ackDialogue(s, d.choices ? d.choices[d.choices.length - 1].flag : undefined); };
const all = (s, id) => D.QUEST_BY_ID[id];
const st = (s, id) => S.questStatus(s, D.QUEST_BY_ID[id]);

chk(D.QUESTS.filter((q) => q.kind === 'class').length === 18 && D.QUESTS.filter((q) => q.kind === 'echo').length === 32 && D.QUESTS.length === 142, '資料量：個人篇 18、回聲篇 32、全部 142');
{ // 職業門檻：只有目前職業能接
  const s = mk('warrior');
  S.advanceStory(s, {}); // 主線都靜默回填或進行中？先直接驗狀態
  chk(st(s, 'c_warrior_1') !== 'locked' || !D.QUEST_BY_ID.m0_3 , '戰士看得到戰士篇');
  chk(st(s, 'c_mage_1') === 'locked' && st(s, 'c_necro_1') === 'locked', '戰士看不到其他職業的個人篇（鎖定）');
  const f = S.storyFocus(s, {}); chk(!f || !f.q.id.startsWith('c_mage'), '追蹤列不會指向別的職業');
}
const satisfy = (s, o) => {
  const ps = s.playStats;
  if (o.type === 'stage') s.maxStageReached = Math.max(s.maxStageReached, o.at + 1);
  else if (o.type === 'boss') s.maxStageReached = Math.max(s.maxStageReached, o.chapter * 10 + 1);
  else if (o.type === 'metric') { const k = { kills: 'kills', boss: 'bossKills', clears: 'stageClears', enh: 'enhanceTries', salv: 'salvaged' }[o.metric]; if (k) ps[k] = (ps[k] || 0) + o.n + 1; else { ps.drops = ps.drops || {}; ps.drops.legendary = (ps.drops.legendary || 0) + o.n + 1; } }
  else if (o.type === 'facility') S.noteEvent(s, 'facility', (o.fns || [o.fn])[0]);
  else if (o.type === 'stat') { if (o.stat === 'rebirth') s.rebirthCount = Math.max(s.rebirthCount || 0, o.n); if (o.stat === 'tower') s.maxTowerFloor = o.n; if (o.stat === 'weekly') ps.weeklyClears = o.n; if (o.stat === 'challenge') ps.challengeClears = o.n; if (o.stat === 'codex') s.__codexMock = o.n; }
  else if (o.type === 'login') ps.login = { ...(ps.login || {}), total: o.days };
  else if (o.type === 'talk') S.talkTo(s, o.npc, {});
};
const drive = (s, id) => {
  const q = D.QUEST_BY_ID[id];
  for (let g = 0; g < 12 && st(s, id) !== 'done'; g++) {
    const sv = st(s, id);
    if (sv === 'available') { if (q.giver) S.talkTo(s, q.giver.npc, { townId: 'town_plaza' }); else S.advanceStory(s, { townId: 'town_plaza' }); }
    else if (sv === 'active') { q.objectives.forEach((o, i) => { if (!S.objectiveState(s, q, i, {}).done) satisfy(s, o); }); S.advanceStory(s, { townId: 'town_plaza' }); }
    else if (sv === 'ready') S.talkTo(s, q.turnIn.npc, { townId: 'town_plaza' });
    else break;
    drain(s);
  }
  return st(s, id) === 'done';
};
for (const cls of ['warrior', 'paladin', 'mage', 'necro', 'assassin', 'ranger']) {
  const s = mk(cls); const ids = [1, 2, 3].map((n) => `c_${cls}_${n}`);
  chk(ids.every((id) => drive(s, id)), `${cls}：3 個個人篇走得完`);
  const flag = D.QUEST_BY_ID[ids[2]].reward.unlock;
  chk(s.playStats.unlocks[flag] && s.playStats.story.titles.includes(D.QUEST_BY_ID[ids[2]].reward.title), `${cls}：解鎖旗標 ${flag} 與稱號【${D.QUEST_BY_ID[ids[2]].reward.title}】`);
  const cos = C.listCosmetics(s); const un = [...cos.auras, ...cos.frames].filter((c) => c.unlocked && (c.id === `aura_cls_${cls}` || c.id === `frame_cls_${cls}`));
  chk(un.length === 1, `${cls}：專屬外觀已解鎖`, JSON.stringify(un.map((x) => x.id)));
}
{ // 先決：② 要第 5 章後、③ 要第 8 章後
  const s = save.createInitialState('mage'); s.characterCreated = true; s.maxStageReached = 1; s.playStats.guide = { inited: true, finished: true, idx: 13, done: {}, base: null }; S.ensureStory(s); s.playStats.story.inited = true; s.playStats.story.done.m0_3 = 1; s.playStats.story.done.c_mage_1 = 1;
  chk(st(s, 'c_mage_2') === 'locked', '② 在第 5 章前鎖著');
  s.playStats.story.done.m5_5 = 1; chk(st(s, 'c_mage_2') === 'available', '第 5 章後 ② 開放');
  s.playStats.story.done.c_mage_2 = 1; chk(st(s, 'c_mage_3') === 'locked', '③ 在第 8 章前鎖著');
  s.playStats.story.done.m8_5 = 1; chk(st(s, 'c_mage_3') === 'available', '第 8 章後 ③ 開放');
}
{ // 換職業：進行中的任務保留；已完成不重演；舊職業的任務在追蹤列不顯示
  const s = mk('warrior'); s.playStats.story.done.m0_3 = 1;
  S.talkTo(s, 'hart', {}); chk(st(s, 'c_warrior_1') === 'active', '戰士接了戰士篇 ①');
  s.classId = 'mage';
  const f = S.storyFocus(s, {}); chk(!f || !f.q.id.startsWith('c_warrior'), '換成法師：追蹤列不顯示戰士篇');
  chk(st(s, 'c_mage_1') === 'available', '法師的個人篇可接');
  s.classId = 'warrior'; chk(st(s, 'c_warrior_1') === 'active', '換回戰士：進度仍在');
}
{ // 回聲篇：階級門檻、依序開放、獎勵與外觀
  const s = mk('warrior'); for (const q of D.QUESTS) if (q.kind === 'main') s.playStats.story.done[q.id] = 1;
  S.advanceStory(s, {}); chk(st(s, 'e1_A') === 'locked', 'T0：回聲篇鎖著');
  s.abyssTierMax = 1; let ev = S.advanceStory(s, {});
  chk(st(s, 'e1_A') === 'active' && s.playStats.story.queue.some((x) => x.id === 'd_e1_A_s'), 'T1：A 自動接取並播放殘影對白');
  chk(st(s, 'e2_A') === 'locked', '還沒到 T2：e2_A 鎖著');
  S.talkTo(s, 'herald', {}); S.advanceStory(s, { townId: 'town_plaza' });
  chk(st(s, 'e1_A') === 'done' && st(s, 'e1_B') === 'active', 'T1：與引路人談過 → A 完成、B 開放');
  s.playStats.stageClears = (s.playStats.stageClears || 0) + 5; S.advanceStory(s, {});
  const d0 = s.dust || 0, p0 = s.protectStones || 0; ev = S.talkTo(s, 'herald', {});
  chk(st(s, 'e1_B') === 'done' && s.dust === d0 + 1000 && s.protectStones === p0 + 2, 'T1：回報領 1000 粉塵、2 保護石、無魂晶', JSON.stringify(ev));
  s.abyssTierMax = 16; let n = 0;
  for (let t = 2; t <= 16; t++) for (const id of [`e${t}_A`, `e${t}_B`]) { const q = D.QUEST_BY_ID[id]; if (q.objectives.some((o) => o.type === 'stat' && o.stat === 'codex')) { s.playStats.story.done[id] = 1; continue; } if (drive(s, id)) n++; }
  chk(n >= 26, `T2～T16 依序完成（${n} / 30，其餘為圖鑑門檻略過）`);
  chk(st(s, 'e16_B') === 'done' && s.playStats.story.titles.includes('記得全部的人') && s.playStats.unlocks.echo_t16 && s.playStats.unlocks.echo_t8, '走完 T16：稱號【記得全部的人】與 T8／T16 旗標');
  // 強制完成其餘，檢查 T8／T16 外觀與稱號
  for (const q of D.QUESTS) if (q.kind === 'echo' && !s.playStats.story.done[q.id]) { s.playStats.story.done[q.id] = 1; delete s.playStats.story.active[q.id]; }
  // 手動發獎：重新跑一次 finish 路徑不可行，改驗資料：T8 與 T16 獎勵含 unlock／title
  chk(D.QUEST_BY_ID.e8_B.reward.unlock === 'echo_t8' && D.QUEST_BY_ID.e16_B.reward.unlock === 'echo_t16' && D.QUEST_BY_ID.e16_B.reward.title === '記得全部的人', 'T8／T16 的外觀與稱號資料');
  const cos = C.listCosmetics(s); chk(cos.auras.find((a) => a.id === 'aura_echo8').unlocked && cos.frames.find((f) => f.id === 'frame_echo16').unlocked, '外觀「第八刻度」「十六刻度」依旗標解鎖');
  const sumDust = D.QUESTS.filter((q) => q.kind === 'echo').reduce((a, q) => a + (q.reward.dust || 0), 0);
  chk(sumDust > 60000 && sumDust < 90000 && D.QUESTS.every((q) => q.kind !== 'echo' || !(q.reward.crystals || q.reward.runeTier)), `回聲粉塵總量 ${sumDust}，無魂晶／符文`);
}
{ // 存檔往返與壞資料
  const s = mk('necro'); s.abyssTierMax = 3; s.playStats.story.done.c_necro_1 = 5; s.playStats.story.active.e1_A = { base: {}, ev: {}, ready: false };
  save.saveGame(s); const l = save.loadGame();
  chk(l.playStats.story.done.c_necro_1 && l.playStats.story.active.e1_A, '存檔往返保留個人篇／回聲進度');
  l.playStats.story.done['c_ghost_9'] = 1; l.playStats.story.active['e99_A'] = { base: {} }; S.ensureStory({ playStats: l.playStats });
  const s2 = { playStats: { story: { done: { c_ghost_9: 1, e99_A: 1, c_mage_1: 1 }, active: { e99_B: {} } } } }; S.ensureStory(s2);
  chk(Object.keys(s2.playStats.story.done).join() === 'c_mage_1' && !Object.keys(s2.playStats.story.active).length, '不存在的任務 id 被清掉');
}
console.log(out.join('\n') + `\n${fail ? '失敗 ' + fail : '全部通過'}（${out.length} 項）`); process.exit(fail ? 1 : 0);
