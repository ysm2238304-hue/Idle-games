// V362 死亡邏輯純測試：記錄、連續死亡計數、自動退關、過關歸零、診斷建議、存檔往返、壞資料
// 用法：node tools/qa/death.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const D = await import(`${R}/logic/deathLogic.js${ver}`);
const out = []; let fail = 0;
const chk = (c, m, x = '') => { out.push((c ? 'ok   ' : 'FAIL ') + m + (!c && x ? '：' + x : '')); if (!c) fail++; };
const fresh = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; s.stage = 12; return s; };
const T = 1e12;

{
  const s = fresh();
  const r1 = D.recordDeath(s, { who: '邊境督軍', boss: true, dmg: 900, lvGap: 5, mit: 0.2, stage: 12 }, T);
  chk(r1.streak === 1 && r1.stageDeaths === 1 && !r1.retreat && s.playStats.deaths === 1, '第 1 次死亡：連續 1、不退關、總死亡數 +1', JSON.stringify(r1));
  const r2 = D.recordDeath(s, { who: '野狼', stage: 12 }, T + 60000);
  chk(r2.streak === 2 && !r2.retreat, '同一關 1 分鐘後再死：連續 2');
  const r3 = D.recordDeath(s, { who: '野狼', stage: 12 }, T + 120000);
  chk(r3.streak === 3 && r3.retreat && r3.retreat.from === 12 && r3.retreat.to === 11, '第 3 次：自動退到第 11 關', JSON.stringify(r3));
  chk(s.playStats.death.retreatFrom === 12 && s.playStats.death.streak.n === 0, '記住退關前的關卡；連續歸零');
  const r4 = D.recordDeath(s, { who: '野狼', stage: 11 }, T + 180000);
  chk(r4.streak === 1 && !r4.retreat, '退關後在新的一關重新計算');
  chk(s.playStats.death.log.length === 4 && s.playStats.death.stageDeaths['12'] === 3 && s.playStats.death.stageDeaths['11'] === 1, '紀錄與各關死亡數');
}
{
  const s = fresh();
  D.recordDeath(s, { stage: 12 }, T); D.recordDeath(s, { stage: 12 }, T + 1000);
  D.resetStreak(s);
  const r = D.recordDeath(s, { stage: 12 }, T + 2000);
  chk(r.streak === 1 && !r.retreat, '過關／換關（resetStreak）後連續歸零');
  const s2 = fresh();
  D.recordDeath(s2, { stage: 12 }, T); D.recordDeath(s2, { stage: 12 }, T + 1000);
  const r2 = D.recordDeath(s2, { stage: 12 }, T + 1000 + D.STREAK_WINDOW_MS + 1);
  chk(r2.streak === 1 && !r2.retreat, '隔超過 10 分鐘再死：不算連續');
  const s3 = fresh(); const d = D.recordDeath(s3, { stage: 5 }, T); D.recordDeath(s3, { stage: 6 }, T + 1); const r3 = D.recordDeath(s3, { stage: 5 }, T + 2);
  chk(r3.streak === 1, '輪流死在不同關：不算連續');
}
{
  const s = fresh(); s.playStats.death = D.sanitizeDeath({ autoRetreat: false });
  let r; for (let i = 0; i < 5; i++) r = D.recordDeath(s, { stage: 12 }, T + i * 1000);
  chk(r.streak === 5 && !r.retreat && s.playStats.death.retreatFrom === 0, '關閉自動退關：一直留在原關');
  const s1 = fresh(); s1.stage = 1; let r1; for (let i = 0; i < 4; i++) r1 = D.recordDeath(s1, { stage: 1 }, T + i * 1000);
  chk(!r1.retreat, '第 1 關不會再往下退');
  D.clearRetreat(s); chk(s.playStats.death.retreatFrom === 0, 'clearRetreat');
}
{
  const s = fresh(); s.skillPoints = 2; s.gold = 1e9;
  const dg = D.diagnose(s, { who: '督軍', boss: true, lvGap: 6, mit: 0.2 }, { from: 12, to: 11 });
  const txt = dg.tips.map((t) => t.text).join('｜');
  chk(/首領【督軍】/.test(dg.headline) && dg.tips.length <= 4 && dg.retreat.to === 11, '首領死因標題、最多 4 條建議、帶退關資訊', dg.headline);
  chk(/高 6 級/.test(txt) && dg.tips[0].action.type === 'map', '等級落後 → 第一條建議是去地圖', txt);
  chk(/護甲偏低/.test(txt) || dg.tips.length === 4, '護甲低有提示（或被截斷）');
  const s2 = fresh(); s2.skillPoints = 0;
  const d2 = D.diagnose(s2, { who: '野狼', boss: false, lvGap: 0, mit: 0.6 });
  chk(d2.tips.length === 1 && d2.tips[0].action.type === 'map' && /被【野狼】/.test(d2.headline), '沒有可建議時給預設：退一關刷', JSON.stringify(d2.tips));
  const bad = D.diagnose(fresh(), null);
  chk(bad.tips.length >= 1, '資訊缺漏也不拋錯');
}
{
  const s = fresh(); D.recordDeath(s, { who: 'X', stage: 7, boss: true, dmg: 5, lvGap: 1, mit: 0.5 }, T); save.saveGame(s);
  const l = save.loadGame();
  chk(l.playStats.death.log.length === 1 && l.playStats.death.stageDeaths['7'] === 1 && l.playStats.deaths === 1, '存檔往返');
  const d = D.sanitizeDeath({ log: [null, { stage: 999, who: 5, dmg: -3, mit: 9 }, 'x'], stageDeaths: { 0: 1, 5: -2, abc: 4, 100: 7 }, streak: { stage: 'a', n: 1e9 }, autoRetreat: false, retreatFrom: -4 });
  chk(d.log.length === 1 && d.log[0].stage === 100 && d.log[0].dmg === 0 && d.log[0].mit === 1 && d.stageDeaths['100'] === 7 && !('0' in d.stageDeaths) && d.stageDeaths['5'] === 0 && d.streak.n === 99 && d.autoRetreat === false && d.retreatFrom === 0, '壞資料清理', JSON.stringify(d));
  const many = {}; for (let i = 1; i <= 150; i++) many[i] = 1;
  chk(Object.keys(D.sanitizeDeath({ stageDeaths: many }).stageDeaths).length <= 100, '各關死亡數最多 100 筆');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  chk(save.loadGame().playStats.death.autoRetreat === true, '舊存檔補預設（自動退關開）');
}
console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
