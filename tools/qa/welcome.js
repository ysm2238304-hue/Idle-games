const { chromium } = require('playwright');
const [,, S, BASE, TAG] = process.argv;
const VPS = [[1366, 768, false], [1024, 768, false], [768, 1024, true], [390, 844, true]];
(async () => {
  const browser = await chromium.launch();
  for (const [w, h, mobile] of VPS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile });
    const p = await ctx.newPage();
    await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
    const fsx = require('fs'); const RR = (n) => fsx.readFileSync(`${S}/fb/${n}.js`, 'utf8');
    const js = (b) => ({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: b });
    await p.route(/googleapis/, (r) => r.abort());
    await p.route(/gstatic\.com\/firebasejs\/.*firebase-app\.js/, (r) => r.fulfill(js(RR('app'))));
    await p.route(/gstatic\.com\/firebasejs\/.*firebase-auth\.js/, (r) => r.fulfill(js(RR('auth'))));
    await p.route(/gstatic\.com\/firebasejs\/.*firebase-firestore\.js/, (r) => r.fulfill(js(RR('fs'))));
    await p.route(/gstatic\.com\/firebasejs\/.*firebase-analytics\.js/, (r) => r.fulfill(js(RR('analytics'))));
    await p.addInitScript(() => { window.__FB = { users: { 'new2@test.com': { pw: 'secret2', uid: 'uid_n2' } }, docs: {}, writes: [], cbs: [], current: null, popup: 'ok', resetSent: [] }; });
    await p.goto(BASE + '/index.html', { waitUntil: 'load' });
    await p.waitForTimeout(4500);
    await p.screenshot({ path: `${S}/W_${TAG}_${w}_auth.png` });
    await p.fill('#auth-email-input', 'new2@test.com'); await p.fill('#auth-pass-input', 'secret2'); await p.click('#btn-email-submit');
    await p.waitForTimeout(2500);
    await p.screenshot({ path: `${S}/W_${TAG}_${w}_class.png` });
    const m = await p.evaluate(() => {
      const vw = innerWidth, vh = innerHeight, res = [];
      document.querySelectorAll('#welcome-step-class *, #welcome-step-auth *').forEach((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); if (r.width < 6 || r.height < 6 || cs.display === 'none' || cs.visibility === 'hidden') return; if (e.closest('.hidden')) return; if (r.right > vw + 3 || r.left < -3 || r.bottom > vh + 3) { if (res.length < 8) res.push((e.id || e.className.toString().slice(0, 30)) + `[${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`); } });
      const hs = document.documentElement.scrollWidth > vw + 1;
      const cards = document.querySelectorAll('#welcome-class-list > *').length;
      const stage = document.getElementById('welcome-class-stage');
      return { hs, cards, stageH: stage ? Math.round(stage.getBoundingClientRect().height) : 0, off: res };
    });
    console.log(w + 'x' + h, JSON.stringify(m));
    await ctx.close();
  }
  await browser.close();
})();
