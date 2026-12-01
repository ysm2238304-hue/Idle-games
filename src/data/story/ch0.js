// V363 序章「環都的第一天」：3 個任務。與新手引導接續（引導完成 → 引路人開場）。
// 文風：短句、不說教、不用「命運／天選」。每則對白 ≤ 3 句，單句 ≤ 40 字。
export const CH0 = {
  chapter: 0, name: '序章', subtitle: '環都的第一天',
  quests: [
    { id: 'm0_1', kind: 'main', chapter: 0, title: '新來的？', journal: '引路人有話要對你說。',
      giver: null, turnIn: null, requires: { guide: true }, back: 0,
      objectives: [{ type: 'talk', npc: 'herald', text: '與廣場的引路人交談' }],
      dialogue: { done: 'd_m0_1_d' }, reward: { dust: 200 } },
    { id: 'm0_2', kind: 'main', chapter: 0, title: '報到', journal: '到深淵議事廳向議事官報到。',
      giver: null, turnIn: null, requires: { quests: ['m0_1'] }, back: 0,
      objectives: [{ type: 'talk', npc: 'steward', text: '向議事廳的議事官報到' }],
      dialogue: { done: 'd_m0_2_d' }, reward: { dust: 200 } },
    { id: 'm0_3', kind: 'main', chapter: 0, title: '第一道門', journal: '穿過第 1 章的門，去邊境哨站。',
      giver: null, turnIn: null, requires: { quests: ['m0_2'] }, back: 0,
      objectives: [{ type: 'town', town: 'town_ch1', text: '穿過第 1 章的門，抵達曙光哨站' }],
      dialogue: { done: 'd_m0_3_d' }, reward: { protectStones: 1, title: '歸來者' } },
  ],
  dialogues: {
    d_m0_1_d: { lines: [
      { sp: 'herald', t: '十道門，通向十個世界。每個世界，都有人守著一個「錨」。' },
      { sp: 'herald', t: '錨在，這個環就在。環在，你們這些歸來者才有地方回來。' },
      { sp: 'herald', t: '先去議事廳吧。他們說的，和我知道的，不會完全一樣。' },
    ] },
    d_m0_2_d: { lines: [
      { sp: 'steward', t: '歸來者，歡迎。邊境哨站三天沒有回信，依規定，我們派遣歸來者前往調查。' },
      { sp: 'steward', t: '這是錨門通行印。第一道門就在廣場西側，路上小心。' },
      { sp: 'steward', t: '備案是——如果你回不來，我們會再找一個。' },
    ] },
    d_m0_3_d: { lines: [
      { sp: 'sys', t: '你踏進了第一道門。哨站的烽火台，沒有亮。' },
    ] },
  },
  lore: {},
};
