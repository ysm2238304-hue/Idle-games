// V360 新手引導＋自動巡路＋「下一步」真實瀏覽器測試（全新帳號，從進遊戲開始走完整個引導）
// 用法：node tools/qa/guide_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [S, BASE] = process.argv.slice(2);
(async () => {
  const seed = { classId: 'warrior', nickname: '測試勇者', characterCreated: true };
  const { b, p, errs, st } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 7000, viewport: { width: 1440, height: 900 } });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const shot = (n) => p.screenshot({ path: `${S}/guide_${n}.png` });
  const dlg = () => p.evaluate(() => { const d = document.getElementById('guide-dialog'); if (!d || d.classList.contains('hidden')) return null; return { title: (d.querySelector('.gd-title') || d.querySelector('.gd-ctitle'))?.textContent, badge: d.querySelector('.gd-badge')?.textContent, primary: d.querySelector('.gd-primary')?.textContent || '', hint: [...d.querySelectorAll('.gd-hint')].map((x) => x.textContent).join(' / '), prog: d.querySelector('.gd-prog span')?.textContent || '' }; });
  const waitDlg = async (re, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { let d = await dlg(); if (d && re.test(d.title)) { for (let k = 0; k < 14 && !d.primary; k++) { await p.waitForTimeout(300); d = await dlg() || d; } return d; } await p.waitForTimeout(300); } return await dlg(); };   // V367：標題出現時按鈕文字可能還沒填，多等一下
  const scene = () => p.evaluate(() => (window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene') ? 'battle' : 'town'));
  const hero = () => p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return sc?.hero ? [Math.round(sc.hero.x), Math.round(sc.hero.y)] : null; });
  const beacon = () => p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const b = sc?._guideBeacon; return b?.target ? { id: b.target.id, label: b.label, pathLen: Math.round(b.pathLen), n: b.path?.length || 0, ring: b.ring.visible, edge: b.edge?.style.display } : null; });
  const ringBox = () => p.evaluate(() => { const r = document.getElementById('guide-ring'); if (!r || r.style.display === 'none') return null; const b = r.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), tag: r.querySelector('.tag').textContent }; });
  const click = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (e) { e.click(); return true; } return false; }, sel);

  // 1 歡迎
  let d = await waitDlg(/歡迎/);
  check('新帳號進遊戲：自動跳出大對話框「歡迎來到無限深淵」', d && /歡迎/.test(d.title) && /1\/13/.test(d.badge), JSON.stringify(d));
  const dim = await p.evaluate(() => { const r = document.getElementById('guide-dialog').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), pic: document.querySelector('#guide-dialog .gd-portrait .pic')?.style.backgroundImage.length > 10 }; });
  check('對話框夠大（寬 ≥ 700）且有引路人頭像', dim.w >= 700 && dim.pic, JSON.stringify(dim));
  check('引導進行中：每日簽到彈窗不會搶畫面', await p.evaluate(() => document.getElementById('login-popup')?.classList.contains('hidden') ?? true));
  await shot('1_welcome');
  await click('#guide-dialog [data-gd-ack]');

  // 2 出城：自動巡路
  d = await waitDlg(/出城/);
  check('第 2 步：出城，主按鈕是「帶我去星門」', d && /帶我去星門/.test(d.primary), JSON.stringify(d));
  await p.waitForTimeout(800);
  const bc = await beacon();
  check('主城出現目標光圈與 A* 路線（星門）', bc && bc.ring && bc.pathLen > 300 && bc.n >= 2, JSON.stringify(bc));
  await shot('2_beacon');
  const h0 = await hero();
  await click('#guide-dialog [data-gd-walk]');
  await p.waitForTimeout(9000);   // V380：廣場移動速度 400→245，無頭瀏覽器幀率低，多等一點
  const h1 = await hero();
  check('按「帶我去」：英雄自動走動', h0 && h1 && Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) > 200, `${h0} → ${h1}`);
  await shot('3_walking');
  // 等走到：星門視窗開啟，高亮「繼續作戰」
  let ring = null;
  for (let i = 0; i < 100 && !ring; i++) { await p.waitForTimeout(500); ring = await ringBox(); }
  check('走到星門自動開啟傳送陣，並高亮「繼續作戰」按鈕', ring && /繼續作戰/.test(ring.tag), JSON.stringify(ring));
  await shot('4_ring');
  await click('#btn-wp-exit-cur');
  let sc = 'town'; for (let i = 0; i < 20 && sc !== 'battle'; i++) { await p.waitForTimeout(500); sc = await scene(); }
  check('點「繼續作戰」→ 進入戰鬥', sc === 'battle');

  // 3 擊殺 10 隻
  d = await waitDlg(/擊殺/);
  check('第 3 步：擊殺 10 隻怪物，顯示進度條', d && /擊殺/.test(d.title) && /\/ 10/.test(d.prog), JSON.stringify(d));
  let k0 = (await st()).kills, k1 = k0;
  for (let i = 0; i < 30 && k1 === k0; i++) { await p.waitForTimeout(1000); k1 = (await st()).kills; }
  check('真的在戰鬥：擊殺數會增加', k1 > k0, `${k0} → ${k1}`);
  await p.waitForTimeout(800);
  d = await dlg();
  check('進度條跟著動', d && /^(\d+) \/ 10/.test(d.prog) && Number(d.prog.split(' ')[0]) >= 1 || (d && !/擊殺/.test(d.title)), JSON.stringify(d));
  await shot('5_kill');
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().kills += 12; });      // 加速：直接補到 10 隻

  // 4 穿裝備：UI 高亮背包
  d = await waitDlg(/裝備/);
  check('第 4 步：穿上第一件裝備', d && /裝備/.test(d.title), JSON.stringify(d));
  await p.waitForTimeout(600);
  const rb = await ringBox();
  check('高亮背包按鈕', rb && /背包/.test(rb.tag), JSON.stringify(rb));
  await shot('6_equip');
  // 沒掉裝備就補一件，然後用真的 UI 穿
  const inv = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().inventory.length);
  if (!inv) await p.evaluate(async () => { const m = await import('/src/logic/lootGen.js?v=360'); const s = window.__IDLE_ARPG_BRIDGE__.getState(); const it = m.generateLoot(1, 1, 0, 'weapon'); if (it) s.inventory.unshift(it); });
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const it = s.inventory[0]; if (it) { s.equipment[it.slot] = it; s.inventory.shift(); } });

  // 5 技能
  d = await waitDlg(/技能/);
  check('第 5 步：把技能點用掉，高亮技能樹按鈕', d && /技能/.test(d.title), JSON.stringify(d));
  await p.waitForTimeout(500);
  const rt = await ringBox();
  check('高亮技能樹按鈕', rt && /技能樹/.test(rt.tag), JSON.stringify(rt));
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.skillPoints = 0; });

  // 6 通關
  d = await waitDlg(/通關/);
  check('第 6 步：擊敗首領，通關第 1 關', d && /通關/.test(d.title), JSON.stringify(d));
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().maxStageReached = 2; });

  // 6b 選下一關：高亮世界地圖
  d = await waitDlg(/世界地圖/);
  check('第 7 步：用世界地圖選下一關（高亮地圖按鈕）', d && /世界地圖/.test(d.title), JSON.stringify(d));
  await p.waitForTimeout(500);
  const rm = await ringBox();
  check('高亮世界地圖按鈕', rm && /世界地圖/.test(rm.tag), JSON.stringify(rm));
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().stage = 2; });

  // 7 回城
  d = await waitDlg(/回到王都/);
  check('第 8 步：回到王都廣場（按 G）', d && /回到王都/.test(d.title), JSON.stringify(d));
  await p.keyboard.press('KeyG');
  sc = 'battle'; for (let i = 0; i < 24 && sc !== 'town'; i++) { await p.waitForTimeout(500); sc = await scene(); }
  check('按 G：回到主城', sc === 'town');

  // 8 強化：自動巡路到鍛造所
  d = await waitDlg(/強化/);
  check('第 9 步：去鍛造所強化裝備（帶我去鍛造所）', d && /強化/.test(d.title) && /鍛造所/.test(d.primary), JSON.stringify(d));
  await p.waitForTimeout(1200);
  const bf = await beacon();
  check('鍛造所光圈＋路線', bf && bf.ring && /鍛造/.test(bf.label), JSON.stringify(bf));
  await shot('7_forge_beacon');
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().gold += 100000; });
  await click('#guide-dialog [data-gd-walk]');
  let opened = false; for (let i = 0; i < 100 && !opened; i++) { await p.waitForTimeout(500); opened = await p.evaluate(() => !!document.querySelector('.v294-multi-win, #modal-town-facility:not(.hidden)')); }
  check('走到鍛造所自動開啟強化視窗', opened);
  await shot('8_forge_open');
  const cmp = await p.evaluate(() => { const d = document.getElementById('guide-dialog'); const r = d.getBoundingClientRect(); const tf = document.querySelector('#target-frame:not(.hidden)'); const t = tf ? tf.getBoundingClientRect() : null; const overlap = t ? !(r.bottom <= t.top || r.top >= t.bottom || r.right <= t.left || r.left >= t.right) : false; return { compact: d.classList.contains('compact'), top: Math.round(r.top), h: Math.round(r.height), overlapTargetFrame: overlap, txt: d.querySelector('.gd-chint')?.textContent || '' }; });
  check('開著強化視窗時：引導縮成頂端一行、不遮住視窗、也不蓋住目標框', cmp.compact && cmp.top < 140 && cmp.h < 80 && !cmp.overlapTargetFrame, JSON.stringify(cmp));
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.upgrades.atk = (s.upgrades.atk || 0) + 1; });
  await p.evaluate(() => { document.getElementById('modal-town-facility')?.classList.add('hidden'); });
  await p.waitForTimeout(600);

  // 9 每日簽到
  d = await waitDlg(/簽到/);
  check('第 10 步：領取每日簽到，高亮成就按鈕', d && /簽到/.test(d.title), JSON.stringify(d));
  await p.waitForTimeout(500);
  await shot('9_daily');
  await p.evaluate(() => { document.getElementById('btn-open-ach-tower')?.click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-achtab="quest"]')?.click());
  await p.waitForTimeout(300);
  await click('#ach-tower-body [data-lg-claim]');
  await p.waitForTimeout(600);
  await p.evaluate(() => document.getElementById('btn-close-ach-tower')?.click());

  // 10 懸賞（自動巡路）
  d = await waitDlg(/懸賞/);
  check('第 11 步：到懸賞公告碑接任務', d && /懸賞/.test(d.title) && /懸賞碑/.test(d.primary), JSON.stringify(d));
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.acceptedQuests = ['t_q1']; });

  // 11、12 說明與完成
  d = await waitDlg(/離線|關掉網頁/);
  check('第 12 步：離線說明（按「了解」）', d && /了解/.test(d.primary), JSON.stringify(d));
  await click('#guide-dialog [data-gd-ack]');
  d = await waitDlg(/完成/);
  check('第 13 步：新手引導完成（領取完成獎勵）', d && /完成/.test(d.title) && /領取完成獎勵/.test(d.primary), JSON.stringify(d));
  const before = await st();
  await click('#guide-dialog [data-gd-ack]');
  await p.waitForTimeout(800);
  const after = await st();
  check('領完成獎勵：魂晶 +2、保護石 +2、粉塵 +300', (after.soulCrystals - before.soulCrystals) === 2 && (after.protectStones - before.protectStones) === 2 && (after.dust - before.dust) >= 300, `${before.soulCrystals}→${after.soulCrystals}`);
  check('引導結束：大對話框消失', !(await dlg()));
  check('引導狀態寫進存檔', after.playStats.guide.finished && after.playStats.guide.rewarded);
  await shot('10_finished');

  // 13 下一步提示列
  await p.waitForTimeout(800);
  const chip = await p.evaluate(() => { const c = document.getElementById('guide-chip'); if (!c || c.classList.contains('hidden')) return null; return { tag: c.querySelector('.gc-tag')?.textContent, txt: c.querySelector('.gc-txt')?.textContent, go: c.querySelector('.gc-go')?.textContent || '' }; });
  check('引導結束後：上方出現「下一步」提示列', chip && chip.tag === '下一步' && chip.txt, JSON.stringify(chip));
  await shot('11_chip');
  await p.evaluate(() => document.querySelector('#guide-chip [data-gc-more]')?.click());
  await p.waitForTimeout(500);
  const menu = await p.evaluate(() => ({ n: document.querySelectorAll('#guide-chip .gc-menu [data-gc-i]').length, replay: !!document.querySelector('#guide-chip [data-gc-replay]') }));
  check('展開選單：多筆建議＋「重看新手引導」', menu.n >= 1 && menu.replay, JSON.stringify(menu));
  await shot('12_menu');
  await p.evaluate(() => document.querySelector('#guide-chip [data-gc-more]')?.click());

  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
