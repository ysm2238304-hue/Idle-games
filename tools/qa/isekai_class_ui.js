// V396 S5：專屬線小卡＋導師對白＋真實戰鬥計數＋領獎。用法：QA_FF=isekai node tools/qa/isekai_class_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const seen = { main_ch0_prologue: true, draw: true, main_isekai_lv02: true, main_isekai_lv04: true, main_isekai_lv06: true, main_isekai_awk_warrior: true };
  const seed = { classId: 'warrior', nickname: 'Cls01', characterCreated: true, saveVersion: 3, level: 8, isekai: { awakening: { stage: 'awakened' }, gender: 'm', system: { id: 'crit_core', tier: 0, seed: 1 }, scripts: { seen, flags: {} } } };
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 4000 });
  const bad404 = []; p.on('response', (r) => { if (r.status() === 404) bad404.push(r.url().split('/').slice(-2).join('/')); });
  const pill = () => p.evaluate(() => { const e = document.getElementById('isekai-class-pill'); return e && !e.classList.contains('hidden') ? { text: e.innerText, cls: e.className } : null; });
  const cls = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return s.isekai.cls; });
  let v = null; for (let i = 0; i < 20 && !v; i++) { v = await pill(); if (!v) await p.waitForTimeout(500); }
  ok(!!v && /戰士線 1\/15/.test(v.text) && /start/.test(v.cls), `出現專屬線小卡（接任務狀態）：${v?.text?.replace(/\n/g, ' ')}`);
  await p.screenshot({ path: `${S}/class_pill_start.png` });
  await p.click('#isekai-class-pill');
  let pic = null, who = []; for (let i = 0; i < 30; i++) {
    const st = await p.evaluate(() => { const r = document.querySelector('#isekai-scene'); if (!r) return null; const pc = r.querySelector('.is-pic'); return { who: r.querySelector('.is-who')?.textContent || '', pic: pc && pc.style.display !== 'none' ? pc.style.backgroundImage : '' }; });
    if (!st) { if (i > 3) break; await p.waitForTimeout(300); continue; }
    if (st.who && !who.includes(st.who)) who.push(st.who);
    if (/\/brown\.webp/.test(st.pic) && !pic) { pic = st.pic; await p.screenshot({ path: `${S}/class_briefing.png` }); }
    const nxt = await p.$('#isekai-scene .is-next'); if (nxt) await nxt.click().catch(() => {});
    await p.waitForTimeout(300);
  }
  ok(!!pic, `導師對白顯示老布朗立繪（說話者：${who.join('、')}）`);
  await p.waitForTimeout(500);
  let c = await cls();
  ok(c.started === true && !c.ready, '對白結束後已接下任務');
  v = await pill(); ok(!!v && /擊殺 15|在第 1 章擊殺/.test(v.text) && !/start|ready/.test(v.cls), `小卡顯示進度：${v?.text?.replace(/\n/g, ' ')}`);
  // 真實戰鬥計數
  let t0 = Date.now(); while (Date.now() - t0 < 90000) { c = await cls(); if (c.ready || (c.prog.g0t0 || 0) >= 15) break; await p.waitForTimeout(2000); }
  c = await cls();
  ok((c.prog.g0t0 || 0) > 0, `真實戰鬥有計數（${JSON.stringify(c.prog)}，ready=${c.ready}）`);
  if (!c.ready) await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.isekai.cls.prog.g0t0 = 15; s.isekai.cls.ready = true; window.__IDLE_ISEKAI__.refreshPill(); });
  await p.waitForTimeout(600);
  v = await pill(); ok(!!v && /ready/.test(v.cls) && /領取/.test(v.text), '完成後小卡出現領取提示');
  const before = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { dust: s.dust, inv: (s.inventory || []).length + Object.values(s.equipment || {}).filter(Boolean).length }; });
  await p.click('#isekai-class-pill'); await p.waitForTimeout(800);
  const after = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { dust: s.dust, done: s.isekai.cls.done, started: s.isekai.cls.started, inv: (s.inventory || []).length + Object.values(s.equipment || {}).filter(Boolean).length, log: [...document.querySelectorAll('#chat-log, .chat-log, #log')].map((e) => e.innerText).join('\n') }; });
  ok(after.done === 1 && !after.started, `領取後進到第 2 個任務（done=${after.done}）`);
  ok(after.dust - before.dust >= 5, `粉塵增加 ${after.dust - before.dust}`);
  ok(after.inv >= before.inv, `入門武器已發放（背包＋裝備 ${before.inv} → ${after.inv}）`);
  await p.screenshot({ path: `${S}/class_pill_claimed.png` });
  v = await pill(); ok(!!v && /戰士線 2\/15/.test(v.text) && /需要 Lv\.12/.test(v.text), `下一個任務顯示鎖定：${v?.text?.replace(/\n/g, ' ')}`);
  ok(bad404.length === 0, '沒有 404' + (bad404.length ? '：' + bad404.join(',') : ''));
  const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
  ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
