// V392 S3：系統升階真實瀏覽器：事件會累計、達成後提示發光、點擊播放該幕並升階、存檔保留。用法：QA_FF=isekai node tools/qa/isekai_arc_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const seedOf = (id, cls = 'mage') => ({ classId: cls, nickname: 'Arc01', characterCreated: true, saveVersion: 3, level: 5, isekai: { awakening: { stage: 'awakened' }, gender: 'f', system: { id, tier: 0, seed: 1 }, scripts: { seen: { main_ch0_prologue: true, draw: true, main_isekai_lv02: true, main_isekai_lv04: true, main_isekai_lv06: true }, flags: {} } } });
  const arcOf = (p) => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { arc: s.isekai.arc, tier: s.isekai.system.tier, dust: s.dust, lv: s.level }; });
  const pill = (p) => p.evaluate(() => { const e = document.getElementById('isekai-arc-pill'); return e && !e.classList.contains('hidden') ? { text: e.innerText, ready: e.classList.contains('ready') } : null; });

  // 1) 暴擊核心：第 1 幕「暴擊命中 20 次」
  {
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf('crit_core'), startBattle: true, waitAfterStart: 3000 });
    let pl = await pill(p);
    ok(!!pl && /暴擊核心/.test(pl.text) && /第 1 幕/.test(pl.text), `左側出現系統進度卡：${pl && pl.text.replace(/\n/g, ' ')}`);
    await p.screenshot({ path: S + '/arc_01_pill.png' });
    const t0 = Date.now(); let a;
    while (Date.now() - t0 < 100000) { a = await arcOf(p); if (a.arc.ready) break; await p.waitForTimeout(2000); }
    ok(a.arc.ready === true, `真實戰鬥中暴擊累計達成（${JSON.stringify(a.arc.prog)}，花 ${Math.round((Date.now() - t0) / 1000)} 秒）`);
    await p.waitForTimeout(1600);
    pl = await pill(p);
    ok(!!pl && pl.ready && /系統有新反應/.test(pl.text), '提示卡發光：系統有新反應');
    await p.screenshot({ path: S + '/arc_02_ready.png' });
    await p.click('#isekai-arc-pill');
    await p.waitForSelector('#isekai-scene .is-text', { timeout: 5000 });
    const title = await p.evaluate(() => document.querySelector('#isekai-scene .is-sub')?.innerText || '');
    ok(/第一條致命裂縫/.test(title), `播放第 1 幕：${title}`);
    await p.screenshot({ path: S + '/arc_03_act.png' });
    for (let i = 0; i < 8; i++) { if (!(await p.$('#isekai-scene .is-skip'))) break; await p.click('#isekai-scene .is-skip'); await p.waitForTimeout(150); }
    await p.waitForTimeout(800);
    a = await arcOf(p);
    ok(a.arc.acts === 1 && a.tier === 1 && !a.arc.ready && a.dust >= 30, `升階：完成 1 幕、引擎階級 ${a.tier}、粉塵 ${a.dust}`);
    pl = await pill(p);
    ok(!!pl && /第 2 幕/.test(pl.text) && /需要 Lv\.12/.test(pl.text), `第 2 幕鎖定提示：${pl && pl.text.replace(/\n/g, ' ')}`);
    await p.screenshot({ path: S + '/arc_04_locked.png' });
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  // 2) 限額亡靈爐：召喚物擊殺的歸因與計數
  {
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf('undead_furnace'), startBattle: true, waitAfterStart: 3000 });
    const t0 = Date.now(); let a;
    while (Date.now() - t0 < 90000) { a = await arcOf(p); if ((a.arc.prog.g0t0 || 0) >= 1) break; await p.waitForTimeout(2000); }
    ok((a.arc.prog.g0t0 || 0) >= 1, `亡靈爐：召喚暗影隨從有計數（${JSON.stringify(a.arc.prog)}）`);
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, '亡靈爐：沒有頁面錯誤');
    await b.close();
  }
  // 3) 自律砲台廠：真實自動戰鬥中真的會架設砲台（站樁判定需涵蓋原地戰鬥的小幅移動）
  {
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf('auto_turret', 'warrior'), startBattle: true, waitAfterStart: 3000 });
    const t0 = Date.now(); let a;
    while (Date.now() - t0 < 100000) { a = await arcOf(p); if ((a.arc.prog.g0t0 || 0) >= 2) break; await p.waitForTimeout(2000); }
    ok((a.arc.prog.g0t0 || 0) >= 2, `砲台廠：自動戰鬥中架設砲台有計數（${JSON.stringify(a.arc.prog)}）`);
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, '砲台廠：沒有頁面錯誤');
    await b.close();
  }
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
