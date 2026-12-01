// V368 劇情美術真實瀏覽器測試：章節標題卡（第 2 章開場）、揭露圖（第 2 章首領揭露對白）、專屬立繪（奧倫）、日誌裡的印章／圖示／地圖／碎片圖都載入成功，
// 標題卡只播一次，沒有圖的章節（序章、第 1 章）直接進對白。用法：node tools/qa/story_ui4.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const seed = { classId: 'warrior', nickname: '測試勇者', characterCreated: true,
    playStats: { login: { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} }, guide: { inited: true, finished: true, legacy: false, rewarded: true, idx: 13 } } };
  const { b, p, errs } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const q = (id, qid) => p.evaluate(([id, qid]) => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; s.inited = true; s.queue.push({ id, q: qid }); }, [id, qid]);
  const wait = async (fn, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await p.evaluate(fn); if (r) return r; await p.waitForTimeout(250); } return null; };
  const card = () => p.evaluate(() => { const c = document.getElementById('story-card'); if (!c) return null; const i = c.querySelector('img'); return { w: i.naturalWidth, t: c.querySelector('.sc-t')?.textContent }; });
  const dlgTxt = () => p.evaluate(() => { const e = document.getElementById('story-dialog'); return e && !e.classList.contains('hidden') ? { who: e.querySelector('.sd-who')?.textContent, pic: e.querySelector('.sd-pic .p')?.getAttribute('style') || '' } : null; });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); const s = g.playStats.story; s.inited = true; s.queue = []; window.__IDLE_STORY__.close(); });
  // 序章與第 1 章：有標題卡
  await q('d_m0_1_d', 'm0_1'); await wait(() => { const c = document.getElementById('story-card'); return c && c.querySelector('img').naturalWidth > 0 ? 1 : 0; }, 6000);
  const c0 = await card(); check('序章開場：標題卡「序章」', c0 && /序章/.test(c0.t || '') && c0.w > 0, JSON.stringify(c0));
  await p.keyboard.press('Space'); await p.waitForTimeout(1000);
  check('序章：引路人專屬立繪', await p.evaluate(() => /herald\.webp/.test(document.querySelector('#story-dialog .sd-pic .p')?.getAttribute('style') || '')));
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  await q('d_m1_1_s', 'm1_1'); await wait(() => !!document.getElementById('story-card'), 6000);
  const c1 = await card(); check('第 1 章開場：標題卡「第 1 章」', c1 && /第 1 章/.test(c1.t || ''), JSON.stringify(c1));
  await p.keyboard.press('Space'); await p.waitForTimeout(1000);
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  await q('d_m1_4_d', 'm1_4'); const r1 = await wait(() => { const r = document.getElementById('story-reveal'); return r && r.querySelector('img').naturalWidth > 0 ? 1 : 0; }, 6000);
  check('第 1 章督軍揭露圖載入', !!r1);
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  // 第 2 章開場：標題卡
  await q('d_m2_1_s', 'm2_1');
  const c = await wait(() => { const c = document.getElementById('story-card'); return c && c.querySelector('img').naturalWidth > 0 ? 1 : 0; }, 6000);
  const ci = await card();
  check('第 2 章開場：全螢幕標題卡出現且圖載入', c && ci && ci.w > 0, JSON.stringify(ci));
  check('標題卡文字：章名與副題', ci && /第 2 章/.test(ci.t || ''), JSON.stringify(ci));
  check('標題卡期間對白框還沒出現', !(await dlgTxt()));
  await p.screenshot({ path: S + '/story4_card.png' });
  await p.keyboard.press('Space'); await p.waitForTimeout(1200);
  check('按空白鍵：標題卡關閉並進入對白', !(await card()) && !!(await dlgTxt()));
  await p.screenshot({ path: S + '/story4_dialog.png' });
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  await q('d_m2_1_s', 'm2_1'); await p.waitForTimeout(1800);
  check('標題卡只播一次（第二次直接進對白）', !(await card()) && !!(await dlgTxt()));
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  // 揭露圖
  await q('d_m2_4_d', 'm2_4');
  const rv = await wait(() => { const r = document.getElementById('story-reveal'); return r && r.querySelector('img').naturalWidth > 0 ? 1 : 0; }, 6000);
  check('第 2 章首領揭露對白：揭露圖在背景載入', !!rv);
  await p.screenshot({ path: S + '/story4_reveal.png' });
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  await p.waitForTimeout(500);
  check('對白結束後揭露圖移除', await p.evaluate(() => !document.getElementById('story-reveal')));
  // 專屬立繪（奧倫）
  await q('d_m8_1_s', 'm8_1'); await wait(() => !!document.getElementById('story-card'), 5000); await p.keyboard.press('Space'); await p.waitForTimeout(1200);
  const dl = await dlgTxt();
  check('奧倫對白：使用專屬立繪 oren.webp', dl && /oren\.webp/.test(dl.pic), JSON.stringify(dl));
  await p.screenshot({ path: S + '/story4_portrait.png' });
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  // 日誌：圖載入
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; s.lore.frag_ch1_a = 1; s.lore.frag_ch2_b = 1; });
  await p.evaluate(() => window.__IDLE_STORY__.openJournal()); await p.waitForTimeout(1500);
  const j = await p.evaluate(() => { const imgs = [...document.querySelectorAll('#story-journal img')]; return { n: imgs.length, ok: imgs.filter((i) => i.naturalWidth > 0).length, fr: document.querySelectorAll('#story-journal .fr').length, bg: getComputedStyle(document.querySelector('#story-journal .sj')).backgroundImage.includes('journal_bg') }; });
  check('日誌：印章／圖示／碎片圖全部載入', j.n >= 12 && j.ok === j.n, JSON.stringify(j));
  check('日誌：碎片插圖與背景', j.fr === 2 && j.bg, JSON.stringify(j));
  await p.screenshot({ path: S + '/story4_journal.png' });
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
})();
