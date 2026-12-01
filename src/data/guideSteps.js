// V360：新手引導（第一小時）步驟表。引導員用王都廣場的「引路人」（巡邏 NPC，登入落點）。
// 規則在 logic/guide.js：照順序找第一個「還沒完成」的步驟；已經達成的步驟會自動略過（老玩家、做過的人不會被重複教）。
// kind：
//   info    純說明，按「知道了」才前進
//   task    自動偵測完成（done）；玩家也可「略過此步」
//   finish  最後一步，按鈕領取完成獎勵
// where：需要在哪個場景做（town 主城／battle 戰鬥／any）。場景不對時，對話框改顯示「先回主城／先出城」的提示。
// target：依序嘗試，第一個「找得到」的就用：
//   { ui: CSS 選擇器 }       高亮該按鈕（畫面上看得到才算）
//   { facility: 互動點 action, label } 主城：畫出路線、可「帶我去」自動巡路走到該設施並開啟
//   { key: 'G', label }      提示按鍵
// inHint：視窗已經打開時，頂端單行提示顯示這句（教視窗裡怎麼操作）
// done(ctx, base)：ctx = { st, scene, login }；base＝這一步開始時的數值快照（見 guide.js 的 snapshot）

export const GUIDE_PERSONA = {
  name: '引路人',
  title: '登入落點',
  atlas: './assets/towns/atlas_town_npc_plaza',     // .png／.json
  frame: 'plaza_npc_herald_idle_0',
};

const sum = (o) => Object.values(o || {}).reduce((a, v) => a + (Number(v) || 0), 0);
const equippedCount = (st) => Object.values(st.equipment || {}).filter(Boolean).length;

export const FINISH_REWARD = { crystals: 2, protectStones: 2, dust: 300 };

