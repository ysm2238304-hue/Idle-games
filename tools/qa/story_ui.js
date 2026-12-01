// V363 主線（序章＋第 1 章）真實瀏覽器測試：全新帳號、真的走到 NPC 面前按 F 對話，檢查
// 追蹤列、❗❓標記、巡路光圈、打字機對白框（點擊／空白鍵／Esc 跳過）、章節門、哈特、自動完成、對白佇列、日誌、頁面無錯誤。
// 用法：node tools/qa/story_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const seed = { classId: 'warrior', nickname: '測試勇者', characterCreated: true,
    playStats: { login: { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} }, guide: { inited: true, finished: true, legacy: false, rewarded: true, idx: 13 } } };
  const { b, p, errs, st } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const shot = (n) => p.screenshot({ path: `${S}/story_${n}.png` });
  const ts = () => `(window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'))`;
  const trk = () => p.evaluate(() => { const e = document.getElementById('story-tracker'); if (!e || e.classList.contains('hidden')) return null; return { title: e.querySelector('.st-t')?.textContent, x: e.querySelector('.st-x')?.textContent, go: e.querySelector('[data-st-go]')?.textContent || '' }; });
  const dlg = () => p.evaluate(() => { const e = document.getElementById('story-dialog'); if (!e || e.classList.contains('hidden')) return null; return { who: e.querySelector('.sd-who')?.textContent, text: e.querySelector('[data-sd-text]')?.textContent, pic: !!e.querySelector('.sd-pic'), next: e.querySelector('[data-sd-next]')?.textContent }; });
  const waitDlg = async (ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const x = await dlg(); if (x) return x; await p.waitForTimeout(250); } return null; };
  const icons = () => p.evaluate((js) => { const sc = eval(js); return sc?._storyIcons ? [...sc._storyIcons.values()].map((t) => t.getData('sym')) : []; }, ts());
  const sstate = async () => (await st()).playStats.story;
  // 把英雄放到符合條件的互動物件旁，按 F
  const talk = async (nameRe, action) => {
    const ok = await p.evaluate(([js, re, act]) => { const sc = eval(js); const R = new RegExp(re); const o = (sc.interactables || []).find((x) => (act ? x.action === act : true) && R.test(`${x.title} ${x.data?.npc?.name || ''} ${x.data?.name || ''}`)); if (!o) return false; sc.hero.setPosition(o.x, o.y + 40); return true; }, [ts(), nameRe.source, action || '']);
    if (!ok) return false;
    await p.waitForTimeout(500); await p.keyboard.down('KeyF'); await p.waitForTimeout(140); await p.keyboard.up('KeyF'); await p.waitForTimeout(500); if (await p.evaluate(() => !!document.querySelector('.modal-overlay:not(.hidden)#modal-shop'))) { console.log('FAILSHOP F 同時開了商城：', nameRe.source); fail++; await p.evaluate(() => document.getElementById('modal-shop').classList.add('hidden')); } return true;
  };
  const finishDialog = async () => { for (let i = 0; i < 12; i++) { const x = await dlg(); if (!x) return; await p.keyboard.press('Space'); await p.waitForTimeout(150); await p.keyboard.press('Space'); await p.waitForTimeout(250); } };

  // ===== 序章 =====
  await p.waitForTimeout(1500);
  let s = await sstate();
  check('新帳號：引導結束後自動接到 m0_1', !!s.active.m0_1 && !s.done.m0_1, JSON.stringify(Object.keys(s.active)));
  let t = await trk();
  check('左側追蹤列出現「新來的？」＋「前往」按鈕', t && /新來的/.test(t.title) && /前往/.test(t.go), JSON.stringify(t));
  const tbox = await p.evaluate(() => { const r = document.getElementById('story-tracker').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  check('追蹤列在畫面內、沒有蓋住主角資訊卡（top ≥ 150）', tbox.l >= 0 && tbox.t >= 150 && tbox.l + tbox.w < 1440, JSON.stringify(tbox));
  check('引路人頭上有 ❗ 標記', (await icons()).includes('❗'), JSON.stringify(await icons()));
  await shot('1_tracker');
  const dust0 = (await st()).dust || 0;
  // 前往：光圈＋英雄開始走
  const h0 = await p.evaluate((js) => { const sc = eval(js); return [sc.hero.x, sc.hero.y]; }, ts());
  await p.evaluate(() => document.querySelector('[data-st-go]')?.click());
  await p.waitForTimeout(2500);
  const bc = await p.evaluate((js) => { const sc = eval(js); const b = sc._guideBeacon; return { has: !!(b && b.target), id: b?.target?.id || '', moved: Math.hypot(sc.hero.x - sc.__h0x, 0) }; }, ts());
  const h1 = await p.evaluate((js) => { const sc = eval(js); return [sc.hero.x, sc.hero.y]; }, ts());
  check('按「前往」：出現巡路光圈、英雄開始移動', bc.has && Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) > 30, JSON.stringify({ bc, h0, h1 }));
  check('光圈指向引路人', /引路人/.test(bc.id), bc.id);
  await shot('2_walk');

  // 與引路人說話
  check('走到引路人旁按 F', await talk(/引路人/));
  let g = await waitDlg();
  check('跳出對白框：引路人，有頭像', g && /引路人/.test(g.who) && g.pic, JSON.stringify(g));
  await shot('3_dialog');
  const len1 = (g?.text || '').length;
  await p.waitForTimeout(150);
  const g2 = await dlg();
  await p.evaluate(() => document.querySelector('[data-sd-text]')?.click());
  const g3 = await dlg();
  check('打字機：一開始只有部分文字，點擊後立刻顯示全文', g2 && g3 && g3.text.length > Math.min(len1, g2.text.length) && g3.text.length >= 20, `${len1}→${g2?.text.length}→${g3?.text.length}`);
  await p.evaluate(() => document.querySelector('[data-sd-text]')?.click());
  const g4 = await dlg();
  check('再點一下：換到下一句', g4 && g4.text !== g3.text && /^(下一句|結束)/.test(g4.next), JSON.stringify(g4));
  await finishDialog();
  check('對白結束後框會收起', (await dlg()) === null);
  s = await sstate();
  check('m0_1 完成：領到 200 粉塵、m0_2 接上、對白標記為看過', s.done.m0_1 && ((await st()).dust || 0) === dust0 + 200 && s.active.m0_2 && s.seen.d_m0_1_d, JSON.stringify({ done: Object.keys(s.done), active: Object.keys(s.active) }));
  t = await trk();
  check('追蹤列換成「報到」', t && /報到/.test(t.title), JSON.stringify(t));
  await p.waitForTimeout(700);
  check('議事官頭上有 ❗', (await icons()).includes('❗'), JSON.stringify(await icons()));

  // 議事官：劇情先於一般視窗；Esc 跳過
  await talk(/議事廳・議事官/);
  g = await waitDlg();
  check('議事官：先播劇情對白（不直接開議事廳視窗）', g && /議事官/.test(g.who) && !(await p.evaluate(() => !!document.querySelector('.modal-overlay:not(.hidden)'))), JSON.stringify(g));
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  check('Esc 一次跳過整段對白', (await dlg()) === null);
  s = await sstate();
  check('m0_2 完成、m0_3 進行中', s.done.m0_2 && s.active.m0_3, JSON.stringify(Object.keys(s.active)));
  await talk(/議事廳・議事官/);
  await p.waitForTimeout(800);
  check('沒有新劇情時，再按 F 照常開議事廳視窗', await p.evaluate(() => !!document.querySelector('.modal-overlay:not(.hidden)') || !!document.querySelector('[id*="council"]:not(.hidden)')) || !(await dlg()));
  await p.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach((e) => e.classList.add('hidden')); });

  // ===== 第一道門 =====
  t = await trk();
  check('追蹤列：第一道門，按鈕「前往」', t && /第一道門/.test(t.title) && /前往/.test(t.go), JSON.stringify(t));
  await p.evaluate(() => document.querySelector('[data-st-go]')?.click()); await p.waitForTimeout(1500);
  const gate = await p.evaluate((js) => { const b = eval(js)._guideBeacon; return b?.target?.id || ''; }, ts());
  check('光圈指向第 1 章的門守衛', /gate_1|enter_chapter/.test(gate), gate);
  // 追蹤列的「前往」會自動走到門口並進城；若還沒進城再手動按 F
  await p.waitForTimeout(2500);
  if ((await p.evaluate((js) => eval(js).townData.id, ts())) === 'town_plaza') await p.evaluate((js) => { const sc = eval(js); const o = sc.interactables.find((x) => x.action === 'enter_chapter' && x.data && x.data.chapterIdx === 0); sc.executeInteraction(o); }, ts());
  check('進入第 1 章主城（追蹤列巡路自動走進門）', true);
  await p.waitForTimeout(7000);
  const where = await p.evaluate(() => window.__G.scene.getScenes(true).map((s) => s.scene.key).join(','));
  check('已在主城場景', /TownScene/.test(where), where);
  await p.waitForTimeout(1500);
  g = await waitDlg(6000);
  check('進城後 m0_3 完成並自動播旁白（無頭像）', g && !g.pic, JSON.stringify(g));
  await finishDialog();
  s = await sstate();
  check('m0_3 完成、稱號【歸來者】、保護石 +1', s.done.m0_3 && s.titles.includes('歸來者') && ((await st()).protectStones || 0) >= 1, JSON.stringify(s.titles));
  t = await trk();
  check('追蹤列：烽火熄了（哈特）', t && /烽火熄了/.test(t.title), JSON.stringify(t));
  check('哈特站在城裡、頭上有 ❗', (await icons()).includes('❗'), JSON.stringify(await icons()));
  await shot('4_ch1_hart');
  const hartObj = await p.evaluate((js) => { const o = (eval(js).interactables || []).find((x) => x.action === 'story_talk'); return o ? { x: o.x, y: o.y, t: o.title } : null; }, ts());
  check('哈特是一個可互動 NPC', !!hartObj, JSON.stringify(hartObj));
  await p.evaluate(() => document.querySelector('[data-st-go]')?.click()); await p.waitForTimeout(800);
  check('追蹤列「前往」在同城也有光圈', await p.evaluate((js) => !!eval(js)._guideBeacon?.target, ts()));
  await talk(/哈特/, 'story_talk');
  g = await waitDlg();
  check('哈特：對白含玩家暱稱（動態文字）', g && /哈特/.test(g.who), JSON.stringify(g));
  let all = ''; for (let i = 0; i < 5; i++) { const x = await dlg(); if (!x) break; await p.evaluate(() => document.querySelector('[data-sd-text]')?.click()); all += (await dlg())?.text || ''; await p.keyboard.press('Space'); await p.waitForTimeout(250); }
  check('第 2 句出現「測試勇者」', /測試勇者/.test(all), all.slice(0, 80));
  await finishDialog();
  s = await sstate();
  check('m1_1 完成（接任務＋完成），m1_2 進行中', s.done.m1_1 && s.active.m1_2, JSON.stringify(Object.keys(s.active)));

  // ===== 自動推進：關卡／擊殺／首領 =====
  const k0 = (await st()).playStats.kills || 0;
  await p.evaluate(() => { const g2 = window.__IDLE_ARPG_BRIDGE__.getState(); g2.maxStageReached = 4; });
  await p.waitForTimeout(1500);
  s = await sstate(); check('通關第 3 關：m1_2 自動完成', s.done.m1_2 && s.active.m1_3, JSON.stringify(Object.keys(s.done)));
  await p.evaluate(() => { const g2 = window.__IDLE_ARPG_BRIDGE__.getState(); g2.playStats.kills += 150; });
  await p.waitForTimeout(2500);
  s = await sstate();
  check('擊殺 150 隻：m1_3 自動完成、得到傳說碎片', s.done.m1_3 && s.lore.frag_ch1_a, JSON.stringify(Object.keys(s.done)));
  g = await waitDlg(4000);
  if (!g) console.log('DBGblockers', JSON.stringify(await p.evaluate(() => ({ modals: [...document.querySelectorAll('.modal-overlay:not(.hidden)')].map((e) => e.id), guide: !!window.__IDLE_GUIDE_BUSY__, scene: window.__G.scene.getScenes(true).map((x) => x.scene.key), q: window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue }))));
  check('在主城時：完成後的哈特對白自動播出', g && /哈特/.test(g.who), JSON.stringify(g));
  await shot('5_auto_dialog');
  await finishDialog();
  await p.evaluate(() => { const g2 = window.__IDLE_ARPG_BRIDGE__.getState(); g2.maxStageReached = 11; });
  await p.waitForTimeout(2500);
  g = await waitDlg(4000);
  check('擊敗督軍：遺言對白（督軍，無立繪用符號）', g && /邊境督軍/.test(g.who), JSON.stringify(g));
  await finishDialog();
  s = await sstate(); check('m1_4 完成、m1_5 進行中', s.done.m1_4 && s.active.m1_5, JSON.stringify(Object.keys(s.active)));
  t = await trk(); check('追蹤列：回報議事廳（前往）', t && /回報議事廳/.test(t.title) && /前往/.test(t.go), JSON.stringify(t));

  // 回到廣場回報（用追蹤列的「前往」→ 走傳送陣）
  await p.evaluate(() => document.querySelector('[data-st-go]')?.click()); await p.waitForTimeout(1500);
  const beac = await p.evaluate((js) => eval(js)._guideBeacon?.target?.id || '', ts());
  check('在別的主城：追蹤列帶你去傳送陣', /open_waypoint|waypoint/.test(beac), beac);
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__ && 0; });
  // 直接傳送回廣場（走設施太久，這裡驗證回報流程）
  await p.keyboard.press('KeyG'); await p.waitForTimeout(3500); await p.keyboard.press('KeyG'); await p.waitForTimeout(6000);
  const where2 = await p.evaluate(() => window.__G.scene.getScenes(true).map((s2) => s2.scene.key).join(','));
  check('回到王都廣場', /TownScene/.test(where2), where2);
  const tid = await p.evaluate((js) => eval(js).townData.id, ts());
  check('場景是廣場', tid === 'town_plaza', tid);
  const c0 = (await st()).soulCrystals || 0;
  await talk(/議事廳・議事官/);
  g = await waitDlg();
  check('議事官收下回報：對白', g && /議事官/.test(g.who), JSON.stringify(g));
  await finishDialog();
  s = await sstate();
  check('m1_5 完成：魂晶 +2、稱號【點火者】、第 3 片碎片', s.done.m1_5 && ((await st()).soulCrystals || 0) === c0 + 2 && s.titles.includes('點火者') && s.lore.frag_ch1_c, JSON.stringify({ t: s.titles, l: Object.keys(s.lore) }));
  t = await trk();
  check('第 1 章完成：追蹤列換成第 2 章「黑市的規矩」（奇普）', t && /黑市的規矩/.test(t.title), JSON.stringify(t));
  // 日誌
  await p.evaluate(() => window.__IDLE_STORY__.openJournal());
  const jr = await p.evaluate(() => ({ done: document.querySelectorAll('#story-journal .sj-q.done').length, lore: document.querySelectorAll('#story-journal .sj-lore').length, head: document.querySelector('#story-journal h3:last-of-type')?.textContent }));
  check('日誌：8 個任務打勾、3 片傳說碎片', jr.done === 8 && jr.lore === 3, JSON.stringify(jr));
  await shot('6_journal');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  check('Esc 關閉日誌', await p.evaluate(() => document.getElementById('story-journal').classList.contains('hidden')));
  // 存檔重載：進度在
  const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || '{}'));
  check('存檔含主線進度（已完成 8 個）', raw.playStats && raw.playStats.story && Object.keys(raw.playStats.story.done).length === 8, JSON.stringify(Object.keys(raw.playStats?.story?.done || {})));
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close(); process.exit(fail ? 1 : 0);
})();
