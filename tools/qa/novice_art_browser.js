// V393：男女主角（無職旅人）專屬美術在真實戰鬥中出現：待機／走路／普攻 1 的動畫鍵、圖集載入、沒有 404 與頁面錯誤。
// 用法：QA_FF=isekai node tools/qa/novice_art_browser.js <S> <BASE>   （連拍存到 <S>/novice_*.png）
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const seedOf = (g) => ({ classId: 'warrior', nickname: 'Art01', characterCreated: true, saveVersion: 3, level: 3, isekai: { awakening: { stage: 'novice' }, gender: g, system: { id: 'crit_core', tier: 0, seed: 1 }, scripts: { seen: { main_ch0_prologue: true, draw: true, main_isekai_lv02: true }, flags: {} } } });
  for (const [g, pre] of [['m', 'xm'], ['f', 'xf']]) {
    const bad404 = [];
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf(g), startBattle: true, waitAfterStart: 3000 });
    p.on('response', (r) => { if (r.status() === 404) bad404.push(r.url().split('/').slice(-2).join('/')); });
    const seen = new Set(); let shot = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < 25000) {
      const s = await p.evaluate(() => {
        const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'BattleScene');
        if (!sc || !sc.hero) return null;
        const a = sc.hero.anims;
        return { key: a.currentAnim?.key || '', tex: Object.keys(sc.textures.list).filter((k) => /dir12/.test(k)), scale: sc.hero.scaleX };
      });
      if (s) { seen.add(s.key); if (shot < 1 && new RegExp(`^${pre}12_a\\d+_walk$`).test(s.key)) { await p.screenshot({ path: `${S}/novice_${g}_walk.png` }); shot++; } }
      if (['idle', 'walk', 'atk1'].every((k) => [...seen].some((x) => x.startsWith(pre + '12_') && x.endsWith('_' + k)))) break;
      await p.waitForTimeout(150);
    }
    const keys = [...seen];
    ok(keys.some((k) => new RegExp(`^${pre}12_a\\d+_idle$`).test(k)), `${g}：出現 ${pre}12 待機（${keys.filter((k) => /idle/.test(k)).join(',')}）`);
    ok(keys.some((k) => new RegExp(`^${pre}12_a\\d+_walk$`).test(k)), `${g}：出現 ${pre}12 走路`);
    ok(keys.some((k) => new RegExp(`^${pre}12_a\\d+_atk1$`).test(k)), `${g}：出現 ${pre}12 普攻 1`);
    console.log(`${g}：（紀錄）看過的動畫 ${keys.slice(0, 8).join(' ')}`);
    await p.screenshot({ path: `${S}/novice_${g}_battle.png` });
    ok(bad404.length === 0, `${g}：沒有 404` + (bad404.length ? '：' + bad404.join(',') : ''));
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, `${g}：沒有頁面錯誤` + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  // 主城：站著不動用待機、走動用走路（兩種性別各測一次）
  for (const [g, pre] of [['m', 'xm'], ['f', 'xf']]) {
    const { b, p, errs } = await boot({ S, BASE, plaza: true, seed: { ...seedOf(g), stage: 12, maxStageReached: 25 }, startBattle: false, waitAfterStart: 9000, viewport: { width: 1280, height: 800 } });
    const key = () => p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); return sc?.hero?.anims?.currentAnim?.key || ''; });
    await p.waitForTimeout(2500);
    const idle = await key();
    ok(new RegExp(`^${pre}12_a\\d+_idle$`).test(idle), `主城 ${g}：站著＝${idle}`);
    await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((x) => x.scene.key === 'TownScene'); sc.hero.setPosition(4096, 2560); sc.cameras.main.centerOn(4096, 2560); });
    await p.waitForTimeout(500);
    await p.keyboard.down('d'); await p.waitForTimeout(700);
    const walk = await key();
    await p.screenshot({ path: `${S}/novice_${g}_town.png` });
    await p.keyboard.up('d');
    ok(new RegExp(`^${pre}12_a90_walk$`).test(walk), `主城 ${g}：往右走＝${walk}`);
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, `主城 ${g}：沒有頁面錯誤` + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
