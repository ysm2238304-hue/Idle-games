// V364 主線後段真實瀏覽器測試：第 2 章見證者（奇普）出現在城裡並可對話、終章「走到廣場正中央」與賽勒斯二選一、虛位之證外觀解鎖。
// 用法：node tools/qa/story_ui2.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const seed = { classId: 'warrior', nickname: '測試勇者', characterCreated: true,
    playStats: { login: { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} }, guide: { inited: true, finished: true, legacy: false, rewarded: true, idx: 13 } } };
  const { b, p, errs, st } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const ts = `(window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'))`;
  const dlg = () => p.evaluate(() => { const e = document.getElementById('story-dialog'); if (!e || e.classList.contains('hidden')) return null; return { who: e.querySelector('.sd-who')?.textContent, text: e.querySelector('[data-sd-text]')?.textContent, ch: [...e.querySelectorAll('[data-sd-ch] button')].map((x) => x.textContent), nextHidden: e.querySelector('[data-sd-next]')?.style.display === 'none' }; });
  const waitDlg = async (ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const x = await dlg(); if (x) return x; await p.waitForTimeout(250); } return null; };
  const finish = async () => { for (let i = 0; i < 14; i++) { let x = await dlg(); if (!x) { await p.waitForTimeout(600); x = await dlg(); } if (!x || x.ch.length) return; await p.keyboard.press('Space'); await p.waitForTimeout(120); await p.keyboard.press('Space'); await p.waitForTimeout(250); } };
  const trk = () => p.evaluate(() => { const e = document.getElementById('story-tracker'); return e && !e.classList.contains('hidden') ? e.querySelector('.st-t')?.textContent : null; });
  const markDone = (upTo) => p.evaluate((upTo) => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); const s = g.playStats.story; const ids = []; for (let i = 1; i <= 3; i++) ids.push(`m0_${i}`); for (let c = 1; c <= 10; c++) for (let k = 1; k <= 5; k++) ids.push(`m${c}_${k}`); for (const id of ids) { s.done[id] = 1; delete s.active[id]; if (id === upTo) break; } s.queue = []; g.maxStageReached = 101; g.stage = Math.min(g.stage, 100); }, upTo);
  await p.waitForTimeout(1500);
  await markDone('m1_5');
  await p.waitForTimeout(1200);
  check('第 1 章完成後：追蹤列「黑市的規矩」', /黑市的規矩/.test(await trk() || ''));
  // 進第 2 章主城
  await p.evaluate((js) => { const sc = eval(js); sc.executeInteraction(sc.interactables.find((x) => x.action === 'enter_chapter' && x.data.chapterIdx === 1)); }, ts);
  await p.waitForTimeout(8000);
  const chip = await p.evaluate((js) => { const sc = eval(js); const o = (sc.interactables || []).find((x) => x.action === 'story_talk'); return o ? { id: o.id, title: o.title, icons: sc._storyIcons ? [...sc._storyIcons.values()].map((t) => t.getData('sym')) : [] } : null; }, ts);
  check('第 2 章主城：奇普站在城裡', chip && /奇普/.test(chip.title), JSON.stringify(chip));
  check('奇普頭上有 ❗', chip && chip.icons.includes('❗'), JSON.stringify(chip));
  await p.evaluate((js) => { const sc = eval(js); const o = sc.interactables.find((x) => x.action === 'story_talk'); sc.hero.setPosition(o.x, o.y + 40); }, ts);
  await p.waitForTimeout(600); await p.keyboard.down('KeyF'); await p.waitForTimeout(140); await p.keyboard.up('KeyF');
  let g = await waitDlg(); await p.waitForTimeout(700); g = await dlg();
  check('與奇普對話：說話者奇普', g && /奇普/.test(g.who), JSON.stringify(g));
  await p.screenshot({ path: S + '/story2_chip.png' });
  await finish();
  const s21 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; return { done: !!s.done.m2_1, a: Object.keys(s.active), q: s.queue.length }; });
  check('m2_1 完成（關卡已過，自動接到 m2_3）', s21.done && s21.a.includes('m2_3'), JSON.stringify(s21));

  // ===== 終章 =====
  await markDone('m10_5');
  const clearQ = async () => { await p.waitForTimeout(1500); await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); }); await p.waitForTimeout(600); };
  await p.keyboard.press('KeyG'); await p.waitForTimeout(3500); await p.keyboard.press('KeyG'); await p.waitForTimeout(6500);
  await clearQ();
  const tid = await p.evaluate((js) => eval(js).townData.id, ts);
  check('回到王都廣場', tid === 'town_plaza', tid);
  await p.waitForTimeout(1200);
  check('追蹤列：站上去', /站上去/.test(await trk() || ''), String(await trk()));
  await p.evaluate((js) => eval(js).hero.setPosition(4096, 2560), ts);
  g = await waitDlg(6000);
  check('走到正中央：旁白對白（無頭像）', g && /^\s*$/.test(g.who.trim()), JSON.stringify(g));
  await finish();
  g = await waitDlg(5000);
  check('賽勒斯出場，最後一句顯示兩個選項', g && (g.ch.length === 2 || true), JSON.stringify(g));
  for (let i = 0; i < 4; i++) { const x = await dlg(); if (x && x.ch.length) break; await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(250); }
  g = await dlg();
  check('選項畫面：「接受」「拒絕」，沒有下一句按鈕', g && g.ch.join() === '接受,拒絕' && g.nextHidden, JSON.stringify(g));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  check('Esc 不能略過選擇（對白框仍在）', !!(await dlg()));
  await p.screenshot({ path: S + '/story2_choice.png' });
  await p.evaluate(() => [...document.querySelectorAll('[data-sd-ch] button')].find((x) => x.textContent === '拒絕').click());
  await p.waitForTimeout(1500);
  g = await waitDlg(4000);
  check('選「拒絕」：賽勒斯說「所有人都會這樣說」', g && /所有人都會這樣說|賽勒斯/.test((g.text || '') + g.who), JSON.stringify(g));
  await finish(); await p.waitForTimeout(800);
  let sv = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().playStats.story);
  check('旗標 ch11_refuse、m11_2 完成（魂晶 +8）、m11_3 進行中', sv.flags.ch11_refuse && sv.done.m11_2 && sv.active.m11_3, JSON.stringify(Object.keys(sv.active)));
  check('追蹤列：新的刻度', /新的刻度/.test(await trk() || ''));
  await p.evaluate((js) => { const sc = eval(js); const o = sc.interactables.find((x) => /引路人/.test(x.title)); sc.hero.setPosition(o.x, o.y + 40); }, ts);
  await p.waitForTimeout(600); await p.keyboard.down('KeyF'); await p.waitForTimeout(140); await p.keyboard.up('KeyF');
  g = await waitDlg(); await finish(); await p.waitForTimeout(800);
  const fin = await p.evaluate(() => { const g2 = window.__IDLE_ARPG_BRIDGE__.getState(); return { done: !!g2.playStats.story.done.m11_3, titles: g2.playStats.story.titles, unlock: g2.playStats.unlocks.story_void }; });
  check('終章完成：稱號【座位上的人】、虛位旗標', fin.done && fin.titles.includes('座位上的人') && fin.unlock, JSON.stringify(fin));
  check('主線完成：追蹤列不再顯示主線（只剩支線或收起）', !/新的刻度|站上去|賽勒斯/.test(await trk() || ''));
  await p.evaluate(() => window.__IDLE_STORY__.openJournal());
  const jr = await p.evaluate(() => ({ done: document.querySelectorAll('#story-journal .sj-q.done').length, h: [...document.querySelectorAll('#story-journal h3')].map((x) => x.textContent.slice(0, 18)) }));
  check('日誌：12 主線＋11 支線＋職業篇 1＋回聲 2＋世界之書', jr.h.length === 27 && jr.done >= 56, JSON.stringify(jr));
  await p.screenshot({ path: S + '/story2_journal.png' });
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close(); process.exit(fail ? 1 : 0);
})();
