// V344：版面編輯器實測（真實瀏覽器）：載入、拖曳建築即時重新檢查、改檔次、畫禁區造成不可達、復原、測試路徑。
// 用法：node tools/qa/town_editor.js <BASE> [截圖資料夾]
const { chromium } = require('playwright');
const [,, BASE, SHOTS] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const out = []; const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  await p.goto(`${BASE}/tools/town-editor/index.html?ch=1`); await p.waitForFunction(() => window.__editor && window.__editor.L && window.__editor.analysis, null, { timeout: 15000 });
  await p.waitForTimeout(600);
  const r0 = await p.evaluate(() => ({ b: window.__editor.L.buildings.length, err: window.__editor.analysis.errors.length, list: document.querySelectorAll('#listB div').length, rep: document.getElementById('report').textContent.slice(0, 80) }));
  rec('載入第 1 章：建築清單與檢查結果出現', r0.b === 9 && r0.list === 9 && r0.err === 0, JSON.stringify(r0));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/editor_ch1.png` });
  // 真實滑鼠：在畫布上點選鐵匠鋪並拖曳
  const pos = await p.evaluate(() => { const e = window.__editor; const bd = e.L.buildings.find((x) => x.id === 'smith'); const r = document.getElementById('cv').getBoundingClientRect(); return { doff: bd.door.x - bd.x, x: r.left + e.view.x + (bd.x) * e.view.s, y: r.top + e.view.y + (bd.y - 60) * e.view.s, ox: bd.x, oy: bd.y, s: e.view.s }; });
  await p.mouse.move(pos.x, pos.y); await p.mouse.down(); await p.mouse.move(pos.x + 120 * pos.s, pos.y + 40 * pos.s, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
  const r1 = await p.evaluate(() => { const bd = window.__editor.L.buildings.find((x) => x.id === 'smith'); return { x: bd.x, y: bd.y, doorOff: bd.door.x - bd.x, sel: window.__editor.sel }; });
  rec('拖曳建築：座標改變、門跟著走、保持選取', r1.x > pos.ox + 100 && r1.y > pos.oy + 20 && r1.doorOff === pos.doff && r1.sel?.id === 'smith', JSON.stringify(r1));
  // 外觀輪廓：建立、拖曳頂點
  await p.click('#bOl'); await p.waitForTimeout(250);
  const ol0 = await p.evaluate(() => { const b = window.__editor.L.buildings.find((x) => x.id === 'smith'); return b.outline ? b.outline.map((q) => [...q]) : null; });
  rec('建立外觀輪廓（6 個頂點）', ol0 && ol0.length === 6, JSON.stringify(ol0 && ol0.length));
  const vpos = await p.evaluate(() => { const e = window.__editor; const b = e.L.buildings.find((x) => x.id === 'smith'); const r = document.getElementById('cv').getBoundingClientRect(); const v = b.outline[3]; return { x: r.left + e.view.x + v[0] * e.view.s, y: r.top + e.view.y + v[1] * e.view.s, s: e.view.s }; });
  await p.mouse.move(vpos.x, vpos.y); await p.mouse.down(); await p.mouse.move(vpos.x + 40 * vpos.s, vpos.y - 30 * vpos.s, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
  const ol1 = await p.evaluate(() => window.__editor.L.buildings.find((x) => x.id === 'smith').outline);
  rec('拖曳輪廓頂點', ol1[3][0] - ol0[3][0] >= 35 && ol0[3][1] - ol1[3][1] >= 25, JSON.stringify([ol0[3], ol1[3]]));
  rec('輪廓不影響版面檢查', (await p.evaluate(() => window.__editor.analysis.errors.length)) === 0);
  // 改檔次：S→XL 應造成地基重疊或警告
  await p.evaluate(() => { const L = window.__editor.L; const g = L.buildings.find((x) => x.id === 'guild'); L.buildings.find((x) => x.id === 'alchemy').x = g.x - 80; window.__editor.analyze(); });
  const r2 = await p.evaluate(() => window.__editor.analysis.errors.concat(window.__editor.analysis.warnings).length);
  rec('即時檢查會回報問題（把煉金拖到公會旁邊重疊）', r2 > 0, String(r2));
  // 復原
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Control+z'); await p.waitForTimeout(120); }
  await p.waitForTimeout(200);
  const r3 = await p.evaluate(() => window.__editor.L.buildings.find((x) => x.id === 'smith').x);
  rec('Ctrl+Z 連按 3 次：復原到拖曳前（含輪廓步驟）', r3 === pos.ox, `${r1.x} → ${r3}（原本 ${pos.ox}）`);
  // 測試路徑
  await p.click('[data-tool="path"]');
  const pts = await p.evaluate(() => { const e = window.__editor; const r = document.getElementById('cv').getBoundingClientRect(); const f = (x, y) => ({ x: r.left + e.view.x + x * e.view.s, y: r.top + e.view.y + y * e.view.s }); return [f(2000, 1640), f(700, 1216)]; });
  await p.mouse.click(pts[0].x, pts[0].y); await p.mouse.click(pts[1].x, pts[1].y); await p.waitForTimeout(300);
  rec('測試路徑工具：HUD 顯示路徑 ✓', /路徑 ✓/.test(await p.textContent('#hud')), await p.textContent('#hud'));
  // 第 4 章
  await p.evaluate(() => window.__editor.load(4)); await p.waitForTimeout(800);
  const r4 = await p.evaluate(() => ({ ch: window.__editor.L.chapter, err: window.__editor.analysis.errors.length, polys: document.querySelectorAll('#listP div').length }));
  rec('切到第 4 章：載入並通過檢查', r4.ch === 4 && r4.err === 0 && r4.polys >= 7, JSON.stringify(r4));
  // 畫一道牆切斷庭院 → 檢查要報「走不到」
  await p.evaluate(() => { const L = window.__editor.L; L.terrain.blocked.push({ id: 'cut', kind: 'wall', poly: [[100, 1500], [3000, 1500], [3000, 1560], [100, 1560]] }); window.__editor.analyze(); });
  const r5 = await p.evaluate(() => window.__editor.analysis.errors.filter((e) => /走不到/.test(e)).length);
  rec('畫一道牆切斷南岸 → 回報走不到', r5 > 0, String(r5));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/editor_ch4_cut.png` });
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n')); console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
