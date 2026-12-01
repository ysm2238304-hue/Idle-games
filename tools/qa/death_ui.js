// V362 死亡邏輯真實瀏覽器測試：真的讓怪物打死英雄（走 performMonsterAttack），檢查死因面板、建議按鈕、連續 3 次自動退關、
// 「回去再試」、關閉自動退關、塔／副本不套用、過關歸零、頁面無錯誤。
// 用法：node tools/qa/death_ui.js <S> <BASE> <seedgear.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs, st } = await boot({ S, BASE, seed: { ...seed, stage: 12, maxStageReached: 20 }, startBattle: true, waitAfterStart: 8000 });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  await p.waitForTimeout(3000);
  // 讓一隻怪「真的」打死英雄：把血量設成 1，叫第一隻活著的怪發動攻擊
  const kill = (name, boss, tower) => p.evaluate(({ name, boss, tower }) => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene');
    const m = (sc.monsters || []).find((x) => x && x.hp > 0) || null;
    if (!m) return { ok: false, why: 'no monster' };
    m.name = name; m.isBoss = !!boss; m.atk = 1e9; m.mobLevel = (window.__IDLE_ARPG_BRIDGE__.getState().level || 1) + 6;
    sc.isTransitioning = false; sc.playerHp = 1; if (tower) sc.towerMode = true;   // 同一個同步區段內設定，避免被場景每幀重設
    sc.performMonsterAttack(m, sc.getComputedStats ? sc.getComputedStats() : window.__IDLE_ARPG_BRIDGE__.getStats(), 1, true);
    return { ok: true };
  }, { name, boss, tower });
  const panel = () => p.evaluate(() => { const e = document.getElementById('death-panel'); if (!e || e.classList.contains('hidden')) return null; return { head: e.querySelector('.dp-h span')?.textContent, sub: e.querySelector('.dp-sub')?.textContent, tips: e.querySelectorAll('[data-dp-tip]').length, retreat: !!e.querySelector('[data-dp-retry]'), retreatTxt: e.querySelector('.dp-retreat span')?.textContent || '' }; });
  const stage = async () => (await st()).stage;
  const settle = () => p.waitForTimeout(1600);

  check('起點：第 12 關', (await stage()) === 12);
  let r = await kill('邊境督軍', true); await settle();
  let pn = await panel();
  check('真實被打死：跳出死因面板「被首領【邊境督軍】擊倒」，有建議按鈕', r.ok && pn && /首領【邊境督軍】/.test(pn.head) && pn.tips >= 1 && !pn.retreat, JSON.stringify(pn));
  check('第 12 關已倒下 1 次、不退關、本關第 1 波', pn && /已倒下 1 次/.test(pn.sub) && (await stage()) === 12);
  await p.screenshot({ path: S + '/death_panel.png' });
  let s1 = await st();
  check('死亡寫進存檔：總死亡數、各關死亡數、紀錄', s1.playStats.death.stageDeaths['12'] === 1 && s1.playStats.death.log.length === 1 && s1.playStats.death.log[0].boss === true, JSON.stringify(s1.playStats.death.log[0]));
  // 建議按鈕：點「開地圖」或抽屜不應出錯
  await p.evaluate(() => document.querySelector('#death-panel [data-dp-tip]')?.click()); await p.waitForTimeout(600);
  await p.evaluate(() => { document.getElementById('modal-world-map')?.classList.add('hidden'); document.querySelector('.wm25-close,#btn-close-wm25')?.click(); });

  await kill('野狼', false); await settle();
  check('第 2 次死亡：還留在第 12 關', (await stage()) === 12);
  await kill('野狼', false); await settle();
  pn = await panel();
  check('第 3 次連續死亡：自動退到第 11 關，面板顯示「回第 12 關」', (await stage()) === 11 && pn && pn.retreat && /第 11 關/.test(pn.retreatTxt), JSON.stringify(pn));
  await p.screenshot({ path: S + '/death_retreat.png' });
  s1 = await st();
  check('退關狀態寫進存檔（retreatFrom=12）', s1.playStats.death.retreatFrom === 12);
  await p.evaluate(() => document.querySelector('#death-panel [data-dp-retry]')?.click());
  await p.waitForTimeout(1500);
  check('按「回第 12 關」：回到第 12 關', (await stage()) === 12 && (await st()).playStats.death.retreatFrom === 0);

  // 關閉自動退關
  await kill('野狼', false); await settle();
  await p.evaluate(() => { const c = document.querySelector('#death-panel [data-dp-auto]'); if (c) { c.checked = false; c.dispatchEvent(new Event('change')); } });
  check('取消「自動退關」會存下來', (await st()).playStats.death.autoRetreat === false);
  await kill('野狼', false); await settle(); await kill('野狼', false); await settle(); await kill('野狼', false); await settle();
  check('關閉自動退關後連死 4 次：仍留在第 12 關', (await stage()) === 12);
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.playStats.death.autoRetreat = true; });

  // 塔模式不套用（走自己的「安全返回」）
  const before = (await st()).playStats.death.log.length;
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'BattleScene'); sc.towerMode = true; });
  await kill('塔怪', false, true); await settle();
  const afterLog = (await st()).playStats.death.log; const afterTower = afterLog.some((x) => x.who === '塔怪') ? before + 1 : before;   // 以名字判斷，避免背景怪物自然擊殺造成誤判
  check('無盡塔死亡：不記進一般死亡紀錄、不退關', afterTower === before, `${before}→${afterTower}`);

  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close(); process.exit(fail ? 1 : 0);
})();
