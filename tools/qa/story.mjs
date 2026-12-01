// V363 主線狀態機純測試：序章→第 1 章走完、先決條件、metric 基準、只增不減、老玩家回填、重複領獎、壞資料、存檔往返、佇列、變體文字
// 用法：node tools/qa/story.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const S = await import(`${R}/logic/story.js${ver}`);
const T = await import(`${R}/logic/storyText.js${ver}`);
const CX = await import(`${R}/logic/codex.js${ver}`);
const D = await import(`${R}/data/story/index.js${ver}`);
const out = []; let fail = 0;
const chk = (c, m, x = '') => { out.push((c ? 'ok   ' : 'FAIL ') + m + (!c && x ? '：' + x : '')); if (!c) fail++; };
const fresh = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; s.playStats.guide = { inited: true, finished: true, idx: 13, done: {}, base: null }; s.maxStageReached = 1; return s; };
const ids = (ev, t) => ev.filter((e) => e.type === t).map((e) => e.id);

{ // 序章與第 1 章完整流程
  const s = fresh(); S.ensureStory(s);
  let ev = S.advanceStory(s, { townId: 'town_plaza' });
  chk(ids(ev, 'accepted').join() === 'm0_1', '引導完成後自動接到 m0_1', JSON.stringify(ev));
  chk(S.questStatus(s, D.QUEST_BY_ID.m0_2) === 'locked', 'm0_2 還鎖著');
  ev = S.talkTo(s, 'steward', { townId: 'town_plaza' });
  chk(!ids(ev, 'done').length, '先找議事官：m0_1 還沒完成（要先找引路人）');
  ev = S.talkTo(s, 'herald', { townId: 'town_plaza' });
  chk(ids(ev, 'done').join() === 'm0_1' && s.playStats.story.queue.length === 1 && s.dust === 200, '找引路人：m0_1 完成、領 200 粉塵、對白進佇列', JSON.stringify(ev));
  ev = S.talkTo(s, 'steward', { townId: 'town_plaza' });
  chk(ids(ev, 'done').join() === 'm0_2' && s.dust === 400, '找議事官：m0_2 完成', JSON.stringify(ev));
  ev = S.advanceStory(s, { townId: 'town_plaza' });
  chk(S.questStatus(s, D.QUEST_BY_ID.m0_3) === 'active', 'm0_3 進行中（待進入第 1 章主城）');
  ev = S.advanceStory(s, { townId: 'town_ch1' });
  chk(ids(ev, 'done').join() === 'm0_3' && s.protectStones === 1 && s.playStats.story.titles.includes('歸來者'), '進入第 1 章主城：m0_3 完成、保護石 +1、稱號【歸來者】', JSON.stringify(ev));
  chk(S.questStatus(s, D.QUEST_BY_ID.m1_1) === 'available', 'm1_1 可接（要對哈特說話）');
  chk(S.storyFocus(s, {}).go.npc === 'hart', '追蹤欄指向哈特');
  ev = S.talkTo(s, 'hart', { townId: 'town_ch1' });
  chk(ids(ev, 'accepted').includes('m1_1') && ids(ev, 'done').includes('m1_1') && ids(ev, 'accepted').includes('m1_2'), '與哈特說話：接任務→完成→自動接下一個', JSON.stringify(ev));
  chk(S.questStatus(s, D.QUEST_BY_ID.m1_2) === 'active', 'm1_2 進行中');
  // 通關第 3 關
  s.maxStageReached = 4; ev = S.advanceStory(s, { townId: 'town_ch1' });
  chk(ids(ev, 'done').join() === 'm1_2' && S.questStatus(s, D.QUEST_BY_ID.m1_3) === 'active', '通關第 3 關：m1_2 完成');
  // metric 基準：接任務後才算
  const base = s.playStats.kills || 0;
  s.playStats.kills = base + 149; S.advanceStory(s, {});
  chk(S.questStatus(s, D.QUEST_BY_ID.m1_3) === 'active' && S.questProgress(s, D.QUEST_BY_ID.m1_3)[0].cur === 149, '擊殺 149 隻：還差 1 隻', JSON.stringify(S.questProgress(s, D.QUEST_BY_ID.m1_3)));
  s.playStats.kills = base + 150; ev = S.advanceStory(s, {});
  chk(ids(ev, 'done').join() === 'm1_3' && s.playStats.story.lore.frag_ch1_a, '擊殺 150 隻：m1_3 完成、得到傳說碎片');
  s.maxStageReached = 11; ev = S.advanceStory(s, {});
  chk(ids(ev, 'done').join() === 'm1_4' && S.questStatus(s, D.QUEST_BY_ID.m1_5) === 'active', '通關第 10 關：督軍任務完成，m1_5 進行中');
  const c0 = s.soulCrystals || 0;
  ev = S.talkTo(s, 'steward', { townId: 'town_plaza' });
  chk(ids(ev, 'done').join() === 'm1_5' && (s.soulCrystals || 0) === c0 + 2 && s.playStats.story.titles.includes('點火者'), '回報議事官：魂晶 +2、稱號【點火者】', JSON.stringify(ev));
  ev = S.talkTo(s, 'steward', { townId: 'town_plaza' });
  chk(!ids(ev, 'done').length && (s.soulCrystals || 0) === c0 + 2, '重複對話不會重複領獎');
  // 佇列順序
  const seq = []; let d; while ((d = S.nextDialogue(s))) { seq.push(d.id); S.ackDialogue(s); }
  chk(seq.filter((x) => x.startsWith('d_m')).join() === 'd_m0_1_d,d_m0_2_d,d_m0_3_d,d_m1_1_s,d_m1_3_d,d_m1_4_d,d_m1_5_d', '主線對白佇列依發生順序', seq.join());
  chk(S.chapterDoneCount(s, 1) === 5 && S.loreCount(s) === 3, '第 1 章 5 個任務、3 片碎片');
  // 存檔往返與 stageBest 只增不減
  save.saveGame(s); const l = save.loadGame();
  chk(Object.keys(l.playStats.story.done).length === 8 && l.playStats.story.titles.length === 2, '存檔往返');
  l.maxStageReached = 1; S.ensureStory(l); chk(l.playStats.story.stageBest >= 10, 'stageBest 只增不減（輪迴後最高關卡不退）');
}
{ // 老玩家回填
  const s = fresh(); s.maxStageReached = 11; s.level = 30; s.playStats.kills = 5000;
  S.ensureStory(s); const st = s.playStats.story;
  chk(['m0_1', 'm0_2', 'm0_3', 'm1_1', 'm1_2', 'm1_3', 'm1_4', 'm1_5'].every((id) => st.done[id]), '老玩家（通關第 10 關）：序章＋第 1 章全部靜默完成');
  chk(st.queue.length === 0, '回填不彈對白');
  chk(s.dust === 200 + 200 + 150 + 200 + 300 + 0 && s.protectStones === 1 + 1 + 2, '回填照發獎勵（一次）', `dust=${s.dust} ps=${s.protectStones}`);
  const dust = s.dust; S.ensureStory(s); S.advanceStory(s, {}); chk(s.dust === dust, '回填不會重複發');
  const s2 = fresh(); s2.maxStageReached = 4; s2.level = 9; S.ensureStory(s2);
  chk(s2.playStats.story.done.m1_2 && !s2.playStats.story.done.m1_3 && S.questStatus(s2, D.QUEST_BY_ID.m1_3) === 'available', '老玩家（通關第 3 關）只回填到 m1_2');
  S.advanceStory(s2, {}); chk(S.questStatus(s2, D.QUEST_BY_ID.m1_3) === 'active', '之後 m1_3 正常接上');
}
{ // 新玩家不回填；引導未完成不接序章
  const s = fresh(); s.playStats.guide = { inited: true, finished: false, idx: 3, done: {}, base: null };
  S.ensureStory(s); const ev = S.advanceStory(s, {});
  chk(!ev.length && Object.keys(s.playStats.story.done).length === 0, '新玩家引導中：不回填、不接任務');
  s.playStats.guide.finished = true; chk(S.advanceStory(s, {}).length === 1, '引導完成後接到 m0_1');
}
{ // 壞資料
  const bad = S.sanitizeStory({ done: { m0_1: 'x', zzz: 5 }, active: { m0_1: {}, m1_2: { base: { 0: -5, a: 'q' }, ev: { 'talk:hart': 1, [`${'x'.repeat(60)}`]: 1 }, ready: 1 }, nope: {} }, flags: { 'a b': 1, ok_1: 1 }, lore: { frag_ch1_a: 1, bad: 1 }, queue: [{ id: 'd_m1_1_s', q: 'm1_1' }, { id: 'nope', q: 'm1_1' }, null], tracked: 'zzz', titles: ['A', 'A', '', 5] });
  chk(!('zzz' in bad.done) && bad.done.m0_1 === 1 && !bad.active.m0_1 && bad.active.m1_2.ready === true && bad.active.m1_2.base['0'] === 0, '壞資料：未知任務丟棄、已完成的不會同時進行中、基準不為負', JSON.stringify(bad.active));
  chk(Object.keys(bad.flags).join() === 'ok_1' && Object.keys(bad.lore).join() === 'frag_ch1_a' && bad.queue.length === 1 && bad.tracked === '' && bad.titles.join() === 'A,5', '旗標／碎片／佇列／稱號清理', JSON.stringify(bad));
  chk(Object.keys(bad.active.m1_2.ev).join() === 'talk:hart', '過長事件鍵丟棄');
  const s = fresh(); s.playStats.story = 'garbage'; chk(S.ensureStory(s).done && true, '存檔欄位是垃圾字串也能補預設');
}
{ // 文字變體
  const f = (t, c) => T.formatStory(t, c);
  chk(f('{name}，第 {rebirth} 次', { name: '阿明', rebirth: 2 }) === '阿明，第 3 次', '{name}{rebirth}');
  chk(f('{?flag:x|甲|乙}', { flags: { x: 1 } }) === '甲' && f('{?flag:x|甲|乙}', {}) === '乙', '旗標變體');
  chk(f(null, {}) === '', '空值不拋錯');
}
{ // 資料自洽（簡版；完整檢查在 tools/story/validate.mjs）
  const idsAll = D.QUESTS.map((q) => q.id); chk(new Set(idsAll).size === idsAll.length, '任務 id 不重複');
  chk(D.QUESTS.every((q) => (q.requires?.quests || []).every((r) => D.QUEST_BY_ID[r])), 'requires 都指向存在的任務');
  chk(D.QUESTS.every((q) => Object.values(q.dialogue || {}).every((d) => D.DIALOGUES[d])), '任務的對白都存在');
}
{ // 全主線（序章＋10 章＋終章）模擬走完：每個任務都只靠「說話／關卡／擊殺／設施／進城／走位／選擇」就能完成，沒有死路
  const s = fresh(); S.ensureStory(s);
  const q = (id) => D.QUEST_BY_ID[id];
  let guard = 0, order = [];
  while (guard++ < 400) {
    for (const e of S.advanceStory(s, { townId: 'town_plaza' })) if (e.type === 'done') order.push(e.id);
    const f = S.storyFocus(s, { townId: 'town_plaza' });
    if (!f) break;
    const ctx = { townId: 'town_plaza' };
    const ev = [];
    if (f.status === 'available' || f.status === 'ready') ev.push(...S.talkTo(s, f.go.npc, ctx));
    else {
      const o = f.q.objectives.find((_, i) => !S.objectiveState(s, f.q, i, ctx).done);
      if (o.type === 'stage') s.maxStageReached = Math.max(s.maxStageReached, o.at + 1);
      else if (o.type === 'boss') s.maxStageReached = Math.max(s.maxStageReached, o.chapter * 10 + 1);
      else if (o.type === 'metric' && o.metric === 'boss') s.playStats.bossKills = (s.playStats.bossKills || 0) + o.n;
      else if (o.type === 'metric' && (o.metric === 'salv')) s.playStats.salvaged = (s.playStats.salvaged || 0) + o.n;
      else if (o.type === 'metric' && o.metric === 'clears') s.playStats.stageClears = (s.playStats.stageClears || 0) + o.n;
      else if (o.type === 'metric' && (o.metric === 'rare' || o.metric === 'legend')) { s.playStats.drops = s.playStats.drops || {}; s.playStats.drops.legendary = (s.playStats.drops.legendary || 0) + o.n; }
      else if (o.type === 'metric' && o.metric !== 'minutes') s.playStats.kills = (s.playStats.kills || 0) + o.n + 5, s.playStats.enhanceTries = (s.playStats.enhanceTries || 0) + o.n;
      else if (o.type === 'talk') ev.push(...S.talkTo(s, o.npc, ctx));
      else if (o.type === 'facility') S.noteEvent(s, 'facility', (o.fns || [o.fn])[0]);
      else if (o.type === 'town') S.noteEvent(s, 'town', o.town);
      else if (o.type === 'visit') S.noteEvent(s, 'visit', o.key);
      else if (o.type === 'flag') { /* 由對白選項寫入 */ }
      else if (o.type === 'stat') { const m = { rebirth: () => { s.rebirthCount = o.n; }, tier: () => { s.abyssTierMax = o.n; }, tower: () => { s.maxTowerFloor = o.n; }, weekly: () => { s.playStats.weeklyClears = o.n; }, challenge: () => { s.playStats.challengeClears = o.n; }, codex: () => { const cat = CX.getCatalog().monster; for (const e of cat) { if (CX.codexPct(s, 'monster') >= o.n) break; CX.recordMonster(s, e.id); } } }; m[o.stat](); }
      else if (o.type === 'metric' && o.metric === 'minutes') s.playStats.playMs = (s.playStats.playMs || 0) + o.n * 60000;
    }
    ev.push(...S.advanceStory(s, ctx));
    let d; while ((d = S.nextDialogue(s))) { S.ackDialogue(s, d.choices ? d.choices[d.choices.length - 1].flag : undefined); }
    for (const e of ev) if (e.type === 'done') order.push(e.id);
  }
  const mainDone = order.filter((x) => D.QUEST_BY_ID[x].kind === 'main');
    chk(mainDone.length === 56 && order.filter((x) => D.QUEST_BY_ID[x].kind !== 'echo').length === 95 && S.questStatus(s, q('m11_3')) === 'done', `全部 95 個任務（主線 56＋支線 36＋狂戰士個人篇 3）可以走完（${order.length}）`, order.join());
  chk(mainDone.slice(0, 8).join() === 'm0_1,m0_2,m0_3,m1_1,m1_2,m1_3,m1_4,m1_5' && mainDone[55] === 'm11_3', '主線依序完成');
  chk(S.loreCount(s) === 30 && s.playStats.story.titles.length === 12 + 11 + 1, '30 片碎片、主線 12＋支線 11＋個人篇 1 個稱號', `${S.loreCount(s)}／${s.playStats.story.titles.length}`);
  chk(s.soulCrystals === 52, '魂晶總量 52', String(s.soulCrystals));
  chk(s.playStats.story.flags.ch9_keep && s.playStats.story.flags.ch11_refuse && s.playStats.unlocks.story_void, '選項寫旗標、虛位解鎖旗標');
  chk(S.storyFocus(s, {}) === null, '全部完成後追蹤列收起');
}
console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
