// V365（R7）：回聲篇（kind: echo）。每解鎖一個深淵階級，虛位回響一位前輩歸來者的殘影：A＝殘影自己說話（自動接取）＋一個小目標，
// B＝回報給王都 NPC（對白）並領獎勵。上一階 B 完成才開下一階（避免老玩家一次湧出 16 段對白）。不給魂晶與符文。
// 每階：[歸來者, A標題, A目標, A殘影對白[], B標題, B目標|null, 回報NPC, 回報對白[], 獎勵]
const ob = {
  talk: (npc, text) => ({ type: 'talk', npc, text }),
  stat: (stat, n, text) => ({ type: 'stat', stat, n, text }),
  met: (metric, n, text) => ({ type: 'metric', metric, n, text }),
};
const E = (a) => a.map((t) => ['echo', t]);
const TIERS = [
  ['引路人自己', '第一次死亡', ob.talk('herald', '與引路人談一談'), E(['第一次死的時候，我以為只是睡著了。', '醒來時，門還開著，火已經不見了。']),
    '留下的火種', ob.met('clears', 5, '通關 5 次關卡，找他留下的火種'), 'herald', [['herald', '火種在你手裡，我就不用再數了。'], ['herald', '第一位是我。往後的，你自己數。']], { dust: 1000, protectStones: 2 }],
  ['一位逃兵', '塔裡的行囊', ob.stat('tower', 10, '無盡塔爬到第 10 層，找他的行囊'), E(['我丟下了行囊，跑了。', '塔的第十層，我把它藏在那裡。', '不是要你原諒我。只是別讓它爛掉。']),
    '沒寄出的信', null, 'navigator', [['navigator', '行囊裡只有半塊乾糧和一封沒寄的信。'], ['navigator', '信我收下了。門的另一頭，總有人收得到。']], { dust: 1500 }],
  ['一對姊妹', '說好的事', ob.stat('weekly', 1, '擊敗 1 名週首領'), E(['我們說好，一起進門，一起出來。', '她先倒下的。我沒回頭。', '我們都以為，回頭的那個才會死。']),
    '共用的一行', null, 'steward', [['steward', '議事廳的名冊上，她們共用一行。'], ['steward', '我沒有改。有些事，不必依規定。']], { dust: 2000, petEssence: 100 }],
  ['失敗的學者', '螺旋', ob.stat('codex', 25, '怪物圖鑑達 25%'), E(['我算了一輩子，輪迴不是圓，是螺旋。', '每一圈，都比上一圈低一點。', '我算對了。可惜沒人翻到最後一頁。']),
    '最後一頁', null, 'seer', [['seer', '那一頁我看過了。他的算式，沒有錯。'], ['seer', '錯的是，他以為算出來就能停。']], { dust: 2500 }],
  ['笑著死去的人', '那個笑', ob.stat('challenge', 1, '完成 1 個限時挑戰'), E(['有人問我，死得這麼痛，怎麼還笑？', '我說，因為我終於知道自己是誰了。', '他沒聽懂。我也不指望。']),
    '最難看的笑', null, 'herald', [['herald', '他在笑，我記得。是我見過最難看的笑。'], ['herald', '也是最難忘的一個。']], { dust: 3000, protectStones: 3 }],
  ['第一位刺客', '收刃的人', ob.met('kills', 5000, '擊殺 5,000 隻怪物'), E(['他們叫我收刃的人。一刀，一個歸來者。', '那一天我下不了手。對方跟我長得一樣。', '所以我把刀，插進了自己的名字。']),
    '刀鞘', null, 'navigator', [['navigator', '舊合約的最後一行，是他自己簽的。'], ['navigator', '刀鞘還在我這。刀，我不知道去哪了。']], { dust: 3500 }],
  ['一名吟遊詩人', '沒唱完的歌', { type: 'login', days: 7, text: '累計簽到 7 天' }, E(['我唱過一百首歌，沒有一首唱完。', '每次唱到最後一句，門就響了。', '你替我唱完吧。我怕它太短。']),
    '最後一句', null, 'steward', [['steward', '最後一句只有四個字：我還在這。'], ['steward', '議事廳記下了。這不合規定，但我記下了。']], { dust: 4000, petEssence: 150 }],
  ['最強的一個', '第一個問題', ob.stat('rebirth', 1, '輪迴 1 次'), E(['我贏過每一個首領，每一次。', '但我輸給了第一個問題：為什麼要贏？', '你不用答我。你只要答你自己。']),
    '第八刻度', null, 'seer', [['seer', '最強的人，也是最早停下的人。'], ['seer', '刻度會記得他。這個，給你。']], { dust: 5000, protectStones: 5, unlock: 'echo_t8' }],
  ['守墓人', '同一個人', ob.met('boss', 10, '擊敗 10 隻首領'), E(['我替每個歸來者挖過墳。', '後來發現，墳裡躺的都是同一個人。', '我停下了鏟子。結果，換我躺進去。']),
    '補上的名字', null, 'herald', [['herald', '墳碑上沒有名字，只有一個刻度。'], ['herald', '我替他補上了。是個好名字。']], { dust: 5500 }],
  ['鐵匠學徒', '鐵砧的記憶', ob.stat('tower', 30, '無盡塔爬到第 30 層'), E(['師傅說，鐵要燒到紅，才肯聽話。', '我燒了自己，也沒聽見什麼話。', '倒是鐵砧，替我記下了。']),
    '不修的裂痕', null, 'navigator', [['navigator', '鐵砧上有道裂痕，是他留下的。'], ['navigator', '布隆說，不修。這是故事的一部分。']], { dust: 6000, protectStones: 4 }],
  ['遊商', '不退貨', ob.stat('weekly', 5, '擊敗 5 次週首領'), E(['我賣過火種、賣過名字、賣過下一次。', '最後賣不掉的，是我自己。', '你要買什麼？先說好，不退貨。']),
    '另開的一頁', null, 'steward', [['steward', '帳目平了。他欠的，你替他還了一筆。'], ['steward', '議事廳沒有這個項目，我另開了一頁。']], { dust: 6500, petEssence: 200 }],
  ['背著孩子的母親', '兩個人的腳印', ob.stat('codex', 50, '怪物圖鑑達 50%'), E(['我背著孩子進門。孩子說，不怕。', '我說我也不怕。我們都撒了謊。', '出來的時候，只剩我一個人的腳印。']),
    '兩盞燈', null, 'seer', [['seer', '她沒有輪迴的資格，卻走完了整段。'], ['seer', '祭壇上，我替兩個人點了燈。']], { dust: 7000 }],
  ['盲眼占星者', '空著的那一格', ob.stat('challenge', 5, '完成 5 個限時挑戰'), E(['我看不見，但我聽得到星星。', '它們說：中間那一格，一直空著。', '它們還說：空，不等於沒有。']),
    '坐過的人', null, 'herald', [['herald', '尼奧說，星象儀的正中央，有人坐過。'], ['herald', '我沒看見他。但我信。']], { dust: 7500, protectStones: 5 }],
  ['看門人', '哪裡也不通', ob.met('legend', 3, '取得 3 件傳奇裝備'), E(['我守這扇門守了很久，久到忘了它通哪。', '有人進來，有人出去，沒有人問我。', '你問了。所以我告訴你：它哪裡也不通。']),
    '門後的牆', null, 'navigator', [['navigator', '門後是牆，我早就知道。'], ['navigator', '但每個歸來者，都得親自撞一次。']], { dust: 8000, petEssence: 250 }],
  ['最後的書記', '還', ob.stat('rebirth', 5, '輪迴 5 次'), E(['我記了一輩子，記到手抖。', '最後只寫一個字：還。', '還什麼？我留給下一個人填。']),
    '那個字', null, 'steward', [['steward', '那一個字，我收進了議事廳。'], ['steward', '下一位會填上去。大概，就是你。']], { dust: 8500, protectStones: 6 }],
  ['你自己的前世', '死亡清單', ob.stat('rebirth', 10, '輪迴 10 次，重現你的死亡清單'), E(['我見過你輪迴的每一次。', '每一次，你都比上一次，多記得一點。', '現在，你記得夠多了嗎？']),
    '面對', null, 'herald', [['herald', '我數過了。你死了那麼多次。'], ['herald', '但你每一次，都選擇了再來。'], ['me', '我記得全部。包括每一次，為什麼。']],
    { dust: 10000, protectStones: 6, petEssence: 300, title: '記得全部的人', unlock: 'echo_t16' }],
];

