// 人多時找自己：在廣場餵 150 位假玩家（不需 Firebase），檢查
//  1. 自己頭上有星星、腳下有光環；社交列 ⭐ 可關閉／開啟
//  2. 只畫離我最近的 40 位；只有最近 12 位有名牌；近身玩家半透明且不吃點擊；其他玩家與自己同為 0.56 倍
//  3. 👥 按鈕可隱藏／顯示其他玩家（線上人數仍是 151）；小地圖其他玩家的點
//  4. 人群移動後，畫的名單會換成新的最近 40 位
// 用法：node tools/qa/crowd.js <S> <BASE> <seedgear.json> [截圖輸出資料夾]
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDF, SHOTS] = process.argv.slice(2);
(async () => {
  const seed = JSON.parse(fs.readFileSync(SEEDF, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, plaza: true, seed: { ...seed, stage: 12, maxStageReached: 25 }, startBattle: false, waitAfterStart: 9000, viewport: { width: 1600, height: 1000 } });
  const out = []; let fail = 0;
  const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!ok) fail++; };
  const ev = (fn, arg) => p.evaluate(fn, arg);
  await p.waitForTimeout(2500);

  // 1 自己的標記
  const m0 = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const h = sc.hero, m = sc.selfMarker; return { has: !!m, starVis: m?.star.visible, starAbove: m ? m.star.y < h.y - 60 : false, ring: m?.ring.visible, ringAtFeet: m ? Math.abs(m.ring.y - (h.y + 30)) < 2 : false, name: sc.heroNameText?.text }; });
  check('自己頭上有星星（在英雄上方）、腳下有光環', m0.has && m0.starVis && m0.starAbove && m0.ring && m0.ringAtFeet, JSON.stringify(m0));
  await p.click('#v274-self-marker', { force: true });
  await p.waitForTimeout(300);
  const m1 = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { star: sc.selfMarker.star.visible, ring: sc.selfMarker.ring.visible, pref: localStorage.getItem('town_self_marker') }; });
  check('社交列 ⭐：關閉後星星與光環都消失，偏好存起來', !m1.star && !m1.ring && m1.pref === '0', JSON.stringify(m1));
  await p.click('#v274-self-marker', { force: true });
  await p.waitForTimeout(300);
  const m2 = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { star: sc.selfMarker.star.visible, pref: localStorage.getItem('town_self_marker') }; });
  check('再按一次：星星回來', m2.star && m2.pref === '1', JSON.stringify(m2));

  // 2 餵 150 位假玩家：5 位貼身、其餘散在 0～3000px 內
  const cls = ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'];
  const players = await ev((cls) => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
    const hx = sc.hero.x, hy = sc.hero.y; const list = [];
    for (let i = 0; i < 5; i++) list.push({ uid: `near${i}`, name: `貼身${i}`, classId: cls[i % 6], level: 50, x: hx + (i - 2) * 22, y: hy + 6 + i * 4, updatedAt: Date.now() });
    for (let i = 0; i < 145; i++) { const a = (i * 2.399) % (Math.PI * 2), r = 140 + i * 20; list.push({ uid: `f${i}`, name: `玩家${i}`, classId: cls[i % 6], level: 20 + (i % 70), x: Math.round(hx + Math.cos(a) * r), y: Math.round(hy + Math.sin(a) * r * 0.6), updatedAt: Date.now() }); }
    window.__crowd = list; sc.mpSync._syncRemotePlayers(list);
    return list.length;
  }, cls);
  await p.waitForTimeout(6000);   // 其他五個職業的圖集要載入
  await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.mpSync._syncRemotePlayers(window.__crowd); });   // 圖集好了，再選一次
  await p.waitForTimeout(2500);
  const r = await ev(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const mp = sc.mpSync; const hx = sc.hero.x, hy = sc.hero.y;
    const actors = [...mp.remoteActors.values()];
    const expect = [...window.__crowd].sort((a, b) => (a.x - hx) ** 2 + (a.y - hy) ** 2 - ((b.x - hx) ** 2 + (b.y - hy) ** 2)).slice(0, 40).map((q) => q.uid);
    const have = actors.map((a) => a.uid);
    const near = actors.filter((a) => a.uid.startsWith('near'));
    return { n: actors.length, sameAsNearest40: expect.every((u) => have.includes(u)), labels: actors.filter((a) => a.label.visible).length, scale: [...new Set(actors.map((a) => +a.body.scaleX.toFixed(2)))],
      nearAlpha: near.map((a) => +a.body.alpha.toFixed(2)), nearInput: near.map((a) => !!a.body.input?.enabled), farAlpha: actors.filter((a) => a.uid.startsWith('f')).slice(0, 3).map((a) => +a.body.alpha.toFixed(2)),
      online: mp._onlineCount, dots: mp.getMinimapDots(80).length, badge: document.getElementById('v267-online-badge')?.textContent };
  });
  check('只畫離我最近的 40 位（餵了 150 位）', r.n === 40 && r.sameAsNearest40, `畫了 ${r.n}，與距離排名一致=${r.sameAsNearest40}`);
  check('名牌只有 12 位（最近的）', r.labels === 12, `名牌 ${r.labels}`);
  check('其他玩家與自己同為 0.56 倍', r.scale.length === 1 && r.scale[0] === 0.56, JSON.stringify(r.scale));
  check('貼身的 5 位半透明（< 0.7）且不吃點擊；遠處的是不透明', r.nearAlpha.every((a) => a < 0.7) && r.nearInput.every((v) => !v) && r.farAlpha.every((a) => a > 0.95), JSON.stringify({ near: r.nearAlpha, input: r.nearInput, far: r.farAlpha }));
  check('線上人數 = 151；小地圖有 80 個點', r.online === 151 && r.dots === 80 && /151/.test(r.badge || ''), JSON.stringify({ online: r.online, dots: r.dots, badge: r.badge }));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/crowd_visible.png` });

  // 3 隱藏他人
  await p.click('#v274-hide-others', { force: true });
  await p.waitForTimeout(900);
  const h1 = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { n: sc.mpSync.remoteActors.size, online: sc.mpSync._onlineCount, pref: localStorage.getItem('town_hide_others'), dots: sc.mpSync.getMinimapDots(80).length }; });
  check('👥 隱藏其他玩家：畫面 0 位、線上人數與小地圖點仍在', h1.n === 0 && h1.online === 151 && h1.pref === '1' && h1.dots === 80, JSON.stringify(h1));
  if (SHOTS) await p.screenshot({ path: `${SHOTS}/crowd_hidden.png` });
  await p.click('#v274-hide-others', { force: true });
  await p.waitForTimeout(1500);
  const h2 = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { n: sc.mpSync.remoteActors.size, pref: localStorage.getItem('town_hide_others') }; });
  check('再按一次：其他玩家回來（40 位）', h2.n === 40 && h2.pref === '0', JSON.stringify(h2));

  // 4 英雄走遠：名單換成新的最近 40 位
  await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const l = window.__crowd; const far = l[l.length - 1]; sc.hero.setPosition(far.x, far.y); sc.cameras.main.centerOn(far.x, far.y); });
  await p.waitForTimeout(2500);
  const w = await ev(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); const hx = sc.hero.x, hy = sc.hero.y; const have = [...sc.mpSync.remoteActors.keys()]; const expect = [...window.__crowd].sort((a, b) => (a.x - hx) ** 2 + (a.y - hy) ** 2 - ((b.x - hx) ** 2 + (b.y - hy) ** 2)).slice(0, 40).map((q) => q.uid); return { n: have.length, overlap: expect.filter((u) => have.includes(u)).length }; });
  check('英雄走到人群另一端：畫的名單換成新的最近 40 位（重疊 ≥ 38）', w.n <= 48 && w.overlap >= 38, JSON.stringify(w));

  check('頁面沒有錯誤', errs.length === 0, errs.slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
