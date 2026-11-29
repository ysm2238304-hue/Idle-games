// V329 遊玩統計：戰鬥 40 秒後 playStats 的遊玩時間、總金幣、總經驗、掉落、首領擊殺都有累計，
// 存檔寫入 saveVersion／playStats，舊檔（無 playStats）開啟後會補齊。用法：node tools/qa/playstats.js <S> <BASE> <seed.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  delete seed.playStats; delete seed.saveVersion;     // 模擬舊檔：沒有版本與統計
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 31, level: 60 }, startBattle: true });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const get = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { v: s.saveVersion, ps: s.playStats, kills: s.kills, saved: JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || '{}') }; });
  const a = await get();
  rec('舊檔開啟後補齊 saveVersion 與 playStats', a.v === 1 && a.ps && a.ps.drops && typeof a.ps.firstPlayedAt === 'number', JSON.stringify({ v: a.v, keys: a.ps && Object.keys(a.ps) }));
  await p.waitForTimeout(40000);
  const c = await get();
  rec('遊玩時間累計（約 40 秒以上）', c.ps.playMs - a.ps.playMs >= 30000, `增加 ${c.ps.playMs - a.ps.playMs} ms`);
  rec('擊殺後總金幣與總經驗累計', c.ps.totalGold > a.ps.totalGold && c.ps.totalExp > a.ps.totalExp, `金幣 ${a.ps.totalGold}→${c.ps.totalGold} 經驗 ${a.ps.totalExp}→${c.ps.totalExp}`);
  const dropSum = Object.values(c.ps.drops).reduce((x, y) => x + y, 0);
  rec('有掉落被記錄', dropSum > 0, JSON.stringify(c.ps.drops));
  rec('統計欄位皆為有限非負數', [c.ps.playMs, c.ps.offlineMs, c.ps.bossKills, c.ps.bossesSinceMythic, c.ps.totalGold, c.ps.totalExp, ...Object.values(c.ps.drops)].every((x) => Number.isFinite(x) && x >= 0));
  rec('本機存檔含 saveVersion 與 playStats', c.saved.saveVersion === 1 && c.saved.playStats && c.saved.playStats.playMs > 0, JSON.stringify({ v: c.saved.saveVersion, pm: c.saved.playStats && c.saved.playStats.playMs }));
  rec('全程無錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}`);
  await b.close();
})();
