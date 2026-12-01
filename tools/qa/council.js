// 議事廳（王都廣場）離線實測：不連 Firebase。點議事廳 → 視窗開啟、公告頁有內容、組隊頁顯示「離線」並禁止發布、頁籤來回切換、關閉不留殘餘。
// 用法：node tools/qa/council.js <S> <BASE> <seedgear.json> [截圖資料夾]
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF, SHOTS] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, plaza: true, seed: { ...seed, stage: 12, maxStageReached: 25 }, startBattle: false, waitAfterStart: 9000, viewport: { width: 1600, height: 1000 } });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  await p.waitForTimeout(2500);
  // 從場景裡真的拿議事廳互動物件並觸發（與玩家點擊走到門口後一樣）
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const it = sc.interactables.find((i) => i.id === 'hall'); sc.executeInteraction(it); });
  await p.waitForTimeout(1200);
  const m1 = await p.evaluate(() => { const m = document.getElementById('modal-town-facility'); return { open: m && !m.classList.contains('hidden'), title: document.getElementById('town-modal-title')?.textContent.trim(), cards: document.querySelectorAll('#council-body .npc-card').length, tabs: [...document.querySelectorAll('button[data-council-tab]')].map((b) => b.textContent.trim()), firstTitle: document.querySelector('#council-body .npc-card-title')?.textContent.trim(), npc: document.querySelector('.npc-nameplate strong')?.textContent }; });
  check('點議事廳 → 視窗開啟，標題是議事廳', m1.open && /議事廳/.test(m1.title || ''), JSON.stringify({ title: m1.title, npc: m1.npc }));
  check('公告頁有 6 則公告、三個頁籤（公告／組隊／榜單）', m1.cards === 6 && m1.tabs.length === 3, JSON.stringify({ cards: m1.cards, tabs: m1.tabs, first: m1.firstTitle }));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/council_notice.png` });
  await p.click('button[data-council-tab="party"]');
  await p.waitForTimeout(1500);
  const m2 = await p.evaluate(() => ({ status: document.getElementById('council-status')?.textContent, hasForm: !!document.getElementById('council-post') && !!document.getElementById('council-goal'), list: document.getElementById('council-list')?.textContent.trim().slice(0, 40) }));
  check('組隊頁：顯示離線說明、有發布表單', /離線/.test(m2.status || '') && m2.hasForm, JSON.stringify(m2));
  await p.fill('#council-note', '離線測試備註<script>');
  await p.click('#council-post');
  await p.waitForTimeout(500);
  const sp = await p.evaluate(() => document.getElementById('npc-speech-box')?.textContent);
  check('離線按「發布」：議事官說明無法發布（沒有拋錯）', /離線/.test(sp || ''), sp);
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/council_party_offline.png` });
  await p.click('button[data-council-tab="notice"]');
  await p.waitForTimeout(400);
  const m3 = await p.evaluate(() => document.querySelectorAll('#council-body .npc-card').length);
  check('切回公告頁', m3 === 6, String(m3));
  // 星星標記不該被視窗吃掉、關閉視窗不拋錯
  await p.click('#btn-close-town-modal', { force: true }).catch(() => {});
  await p.waitForTimeout(500);
  const closed = await p.evaluate(() => document.getElementById('modal-town-facility')?.classList.contains('hidden'));
  check('關閉視窗', closed);
  // 議事官 NPC 與議事廳走同一個視窗
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.executeInteraction(sc.interactables.find((i) => i.action === 'town_board' && i.id !== 'hall')); });
  await p.waitForTimeout(1000);
  const m4 = await p.evaluate(() => ({ open: !document.getElementById('modal-town-facility')?.classList.contains('hidden'), title: document.getElementById('town-modal-title')?.textContent.trim() }));
  check('點議事官 → 同一個議事廳視窗', m4.open && /議事廳/.test(m4.title), JSON.stringify(m4));
  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
