// 人物 12 向普攻 1：真實瀏覽器實測（戰鬥場景）
//  ‧ 法師：朝 8 個方向出手 → 動畫鍵 m12_a<角度>_atk1、左右翻轉正確；攻擊結束回到同方向的 12 向待機
//  ‧ 法師 atk2 仍走舊 4 向（m_*_atk2）；戰士（尚無新圖）普攻仍是舊 4 向（w_*_atk1），不載入法師圖集
//  ‧ 沒有頁面錯誤、沒有 404
// 用法：node tools/qa/dir12_attack.js <S> <BASE> <seed 資料夾>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDS] = process.argv.slice(2);
const out = []; let fail = 0;
const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fail++; };
const info = (p) => p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); const a = sc.hero.anims; return { key: a.currentAnim?.key || '', flip: sc.hero.flipX, ang: sc._heroDir12?.dir12Angle ?? null, tex: sc.textures.exists('atlas_mage_dir12') }; });
async function run(cls) {
  const seed = JSON.parse(fs.readFileSync(`${SEEDS}/seedgear_${cls}.json`, 'utf8'));
  const failed404 = [];
  const r = await boot({ S, BASE, seed: { ...seed, classId: cls, stage: 12, maxStageReached: 25 }, startBattle: true, waitAfterStart: 9000 });
  r.p.on('response', (x) => { if (x.status() === 404) failed404.push(x.url().split('/').slice(-2).join('/')); });
  await r.p.waitForFunction(() => window.__G.scene.getScene('BattleScene')?.scene.isActive() && window.__G.scene.getScene('BattleScene').hero, null, { timeout: 60000 }).catch(() => {});
  await r.p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.setAutoMode('manual'); sc.isAutoAttackEnabled = () => false; });   // 關掉自動巡航／自動攻擊，免得自動戰鬥改掉面向
  await r.p.waitForTimeout(1500);
  r.failed404 = failed404;
  return r;
}
(async () => {
  let { b, p, errs, failed404 } = await run('mage');
  // 先走一步讓 12 向圖集載入（開場沒移動過）
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.hero.setPosition(sc.hero.x, sc.hero.y); });
  await p.keyboard.down('d'); await p.waitForTimeout(900); await p.keyboard.up('d'); await p.waitForTimeout(800);
  const dirs = [[0, 1, 0, false, '下'], [1, 1, 60, false, '右下'], [1, 0, 90, false, '右'], [1, -1, 150, false, '右上'], [0, -1, 180, false, '上'], [-1, -1, 150, true, '左上'], [-1, 0, 90, true, '左'], [-1, 1, 60, true, '左下'], [0.5, 1, 30, false, '偏右下 30°'], [0.87, -0.5, 120, false, '偏右上 120°']];
  for (const [dx, dy, ang, flip, name] of dirs) {
    await p.evaluate(([dx, dy]) => { const sc = window.__G.scene.getScene('BattleScene'); const L = Math.hypot(dx, dy); sc.faceHeroToward(sc.hero.x + dx / L * 300, sc.hero.y + dy / L * 300); sc.triggerHeroAttackAnim(300, 'atk1'); }, [dx, dy]);
    await p.waitForTimeout(80);
    const a = await info(p);
    check(`法師 普攻朝${name}：m12_a${ang}_atk1、翻轉 ${flip}`, a.key === `m12_a${ang}_atk1` && a.flip === flip, `${a.key} flip=${a.flip}`);
    await p.waitForTimeout(900);
    const i = await info(p);
    check(`法師 朝${name}攻擊結束：回到同方向待機（m12_a${ang}_idle、翻轉 ${flip}）`, i.key === `m12_a${ang}_idle` && i.flip === flip, `${i.key} flip=${i.flip}`);
  }
  // atk2 仍走舊 4 向
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.faceHeroToward(sc.hero.x + 300, sc.hero.y); sc.triggerHeroAttackAnim(300, 'atk2'); });
  await p.waitForTimeout(80);
  const a2 = await info(p);
  check('法師 atk2 仍是舊 4 向（m_right_atk2）', a2.key === 'm_right_atk2', a2.key);
  await p.waitForTimeout(700);
  check('法師：沒有頁面錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  await b.close();

  ({ b, p, errs, failed404 } = await run('warrior'));
  await p.evaluate(() => { const sc = window.__G.scene.getScene('BattleScene'); sc.faceHeroToward(sc.hero.x + 300, sc.hero.y); sc.triggerHeroAttackAnim(300, 'atk1'); });
  await p.waitForTimeout(80);
  const w = await info(p);
  check('戰士 普攻仍是舊 4 向（w_right_atk1）、未載入法師圖集', w.key === 'w_right_atk1' && !w.tex, `${w.key} tex=${w.tex}`);
  check('戰士：沒有頁面錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  check('戰士：沒有 404', failed404.length === 0, failed404.join(','));
  await b.close();
  console.log(out.join('\n'));
  console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