function build(from, to, chapter, name, sub) {
  const quests = [], dialogues = {};
  for (let n = from; n <= to; n++) {
    const [who, ta, oa, da, tb, ob2, npc, db, rw] = TIERS[n - 1];
    const A = `e${n}_A`, B = `e${n}_B`, L = (arr) => ({ lines: arr.map(([sp, t]) => ({ sp, t })) });
    dialogues[`d_${A}_s`] = L(da); dialogues[`d_${B}_d`] = L(db);
    quests.push({ id: A, kind: 'echo', chapter, title: ta, journal: `T${n} 回聲：${who}。`, giver: null, turnIn: null, requires: { tier: n, ...(n > 1 ? { quests: [`e${n - 1}_B`] } : {}) },
      objectives: [oa], dialogue: { start: `d_${A}_s` }, reward: {} });
    quests.push({ id: B, kind: 'echo', chapter, title: tb, journal: `T${n} 回聲：回報${n === 16 ? '，面對自己' : ''}。`, giver: null, turnIn: { npc }, requires: { quests: [A] },
      objectives: ob2 ? [ob2] : [], dialogue: { done: `d_${B}_d` }, reward: rw });
  }
  return { chapter, name, subtitle: sub, quests, dialogues, lore: {} };
}
export const ECHO1 = build(1, 8, 401, '回聲篇・上', '前輩們的殘影（T1～T8）');
export const ECHO2 = build(9, 16, 402, '回聲篇・下', '前輩們的殘影（T9～T16）');
