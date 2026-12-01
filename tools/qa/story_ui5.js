// V370 新增美術：見證者／錨守專屬立繪、賽勒斯影子與揭露兩種姿態、終章揭露圖、外觀光環與外框圖、屬性面板元素圖示。
// 用法：node tools/qa/story_ui5.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const seed = { classId: 'warrior', nickname: '測試勇者', characterCreated: true,
    playStats: { login: { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} }, guide: { inited: true, finished: true, legacy: false, rewarded: true, idx: 13 } } };
  const { b, p, errs } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const st = () => p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState());
  const q = (id, qid) => p.evaluate(([id, qid]) => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; s.inited = true; s.queue = [{ id, q: qid }]; window.__IDLE_STORY__.close(); }, [id, qid]);
  const pic = () => p.evaluate(() => document.querySelector('#story-dialog .sd-pic .p')?.getAttribute('style') || '');
  const waitPic = async (re, ms = 9000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await pic(); if (re.test(s)) return s; await p.waitForTimeout(250); } return await pic(); };
  const skipCard = async () => { await p.waitForTimeout(1200); if (await p.evaluate(() => !!document.getElementById('story-card'))) { await p.keyboard.press('Space'); await p.waitForTimeout(900); } };
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState().playStats.story; s.inited = true; s.queue = []; s.seen = { card_ch2: 1, card_ch3: 1, card_ch4: 1, card_finale: 1, card_ch1: 1, card_prologue: 1 }; });
  // 專屬立繪（見證者與錨守、設施 NPC）
  const tests = [['d_m2_1_s', 'm2_1', /chip\.webp/, '奇普'], ['d_m3_1_s', 'm3_1', /matilda\.webp/, '瑪蒂爾達'], ['d_m4_1_s', 'm4_1', /bron\.webp/, '布隆'], ['d_sp_1_s', 'sp_1', /forger\.webp/, '裂隙鍛造師']];
  for (const [did, qid, re, nm] of tests) { await q(did, qid); await skipCard(); const s = await waitPic(re); check(`${nm}：專屬立繪`, re.test(s), s.slice(0, 90)); await p.screenshot({ path: `${S}/story5_${qid}.png` }); }
  // 賽勒斯：影子 → 揭露
  await q('d_m11_2_s', 'm11_2'); await skipCard();
  let s1 = await waitPic(/cyrus_shadow\.webp/); check('賽勒斯第一句：影子版立繪', /cyrus_shadow\.webp/.test(s1), s1.slice(0, 100));
  check('終章對白期間：背景揭露圖', await p.evaluate(() => { const r = document.getElementById('story-reveal'); return !!r && r.querySelector('img').naturalWidth > 0; }));
  await p.screenshot({ path: S + '/story5_cyrus_shadow.png' });
  let s2 = ''; for (let i = 0; i < 10 && !/cyrus\.webp/.test(s2); i++) { await p.keyboard.press('Space'); await p.waitForTimeout(600); s2 = await pic(); } check('賽勒斯第三句：揭露版立繪', /cyrus\.webp/.test(s2) && !/shadow/.test(s2), s2.slice(0, 100));
  await p.screenshot({ path: S + '/story5_cyrus.png' });
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().playStats.story.queue = []; window.__IDLE_STORY__.close(); });
  // 外觀：光環／外框圖
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g.playStats.unlocks = { story_void: true, cls_warrior: true }; g.cosmetic = { aura: 'aura_voidseat', frame: 'frame_cls_warrior' }; window.__IDLE_ARPG_BRIDGE__.refreshUI?.(); });
  await p.waitForTimeout(1500);
  const fr = await p.evaluate(() => { const r = document.querySelector('#hud-top-left .hero-avatar-ring'); return r ? { img: r.dataset.frameImg, css: r.style.getPropertyValue('--frame-img') } : null; });
  check('名片外框：載入專屬外框圖', fr && fr.img === '1' && /https?:.*frame_cls_warrior\.webp/.test(fr.css), JSON.stringify(fr));
  const ok = await p.evaluate(() => fetch('./assets/story/cosmetics/frame_cls_warrior.webp').then((r) => r.ok));
  check('外框圖檔可取得', ok);
  await p.screenshot({ path: S + '/story5_frame.png', clip: { x: 0, y: 0, width: 420, height: 140 } });
  // 屬性面板元素圖示（開角色面板）
  await p.evaluate(() => { document.querySelector('[data-drawer="dashboard"], #btn-dashboard, [data-open="dashboard"]')?.click(); });
  const imgs = await p.evaluate(async () => { const urls = ['fire', 'ice', 'lightning', 'poison', 'all'].map((e) => `./assets/story/ui/icon_elem_${e}.webp`); const r = await Promise.all(urls.map((u) => fetch(u).then((x) => x.ok))); return r; });
  check('元素圖示 5 張可取得', imgs.every(Boolean), JSON.stringify(imgs));
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
})();
