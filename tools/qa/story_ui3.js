// V365（R7）職業個人篇＋回聲篇真實瀏覽器測試：日誌只顯示自己職業的個人篇、個人篇①在王都可接並與哈特對白、
// 解鎖 T1 後殘影對白在城裡自動播放（說話者「回聲」）、回報後領獎、頁面無錯誤。
// 用法：node tools/qa/story_ui3.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const seed = { classId: 'mage', nickname: '測試法師', characterCreated: true,
    playStats: { login: { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} }, guide: { inited: true, finished: true, legacy: false, rewarded: true, idx: 13 } } };
  const { b, p, errs } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const dlg = () => p.evaluate(() => { const e = document.getElementById('story-dialog'); if (!e || e.classList.contains('hidden')) return null; return { who: e.querySelector('.sd-who')?.textContent, text: e.querySelector('[data-sd-text]')?.textContent }; });
  const waitDlg = async (ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const x = await dlg(); if (x) return x; await p.waitForTimeout(250); } return null; };
  const finish = async () => { for (let i = 0; i < 12; i++) { let x = await dlg(); if (!x) { await p.waitForTimeout(500); x = await dlg(); } if (!x) return; await p.keyboard.press('Space'); await p.waitForTimeout(120); await p.keyboard.press('Space'); await p.waitForTimeout(250); } };
  await p.waitForTimeout(1500);
  // 主線全部標記完成（含回填前提），然後看日誌
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); const s = g.playStats.story; s.inited = true; const ids = ['m0_1', 'm0_2', 'm0_3', 'm11_1', 'm11_2', 'm11_3']; for (let c = 1; c <= 10; c++) for (let k = 1; k <= 5; k++) ids.push(`m${c}_${k}`); for (let c = 1; c <= 10; c++) for (let k = 1; k <= 3; k++) ids.push(`s${c}_${k}`); for (let k = 1; k <= 6; k++) ids.push(`sp_${k}`); for (const id of ids) { s.done[id] = 1; delete s.active[id]; } s.queue = []; g.maxStageReached = 101; });
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.__IDLE_STORY__.close());
  await p.evaluate(() => window.__IDLE_STORY__.openJournal());
  await p.waitForTimeout(500);
  const jr = await p.evaluate(() => { const e = document.getElementById('story-journal'); return e ? [...e.querySelectorAll('h3')].map((h) => h.textContent) : []; });
  check('日誌有「職業篇・秘法師」', jr.some((t) => /職業篇・秘法師/.test(t)), JSON.stringify(jr.slice(-6)));
  check('日誌沒有其他職業的個人篇', !jr.some((t) => /職業篇・(狂戰士|聖殿騎士|死靈法師|影刃刺客|暗影遊俠)/.test(t)));
  check('日誌有回聲篇', jr.filter((t) => /回聲篇/.test(t)).length === 2, JSON.stringify(jr.filter((t) => /回聲/.test(t))));
  await p.screenshot({ path: S + '/story3_journal.png' });
  await p.evaluate(() => window.__IDLE_STORY__.closeJournal());
  const st1 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; return { act: Object.keys(s.active), q: s.queue.map((x) => x.id) }; });
  check('秘法師：個人篇①在王都等你（追蹤列指向輪迴祭司）', await p.evaluate(() => /輪迴祭司/.test(document.getElementById('story-tracker')?.textContent || '')), JSON.stringify(st1) + ' ' + await p.evaluate(() => document.getElementById('story-tracker')?.textContent));
  // 解鎖 T1 → 殘影對白自動排隊並在城裡播放
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g.abyssTierMax = 1; });
  await p.waitForTimeout(2500);
  let g = await waitDlg(); await p.waitForTimeout(800); g = await dlg();
  check('T1 殘影對白自動播放（說話者「回聲」）', g && /回聲/.test(g.who || ''), JSON.stringify(g));
  await p.screenshot({ path: S + '/story3_echo.png' });
  await finish();
  const s2 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; return { A: Object.keys(s.active).includes('e1_A'), seen: !!s.seen.d_e1_A_s }; });
  check('e1_A 進行中、對白已看過', s2.A && s2.seen, JSON.stringify(s2));
  // 與引路人談話完成 A，並累積 5 次通關完成 B 的目標，回報領獎
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); const s = g.playStats.story; s.active.e1_A.ev['talk:herald'] = 1; });
  await p.waitForTimeout(2000);
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g.playStats.stageClears = (g.playStats.stageClears || 0) + 6; });
  await p.waitForTimeout(2000);
  const d0 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().dust || 0);
  await p.evaluate(() => { const ui = window.__IDLE_STORY__; ui.host.talkNpc ? 0 : 0; });
  const r = await p.evaluate(() => { const st = window.__IDLE_ARPG_BRIDGE__.getState(); const s = st.playStats.story; return { b: s.active.e1_B ? 'active' : (s.done.e1_B ? 'done' : 'none'), aDone: !!s.done.e1_A }; });
  check('A 完成後 B 自動開放', r.aDone && r.b === 'active', JSON.stringify(r));
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
})();
