// 技能樹配點：每個職業在 Lv.100 把技能點全部投入（+1 鈕），驗證每按一次扣 1 點、等級不超過上限（20，V334）、
// 所有技能預設 Lv.1（UI 以 Lv1 起算；V334 起第一次學會的技能會自動裝進空格）、手動「裝」可裝上技能、關鍵被動可切換、洗點後點數與等級校準且技能欄清空、全程無 NaN
// 用法：node tools/qa/skilltree.js <S> <BASE> <seedgear 資料夾> [職業,…]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, DIR, CL] = process.argv;
(async () => {
  let bad = 0;
  for (const cls of (CL || 'warrior,ranger,mage,paladin,necro,assassin').split(',')) {
    const seed = JSON.parse(fs.readFileSync(`${DIR}/seedgear_${cls}.json`, 'utf8'));
    const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11, level: 100 }, startBattle: true });
    const out = [];
    const rec = (n, ok, x = '') => { if (!ok) bad++; out.push(`${ok ? 'ok  ' : 'FAIL'} ${cls}：${n}${x ? ' — ' + x : ''}`); };
    const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { sp: s.skillPoints, tree: { ...s.skillTree }, eq: [...(s.equippedSkillsByClass[s.classId] || [])], ks: s.activeKeystone, lv: s.level, nan: !Number.isFinite(s.skillPoints) }; });
    // 重置到乾淨：洗點後有等級對應的點數
    await p.keyboard.press('KeyK'); await p.waitForTimeout(700);
    await p.evaluate(() => document.getElementById('v238-reset-tree-btn')?.click()); await p.waitForTimeout(500);
    const r0 = await st();
    rec('洗點後點數 > 0 且技能欄清空', r0.sp > 50 && r0.eq.every((x) => !x), `點數 ${r0.sp}，技能欄 ${JSON.stringify(r0.eq)}`);
    // 投點：每次按一個「+1」，檢查點數 -1
    let presses = 0, wrongDelta = 0;
    for (let i = 0; i < 400; i++) {
      const before = (await st()).sp;
      const did = await p.evaluate(() => { const bt = [...document.querySelectorAll('#v294-win-tree [data-st-up]:not([disabled])')][0]; if (!bt) return false; bt.click(); return bt.dataset.stUp; });
      if (!did) break; presses++;
      const after = (await st()).sp;
      if (after !== before - 1 && after !== before) wrongDelta++;       // 等級已滿時 handler 會不扣點直接返回
      if (after > before) wrongDelta++;
    }
    const r1 = await st();
    const overMax = Object.entries(r1.tree).filter(([, v]) => v > 20).map(([k, v]) => `${k}=${v}`);
    rec('逐次投點：點數不會增加、扣點量正確', wrongDelta === 0, `按了 ${presses} 次，剩 ${r1.sp} 點`);
    rec('沒有技能等級超過上限 20', overMax.length === 0, overMax.join(','));
    rec('技能可升到 Lv.11 以上（突破舊上限 10）', Math.max(0, ...Object.values(r1.tree)) > 10, `最高 ${Math.max(0, ...Object.values(r1.tree))}`);
    rec('投點後點數非負、無 NaN', r1.sp >= 0 && !r1.nan);
    rec('投點後技能等級上升（>=2）', Object.values(r1.tree).some((v) => v >= 2), `最高 ${Math.max(0, ...Object.values(r1.tree))}`);
    // 手動裝備
    const eqTest = await p.evaluate(() => { const nodes = [...document.querySelectorAll('#v294-win-tree [data-st-eq]')]; const bt = nodes[nodes.length - 1]; if (!bt) return null; const id = bt.dataset.stEq; bt.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { id, eq: s.equippedSkillsByClass[s.classId] }; });
    rec('點「裝」可把技能裝上技能欄', !!eqTest && eqTest.eq.includes(eqTest.id), JSON.stringify(eqTest));
    // 關鍵被動
    const ks = await p.evaluate(() => { const btns = [...document.querySelectorAll('#v294-win-tree [data-st-ks]')]; if (btns.length < 2) return { n: btns.length }; const second = btns[1]; second.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { n: btns.length, id: second.dataset.stKs, active: JSON.stringify(s.activeKeystone || null) }; });
    rec('關鍵被動可切換', ks.n >= 1 && (ks.n < 2 || (ks.active || '').includes(ks.id)), JSON.stringify(ks));
    // 再洗點：點數回到與第一次相同（無點數憑空增減）
    await p.evaluate(() => document.getElementById('v238-reset-tree-btn')?.click()); await p.waitForTimeout(500);
    const r2 = await st();
    rec('再次洗點：點數與第一次洗點相同（沒有憑空增減）', r2.sp === r0.sp, `${r0.sp} → ${r2.sp}`);
    rec('洗點後等級回到 1（只剩預設節點）', Object.values(r2.tree).every((v) => v <= 1), JSON.stringify(Object.entries(r2.tree).filter(([, v]) => v > 1)));
    // 帶著技能樹出戰
    const e0 = errs.length; await p.keyboard.press('Escape'); await p.waitForTimeout(8000);
    rec('配點後戰鬥正常、無新錯誤', errs.length === e0, errs.slice(e0).slice(0, 2).join('|'));
    console.log(out.join('\n') + (errs.length ? '\n錯誤 ' + [...new Set(errs)].slice(0, 3).join(' | ') : ''));
    await b.close();
  }
  console.log(`\n共 ${bad} 項需要注意`);
})();
