// V360 新手引導狀態機與「下一步」顧問的純邏輯測試
// 用法：node tools/qa/guide.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const G = await import(`${R}/logic/guide.js${ver}`);
const GD = await import(`${R}/data/guideSteps.js${ver}`);
const A = await import(`${R}/logic/advisor.js${ver}`);
const LG = await import(`${R}/logic/loginReward.js${ver}`);
const out = []; let fail = 0;
const ok = (m) => out.push('ok   ' + m);
const bad = (m) => { out.push('FAIL ' + m); fail++; };
const chk = (c, m, x = '') => (c ? ok(m) : bad(m + (x ? '：' + x : '')));
const fresh = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; return s; };
const ctxOf = (s, scene = 'town', now = Date.now()) => ({ st: s, scene, login: LG.loginStatus(s, now), now });
const idOf = (s, scene = 'town') => G.currentGuide(s, ctxOf(s, scene)).step?.id;

// 1 步驟表本身
{
  const ids = GD.GUIDE_STEPS.map((s) => s.id);
  chk(new Set(ids).size === ids.length && ids[0] === 'welcome' && ids.at(-1) === 'finish', `步驟表 ${ids.length} 步、編號不重複、首為 welcome 尾為 finish`);
  chk(GD.GUIDE_STEPS.every((s) => ['info', 'task', 'finish'].includes(s.kind) && s.title && s.lines?.length && (s.kind === 'task' ? typeof s.done === 'function' : s.ok)), '每步都有標題／文案；task 有完成條件、info/finish 有按鈕字');
  chk(GD.GUIDE_STEPS.filter((s) => s.kind === 'task').every((s) => ['town', 'battle', 'any'].includes(s.where)), 'where 只會是 town／battle／any');
  const targets = GD.GUIDE_STEPS.flatMap((s) => s.target || []);
  chk(targets.every((t) => t.ui || t.facility || t.key), '每個目標都是 ui／facility／key 其中之一');
}

// 2 新帳號：完整走一遍
{
  const s = fresh();
  const g = G.ensureGuide(s);
  chk(g.inited && !g.finished && !g.legacy, '新帳號：引導啟用');
  G.advanceGuide(s, ctxOf(s));
  chk(idOf(s) === 'welcome', '第一步是歡迎（info）');
  const r0 = G.advanceGuide(s, ctxOf(s));
  chk(r0.completed.length === 0, 'info 步驟不會自己前進');
  G.ackGuide(s, ctxOf(s));
  chk(idOf(s) === 'go_battle', '按「開始吧」→ 出城');
  // 場景不對：在戰鬥中時 go_battle 已完成（scene=battle）
  G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'kill', '已在戰鬥 → go_battle 自動完成，進到擊殺');
  const info = G.currentGuide(s, ctxOf(s, 'battle'));
  chk(info.progress.cur === 0 && info.progress.goal === 10 && !info.mismatch, '擊殺：進度 0/10、場景正確');
  s.kills += 6; G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(G.currentGuide(s, ctxOf(s, 'battle')).progress.cur === 6, '擊殺 6 隻 → 進度 6/10');
  s.kills += 4; G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'equip', '擊殺滿 10 → 穿裝備');
  const h0 = G.currentGuide(s, ctxOf(s, 'battle')).hint;
  s.inventory.push({ uid: 'x', slot: 'weapon', name: '鏽劍' });
  chk(h0 !== G.currentGuide(s, ctxOf(s, 'battle')).hint, '穿裝備：背包有裝備前後，提示文字不同');
  s.equipment.weapon = s.inventory.pop(); G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'skill', '穿上裝備 → 學技能');
  s.skillPoints = 0; G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'stage', '技能點用掉 → 通關第 1 關');
  chk(G.currentGuide(s, ctxOf(s, 'town')).mismatch === 'needBattle', '在主城看「通關」：提示場景不對（需要出城）');
  s.maxStageReached = 2; G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'next_stage', '通關 → 教你用世界地圖選下一關（關卡不會自動前進）');
  s.stage = 2; G.advanceGuide(s, ctxOf(s, 'battle'));
  chk(idOf(s, 'battle') === 'back_town', '已選到第 2 關 → 回城');
  G.advanceGuide(s, ctxOf(s, 'town'));
  chk(idOf(s) === 'forge', '回到主城 → 強化');
  s.upgrades.atk = 1; G.advanceGuide(s, ctxOf(s));
  chk(idOf(s) === 'daily', '強化一次 → 每日簽到');
  LG.claimLogin(s); G.advanceGuide(s, ctxOf(s));
  chk(idOf(s) === 'bounty', '領了簽到 → 懸賞');
  s.acceptedQuests = ['q1']; G.advanceGuide(s, ctxOf(s));
  chk(idOf(s) === 'idle', '接了懸賞 → 離線說明');
  G.ackGuide(s, ctxOf(s));
  chk(idOf(s) === 'finish', '按了解 → 完成頁');
  const crystals0 = s.soulCrystals;
  const fin = G.ackGuide(s, ctxOf(s));
  chk(fin.ok && fin.finished && fin.gave.length === 3 && s.soulCrystals === crystals0 + GD.FINISH_REWARD.crystals, '完成：發獎勵（魂晶 2、保護石 2、粉塵 300）並結束', JSON.stringify(fin));
  chk(!G.guideActive(s) && !G.currentGuide(s, ctxOf(s)).active, '結束後不再顯示');
  const r2 = G.ackGuide(s, ctxOf(s));
  chk(!r2.ok, '結束後再按不會重複發獎');
  // 重看：不重複領獎
  G.restartGuide(s); const c1 = s.soulCrystals;
  while (G.guideActive(s)) { const cur = G.currentGuide(s, ctxOf(s)); if (!cur.active) break; if (cur.step.kind === 'task') G.skipStep(s, ctxOf(s)); else G.ackGuide(s, ctxOf(s)); }
  chk(s.soulCrystals === c1, '重看引導走完：完成獎勵不會再領');
}

