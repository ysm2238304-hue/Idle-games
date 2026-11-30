// 長時間掛機／切換測試：戰鬥與主城來回切換，定時取樣記憶體、FPS、場景物件數、補間數與錯誤
// 用法：node tools/qa/soak.js <S> <BASE> <seed.json> <章節> <分鐘>
const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE, CH, MIN] = process.argv;
const base = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch({ args: ['--enable-precise-memory-info'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  const seed = { ...base, stage: (Number(CH) - 1) * 10 + 1, lastSavedAt: Date.now() };
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [seed]);
  await p.goto(BASE + '/index.html?plaza=0', { waitUntil: 'load' });
  await p.waitForTimeout(5000);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(600);
  await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(8000);
  const sample = () => p.evaluate(() => {
    const g = window.__G;
    const mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null;
    const sc = g.scene.getScenes(true).map((s) => `${s.scene.key}:${s.children?.list?.length ?? 0}`).join(',');
    const tw = g.scene.getScenes(true).reduce((a, s) => a + (s.tweens?.getTweens?.().length ?? 0), 0);
    const ti = g.scene.getScenes(true).reduce((a, s) => a + (s.time?._active?.length ?? 0), 0);
    const st = window.__IDLE_ARPG_BRIDGE__?.getState?.() || {};
    return { mem, fps: Math.round(g.loop.actualFps), sc, tw, ti, tex: Object.keys(g.textures.list).length, stage: st.stage, kills: st.kills };
  });
  const rows = [];
  const t0 = Date.now();
  const total = Number(MIN) * 60000;
  let i = 0, mode = 'town';
  while (Date.now() - t0 < total) {
    // 每 6 次取樣（約 90 秒）切換一次場景
    if (i % 6 === 0) { await p.keyboard.press('KeyG'); mode = mode === 'town' ? 'battle' : 'town'; await p.waitForTimeout(2500); }
    const r = await sample();
    rows.push({ t: Math.round((Date.now() - t0) / 1000), mode, ...r });
    i++;
    await p.waitForTimeout(15000);
  }
  rows.forEach((r) => console.log(`${String(r.t).padStart(5)}s ${r.mode.padEnd(6)} mem=${r.mem}MB fps=${r.fps} obj=[${r.sc}] tweens=${r.tw} timers=${r.ti} tex=${r.tex} stage=${r.stage} kills=${r.kills}`));
  const m = rows.map((r) => r.mem).filter((x) => x != null);
  if (m.length > 3) {
    const q = Math.floor(m.length / 4);
    const a = m.slice(0, q).reduce((x, y) => x + y, 0) / q, b = m.slice(-q).reduce((x, y) => x + y, 0) / q;
    console.log(`記憶體：前段平均 ${a.toFixed(0)}MB → 後段平均 ${b.toFixed(0)}MB（差 ${(b - a).toFixed(0)}MB，最大 ${Math.max(...m)}MB）`);
  }
  const f = rows.map((r) => r.fps);
  console.log(`FPS：最低 ${Math.min(...f)} 平均 ${Math.round(f.reduce((x, y) => x + y, 0) / f.length)}（無頭瀏覽器軟體算圖，絕對值偏低，主要看趨勢）`);
  console.log('errors', errs.length); errs.slice(0, 6).forEach((e) => console.log('  ' + e));
  await browser.close();
})();
