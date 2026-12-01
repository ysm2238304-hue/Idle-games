// 真實瀏覽器：一鍵流派換套 → 點數當下結算、重新載入後不再被偷偷扣
// 用法：node tools/qa/respec_ui.js <S> <BASE> <seed.json>
const { boot } = require('./lib.js');
const fs = require('fs');
(async () => {
  const [,, S, BASE, SEED] = process.argv; const out = []; const bad = (m) => out.push('FAIL ' + m);
  const seed = JSON.parse(fs.readFileSync(SEED, 'utf8'));
  const { b, p } = await boot({ S, BASE, seed: { ...seed, classId: 'warrior', level: 100, skillPoints: 40, skillTree: { w_whirlwind: 1 } }, startBattle: false, waitAfterStart: 3000 });
  const snap = () => p.evaluate(() => { const g = window.__IDLE_ARPG_BRIDGE__.getState(); const sp = Object.values(g.skillTree || {}).reduce((s, l) => s + Math.max(0, l - 1), 0); return { pts: g.skillPoints, spent: sp, school: (g.schoolSkills || {}).warrior || [] }; });
  const click = (i) => p.evaluate((i) => { const bs = [...document.querySelectorAll('[data-warrior-preset]')]; bs[i].click(); return bs.length; }, i);
  const a = await snap(); const n = await click(0); await p.waitForTimeout(400); const s1 = await snap();
  await click(1); await p.waitForTimeout(400); const s2 = await snap();
  await click(0); await p.waitForTimeout(400); const s3 = await snap();
  console.log(JSON.stringify({ n, a, s1, s2, s3 }));
  if (n < 2) bad('找不到一鍵流派按鈕');
  const total = a.pts + a.spent;
  for (const [k, s] of Object.entries({ s1, s2, s3 })) if (s.pts + s.spent !== total) bad(`${k} 總點數不守恆 ${s.pts}+${s.spent}≠${total}`);
  if (s2.spent > s1.spent + 1 || s3.spent > s1.spent + 1) bad('換套後已花點數膨脹');
  // 重新載入時的校準規則＝剩餘點數 ≤ 總點數(=等級) − 已花點數；換套後必須已經滿足，載入才不會再偷偷扣
  const lvl = await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState().level);
  if (s3.pts > lvl - s3.spent) bad(`載入校準會再扣點：${s3.pts} > ${lvl}-${s3.spent}`);
  await b.close();
  console.log(out.length ? out.join('\n') : 'PASS 換流派點數即時結算且重載不變');
  process.exit(out.length ? 1 : 0);
})();
