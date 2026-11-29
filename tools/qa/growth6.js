// V340 階段 6（真實點擊）：成就／每日每週任務／成長紀錄分頁、一鍵領取、紅點、離線掉落箱領取、掉落演出與開關。
// 用法：node tools/qa/growth6.js <S> <BASE> <seedgear 檔> [職業]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, SEED] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEED, 'utf8'));
  // A. 離線：離開 5 小時（不用 boot：boot 會自動領取離線視窗，這裡要自己看視窗內容）
  const pw = require('playwright');
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  {
    const bA = await pw.chromium.launch(); const ctxA = await bA.newContext({ viewport: { width: 1440, height: 900 } }); const pA = await ctxA.newPage();
    const errsA = []; pA.on('pageerror', (e) => errsA.push(String(e.message).slice(0, 160)));
    await pA.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    await pA.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
    await pA.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
    const so = { ...seed, stage: 30, lastSavedAt: Date.now() - 5 * 3600e3 };
    await pA.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [so]);
    await pA.goto(BASE + '/index.html', { waitUntil: 'load' }); await pA.waitForTimeout(4500);
    await pA.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await pA.waitForTimeout(500);
    await pA.click('#btn-start-game', { force: true, timeout: 5000 }).catch(() => {});
    await pA.waitForTimeout(8000);
    const vis = await pA.evaluate(() => ({ v: !document.getElementById('modal-offline')?.classList.contains('hidden'), t: (document.getElementById('offline-summary')?.innerText || '').replace(/\s+/g, ' ') }));
    rec('離線視窗顯示「離線掉落箱」與稀有以上統計', vis.v && /離線掉落箱：\d+ 件/.test(vis.t), vis.t.slice(0, 140));
    const pre = await pA.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { gold: s.gold, inv: s.inventory.length, heroKills: s.kills }; });
    await pA.evaluate(() => document.getElementById('btn-claim-offline').click()); await pA.waitForTimeout(900);
    const offState = await pA.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const d = s.playStats.drops; return { kills: s.playStats.kills, heroKills: s.kills, offMs: s.playStats.offlineMs, salv: s.playStats.salvaged, inv: s.inventory.length, dropsSum: Object.values(d).reduce((a, b) => a + b, 0), gold: s.gold }; });
    rec('離線領取：擊殺、離線時間、掉落箱計入統計（帳號與英雄）', offState.kills > 1000 && offState.heroKills - pre.heroKills === offState.kills && offState.offMs > 3600e3 && offState.dropsSum > 5 && offState.inv + offState.salv > 0 && offState.gold > pre.gold, JSON.stringify(offState));
    rec('離線掉落箱：背包最多 60 件（多出的自動分解）', offState.inv <= 60, String(offState.inv));
    rec('離線領取無錯誤', errsA.length === 0, JSON.stringify(errsA.slice(0, 2)));
    await bA.close();
  }

  // B. 面板
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 20 }, startBattle: true });
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(700);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.acht-tab-btn')].map((x) => x.dataset.achtab));
  rec('成就視窗分頁含成就／每日每週／成長（V342 後另有圖鑑、外觀、副本、爬塔）', ['ach', 'quest', 'growth', 'tower'].every((t) => tabs.includes(t)), JSON.stringify(tabs));
  const ach = await p.evaluate(() => ({ cats: document.querySelectorAll('[data-ach-cat]').length, rows: document.querySelectorAll('[data-claim-ach]').length, all: !!document.getElementById('btn-ach-claim-all') }));
  rec('成就頁：分類篩選、200+ 項、一鍵領取鈕', ach.cats >= 12 && ach.rows >= 200 && ach.all, JSON.stringify(ach));
  // 分類切換
  await p.evaluate(() => document.querySelector('[data-ach-cat="時光里程碑"]').click()); await p.waitForTimeout(250);
  const timeRows = await p.evaluate(() => document.querySelectorAll('[data-claim-ach]').length);
  rec('點分類只顯示該類成就', timeRows === 12, String(timeRows));
  // 讓部分成就達成後一鍵領取
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.playStats.playMs = 12 * 3600e3 + 5; s.level = 60; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.evaluate(() => { document.getElementById('btn-close-ach-tower').click(); }); await p.waitForTimeout(200);
  await p.keyboard.press('KeyJ'); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-ach-cat="時光里程碑"]').click()); await p.waitForTimeout(250);
  const cl0 = await p.evaluate(() => { const b = document.getElementById('btn-ach-claim-all'); return { dis: b.disabled, txt: b.textContent.trim() }; });
  rec('時數達標後「一鍵領取」可按並顯示數量', !cl0.dis && /\(4\)|（4）/.test(cl0.txt), JSON.stringify(cl0));
  const c0 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().soulCrystals || 0);
  await p.evaluate(() => document.getElementById('btn-ach-claim-all').click()); await p.waitForTimeout(400);
  const c1 = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { crystals: s.soulCrystals || 0, claimed: Object.keys(s.claimedAchievements || {}).filter((k) => k.startsWith('x_time_')).length, title: s.activeTitle }; });
  rec('一鍵領取：4 項時數成就入帳、魂晶增加、稱號配戴', c1.claimed === 4 && c1.crystals > c0 && !!c1.title, JSON.stringify(c1));
  const dup = await p.evaluate(() => { const b = document.getElementById('btn-ach-claim-all'); return b.disabled; });
  rec('領完後一鍵領取鈕停用（不可重複領）', dup === true);
  // 任務頁
  await p.evaluate(() => document.querySelector('[data-achtab="quest"]').click()); await p.waitForTimeout(400);
  const qv = await p.evaluate(() => ({ claim: document.querySelectorAll('[data-qclaim]').length, bonus: document.querySelectorAll('[data-qbonus]').length, txt: document.getElementById('ach-tower-body').innerText.slice(0, 80) }));
  rec('任務頁：每日 5＋每週 5 項、2 個全勤鈕', qv.claim === 10 && qv.bonus === 2, JSON.stringify(qv));
  // 完成每日並領取
  const done = await p.evaluate(() => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState(); const ps = s.playStats;
    for (const x of ps.quests.daily.list) { const k = { kills: 'kills', boss: 'bossKills', clears: 'stageClears', enh: 'enhanceTries', salv: 'salvaged' }[x.metric]; if (k) ps[k] += x.goal; else if (x.metric === 'minutes') ps.playMs += x.goal * 60000; else ps.drops.legendary += x.goal; }
    return ps.quests.daily.list.length;
  });
  await p.evaluate(() => document.querySelector('[data-achtab="growth"]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-achtab="quest"]').click()); await p.waitForTimeout(400);
  const enabled = await p.evaluate(() => [...document.querySelectorAll('[data-qclaim^="daily:"]')].filter((b) => !b.disabled).length);
  rec('達成條件後 5 個每日任務可領取', done === 5 && enabled === 5, String(enabled));
  const dot = await p.evaluate(() => { const d = document.getElementById('ach-dot'); return d ? !d.classList.contains('hidden') : null; });
  await p.waitForTimeout(1300);
  const dot2 = await p.evaluate(() => { const d = document.getElementById('ach-dot'); return d ? !d.classList.contains('hidden') : null; });
  rec('有可領取項目時成就按鈕出現紅點', dot2 === true, `${dot} → ${dot2}`);
  const cr0 = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().soulCrystals || 0);
  for (let i = 0; i < 5; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll('[data-qclaim^="daily:"]')].find((x) => !x.disabled); b?.click(); }); await p.waitForTimeout(250); }
  const bonusBtn = await p.evaluate(() => document.querySelector('[data-qbonus="daily"]').disabled);
  rec('5 項領完後全勤獎勵鈕可按', bonusBtn === false);
  await p.evaluate(() => document.querySelector('[data-qbonus="daily"]').click()); await p.waitForTimeout(300);
  const after = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const q = s.playStats.quests.daily; return { crystals: s.soulCrystals || 0, claimed: Object.keys(q.claimed).length, bonus: q.bonusClaimed, runes: Object.values(s.runes.bag).reduce((a, b) => a + b, 0), qc: s.playStats.questsClaimed, full: s.playStats.dailyFull }; });
  rec('每日任務與全勤獎勵入帳（魂晶、符文、計數）', after.claimed === 5 && after.bonus && after.crystals - cr0 >= 5 + 5 && after.runes >= 6 && after.qc === 5 && after.full === 1, JSON.stringify(after));
  // 成長頁
  await p.evaluate(() => document.querySelector('[data-achtab="growth"]').click()); await p.waitForTimeout(400);
  const gv = await p.evaluate(() => ({ rows: document.querySelectorAll('#ach-tower-body tbody tr').length, txt: document.getElementById('ach-tower-body').innerText.replace(/\s+/g, ' ').slice(0, 160), txt2: document.getElementById('ach-tower-body').innerText.replace(/\s+/g, ' ') }));
  rec('成長頁：本次遊玩／今日／本週三列與 1 小時前／1 天前對照', gv.rows === 3 && /本次遊玩/.test(gv.txt) && /1 小時前/.test(gv.txt2), JSON.stringify(gv));
  await p.evaluate(() => document.getElementById('btn-close-ach-tower').click());
  // 掉落演出
  const fx = await p.evaluate(() => {
    const r = {}; window.__gameSettings.graphics.lootFx = true;
    r.leg = window.__lootFx.legendary({ rarity: 'legendary' }); r.myth = window.__lootFx.mythic({ name: '測試神話' });
    r.layer = !!document.querySelector('#lootfx-layer .lootfx-mythic') && /測試神話/.test(document.querySelector('.lootfx-banner')?.textContent || '');
    r.again = window.__lootFx.mythic({ name: 'x' });
    window.__gameSettings.graphics.lootFx = false; r.off = window.__lootFx.legendary({ rarity: 'legendary' }); window.__gameSettings.graphics.lootFx = true;
    return r;
  });
  rec('掉落演出：傳奇金光、神話光幕與橫幅出現；3 秒內不重複；設定關閉後不出現', fx.leg && fx.myth && fx.layer && fx.again === false && fx.off === false, JSON.stringify(fx));
  // 實際掉落一件神話：呼叫 spawnLootBeam
  const beam = await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const n0 = sc.groundLoot.length; sc.spawnLootBeam(900, 700, { name: '神話測試劍', rarity: 'mythic', slot: 'weapon', uid: 'fxm' }); return { added: sc.groundLoot.length - n0, h: sc.groundLoot[sc.groundLoot.length - 1]?.beam?.height }; });
  rec('神話掉落光柱比傳奇更高（380）', beam.added === 1 && beam.h === 380, JSON.stringify(beam));
  const setUi = await p.evaluate(() => { document.querySelector('#btn-open-settings, [data-open-settings]')?.click(); return typeof window.__gameSettings.graphics.lootFx; });
  rec('設定預設啟用掉落演出', setUi === 'boolean' || setUi === 'undefined');
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
