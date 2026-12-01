// V360 每日簽到純邏輯測試（不開瀏覽器）：領取、連續、寬限、時鐘回調、里程碑、獎勵預算、存檔往返
// 用法：node tools/qa/login.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const lg = await import(`${R}/logic/loginReward.js${ver}`);
const LD = await import(`${R}/data/loginRewards.js${ver}`);
const QD = await import(`${R}/data/questPool.js${ver}`);
const achX = await import(`${R}/data/achievementsExtra.js${ver}`);
const cosD = await import(`${R}/data/cosmetics.js${ver}`);
const out = []; let fail = 0;
const ok = (m) => out.push('ok   ' + m);
const bad = (m) => { out.push('FAIL ' + m); fail++; };
const chk = (c, m, x = '') => (c ? ok(m) : bad(m + (x ? '：' + x : '')));
const rng = () => 0.5;
const day = (n, h = 12) => new Date(2026, 0, 1 + n, h, 0, 0).getTime();       // 本地時間：2026-01-01 + n 天
const mk = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; return s; };

// 1 第一次領取、同日不可重複
{
  const s = mk();
  const st0 = lg.loginStatus(s, day(0));
  chk(st0.canClaim && st0.day === 1 && st0.streakNow === 0 && st0.nextMilestone?.days === 3, '新帳號：可領第 1 天、連續 0、下個里程碑 3 天', JSON.stringify(st0));
  const r = lg.claimLogin(s, day(0), rng);
  chk(r.ok && r.day === 1 && r.streak === 1 && s.dust === 150 && r.gave.length === 1, '第 1 天：領粉塵 150、連續 1', JSON.stringify(r));
  const r2 = lg.claimLogin(s, day(0, 23), rng);
  chk(!r2.ok && r2.reason === 'claimed' && s.dust === 150, '同一天（含晚上 23 點）不可重複領', JSON.stringify(r2));
  chk(lg.loginClaimable(s, day(0, 20)) === 0 && lg.loginClaimable(s, day(1, 0)) === 1, '紅點：當天領完＝0，隔天 0 點＝1');
}

// 2 連續 7 天：第 3 天里程碑、第 7 天大禮＋里程碑
{
  const s = mk(); const log = [];
  for (let i = 0; i < 7; i++) log.push(lg.claimLogin(s, day(i), rng));
  chk(log.every((r) => r.ok) && log[6].day === 7 && log[6].streak === 7, '連續 7 天都領得到，第 7 天＝大禮、連續 7', JSON.stringify(log[6]));
  chk(log[2].milestones.length === 1 && log[2].milestones[0].days === 3, '第 3 天連續里程碑（粉塵 200）');
  chk(log[6].milestones.length === 1 && log[6].milestones[0].days === 7, '第 7 天連續里程碑（魂晶 3）');
  // 七天總魂晶：1+1+2+4 + 里程碑 3 = 11
  chk(s.soulCrystals === 11, `7 天累計魂晶 = 11（循環 8＋里程碑 3）`, String(s.soulCrystals));
  chk(s.playStats.login.best === 7 && s.playStats.login.total === 7, 'best／total 正確');
  const r8 = lg.claimLogin(s, day(7), rng);
  chk(r8.ok && r8.day === 1 && r8.streak === 8, '第 8 天回到循環第 1 天，連續繼續累積', JSON.stringify(r8));
}

