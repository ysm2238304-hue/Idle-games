// V394：無職期技能欄、HUD 頭像、序章對話立繪、離線經驗上限。用法：QA_FF=isekai node tools/qa/novice_v394_browser.js <S> <BASE>
const { boot } = require('./lib.js');
const [, , S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const seen = { main_ch0_prologue: true, draw: true, main_isekai_lv02: true };
  const seedOf = (g, lv = 3, sc = seen) => ({ classId: 'warrior', nickname: 'Nov01', characterCreated: true, saveVersion: 3, level: lv, isekai: { awakening: { stage: 'novice' }, gender: g, system: { id: 'crit_core', tier: 0, seed: 1 }, scripts: { seen: sc, flags: {} } } });
  for (const g of ['m', 'f']) {
    const bad404 = [];
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf(g), startBattle: true, waitAfterStart: 4000 });
    p.on('response', (r) => { if (r.status() === 404) bad404.push(r.url().split('/').slice(-2).join('/')); });
    const st = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { tree: s.skillTree, eq: s.equippedSkillsByClass?.warrior, av: document.getElementById('hud-hero-avatar')?.getAttribute('src') || '' }; });
    ok(st.tree.w_rend_slash === 1 && st.tree.w_lunging_strike === 1 && !(st.tree.w_whirlwind > 0), `${g}：進遊戲後技能樹只有兩招通用技`);
    ok(st.eq && st.eq[0] === 'w_rend_slash' && st.eq[1] === 'w_lunging_strike', `${g}：技能欄 = ${JSON.stringify(st.eq)}`);
    ok(st.av.includes(`avatar_novice_${g}.webp`), `${g}：HUD 頭像 = ${st.av}`);
    const avOk = await p.evaluate(() => { const i = document.getElementById('hud-hero-avatar'); return !!i && i.complete && i.naturalWidth > 0; });
    ok(avOk, `${g}：頭像圖片載入成功`);
    await p.waitForTimeout(2000);
    await p.screenshot({ path: `${S}/novice94_${g}_hud.png` });
    ok(bad404.length === 0, `${g}：沒有 404` + (bad404.length ? '：' + bad404.join(',') : ''));
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, `${g}：沒有頁面錯誤` + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  // 序章對話：內心獨白出現立繪
  {
    const { b, p, errs } = await boot({ S, BASE, seed: seedOf('f', 1, {}), startBattle: false, waitAfterStart: 5000 });
    let pic = null;
    for (let i = 0; i < 40 && !pic; i++) {
      pic = await p.evaluate(() => { const e = document.querySelector('#isekai-scene .is-pic'); if (e && e.style.display !== 'none' && /novice_f_/.test(e.style.backgroundImage || '')) return e.style.backgroundImage; return null; });
      if (pic) break;
      const nxt = await p.$('#isekai-scene .is-next'); if (nxt) await nxt.click().catch(() => {});
      await p.waitForTimeout(350);
    }
    ok(!!pic, `序章對話出現主角立繪：${pic || '(沒有)'}`);
    if (pic) await p.screenshot({ path: `${S}/novice94_prologue_pic.png` });
    const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
    ok(bad.length === 0, '序章：沒有頁面錯誤' + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
