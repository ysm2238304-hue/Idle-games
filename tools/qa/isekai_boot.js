// V381 M0b：旗標開啟＋無職階段進入戰鬥 40 秒：無錯誤、數值為無職版本、殺得到怪。用法：QA_FF=isekai node tools/qa/isekai_boot.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  const seed = { classId: 'warrior', nickname: 'Novice01', characterCreated: true, saveVersion: 3, isekai: { awakening: { stage: 'novice' }, gender: 'f' } };
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 6000 });
  const snap = () => p.evaluate(() => { const B = window.__IDLE_ARPG_BRIDGE__; const s = B.getState(); const t = B.getStats(); return { stage: s.isekai.awakening.stage, hp: Math.round(t.maxHp), atk: Math.round(t.atk), kills: s.kills || 0, cls: s.classId }; });
  const a = await snap(); await p.waitForTimeout(40000); const c = await snap();
  const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  ok(a.stage === 'novice' && a.cls === 'warrior', `旗標開啟：stage=novice（${JSON.stringify(a)}）`);
  ok(a.hp > 0 && a.hp < 250, `無職版最大生命 ${a.hp}（遠低於戰士 283）`);
  ok(c.kills > a.kills, `40 秒擊殺增加 ${a.kills} → ${c.kills}`);
  ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? ' ' + JSON.stringify(bad.slice(0, 3)) : ''));
  await b.close(); process.exit(fail ? 1 : 0);
})();
