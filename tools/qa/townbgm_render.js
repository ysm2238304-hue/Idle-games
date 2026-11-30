// 主城配樂離線渲染（Chromium OfflineAudioContext）：把各主題渲染 40 秒，量峰值與 RMS 音量；廣場主題不得削波、音量要和章節主題相近。
// 用法：node tools/qa/townbgm_render.js <BASE> [版本號]
const pw = require('playwright');
const [BASE = 'http://127.0.0.1:8080', VER = '357'] = process.argv.slice(2);
(async () => {
  const b = await pw.chromium.launch(); const p = await b.newPage();
  await p.goto(BASE + '/index.html?plaza=0', { waitUntil: 'domcontentloaded' });
  const r = await p.evaluate(async (VER) => {
    const { TownBgmEngine } = await import('/src/audio/TownBgmEngine.js?v=' + VER);
    const out = {};
    for (const idx of [0, 3, 9, 10]) {
      const sr = 22050, secs = 40;
      const off = new OfflineAudioContext(1, sr * secs, sr);
      let T = 0;
      const ctxProxy = { get currentTime() { return T; }, destination: off.destination, state: 'running', createOscillator: () => off.createOscillator(), createGain: () => off.createGain(), createBiquadFilter: () => off.createBiquadFilter(), createDelay: () => off.createDelay(), resume: () => Promise.resolve() };
      const e = new TownBgmEngine();
      e.ctx = ctxProxy; e.master = off.createGain(); e.master.gain.value = 0.36 * 1.0; e.master.connect(off.destination);
      e._ensureCtx = () => true;
      let tick = null; const realSI = window.setInterval; window.setInterval = (fn) => { tick = fn; return 1; };
      e.playChapter(idx); window.setInterval = realSI;
      const tempo = [460, 520, 640, 500, 400, 580, 440, 480, 600, 540, 780][idx] / 1000;
      for (let t = tempo; t < secs - 3; t += tempo) { T = t; tick(); }
      const buf = await off.startRendering();
      const d = buf.getChannelData(0); let peak = 0, sum = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; sum += d[i] * d[i]; }
      out[idx] = { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4) };
    }
    return out;
  }, VER);
  const bad = r[10].peak > 0.95 || r[10].rms < r[0].rms * 0.5 || r[10].rms > r[0].rms * 2;
  console.log(JSON.stringify(r));
  console.log(bad ? 'FAIL 廣場主題削波或音量與章節差太多' : 'ok   廣場主題無削波、音量與章節主題相近');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
