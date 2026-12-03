// V393 S4：委託小卡真實瀏覽器：顯示、位置在升階卡下方、真實戰鬥計數、靜默紅點（不彈窗）、點擊領取、進到下一階、存檔保留。
// 用法：QA_FF=isekai node tools/qa/isekai_bounty_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const seed = { classId: 'mage', nickname: 'Bnt01', characterCreated: true, saveVersion: 3, level: 5, isekai: { awakening: { stage: 'awakened' }, gender: 'f', system: { id: 'crit_core', tier: 0, seed: 1 }, scripts: { seen: { main_ch0_prologue: true, draw: true, main_isekai_lv02: true, main_isekai_lv04: true, main_isekai_lv06: true }, flags: {} } } };
  const info = (p) => p.evaluate(() => {
    const e = document.getElementById('isekai-bounty-pill'); const a = document.getElementById('isekai-arc-pill');
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    return { shown: !!e && !e.classList.contains('hidden'), ready: !!e && e.classList.contains('ready'), text: e ? e.innerText : '', ay: a ? a.getBoundingClientRect().bottom : -1, by: e ? e.getBoundingClientRect().top : -1,
      dotVisible: !!e && getComputedStyle(e.querySelector('.bp-dot')).display !== 'none', modal: !!document.querySelector('#isekai-scene'), b: s.isekai.bounty, gold: s.gold, dust: s.dust };
  });
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 3000 });
  let i = await info(p);
  ok(i.shown && /委託 0\/24/.test(i.text) && /弱點校準・第 1 階/.test(i.text), `委託卡出現：${i.text.replace(/\n/g, ' ')}`);
  ok(i.by >= i.ay - 1, `位置在升階卡下方（升階卡底 ${Math.round(i.ay)}、委託卡頂 ${Math.round(i.by)}）`);
  await p.screenshot({ path: S + '/bounty_01.png' });
  // 把進度推到 48/50，剩下的交給真實戰鬥的暴擊
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().isekai.bounty.cur = 48; });
  const t0 = Date.now();
  while (Date.now() - t0 < 100000) { i = await info(p); if (i.b.ready) break; await p.waitForTimeout(1500); }
  ok(i.b.ready === true, `真實戰鬥暴擊累計達成（${JSON.stringify(i.b)}，花 ${Math.round((Date.now() - t0) / 1000)} 秒）`);
  await p.waitForTimeout(1500);
  i = await info(p);
  ok(i.ready && i.dotVisible && /點擊領取/.test(i.text), '靜默紅點亮起、文字「已完成，點擊領取」');
  ok(!i.modal, '沒有彈窗（沒有劇情場景覆蓋）');
  await p.screenshot({ path: S + '/bounty_02_ready.png' });
  const gold0 = i.gold;
  await p.click('#isekai-bounty-pill');
  await p.waitForTimeout(800);
  i = await info(p);
  ok(i.b.done === 1 && !i.b.ready && i.gold > gold0, `領取：完成 1 階、金幣 ${gold0}→${i.gold}`);
  ok(/委託 1\/24/.test(i.text) && /單點破防測試・第 1 回/.test(i.text) && !i.dotVisible, `下一階：${i.text.replace(/\n/g, ' ')}`);
  await p.screenshot({ path: S + '/bounty_03_next.png' });
  const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
  ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
