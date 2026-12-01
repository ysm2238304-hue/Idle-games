// V364 終章「虛位」：走到廣場正中央 → 賽勒斯（二選一，純風味）→ 新的刻度。
// 揭露：你不是被選中的人，你是座位。輪迴＝座位在重新坐下。
export const CH11 = {
  chapter: 11, name: '終章', subtitle: '虛位',
  quests: [
    { id: 'm11_1', kind: 'main', chapter: 11, title: '站上去', journal: '走到王都廣場正中央，那個一直空著的位置。',
      giver: null, turnIn: null, requires: { quests: ['m10_5'] }, back: 100,
      objectives: [{ type: 'visit', key: 'void', town: 'town_plaza', x: 4096, y: 2560, r: 150, text: '走到王都廣場正中央' }],
      dialogue: { done: 'd_m11_1_d' }, reward: { dust: 1000 } },
    { id: 'm11_2', kind: 'main', chapter: 11, title: '賽勒斯', journal: '環的締造者在座位前等你。做出你的回答。',
      giver: null, turnIn: null, requires: { quests: ['m11_1'] }, back: 100,
      objectives: [{ type: 'flag', flags: ['ch11_accept', 'ch11_refuse'], text: '回答賽勒斯' }],
      dialogue: { start: 'd_m11_2_s', done: 'd_m11_2_d' }, reward: { crystals: 8 } },
    { id: 'm11_3', kind: 'main', chapter: 11, title: '新的刻度', journal: '引路人在等你。告訴他，下一步去哪。',
      giver: null, turnIn: null, requires: { quests: ['m11_2'] }, back: 100,
      objectives: [{ type: 'talk', npc: 'herald', text: '與引路人交談' }],
      dialogue: { done: 'd_m11_3_d' }, reward: { title: '座位上的人', unlock: 'story_void' } },
  ],
  dialogues: {
    d_m11_1_d: { lines: [
      { sp: 'sys', t: '你站上了那個位置。廣場安靜下來。' },
      { sp: 'sys', t: '遠處，有人在數數。一個一個，從第一位開始。' },
    ] },
    d_m11_2_s: { lines: [
      { sp: 'cyrus', pose: 'shadow', t: '環需要一個坐在座位上的人。不死，卻必須永遠被記住。' },
      { sp: 'cyrus', pose: 'shadow', t: '三百年前我選了自己。後來，我選了你。' },
      { sp: 'cyrus', t: '{name}，你要坐下嗎？' },
    ], choices: [{ t: '接受', flag: 'ch11_accept' }, { t: '拒絕', flag: 'ch11_refuse' }] },
    d_m11_2_d: { lines: [
      { sp: 'cyrus', t: '{?flag:ch11_accept|好。環會記得你坐下的樣子。|所有人都會這樣說。再一次。}' },
      { sp: 'cyrus', t: '你不是被選中的人。你是座位。輪迴，就是座位在重新坐下。' },
    ] },
    d_m11_3_d: { lines: [
      { sp: 'herald', t: '路我來走。這次，換你告訴我去哪。' },
      { sp: 'sys', t: '你獲得了「虛位之證」。深淵階級向你敞開。' },
    ] },
  },
  lore: {},
};
