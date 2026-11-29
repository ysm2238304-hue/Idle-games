// 角色與裝備視窗（I）：逐一點擊每個已穿戴欄位，再點檢視面板（#item-inspector）內所有可用按鈕（卸下、強化…），
// 驗證無 pageerror／console 錯誤、金幣／粉塵等不出現 NaN、卸下後背包件數 +1、穿回後件數還原。
// 用法：node tools/qa/gearsweep.js <S> <BASE> <seedgear_職業.json>
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, F] = process.argv;
(async () => {
  const seed = JSON.parse(fs.readFileSync(F, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11 }, startBattle: true });
  let bad = 0; const rec = (n, ok, x = '') => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`); };
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { inv: s.inventory.length, eq: Object.values(s.equipment || {}).filter(Boolean).length, nan: ['gold', 'dust', 'protectStones'].filter((k) => s[k] !== undefined && !Number.isFinite(s[k])) }; });
  const s0 = await st();
  await p.keyboard.press('KeyI'); await p.waitForTimeout(1000);
  const slots = await p.evaluate(() => [...document.querySelectorAll('#v294-win-gear .d4-eq-slot.is-equipped')].filter((e) => e.querySelector('.d4-slot-item-img')).length);
  rec('裝備視窗有已穿戴欄位', slots > 0, `${slots} 件（狀態 ${s0.eq} 件）`);
  let clicks = 0;
  for (let i = 0; i < slots; i++) {
    const info = await p.evaluate((i) => {
      const cells = [...document.querySelectorAll('#v294-win-gear .d4-eq-slot.is-equipped')].filter((e) => e.querySelector('.d4-slot-item-img'));
      const c = cells[i]; if (!c) return null; c.click();
      const box = document.getElementById('item-inspector');
      return { btns: box ? [...box.querySelectorAll('button:not([disabled])')].map((x) => x.id || x.textContent.trim().slice(0, 12)) : [] };
    }, i);
    clicks++;
    if (!info) continue;
    for (const id of info.btns) {
      if (/insp-unequip|卸下/.test(id)) continue;       // 卸下另行驗證
      await p.evaluate((id) => { const box = document.getElementById('item-inspector'); const el = [...box.querySelectorAll('button:not([disabled])')].find((x) => (x.id || x.textContent.trim().slice(0, 12)) === id); el?.click(); }, id).catch(() => {});
      clicks++; await p.waitForTimeout(250);
    }
    await p.waitForTimeout(200);
  }
  rec(`點擊 ${clicks} 次後無錯誤`, errs.length === 0, errs.slice(0, 3).join(' | '));
  const s1 = await st();
  rec('資源無 NaN', s1.nan.length === 0, s1.nan.join(','));
  // 換裝：遊戲沒有單獨「卸下」，穿新裝會把舊裝放回背包 → 每次換裝後「穿戴＋背包」總件數不變
  // 種子存檔背包是空的：把已穿戴裝備複製成 10 件不同 uid 的背包裝備
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); Object.values(s.equipment).filter(Boolean).forEach((e, i) => { for (let k = 0; k < 2; k++) s.inventory.push({ ...JSON.parse(JSON.stringify(e)), uid: `qa_${i}_${k}`, upgradeLevel: k * 3, name: e.name + '·複製' + k }); }); window.__IDLE_ARPG_BRIDGE__.refreshUI?.(); });
  await p.keyboard.press('KeyB'); await p.waitForTimeout(800);
  // 戰鬥中英雄會自動撿掉落物，使背包件數在量測之間 +1（真實行為、非複製錯誤）；先暫停戰鬥再量換裝
  await p.evaluate(() => { try { window.__G.scene.getScene('BattleScene')?.setPaused?.(true); } catch (e) {} });
  await p.waitForTimeout(400);
  let swaps = 0, totalBroken = 0;
  for (let k = 0; k < 14; k++) {
    const before = await st();
    const did = await p.evaluate((k) => {
      const cells = [...document.querySelectorAll('#v294-win-bag .inv-cell')]; const c = cells[k]; if (!c) return 'nocell';
      c.click(); const b = document.getElementById('insp-equip'); if (!b || b.disabled) return 'cannot'; b.click(); return 'equipped';
    }, k);
    await p.waitForTimeout(350);
    if (did !== 'equipped') continue;
    swaps++;
    const after = await st();
    if (after.eq + after.inv !== before.eq + before.inv) totalBroken++;
  }
  rec(`換裝 ${swaps} 次：穿戴＋背包總件數不變（無複製／遺失）`, swaps > 0 && totalBroken === 0, `異常 ${totalBroken} 次`);
  rec('換裝後仍無錯誤', errs.length === 0, errs.slice(0, 3).join(' | '));
  console.log(`\n${bad ? bad + ' 項失敗' : '全部通過'}；錯誤 ${errs.length}`);
  await b.close();
})();
