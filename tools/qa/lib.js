// QA 共用：啟動遊戲（Phaser 本機替身、Firebase 中止、種入存檔、點開始），回傳 page 與錯誤收集器
const pw = require('playwright');
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|net::ERR|Failed to create WebGL|WebglAllowWindowsNativeGl/;
// plaza=true：開機落在王都廣場（遊戲預設）；預設 false → 網址加 ?plaza=0，維持「依關卡章節進主城」，舊的章節主城測試不受影響
async function boot({ S, BASE, seed, browser = 'chromium', viewport = { width: 1440, height: 900 }, startBattle = false, waitAfterStart = 9000, plaza = false, fresh = false }) {
  // V360：預設把「今天已簽到」「新手引導已結束」寫進種子存檔，免得簽到彈窗／引導對話框蓋住舊測試的點擊（簽到與引導自己的測試傳 fresh: true）
  if (!fresh) {
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    const ps = { ...(seed.playStats || {}) };
    ps.login = { lastKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, streak: 1, best: 1, total: 1, graceAt: -1, done: {} };
    ps.guide = { inited: true, finished: true, legacy: true, rewarded: true };
    seed = { ...seed, playStats: ps };
  }
  const b = await pw[browser].launch(process.env.QA_HEADED ? { headless: false, slowMo: Number(process.env.QA_SLOWMO) || 0, args: ['--window-size=1500,960'] } : {});   // V370：QA_HEADED=1 → 顯示瀏覽器視窗（只有在有桌面的電腦上才看得到；雲端容器沒有畫面）
  const ctx = await b.newContext({ viewport });
  const p = await ctx.newPage();
  p.on('dialog', (d) => d.accept().catch(() => {}));
  const errs = [];
  p.on('pageerror', (e) => { errs.push('PAGEERROR ' + String(e.message).slice(0, 200)); if (process.env.QA_STACK) console.log('STACK', String(e.stack).slice(0, 900)); });
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d|404/.test(t)) errs.push('console ' + t.slice(0, 200)); });
  p.on('response', (r) => { if (r.status() >= 400 && !/firebase|gstatic|googleapis/.test(r.url())) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(-80)); });
  if (require('fs').existsSync(S + '/ph/package/dist/phaser.min.js')) await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));   // 有本機副本才攔截（雲端容器沒網路用）；你的電腦有網路就走原本的 CDN
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  if (process.env.QA_FF) await p.addInitScript((f) => { try { localStorage.setItem('ff_flags', f); } catch (e) {} }, process.env.QA_FF);   // V381：QA_FF=isekai → 開啟功能旗標
  await p.addInitScript(([s, k]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem(k, JSON.stringify(s)); } } catch (e) {} }, [{ ...seed, lastSavedAt: Date.now() }, /isekai/.test(process.env.QA_FF || '') ? 'desk_diablo_idle_save_v1_isekai' : 'desk_diablo_idle_save_v1']);   // V391：穿越旗標使用獨立存檔槽
  await p.goto(BASE + '/index.html' + (plaza ? '' : '?plaza=0'), { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
  await p.waitForTimeout(500);
  await p.click('#btn-start-game', { force: true, timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(waitAfterStart);
  // 若跳出離線收益視窗，領取
  await p.evaluate(() => { document.getElementById('btn-claim-offline')?.click(); });
  if (startBattle) { await p.keyboard.press('KeyG'); await p.waitForTimeout(4000); }
  const st = () => p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.getState());
  return { b, ctx, p, errs, st };
}
module.exports = { boot, IGNORE };