// 3 漏簽：沒有寬限就重算；漏簽後循環照領取次數前進（不歸零）
{
  const s = mk();
  for (let i = 0; i < 3; i++) lg.claimLogin(s, day(i), rng);              // total 3、streak 3
  const stSkip = lg.loginStatus(s, day(4));                               // 漏了 day3，今天 day4（gap 2），total<7 沒有寬限
  chk(stSkip.canClaim && stSkip.streakNow === 0 && stSkip.broken && !stSkip.useGrace && stSkip.day === 4, '漏 1 天且寬限未累積：顯示連續 0，領取後會重算，今天仍是循環第 4 天', JSON.stringify(stSkip));
  const r = lg.claimLogin(s, day(4), rng);
  chk(r.ok && r.streak === 1 && r.broke && r.day === 4 && s.playStats.login.best === 3, '領取後連續重算為 1、best 保留 3、循環沒歸零', JSON.stringify(r));
  const s2 = mk();
  lg.claimLogin(s2, day(0), rng); lg.claimLogin(s2, day(10), rng);        // 漏很多天
  chk(s2.playStats.login.streak === 1 && s2.playStats.login.total === 2, '漏很多天：連續 1、累計領取照算');
}

// 4 寬限：累積 7 次領取後，漏剛好 1 天不斷；寬限用掉後要再累積 7 次
{
  const s = mk();
  for (let i = 0; i < 7; i++) lg.claimLogin(s, day(i), rng);              // total 7、streak 7、寬限就緒
  chk(lg.loginStatus(s, day(8)).graceReady, '累積 7 次領取後寬限就緒');
  const st = lg.loginStatus(s, day(8));                                   // 漏 day7，今天 day8
  chk(st.useGrace && st.streakNow === 7 && st.streakAfter === 8 && !st.broken, '漏 1 天：使用寬限，連續保持（顯示 7 → 領後 8）', JSON.stringify(st));
  const r = lg.claimLogin(s, day(8), rng);
  chk(r.ok && r.usedGrace && r.streak === 8 && !r.broke, '領取：連續 8、標示使用寬限');
  // 下一次再漏 1 天：寬限已用掉 → 重算
  const r2 = lg.claimLogin(s, day(10), rng);
  chk(r2.ok && !r2.usedGrace && r2.streak === 1 && r2.broke, '寬限用掉後再漏 1 天：連續重算為 1', JSON.stringify(r2));
}

// 5 系統時鐘往回調：不能重複領、狀態不變
{
  const s = mk();
  lg.claimLogin(s, day(5), rng);
  const before = JSON.stringify(s.playStats.login), dust = s.dust;
  const back = lg.claimLogin(s, day(3), rng);
  chk(!back.ok && back.reason === 'claimed' && JSON.stringify(s.playStats.login) === before && s.dust === dust, '時鐘往回調 2 天：不能領、存檔不變');
  chk(lg.loginClaimable(s, day(3)) === 0, '時鐘往回調：紅點不亮');
  const fwd = lg.claimLogin(s, day(6), rng);
  chk(fwd.ok, '回到正常日期後隔天仍可領');
}

// 6 里程碑：小的可重複、大的只領一次
{
  const s = mk();
  let t = 0; const got = {};
  const run = (n) => { for (let i = 0; i < n; i++) { const r = lg.claimLogin(s, day(t++), rng); for (const m of r.milestones) got[m.days] = (got[m.days] || 0) + 1; } };
  run(30);
  chk(got[3] === 1 && got[7] === 1 && got[14] === 1 && got[30] === 1, '連續 30 天：3／7／14／30 里程碑各發 1 次', JSON.stringify(got));
  t += 3; run(30);                                                         // 斷掉（漏 3 天）再連續 30 天
  chk(got[3] === 2 && got[7] === 2 && got[14] === 2 && got[30] === 1, '斷掉重來：小里程碑再領、30 天只領一次', JSON.stringify(got));
  chk(s.playStats.login.done['30'] === true && !s.playStats.login.done['7'], '只有 once 的里程碑會記錄');
}