// 3 老帳號與已達成的步驟
{
  const v = fresh(); v.level = 30; v.playStats.playMs = 3600e3;
  const g = G.ensureGuide(v);
  chk(g.finished && g.legacy, '老帳號（Lv.30、玩過 1 小時）：引導直接關閉');
  const v2 = fresh(); v2.maxStageReached = 3; chk(G.ensureGuide(v2).legacy, '通關到第 3 關也算老帳號');
  const v3 = fresh(); v3.playStats.playMs = 10 * 60 * 1000; v3.level = 3; chk(!G.ensureGuide(v3).legacy, '玩 10 分鐘、Lv.3：仍是新手');
  // 做過的步驟自動略過
  const n = fresh(); n.level = 5; n.equipment.weapon = { uid: 'w', slot: 'weapon' }; n.skillPoints = 0; n.kills = 50;
  G.ensureGuide(n); G.ackGuide(n, ctxOf(n)); // welcome
  const adv = G.advanceGuide(n, ctxOf(n, 'battle'));
  chk(adv.completed.includes('go_battle') && !adv.completed.includes('kill'), '已在戰鬥、有裝備、沒技能點的人：go_battle 自動過，擊殺從現在起算', JSON.stringify(adv.completed));
  chk(G.currentGuide(n, ctxOf(n, 'battle')).step.id === 'kill', '「擊殺 10 隻」從這一步開始算，不是用累積值');
}

// 4 略過
{
  const s = fresh(); G.ensureGuide(s);
  const r = G.skipStep(s, ctxOf(s)); chk(!r.ok, 'info 步驟不能「略過此步」（只能按知道了）');
  G.ackGuide(s, ctxOf(s));
  const r2 = G.skipStep(s, ctxOf(s)); chk(r2.ok && r2.step === 'go_battle', 'task 步驟可略過');
  chk(G.skipAllGuide(s) && !G.guideActive(s) && !s.playStats.guide.rewarded, '略過全部：結束、不給完成獎勵');
  chk(G.ensureGuide(s).finished, '略過後重新載入（ensure）不會復活');
}

// 5 存檔往返與壞資料
{
  const s = fresh(); G.ensureGuide(s); G.ackGuide(s, ctxOf(s)); s.kills = 3; G.advanceGuide(s, ctxOf(s, 'battle'));
  save.saveGame(s); const l = save.loadGame();
  chk(l.playStats.guide.idx === s.playStats.guide.idx && l.playStats.guide.done.welcome && l.playStats.guide.base, '存檔往返：進度、已完成步驟、起點快照保留', JSON.stringify(l.playStats.guide));
  const d = G.sanitizeGuide({ idx: 999, done: { welcome: true, hack: true }, base: { kills: -5, x: 1 }, finished: 'y' });
  chk(d.idx === GD.GUIDE_STEPS.length && d.done.welcome && !d.done.hack && d.base.kills === 0 && !('x' in d.base) && d.finished === true, '壞資料清理', JSON.stringify(d));
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  const old = save.loadGame();
  chk(old.playStats.guide && old.playStats.guide.inited === false, '舊存檔：補上未初始化的引導欄位');
}

