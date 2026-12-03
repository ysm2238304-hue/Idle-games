// V381 E3：瀏覽器端——存檔版本比程式新時顯示唯讀橫幅，且不覆寫本機存檔。用法：node tools/qa/isekai_readonly.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  const seed = { classId: 'warrior', nickname: 'Future01', characterCreated: true, saveVersion: 99, level: 77, futureField: { a: 1 } };
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: false, waitAfterStart: 6000 });
  await p.waitForTimeout(8000);
  const r = await p.evaluate(() => { const raw = JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || '{}'); return { banner: !!document.getElementById('save-readonly-banner'), ver: raw.saveVersion, lv: raw.level, ff: raw.futureField, nick: raw.nickname }; });
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  ok(r.banner, '顯示存檔唯讀橫幅');
  ok(r.ver === 99 && r.lv === 77 && r.ff && r.ff.a === 1, '本機存檔未被覆寫（版本 99、等級 77、未知欄位保留）：' + JSON.stringify(r));
  const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
  ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? JSON.stringify(bad.slice(0, 2)) : ''));
  await b.close(); process.exit(fail ? 1 : 0);
})();