export const GUIDE_STEPS = [
  {
    id: 'welcome', kind: 'info', where: 'any',
    title: '歡迎來到無限深淵',
    lines: [
      '我是引路人。你的英雄會<b>自動戰鬥、自動撿寶</b>，你不需要一直點滑鼠。',
      '接下來約 <b>10～15 分鐘</b>，我帶你走一遍：出城作戰 → 穿裝備 → 學技能 → 強化 → 每日獎勵。',
      '每一步都會用<b>金色光圈與路線</b>告訴你去哪裡；想自己玩，隨時可以按「略過」。',
    ],
    ok: '好，開始吧',
  },
  {
    id: 'go_battle', kind: 'task', where: 'town',
    title: '先出城，去前線打幾隻怪',
    lines: [
      '戰鬥在城外的「前線」進行。走到<b>星門</b>，選「繼續作戰」就能出城。',
      '按下「帶我去星門」，英雄會<b>自動沿著路線走過去</b>。（也可以直接按 <b>G</b> 鍵出城）',
    ],
    target: [{ ui: '#btn-wp-exit-cur', label: '繼續作戰' }, { ui: '#btn-portal-battle', label: '出城戰鬥' }, { facility: 'open_waypoint', label: '星門' }],
    cta: '帶我去星門',
    done: (c) => c.scene === 'battle',
  },
  {
    id: 'kill', kind: 'task', where: 'battle',
    title: '擊殺 10 隻怪物',
    lines: [
      '英雄會自動鎖定怪物並施放技能，你只要看著就好。畫面下方是<b>技能列</b>（按 1、2、3 可以手動放技能）。',
      '怪物倒下會掉<b>金幣、經驗與裝備</b>。先打滿 10 隻。',
    ],
    done: (c, b) => (c.st.kills || 0) - b.kills >= 10,
    progress: (c, b) => ({ cur: Math.min(10, Math.max(0, (c.st.kills || 0) - b.kills)), goal: 10, unit: '隻' }),
  },
  {
    id: 'equip', kind: 'task', where: 'any',
    inHint: '點一件裝備，再按「穿戴」',
    title: '穿上你的第一件裝備',
    lines: ['裝備會自動進<b>背包</b>。打開背包（按 <b>B</b>），點一件裝備，再按「穿戴」。'],
    target: [{ ui: '[data-drawer="bag"]', label: '背包 [B]' }],
    hint: (c) => ((c.st.inventory || []).length > 0 ? '背包裡已經有裝備了，現在就穿上它！' : '還沒有掉落？繼續戰鬥一下，怪物掉的裝備會自動進背包。'),
    done: (c) => equippedCount(c.st) > 0,
  },
  {
    id: 'skill', kind: 'task', where: 'any',
    inHint: '點技能旁邊的「＋」把點數加上去',
    title: '把技能點用掉',
    lines: ['每次升級都會得到<b>技能點</b>。打開技能樹（按 <b>K</b>），點技能旁邊的「＋」，讓主力技能變強。'],
    target: [{ ui: '[data-drawer="tree"]', label: '技能樹 [K]' }],
    done: (c, b) => (c.st.skillPoints || 0) <= 0 || sum(c.st.skillTree) > b.tree,
  },
  {
    id: 'stage', kind: 'task', where: 'battle',
    title: '擊敗首領，通關第 1 關',
    lines: ['每一關的最後會出現<b>首領</b>。打倒它就能前進到下一關，掉落也更好。血量太低時，英雄會自動喝藥水。'],
    done: (c) => (c.st.maxStageReached || 1) >= 2,
    hint: (c) => `目前最高：第 ${c.st.maxStageReached || 1} 關`,
  },
  {
    id: 'next_stage', kind: 'task', where: 'any',
    inHint: '在地圖上點下一關，按「前往」',
    title: '用世界地圖選下一關',
    lines: ['<b>關卡不會自動前進</b>：打完會留在原地重複刷。想前進，打開<b>世界地圖</b>（按 <b>M</b>）選下一關。', '血量太低、連續死亡時，遊戲會自動退一關讓你刷裝備，變強後再用地圖回去。'],
    target: [{ ui: '#btn-world-map', label: '世界地圖 [M]' }],
    hint: (c) => `目前在第 ${c.st.stage || 1} 關，已解鎖到第 ${c.st.maxStageReached || 1} 關`,
    done: (c, b) => (c.st.stage || 1) > b.stageCur || (c.st.stage || 1) >= 2,
  },
  {
    id: 'back_town', kind: 'task', where: 'battle',
    title: '回到王都廣場',
    lines: ['戰利品要在城裡整理、強化。按 <b>G</b> 鍵就能一鍵回城（再按一次回前線）。'],
    target: [{ key: 'G', label: '按 G 回城' }],
    done: (c) => c.scene === 'town',
  },
  {
    id: 'forge', kind: 'task', where: 'town',
    inHint: '選「精煉強化」→ 點一件裝備 → 按強化',
    title: '去鍛造所強化裝備',
    lines: [
      '<b>黑曜鍛造所</b>可以用金幣與粉塵強化裝備（+1、+2…），強化越高，戰力越強。按「帶我去」，英雄會自動走到鍛造所。',
      '打開後選「精煉強化」，點一件裝備再按強化。（右上角 <b>U</b> 的「金幣屬性強化」也能永久加攻擊／生命，兩個都值得做。）',
    ],
    target: [{ facility: 'drawer_upgrade', label: '黑曜鍛造所' }, { ui: '[data-drawer="upgrade"]', label: '強化 [U]' }],
    cta: '帶我去鍛造所',
    done: (c, b) => sum(c.st.upgrades) > b.upgrades || ((c.st.playStats && c.st.playStats.enhanceTries) || 0) > b.enh,
  },
  {
    id: 'daily', kind: 'task', where: 'any',
    inHint: '切到「每日／每週」分頁，按金色的「領取」',
    title: '領取每日簽到',
    lines: ['每天上線都能領<b>簽到獎勵</b>，連續簽到還有額外里程碑。右上角的<b>獎盃</b>裡也有每日／每週任務。'],
    target: [{ ui: '#btn-open-ach-tower', label: '成就／每日 [J]' }],
    done: (c) => !c.login.canClaim,
  },
  {
    id: 'bounty', kind: 'task', where: 'town',
    inHint: '在視窗裡挑一張任務，按「接取」',
    title: '到懸賞公告碑接一張任務',
    lines: ['<b>懸賞公告碑</b>有各章的任務，完成能領額外獎勵。按「帶我去」自動走過去，接下一張。'],
    target: [{ facility: 'modal_bounty', label: '懸賞公告碑' }],
    cta: '帶我去懸賞碑',
    done: (c, b) => (c.st.acceptedQuests || []).length > b.accepted || (c.st.bountyProgress && Object.keys(c.st.bountyProgress.claimed || {}).length > 0),
  },
  {
    id: 'idle', kind: 'info', where: 'any',
    title: '關掉網頁，英雄還在打',
    lines: [
      '離線時英雄仍然會累積<b>經驗、金幣與掉落箱</b>（效率低於在線，上限可以用魂晶商店提高）。',
      '下次上線會跳出「離線收益」視窗，記得領取。每天回來簽到、做任務，變強最快。',
    ],
    ok: '了解',
  },
  {
    id: 'finish', kind: 'finish', where: 'any',
    title: '新手引導完成！',
    lines: [
      '你已經學會了遊戲的基本循環：<b>打怪 → 撿裝備 → 學技能 → 強化 → 每日獎勵</b>。',
      '之後螢幕上方的「<b>下一步</b>」會一直告訴你現在最值得做的事，點它就能自動前往。',
    ],
    ok: '領取完成獎勵',
  },
];

export const GUIDE_STEP_BY_ID = Object.fromEntries(GUIDE_STEPS.map((s) => [s.id, s]));