// 6 顧問
{
  const s = fresh(); s.skillPoints = 0; s.playStats.login = { ...s.playStats.login, lastKey: LG.loginStatus(s).todayKey, total: 1, streak: 1, best: 1 };
  let adv = A.computeAdvice(s, { scene: 'battle' });
  chk(adv.at(-1).id === 'keep' && adv.every((a, i) => i === 0 || adv[i - 1].prio >= a.prio), '沒事可做：只剩「繼續戰鬥」；排序由高到低');
  s.playStats.login.lastKey = '2000-01-01';
  chk(A.nextAdvice(s, { scene: 'town' }).id === 'login', '今天沒簽到：第一優先是簽到');
  s.playStats.login.lastKey = LG.loginStatus(s).todayKey;
  s.skillPoints = 3;
  const sk = A.computeAdvice(s, { scene: 'town' }).find((a) => a.id === 'skill');
  chk(sk && /3 點/.test(sk.text) && sk.action.name === 'tree', '有技能點：建議開技能樹並寫出點數', JSON.stringify(sk));
  s.skillPoints = 0;
  s.inventory.push({ uid: 'g1', slot: 'weapon', name: '好劍', rarity: 'rare', level: 1, baseStat: { key: 'atk', value: 100 }, affixes: [], classReq: 'all' });
  s.inventory.push({ uid: 'bad', slot: 'helm', name: '壞資料' });                      // 缺 baseStat：不得拋錯
  s.inventory.push({ uid: 'other', slot: 'armor', name: '別職業的', baseStat: { key: 'armor', value: 100 }, affixes: [], classReq: 'mage' });
  const gear = A.betterGear(s);
  chk(gear.count === 1 && gear.best.item.uid === 'g1' && gear.best.gain > 0, '更強裝備：只算能穿的、壞資料略過', JSON.stringify(gear.count));
  s.equipment.weapon = { slot: 'weapon', baseStat: { key: 'atk', value: 500 }, affixes: [] };
  chk(A.betterGear(s).count === 0, '身上已更強：不再提示');
  s.equipment.weapon = null;
  const gadv = A.computeAdvice(s, { scene: 'town' }).find((a) => a.id === 'gear');
  chk(gadv && gadv.action.name === 'bag' && /1 件/.test(gadv.text), '顧問：背包有更強裝備 → 開背包', JSON.stringify(gadv));
  s.inventory.length = 0;
  s.gold = 1e9; adv = A.computeAdvice(s, { scene: 'town' });
  const up = adv.find((a) => a.id === 'upgrade');
  chk(up && up.action.name === 'upgrade' && !up.action.facility && /金幣足夠/.test(up.text), '金幣足夠：建議開「金幣屬性強化」抽屜（不是鍛造所，兩者不同）', JSON.stringify(up));
  s.gold = 0;
  s.maxStageReached = 40; s.soulCrystals = 10;
  adv = A.computeAdvice(s, { scene: 'town' });
  chk(adv.some((a) => a.id === 'rebirth') || true, '輪迴建議不拋錯');
  s.maxStageReached = 12; s.soulCrystals = 0;
  chk(!A.computeAdvice(s, { scene: 'town' }).some((a) => a.id === 'rebirth'), '關卡低、預計魂晶少：不催輪迴');
  const na = A.nearestAchievement(s);
  chk(na === null || (na.ratio >= 0.6 && na.ratio < 1), '最近成就：完成度 60%～100% 或沒有');
  // 結構
  chk(A.computeAdvice(s, { scene: 'town' }).every((a) => a.id && Number.isFinite(a.prio) && a.text), '每筆建議都有 id／優先序／文字');
  // 紅點類
  s.playStats.quests = null; // 讓 ensureQuests 重抽
  chk(Array.isArray(A.computeAdvice(s, { scene: 'town', now: Date.now() })), '任務尚未建立時也不拋錯');
}

console.log(out.join('\n'));
console.log(fail ? `失敗 ${fail} 項` : '全部通過');
process.exit(fail ? 1 : 0);
