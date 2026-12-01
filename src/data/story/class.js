// V365（R7）：六職業個人篇（kind: class），每職業 3 個。①序章完成就能接、②第 5 章後、③第 8 章後。只在「目前職業」是該職業時顯示與接取。
// 獎勵：粉塵／保護石／精華＋③給稱號與外觀（unlock 旗標 cls_*），不給魂晶與符文。
const CLASSES = [
  ['warrior', '狂戰士', '失去整支小隊的人', 'cls_warrior', '帶名字的人', [
    ['隊友的名字', '哈特想聽你說出隊友的名字。', 'hart', { type: 'metric', metric: 'kills', n: 120, text: '擊殺 120 隻怪物，替他們清路' },
      [['hart', '你回來的時候，身上有他們的味道。'], ['hart', '說說看，那幾個名字你還記得嗎？'], ['me', '……我只記得，我是最後一個回來的。']],
      [['hart', '名字記得，就不算全丟了。'], ['hart', '下次出去，替他們再點一次火。']]],
    ['名冊上的編號', '瑪蒂爾達的名冊裡，有你隊友的編號。', 'matilda', { type: 'metric', metric: 'boss', n: 2, text: '擊敗 2 隻首領，換一頁名冊' },
      [['matilda', '名冊上有一行編號，跟你當年的小隊對得上。'], ['matilda', '我只能翻到這裡。後面的，要你自己去拿。']],
      [['matilda', '編號找到了。他們不是失蹤，是被登記過的。'], ['me', '……登記成什麼？'], ['matilda', '「借出」。']]],
    ['借貸', '阿魯瓦說，隊友欠的債可以替他們還。', 'aruva', { type: 'metric', metric: 'clears', n: 5, text: '通關 5 次關卡，替他們還債' },
      [['aruva', '你們叫它重生，我們叫它借貸。'], ['aruva', '他們借走的那幾次，你替他們還。']],
      [['aruva', '帳平了。他們不欠誰了。'], ['me', '那我呢？'], ['aruva', '你是還款的人，不是欠債的人。']]],
  ]],
  ['paladin', '聖殿騎士', '宣過誓的人', 'cls_paladin', '改寫者', [
    ['誓約書', '議事官手上有你當年簽下的誓約書。', 'steward', { type: 'metric', metric: 'kills', n: 100, text: '擊殺 100 隻怪物，證明守得住' },
      [['steward', '依規定，宣誓者要定期複驗誓約。'], ['steward', '你先去外頭站一陣子，再回來。']],
      [['steward', '誓約書在這。第一條：守護環。'], ['me', '環是什麼？'], ['steward', '條文裡沒寫。']]],
    ['設計圖上的條文', '布隆的設計圖，插槽規格和誓約條文對得上。', 'bron', { type: 'metric', metric: 'enh', n: 3, text: '強化裝備 3 次，對照插槽規格' },
      [['bron', '……過來。給你看個東西。'], ['bron', '這張圖上的槽位，跟你那份誓約的條文一個樣。']],
      [['bron', '誓約說「守護」，圖上寫「承重」。'], ['bron', '你守的不是人，是一個結構。']]],
    ['改一個字', '向嬤嬤復誦誓詞，改掉其中一個字。', 'margaret', { type: 'metric', metric: 'boss', n: 3, text: '擊敗 3 隻首領，鞏固你的誓言' },
      [['margaret', '孩子，誓詞背給我聽。'], ['margaret', '背完了，你想改哪一個字，就改。']],
      [['me', '「守護環」，我想改成「守護人」。'], ['margaret', '一個字，差很多。'], ['margaret', '去吧，它現在是你的了。']]],
  ]],
  ['mage', '秘法師', '被除名的學者', 'cls_mage', '校準者', [
    ['輪迴的帳', '向輪迴祭司索取一次輪迴的帳目。', 'seer', { type: 'facility', fns: ['drawer_rebirth'], text: '開啟輪迴面板查看帳目' },
      [['seer', '你想看輪迴的帳？王都早就把你除名了。'], ['seer', '但帳還在祭壇上。你自己去看。']],
      [['seer', '看懂了嗎？每一次輪迴都有一欄「去向」。'], ['seer', '你的那幾欄，都是空的。']]],
    ['被塗掉的一頁', '伊札克手上有一頁被塗掉的帳。', 'izak', { type: 'metric', metric: 'rare', n: 2, text: '取得 2 件稀有以上裝備，找回墨水' },
      [['izak', '那一頁被人塗過，墨水蓋住了原文。'], ['izak', '祕法能復原。前提是你拿得出像樣的材料。']],
      [['izak', '復原了。原文只有一句。'], ['izak', '「輪迴不是懲罰，是租約。」']]],
    ['校正刻度', '與奧倫博士合作校正刻度儀。', 'oren', { type: 'metric', metric: 'clears', n: 8, text: '通關 8 次關卡，累積校正資料' },
      [['oren', '快來快來！刻度儀差了一格！'], ['oren', '你的祕法正好補上。先去跑幾趟資料。']],
      [['oren', '準了！一格不差！'], ['oren', '你用的是被除名的學問，卻救了整台儀器。']]],
  ]],
  ['necro', '死靈法師', '聽得見死者的人', 'cls_necro', '聽見自己的人', [
    ['名冊在說話', '瑪蒂爾達的名冊裡，有人在說話。', 'matilda', { type: 'metric', metric: 'kills', n: 120, text: '擊殺 120 隻怪物，安撫亡者' },
      [['matilda', '最近夜裡，名冊會自己翻頁。'], ['matilda', '你聽得見死者，替我聽一聽。']],
      [['matilda', '你聽見了什麼？'], ['me', '他們都在念同一個數字。你的名冊頁碼。']]],
    ['凍住的人', '席格瓦帶你去見極光下被凍住的人。', 'sigva', { type: 'metric', metric: 'boss', n: 2, text: '擊敗 2 隻首領，靠近冰層' },
      [['sigva', '光在唱歌，你聽見了嗎？'], ['sigva', '冰裡面有個人，他也在聽你。']],
      [['sigva', '他跟你說了什麼？'], ['me', '他說，我聽得見所有人，唯獨聽不見自己。']]],
    ['上一世的話', '聽見自己上一世留下的話。', 'margaret', { type: 'stat', stat: 'rebirth', n: 1, text: '完成 1 次輪迴' },
      [['margaret', '孩子，花園裡有一座你的墓。'], ['margaret', '輪迴過一次的人，才聽得見。']],
      [['me', '……是我的聲音。'], ['margaret', '他說了什麼？'], ['me', '他說：這次，別再當旁聽的人。']]],
  ]],
  ['assassin', '影刃刺客', '放不下刀的人', 'cls_assassin', '放下刀的人', [
    ['舊合約', '議事官保管著你的舊合約。', 'steward', { type: 'metric', metric: 'kills', n: 100, text: '擊殺 100 隻怪物，確認手感' },
      [['steward', '你的舊合約還在檔案裡。依規定，我不能銷毀。'], ['steward', '但你可以先看一眼。']],
      [['steward', '委託人欄是空座王。目標欄寫的是「歸來者」。'], ['me', '……就是我這種人。']]],
    ['清除名單', '奇普的帳本裡有一份清除名單。', 'chip', { type: 'metric', metric: 'salv', n: 5, text: '分解 5 件裝備，翻出帳本' },
      [['chip', '什麼都賣，只有謊話不賣。'], ['chip', '這本帳裡有份名單，你自己看。']],
      [['chip', '名單上的人，我都認得。他們的名字，現在也被劃掉了。'], ['chip', '最後一行，是你。']]],
    ['放下刀', '在尼奧面前，決定放下刀。', 'neo', { type: 'metric', metric: 'boss', n: 3, text: '擊敗 3 隻首領，做出決定' },
      [['neo', '星象儀的正中央，是空的。'], ['neo', '你要把它放在這裡，還是帶走？']],
      [['me', '放這裡。我不用再證明什麼。'], ['neo', '那一格，亮了一下。']]],
  ]],
  ['ranger', '暗影遊俠', '追蹤腳步聲的人', 'cls_ranger', '追蹤者', [
    ['舊地圖', '星門領航員給你一張舊地圖。', 'navigator', { type: 'metric', metric: 'kills', n: 120, text: '擊殺 120 隻怪物，沿圖前進' },
      [['navigator', '這張圖上，有一個點被反覆描過。'], ['navigator', '標註的人說，那裡有東西在學人走路。']],
      [['navigator', '你走到了。那一帶，腳印很怪。'], ['navigator', '前後腳的距離，不像人。']]],
    ['不是人的腳印', '阿魯瓦在沼澤找到不是人的腳印。', 'aruva', { type: 'stat', stat: 'tower', n: 10, text: '無盡塔爬到第 10 層，跟上腳步' },
      [['aruva', '沼澤的泥記得每一隻腳。'], ['aruva', '這串腳印，泥說它不認得。']],
      [['aruva', '腳印往塔的方向去了。'], ['aruva', '它學得很像，只差一點。']]],
    ['走到正中央', '看見腳印走到虛位正中央。', 'neo', { type: 'metric', metric: 'clears', n: 8, text: '通關 8 次關卡，追到最後' },
      [['neo', '星象儀下面，有一串腳印，走到正中央就消失了。'], ['neo', '你要看看嗎？']],
      [['me', '它在這裡坐下過。'], ['neo', '你追了這麼久，終於追到。']]],
  ]],
];
const REW = [{ dust: 500, protectStones: 1 }, { dust: 800, petEssence: 40 }, { dust: 1200, protectStones: 2 }];

