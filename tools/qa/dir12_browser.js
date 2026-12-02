// 人物 12 向走路：真實瀏覽器實測（主城）
//  ‧ 法師：朝 8 個方向走，動畫鍵、左右翻轉、播放速度、位移方向都對；走完停下回到待機
//  ‧ 換方向時步伐相位保留（不從第 0 格重來）
//  ‧ 戰士（尚無新圖）：仍走舊的 4 向走路，不載入法師圖集，也不報錯
//  ‧ 沒有頁面錯誤、沒有 404
//  連拍存到 <S>/dir12/ 供目視檢查
// 用法：node tools/qa/dir12_browser.js <S> <BASE> <seed 資料夾（內含 seedgear_mage.json、seedgear_warrior.json）>
const { boot } = require('./lib.js');
const fs = require('fs');
const [S, BASE, SEEDS] = process.argv.slice(2);
const out = []; let fail = 0;
const check = (name, ok, extra = '') => { out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!ok) fail++; };
fs.mkdirSync(`${S}/dir12`, { recursive: true });

const state = (p) => p.evaluate(() => {
  const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
  const a = sc.hero.anims;
  return { key: a.currentAnim?.key || '', frame: a.currentFrame ? a.currentFrame.index - 1 : -1, flip: sc.hero.flipX, ts: a.timeScale, x: sc.hero.x, y: sc.hero.y, ang: sc._heroDir12?.dir12Angle ?? null, moving: !!sc.heroIsMoving, tex: sc.textures.exists('atlas_mage_dir12') };
});

async function run(cls, seedFile) {
  const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
  const failed404 = [];
  const { b, p, errs } = await boot({ S, BASE, plaza: true, seed: { ...seed, classId: cls, stage: 12, maxStageReached: 25 }, startBattle: false, waitAfterStart: 9000, viewport: { width: 1280, height: 800 } });
  p.on('response', (r) => { if (r.status() === 404) failed404.push(r.url().split('/').slice(-2).join('/')); });
  await p.waitForTimeout(3000);
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.cameraZoom?.setTargetZoom?.(1.8); });
  await p.waitForTimeout(1500);
  return { b, p, errs, failed404 };
}

(async () => {
  // ===== 法師 =====
  let { b, p, errs, failed404 } = await run('mage', `${SEEDS}/seedgear_mage.json`);
  // 方向測試：[按鍵, 預期角度, 預期翻轉, 名稱]
  const cases = [
    [['s'], 0, false, '往下'], [['d', 's'], 60, false, '右下'], [['d'], 90, false, '往右'], [['d', 'w'], 150, false, '右上'],
    [['w'], 180, false, '往上'], [['a', 'w'], 150, true, '左上'], [['a'], 90, true, '往左'], [['a', 's'], 60, true, '左下'],
  ];
  const shots = [];
  for (const [keys, ang, flip, name] of cases) {
    // 先傳送到空曠處，避免撞到設施
    await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(4096, 2560); sc.cameras.main.centerOn(4096, 2560); });
    await p.waitForTimeout(500);
    const s0 = await state(p);
    for (const k of keys) await p.keyboard.down(k);
    await p.waitForTimeout(700);
    const s1 = await state(p);
    await p.screenshot({ path: `${S}/dir12/mage_${name}.png`, clip: { x: 440, y: 250, width: 400, height: 300 } });
    shots.push(`${S}/dir12/mage_${name}.png`);
    await p.waitForTimeout(300);
    const s2 = await state(p);
    await Promise.all(keys.map((k) => p.keyboard.up(k)));   // 斜向同時放開，避免先放一個鍵讓方向瞬間偏成另一軸
    const dx = s2.x - s0.x, dy = s2.y - s0.y;
    const exp = { key: `m12_a${ang}_walk`, flip };
    check(`法師 ${name}：動畫 ${exp.key}、翻轉 ${flip}`, s1.key === exp.key && s1.flip === flip, `${s1.key} flip=${s1.flip} 角度=${s1.ang}`);
    const wantX = keys.includes('d') ? 1 : keys.includes('a') ? -1 : 0, wantY = keys.includes('s') ? 1 : keys.includes('w') ? -1 : 0;
    check(`法師 ${name}：實際位移方向一致`, (wantX === 0 || Math.sign(dx) === wantX) && (wantY === 0 || Math.sign(dy) === wantY), `dx=${Math.round(dx)} dy=${Math.round(dy)}`);
    check(`法師 ${name}：播放速度在 0.8～1.8 內`, s1.ts >= 0.8 && s1.ts <= 1.81, String(s1.ts));
    await p.waitForTimeout(500);
  }
  // 停下後回到待機
  await p.waitForTimeout(600);
  const idle0 = await state(p);
  check('停下後播 12 向待機，接續最後的走路方向（左下 → m12_a60_idle、翻轉）', idle0.key === 'm12_a60_idle' && idle0.flip === true, `${idle0.key} flip=${idle0.flip}`);
  // 換方向保留相位：在頁面內監聽動畫事件，精準比較「換動畫前最後一格」與「新動畫的起始格」
  await p.evaluate(() => {
    const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene');
    sc.hero.setPosition(4096, 2560);
    window.__phase = { last: -1, lastKey: '', starts: [] };
    sc.hero.on('animationupdate', (anim, frame) => { window.__phase.last = frame.index - 1; window.__phase.lastKey = anim.key; });
    sc.hero.on('animationstart', (anim, frame) => { window.__phase.starts.push({ key: anim.key, start: frame.index - 1, prevLast: window.__phase.last, prevKey: window.__phase.lastKey }); });
  });
  await p.keyboard.down('d'); await p.waitForTimeout(500);
  await p.keyboard.down('s'); await p.waitForTimeout(500);
  await p.keyboard.up('d'); await p.keyboard.up('s');
  const ph = await p.evaluate(() => window.__phase.starts);
  const sw = ph.find((x) => x.key === 'm12_a60_walk' && x.prevKey.includes('12_a90'));
  check('換方向時動畫鍵改變（90° → 60°）', !!sw, JSON.stringify(ph.map((x) => x.key)));
  const gap = sw ? Math.min((sw.start - sw.prevLast + 8) % 8, (sw.prevLast - sw.start + 8) % 8) : 99;
  check('換方向時步伐相位接續（新動畫起始格與舊動畫最後一格差 ≤ 1，不是歸零重來）', !!sw && gap <= 1, sw ? `舊 ${sw.prevLast} → 新 ${sw.start}` : '');
  const idle = await state(p);
  check('法師：載入了 12 向圖集', idle.tex);
  check('法師：沒有頁面錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  check('法師：圖集沒有 404', !failed404.some((u) => u.includes('dir12')), failed404.join(','));
  await b.close();

  // ===== 戰士（尚無新圖，沿用舊走路）=====
  ({ b, p, errs, failed404 } = await run('warrior', `${SEEDS}/seedgear_warrior.json`));
  await p.evaluate(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(4096, 2560); });
  await p.keyboard.down('d'); await p.waitForTimeout(600);
  const w = await state(p);
  await p.keyboard.up('d');
  check('戰士：仍走舊的 4 向走路（w_right_walk）', w.key === 'w_right_walk', w.key);
  check('戰士：沒有載入法師的 12 向圖集', !w.tex);
  check('戰士：沒有頁面錯誤', errs.length === 0, errs.slice(0, 2).join(' | '));
  check('戰士：沒有 404', failed404.length === 0, failed404.join(','));
  await b.close();

  console.log(out.join('\n'));
  console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
