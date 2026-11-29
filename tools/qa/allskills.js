// 全技能掃描：每個職業的全部技能（約 24～26 個），每 6 招一組實際出戰 25 秒，
// 檢查擊殺、錯誤、NaN，並從即時 DPS 統計（bySource）列出每個技能實際造成的傷害；
// 完全沒傷害的技能列為「未見傷害」（可能是增益／召喚／治療類，需人工確認）。
// 用法：node tools/qa/allskills.js <S> <BASE> <職業> <seedgear 資料夾> [skip-battle]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, CLS, DIR, SKIPB] = process.argv;
const ROOT = '/home/user/Idle-games';
(async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const m = await import(`${ROOT}/src/data/${CLS}Skills.js?v=326`);
  const B = m[Object.keys(m).find((k) => /_SKILLS$/.test(k))];
  const ids = Object.keys(B);
  const seed = JSON.parse(fs.readFileSync(`${DIR}/seedgear_${CLS}.json`, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 51 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const nameOf = (id) => B[id].name;
  await p.evaluate((cls) => {
    const sc = window.__G.scene.getScene('BattleScene');
    const fn = 'cast' + cls[0].toUpperCase() + cls.slice(1) + 'Skill';
    window.__casts = {};
    if (!sc[fn] || sc[fn].__wrapped) return;
    const orig = sc[fn].bind(sc);
    sc[fn] = (id, ...rest) => { window.__casts[id] = (window.__casts[id] || 0) + 1; return orig(id, ...rest); };
    sc[fn].__wrapped = true;
  }, CLS);
  if (!SKIPB) {
    for (let c = 0; c < ids.length; c += 6) {
      const chunk = ids.slice(c, c + 6);
      await p.evaluate(([cls, chunk, nodes]) => { const br = window.__IDLE_ARPG_BRIDGE__; const s = br.getState(); s.equippedSkillsByClass[cls] = chunk; nodes.forEach((n) => { s.skillTree[n] = 5; }); br.refreshUI(); s._k0 = s.kills || 0; window.__casts = {}; window.__G.scene.getScene('BattleScene').miniDpsHud?.meter?.reset?.(); }, [CLS, chunk, chunk.map((id) => B[id].treeNodeId)]);
      const e0 = errs.length;
      for (let k = 1; k <= 6; k++) { await p.keyboard.press(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyE', 'KeyR'][k - 1]); await p.waitForTimeout(300); }
      await p.waitForTimeout(25000);
      const r = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const sc = window.__G.scene.getScene('BattleScene'); const bs = {}; (sc.miniDpsHud?.meter?.bySource || new Map()).forEach((v, k) => { bs[k] = { dmg: v.dmg, hits: v.hits }; }); return { kills: (s.kills || 0) - (s._k0 || 0), hp: sc.playerHp, nan: ['gold', 'exp', 'kills'].filter((k) => !Number.isFinite(s[k])), bs, casts: { ...window.__casts }, mp: Math.round(sc.playerMp), mmp: Math.round(sc.playerMaxMp) }; });
      const noDmg = chunk.filter((id) => !(r.bs[nameOf(id)] && r.bs[nameOf(id)].dmg > 0)).map((id) => `${id}(${nameOf(id)})`);
      const badDmg = Object.entries(r.bs).filter(([, v]) => !Number.isFinite(v.dmg) || v.dmg < 0).map(([k]) => k);
      rec(`${CLS}：技能組 ${c / 6 + 1} 傷害統計無異常值`, badDmg.length === 0, badDmg.join(','));
      const neverCast = chunk.filter((id) => !r.casts[id]).map((id) => `${id}(${nameOf(id)})`);
      out.push(`   info 施放次數：${chunk.map((id) => `${nameOf(id)}×${r.casts[id] || 0}`).join('、')}｜法力 ${r.mp}/${r.mmp}`);
      if (neverCast.length) out.push(`   WARN 25 秒內從未施放：${neverCast.join('、')}`);
      out.push(`   info 未見傷害：${noDmg.length ? noDmg.join('、') : '無'}｜來源：${Object.entries(r.bs).map(([k, v]) => k + ' ' + v.hits + '次').join('、')}`);
      rec(`${CLS}：技能組 ${c / 6 + 1}（${chunk.join(',')}）出戰 25 秒`, r.kills > 0 && r.nan.length === 0 && errs.length === e0, `擊殺 ${r.kills}${errs.length > e0 ? ' 新錯誤：' + errs.slice(e0).slice(0, 2).join('|') : ''}`);
    }
  }
  console.log(out.join('\n')); console.log('錯誤', errs.length, [...new Set(errs)].slice(0, 5));
  await b.close();
})();