// 7 獎勵預算：簽到魂晶（含里程碑）不得超過每日＋每週任務魂晶的 12%
{
  const questPerDay = QD.DAILY_SLOTS.length * QD.DAILY_REWARD.crystals + QD.DAILY_BONUS.crystals;
  const questPerWeek = QD.WEEKLY_SLOTS.length * QD.WEEKLY_REWARD.crystals + QD.WEEKLY_BONUS.crystals;
  for (const days of [30, 100, 365]) {
    const s = mk(); for (let i = 0; i < days; i++) lg.claimLogin(s, day(i), rng);
    const quest = questPerDay * days + questPerWeek * (days / 7);
    const ratio = s.soulCrystals / quest;
    chk(ratio <= LD.LOGIN_CRYSTAL_BUDGET_RATIO, `預算：連續 ${days} 天簽到魂晶 ${s.soulCrystals} 顆，佔任務魂晶 ${quest.toFixed(0)} 顆的 ${(ratio * 100).toFixed(1)}%（≤ ${LD.LOGIN_CRYSTAL_BUDGET_RATIO * 100}%）`);
  }
  const week = LD.LOGIN_CYCLE.reduce((a, r) => a + (r.crystals || 0), 0);
  chk(week === 8 && LD.LOGIN_CYCLE.length === 7, '七天循環共 7 格、魂晶 8 顆');
  chk(LD.LOGIN_CYCLE.every((r) => !('gold' in r)), '不發金幣（價值隨等級貶值）');
  const s = mk(); for (let i = 0; i < 365; i++) lg.claimLogin(s, day(i), rng);
  const bag = s.runes?.bag || {}; let runeN = 0; for (const n of Object.values(bag)) runeN += Number(n) || 0;
  chk(Number.isFinite(s.soulCrystals) && Number.isFinite(s.dust) && Number.isFinite(s.petEssence) && Number.isFinite(s.protectStones) && runeN > 0, '一年簽到後資源皆為有限值、有符文入袋', `rune=${runeN}`);
}

// 8 壞資料與存檔往返
{
  const d = lg.sanitizeLogin({ lastKey: '昨天', streak: -5, best: 'x', total: 1e12, graceAt: 99, done: { 30: true, 7: true, 999: true } });
  chk(d.lastKey === '' && d.streak === 0 && d.best === 0 && d.total === 100000 && d.graceAt <= d.total && d.done['30'] && !d.done['7'] && !d.done['999'], '壞資料清理：日期鍵、負數、非 once 里程碑與未知里程碑', JSON.stringify(d));
  chk(JSON.stringify(lg.sanitizeLogin(null)) === JSON.stringify({ lastKey: '', streak: 0, best: 0, total: 0, graceAt: -1, done: {} }), 'null → 預設值');
  const s = mk(); for (let i = 0; i < 9; i++) lg.claimLogin(s, day(i), rng);
  save.saveGame(s); const l = save.loadGame();
  chk(l.playStats.login.total === 9 && l.playStats.login.streak === 9 && l.playStats.login.lastKey === '2026-01-09', '存檔往返：簽到狀態保留', JSON.stringify(l.playStats.login));
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  const old = save.loadGame();
  chk(old.playStats.login && old.playStats.login.total === 0, '舊存檔（沒有簽到欄位）自動補預設');
}

// 9 成就與外觀掛鉤
{
  const ex = achX.buildExtraAchievements();
  const ids = new Set(ex.map((a) => a.id));
  chk(ids.has('x_login_total_0') && ids.has('x_login_streak_3'), '簽到成就已加入（累計與連續兩條）');
  const titles = ex.map((a) => a.reward.title).filter(Boolean);
  chk(new Set(titles).size === titles.length, '稱號不重複');
  for (const f of cosD.FRAMES.filter((x) => x.id.startsWith('frame_login'))) chk(ids.has(f.unlock.ach), `外框 ${f.id} 指向存在的成就 ${f.unlock.ach}`);
  const s = mk(); for (let i = 0; i < 30; i++) lg.claimLogin(s, day(i), rng);
  const a30 = ex.find((a) => a.id === 'x_login_streak_1');
  chk(a30.val(s) >= a30.goal, '連簽 30 天 → 成就條件達成');
}

console.log(out.join('\n'));
console.log(fail ? `失敗 ${fail} 項` : '全部通過');
process.exit(fail ? 1 : 0);
