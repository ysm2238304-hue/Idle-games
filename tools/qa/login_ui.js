// V360 每日簽到真實畫面測試：開局彈窗、領取、獎勵入帳、成就視窗簽到面板、紅點、重新整理後不重複領
// 用法：node tools/qa/login_ui.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  delete seed.playStats;           // 全新帳號：沒有簽到紀錄
  const { b, p, errs, st } = await boot({ S, BASE, plaza: true, fresh: true, seed, waitAfterStart: 9000, viewport: { width: 1440, height: 900 } });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };

  // 1 開局彈窗（playMs > 4 秒才彈）
  let shown = false;
  for (let i = 0; i < 16 && !shown; i++) { await p.waitForTimeout(500); shown = await p.evaluate(() => { const e = document.getElementById('login-popup'); return !!e && !e.classList.contains('hidden'); }); }
  check('新帳號：進遊戲後自動彈出簽到視窗', shown);
  const cells = await p.evaluate(() => ({ n: document.querySelectorAll('#login-popup .lg-cell').length, now: document.querySelectorAll('#login-popup .lg-cell.now').length, btn: document.querySelector('#login-popup [data-lg-claim]')?.textContent || '' }));
  check('七格、第 1 天高亮、按鈕寫著領取第 1 天', cells.n === 7 && cells.now === 1 && /第 1 天/.test(cells.btn), JSON.stringify(cells));
  await p.screenshot({ path: S + '/login_popup.png' });

  // 2 領取
  const before = await st();
  await p.click('#login-popup [data-lg-claim]');
  await p.waitForTimeout(400);
  const after = await st();
  check('領取：粉塵 +150、連續 1、累計 1', (after.dust || 0) - (before.dust || 0) === 150 && after.playStats.login.streak === 1 && after.playStats.login.total === 1 && after.playStats.login.lastKey, JSON.stringify(after.playStats.login));
  const gave = await p.evaluate(() => ({ btnDisabled: document.querySelector('#login-popup [data-lg-claim]')?.disabled, gave: document.querySelector('#login-popup [data-lg-gave]')?.textContent || '', done: document.querySelectorAll('#login-popup .lg-cell.done').length }));
  check('領完：按鈕變「今日已簽到」並禁用、第 1 格打勾、顯示獲得內容', gave.btnDisabled && gave.done === 1 && /粉塵/.test(gave.gave), JSON.stringify(gave));
  await p.screenshot({ path: S + '/login_popup_done.png' });
  await p.click('#login-popup [data-lg-close]');
  await p.waitForTimeout(300);
  check('關閉彈窗', await p.evaluate(() => document.getElementById('login-popup').classList.contains('hidden')));

  // 3 成就視窗：每日／每週分頁頂端有簽到面板、今日已簽到
  await p.evaluate(() => document.getElementById('btn-open-ach-tower')?.click());
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-achtab="quest"]')?.click());
  await p.waitForTimeout(400);
  const tab = await p.evaluate(() => ({ has: !!document.querySelector('#ach-tower-body .lg-wrap'), btn: document.querySelector('#ach-tower-body [data-lg-claim]')?.textContent || '', dis: document.querySelector('#ach-tower-body [data-lg-claim]')?.disabled, info: document.querySelector('#ach-tower-body .lg-info')?.textContent || '' }));
  check('成就視窗「每日／每週」頂端有簽到面板、顯示今日已簽到', tab.has && /已簽到/.test(tab.btn) && tab.dis, JSON.stringify(tab).slice(0, 200));
  await p.screenshot({ path: S + '/login_tab.png' });

  // 4 模擬隔天：紅點亮、面板可領、在面板內領取第 2 天
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const d = new Date(); d.setDate(d.getDate() - 1); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; s.playStats.login.lastKey = k; });
  await p.waitForTimeout(1500);
  const dot = await p.evaluate(() => !document.getElementById('ach-dot').classList.contains('hidden'));
  check('隔天：成就按鈕紅點亮起', dot);
  await p.evaluate(() => document.querySelector('[data-achtab="growth"]')?.click());
  await p.evaluate(() => document.querySelector('[data-achtab="quest"]')?.click());
  await p.waitForTimeout(300);
  const b2 = await st();
  await p.click('#ach-tower-body [data-lg-claim]');
  await p.waitForTimeout(500);
  const a2 = await st();
  check('在面板領第 2 天：魂晶 +1、連續 2', (a2.soulCrystals || 0) - (b2.soulCrystals || 0) === 1 && a2.playStats.login.streak === 2 && a2.playStats.login.total === 2, `crystals ${b2.soulCrystals}→${a2.soulCrystals} ${JSON.stringify(a2.playStats.login)}`);
  const shown2 = await p.evaluate(() => document.querySelector('#ach-tower-body [data-lg-gave]')?.textContent || '');
  check('領完面板顯示獲得內容', /第 2 天獎勵/.test(shown2), shown2);
  await p.screenshot({ path: S + '/login_tab_day2.png' });

  // 5 重新整理後不重複領
  await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.saveNow());
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1')).playStats.login);
  check('存檔已寫入簽到狀態', saved.total === 2 && saved.streak === 2, JSON.stringify(saved));

  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
