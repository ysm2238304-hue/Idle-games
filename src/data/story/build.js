// V364：章節資料產生器。第 2～10 章結構一致（抵達→調查→線索→首領→回報），用精簡規格產生任務與對白。
// spec：{ w 見證者, turn 回報對象(null＝自動), t[5] 標題, j[5] 日誌提要, at 通關關卡（章內序號）, clue[] 線索目標, clueBack, r5 章末獎勵,
//        title 稱號, lore[3]:[標題,內文], d:{ s,c,b,t } 對白（[說話者, 文字] 陣列）, m5obj 章末目標（turn 為 null 時用）, bossName }
export function buildChapter(c, name, subtitle, s) {
  const P = `m${c}_`, prev = `m${c - 1}_5`, base = 10 * (c - 1);
  const L = (arr) => ({ lines: arr.map(([sp, t]) => ({ sp, t })) });
  const lid = (i) => `frag_ch${c}_${'abc'[i]}`;
  const lore = {};
  s.lore.forEach((l, i) => { lore[lid(i)] = { id: lid(i), chapter: c, title: l[0], text: l[1] }; });
  const dialogues = { [`d_${P}1_s`]: L(s.d.s), [`d_${P}3_d`]: L(s.d.c), [`d_${P}4_d`]: s.choices ? { ...L(s.d.b), choices: s.choices } : L(s.d.b), [`d_${P}5_d`]: L(s.d.t) };
  const quests = [
    { id: `${P}1`, kind: 'main', chapter: c, title: s.t[0], journal: s.j[0], giver: { npc: s.w }, turnIn: null, requires: { quests: [prev] }, back: base + 1, objectives: [], dialogue: { start: `d_${P}1_s` }, reward: { dust: 150 } },
    { id: `${P}2`, kind: 'main', chapter: c, title: s.t[1], journal: s.j[1], giver: null, turnIn: null, requires: { quests: [`${P}1`] }, back: base + s.at, objectives: [{ type: 'stage', at: base + s.at, text: `通關第 ${base + s.at} 關` }], dialogue: {}, reward: { dust: 200 } },
    { id: `${P}3`, kind: 'main', chapter: c, title: s.t[2], journal: s.j[2], giver: null, turnIn: null, requires: { quests: [`${P}2`] }, back: s.clueBack, objectives: s.clue, dialogue: { done: `d_${P}3_d` }, reward: { protectStones: 1, lore: lid(0) } },
    { id: `${P}4`, kind: 'main', chapter: c, title: s.t[3], journal: s.j[3], giver: null, turnIn: null, requires: { quests: [`${P}3`] }, back: base + 10, objectives: [{ type: 'boss', chapter: c, text: `擊敗第 ${base + 10} 關的${s.bossName}` }], dialogue: { done: `d_${P}4_d` }, reward: { dust: 300, lore: lid(1) } },
    { id: `${P}5`, kind: 'main', chapter: c, title: s.t[4], journal: s.j[4], giver: null, turnIn: s.turn ? { npc: s.turn } : null, requires: { quests: [`${P}4`] }, back: base + 10,
      objectives: s.turn ? [] : s.m5obj, dialogue: { done: `d_${P}5_d` }, reward: { ...s.r5, title: s.title, lore: lid(2) } },
  ];
  return { chapter: c, name, subtitle, quests, dialogues, lore };
}
