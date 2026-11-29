// 轉生連續多輪：每輪把最高關卡設為 100 後按 V 面板轉生，驗證魂晶累積、次數遞增、等級／關卡／金幣重置、裝備保留、屬性加成隨魂晶成長、無 NaN
// 用法：node tools/qa/rebirth.js <S> <BASE> <seed.json> [輪數]
const { boot } = require('./lib.js');
const [,, S, BASE, SEEDFILE, N] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 91, maxStageReached: 100, soulCrystals: 0, rebirthCount: 0 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const stat = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const t = window.__IDLE_ARPG_BRIDGE__.getStats(); return { lv: s.level, stage: s.stage, maxStage: s.maxStageReached, gold: s.gold, cr: s.soulCrystals, rc: s.rebirthCount || 0, eq: Object.values(s.equipment).filter(Boolean).length, dps: Math.round(t.dps), hp: t.maxHp, atk: Math.round(t.atk), nan: Object.entries(t).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k) }; });
  const rows = [];
  let prev = await stat();
  for (let i = 1; i <= Number(N || 4); i++) {
    await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.maxStageReached = 100; s.level = 100; s.gold = 12345; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
    await p.keyboard.press('KeyV'); await p.waitForTimeout(900);
    const clicked = await p.evaluate(() => { const bt = document.querySelector('#btn-do-rebirth:not([disabled])'); if (!bt) return false; bt.click(); return true; });
    await p.waitForTimeout(1500);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const cur = await stat(); rows.push({ i, clicked, ...cur });
    rec(`第 ${i} 次轉生：按鈕可按、次數 +1`, clicked && cur.rc === prev.rc + 1, `rebirthCount ${prev.rc}→${cur.rc}`);
    rec(`第 ${i} 次轉生：魂晶增加`, cur.cr > prev.cr, `魂晶 ${prev.cr}→${cur.cr}`);
    rec(`第 ${i} 次轉生：等級／關卡／金幣重置，裝備保留`, cur.lv === 1 && cur.stage === 1 && cur.maxStage === 1 && cur.gold < 12345 && cur.eq === prev.eq, JSON.stringify({ lv: cur.lv, stage: cur.stage, gold: cur.gold, eq: cur.eq, eqBefore: prev.eq }));
    rec(`第 ${i} 次轉生：屬性無 NaN`, cur.nan.length === 0, cur.nan.join(','));
    prev = cur;
  }
  // 魂晶加成：同為 Lv.1，魂晶越多攻擊／血量應不下降
  const atk = rows.map((r) => r.atk), hp = rows.map((r) => r.hp);
  rec('屬性隨魂晶累積單調不下降（Lv.1 對比）', atk.every((v, i) => i === 0 || v >= atk[i - 1]) && hp.every((v, i) => i === 0 || v >= hp[i - 1]), `攻擊 ${atk.join('→')}｜血量 ${hp.join('→')}`);
  // 面板顯示的永久加成必須與實際公式一致（攻擊／生命：每顆 +8%，上限 +250%）
  await p.keyboard.press('KeyV'); await p.waitForTimeout(900);
  const shown = await p.evaluate(() => document.querySelector('#rebirth-container .rebirth-stats')?.innerText || '');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const crNow = (await stat()).cr;
  // V330：31.25 顆以內線性（每顆 +8%），之後 +250% × (魂晶/31.25)^0.45，不封頂
  const expectPct = Math.round(((crNow <= 31.25 ? 1 + crNow * 0.08 : 1 + 2.5 * Math.pow(crNow / 31.25, 0.45)) - 1) * 100);
  rec('轉生面板顯示的永久加成與實際公式一致', new RegExp('攻擊與生命 \\+' + expectPct + '%').test(shown), `魂晶 ${crNow}，預期 +${expectPct}%，面板：${shown.replace(/\s+/g, ' ').slice(0, 90)}`);
  // 戰鬥是否仍正常：轉生後再出戰 20 秒有殺怪
  await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); g._k0 = g.kills || 0; });
  await p.waitForTimeout(20000);
  const kills = await p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); return (g.kills || 0) - (g._k0 || 0); });
  rec('轉生後戰鬥仍正常（20 秒內有擊殺）', kills > 0, `擊殺 ${kills}`);
  console.log(out.join('\n')); console.log('錯誤', errs.length, [...new Set(errs)].slice(0, 5));
  await b.close();
})();