function build(c, i) {
  const [cls, name, sub, flag, title, qs] = c, chapter = 301 + i, quests = [], dialogues = {};
  qs.forEach((q, k) => {
    const [t, j, npc, obj, start, done] = q, id = `c_${cls}_${k + 1}`;
    const L = (arr) => ({ lines: arr.map(([sp, tx]) => ({ sp, t: tx })) });
    dialogues[`d_${id}_s`] = L(start); dialogues[`d_${id}_d`] = L(done);
    quests.push({ id, kind: 'class', chapter, title: t, journal: j, giver: { npc }, turnIn: { npc },
      requires: { class: cls, quests: [k === 0 ? 'm0_3' : k === 1 ? `c_${cls}_1` : `c_${cls}_2`, ...(k === 1 ? ['m5_5'] : k === 2 ? ['m8_5'] : [])] },
      objectives: [obj], dialogue: { start: `d_${id}_s`, done: `d_${id}_d` },
      reward: k === 2 ? { ...REW[2], title, unlock: flag } : REW[k] });
  });
  return { chapter, name: `職業篇・${name}`, subtitle: sub, quests, dialogues, lore: {} };
}
export const CLASS_CHAPTERS = CLASSES.map(build);
export const CLASS_FLAGS = Object.fromEntries(CLASSES.map((c) => [c[0], c[3]]));
