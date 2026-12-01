// V363 第 1 章「曙光哨站堡壘」（第 1～10 關）。見證者：哈特·晨哨；錨守：邊境督軍勞倫·霍克。
// 揭露：烽火台不是預警用的，它是錨的「心跳」；點火要有人把自己的一小段壽命燒進去。
export const CH1 = {
  chapter: 1, name: '第 1 章', subtitle: '曙光哨站堡壘',
  quests: [
    { id: 'm1_1', kind: 'main', chapter: 1, title: '烽火熄了', journal: '哨長哈特說，哨站的烽火三天前熄了。',
      giver: { npc: 'hart' }, turnIn: null, requires: { quests: ['m0_3'] }, back: 1,
      objectives: [], dialogue: { start: 'd_m1_1_s' }, reward: { dust: 150 } },
    { id: 'm1_2', kind: 'main', chapter: 1, title: '外圍荒野', journal: '清掉哨站外圍的荒野怪物（通關第 3 關）。',
      giver: null, turnIn: null, requires: { quests: ['m1_1'] }, back: 3,
      objectives: [{ type: 'stage', at: 3, text: '通關第 3 關' }], dialogue: {}, reward: { dust: 200 } },
    { id: 'm1_3', kind: 'main', chapter: 1, title: '取回火種', journal: '外面的東西一直在找火種。多殺一些，夠多就好。',
      giver: null, turnIn: null, requires: { quests: ['m1_2'] }, back: 8,
      objectives: [{ type: 'metric', metric: 'kills', n: 150, text: '擊殺 150 隻怪物' }], dialogue: { done: 'd_m1_3_d' }, reward: { protectStones: 1, lore: 'frag_ch1_a' } },
    { id: 'm1_4', kind: 'main', chapter: 1, title: '督軍', journal: '烽火台的守護者還站在那裡。擊敗第 10 關的邊境督軍。',
      giver: null, turnIn: null, requires: { quests: ['m1_3'] }, back: 10,
      objectives: [{ type: 'boss', chapter: 1, text: '擊敗第 10 關的邊境督軍' }], dialogue: { done: 'd_m1_4_d' }, reward: { dust: 300, lore: 'frag_ch1_b' } },
    { id: 'm1_5', kind: 'main', chapter: 1, title: '回報議事廳', journal: '把督軍說的話帶回王都，告訴議事官。',
      giver: null, turnIn: null, requires: { quests: ['m1_4'] }, back: 10,
      objectives: [{ type: 'talk', npc: 'steward', text: '回王都向議事官回報' }], dialogue: { done: 'd_m1_5_d' },
      reward: { crystals: 2, protectStones: 2, title: '點火者', lore: 'frag_ch1_c' } },
  ],
  dialogues: {
    d_m1_1_s: { lines: [
      { sp: 'hart', t: '火種是我們最後的存貨。三天前，烽火台自己滅了。' },
      { sp: 'hart', t: '{name}，議事廳派你來，我就當你是來幫忙的。' },
      { sp: 'hart', t: '外頭的荒野不乾淨，先清一清。我在這兒等你。' },
    ] },
    d_m1_3_d: { lines: [
      { sp: 'hart', t: '火種還是熱的。你怎麼找到的？算了，不問。' },
      { sp: 'hart', t: '督軍還守在烽火台上。你去看看他吧。' },
    ] },
    d_m1_4_d: { lines: [
      { sp: 'lauren', t: '烽火不是用來報信的。是我自己……一點一點燒進去的。' },
      { sp: 'lauren', t: '三百年。我數過。數到一半，就不想數了。' },
      { sp: 'lauren', t: '第二個錨……他們也在燒。快去，你不會是第一個趕到的。' },
    ] },
    d_m1_5_d: { lines: [
      { sp: 'steward', t: '督軍的遺言我記下了。官方紀錄會寫：烽火因年久失修熄滅。' },
      { sp: 'steward', t: '你聽見的，和我寫下的，不必一樣。這裡沒有別人。' },
    ] },
  },
  lore: {
    frag_ch1_a: { id: 'frag_ch1_a', chapter: 1, title: '烽火的燃料', text: '哨站的人都以為烽火燒的是油脂與乾柴。可是督軍的書桌上，每年都多一道刻痕——和他鬢邊白髮的數量，一樣多。' },
    frag_ch1_b: { id: 'frag_ch1_b', chapter: 1, title: '督軍的最後一份日誌', text: '「第 109,574 天。火還亮著。我今天忘了昨天吃了什麼。沒關係，火還亮著。」日誌在這一行之後，是空白。' },
    frag_ch1_c: { id: 'frag_ch1_c', chapter: 1, title: '第一道錨門', text: '十道門當中，第一道最舊。門框上的刻度不是用來量高度的，是用來記「回來過幾次」的。你看見最上面的那一格，是空的。' },
  },
};
