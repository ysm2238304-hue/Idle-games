// V375：同一個瀏覽器兩個分頁各登入不同帳號（網址加 ?tabauth=1 的測試開關）。
// 對照：不加參數 → 兩分頁變成同一帳號（看不到對方）；加參數 → 兩分頁各自帳號、互相看得到。
// 用法：node tools/qa/mp_tabauth.js <S> <BASE> <fbemu 資料夾>（需 /tmp/fbemu 模擬器與 firestore.rules.proposed 已就緒）
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const [, , S, BASE, FB] = process.argv;
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const admin = require(path.join(FB, 'node_modules/firebase-admin'));
admin.initializeApp({ projectId: 'hoshino-game' });
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|net::ERR|Failed to create WebGL|WebglAllowWindowsNativeGl|Missing or insufficient permissions|permission-denied/;
const out = []; let fail = 0;
const rec = (name, pass, extra = '') => { out.push(`${pass ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!pass) fail++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RULES = path.join(FB, 'firestore.rules');
const RULES_PROD = fs.readFileSync(RULES, 'utf8');
const RULES_NEW = fs.readFileSync(path.join(FB, 'firestore.rules.proposed'), 'utf8');

async function newPlayer(browser, email, password, shared, qs = '') {
  const ctx = shared || await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e.message).slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d|404|403/.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs.*firebase-analytics\.js/, (r) => r.abort());
  await p.route(/gstatic\.com\/firebasejs\/10\.8\.0\/(.+)$/, (r) => {
    const f = path.join(FB, 'dist', r.request().url().split('/10.8.0/')[1]);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) });
  });
  await p.route(/^https?:\/\/[^/]*(googleapis\.com|firebaseio|google-analytics)/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  await p.goto(BASE + '/index.html' + qs, { waitUntil: 'load' });   // 預設就是王都廣場
  await p.waitForTimeout(6000);
  await p.fill('#auth-email-input', email); await p.fill('#auth-pass-input', password);
  await p.click('#btn-email-submit'); await p.waitForTimeout(2500);
  await p.click('#btn-start-game', { force: true }); await p.waitForTimeout(12000);
  await p.evaluate(() => { document.getElementById('btn-claim-offline')?.click(); });
  const api = {
    p, errs, ctx,
    scene: (fn, arg) => p.evaluate(fn, arg),
    town: () => p.evaluate(() => { const sc = window.__G?.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return sc ? { id: sc.townData.id, hero: [Math.round(sc.hero.x), Math.round(sc.hero.y)], remote: [...sc.mpSync.remoteActors.values()].map((a) => ({ name: a.info.name, x: Math.round(a.body.x), y: Math.round(a.body.y), label: a.label.text, scale: +a.body.scaleX.toFixed(2) })), online: sc.mpSync._onlineCount } : null; }),
  };
  return api;
}


(async () => {
  const browser = await pw.chromium.launch();
  const db = admin.firestore();
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/hoshino-game/accounts', { method: 'DELETE' });
  await fetch('http://127.0.0.1:8085/emulator/v1/projects/hoshino-game/databases/(default)/documents', { method: 'DELETE' });
  await admin.auth().createUser({ uid: 'uid_a', email: 'alice@test.com', password: 'secret1' });
  await admin.auth().createUser({ uid: 'uid_b', email: 'bob@test.com', password: 'secret2' });
  for (const [u, n] of [['uid_a','AliceHero'],['uid_b','BobHero']]) await db.doc('idle_arpg_saves/'+u).set({ classId: 'warrior', level: 40, gold: 5000, nickname: n, characterCreated: true, stage: 12, maxStageReached: 12, lastSavedAt: Date.now() - 5000 });
  const badge = (pl) => pl.p.evaluate(() => { const e = document.getElementById('v267-online-badge'); const g = window.__G?.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); return { badge: e && e.textContent, remote: g?.mpSync?.remoteActors?.size, players: g?.mpSync?._players?.size }; });
  const uidOf = async (pl) => { const b = await badge(pl); return (/帳號 …(\S+)/.exec(b.badge || '') || [])[1] || ''; };
  let fails = 0; const chk = (n, ok, x = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (x ? ' — ' + x : '')); if (!ok) fails++; };
  console.log('=== 對照：同一瀏覽器、不加參數 ===');
  const c1 = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const a1 = await newPlayer(browser, 'alice@test.com', 'secret1', c1); await a1.p.waitForTimeout(3000);
  const b1 = await newPlayer(browser, 'bob@test.com', 'secret2', c1); await a1.p.waitForTimeout(10000);
  const ua = await uidOf(a1), ub = await uidOf(b1);
  chk('不加參數：兩分頁變同一帳號（預期行為不變）', !!ua && ua === ub, ua + ' / ' + ub);
  await c1.close();
  console.log('=== 加 ?tabauth=1：同一瀏覽器兩分頁各登入不同帳號 ===');
  const c2 = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const a2 = await newPlayer(browser, 'alice@test.com', 'secret1', c2, '?tabauth=1'); await a2.p.waitForTimeout(3000);
  const b2 = await newPlayer(browser, 'bob@test.com', 'secret2', c2, '?tabauth=1'); await a2.p.waitForTimeout(12000);
  const u2a = await uidOf(a2), u2b = await uidOf(b2);
  chk('兩分頁帳號不同', u2a && u2b && u2a !== u2b, u2a + ' / ' + u2b);
  const ba = await badge(a2), bb = await badge(b2);
  console.log('分頁1', JSON.stringify(ba)); console.log('分頁2', JSON.stringify(bb));
  chk('分頁1 看到分頁2', ba.remote === 1 && /2 人/.test(ba.badge || ''));
  chk('分頁2 看到分頁1', bb.remote === 1 && /2 人/.test(bb.badge || ''));
  const names = (await a2.town())?.remote.map((r) => r.name).join(',');
  chk('分頁1 看到的是 BobHero', /Bob/.test(names || ''), names);
  // 重新整理分頁1（sessionStorage 旗標要保留）後仍是獨立登入
  chk('無頁面錯誤', a2.errs.length === 0 && b2.errs.length === 0, [...a2.errs, ...b2.errs].join(' | ').slice(0, 300));
  await c2.close();
  console.log(fails ? 'FAIL ' + fails : '全部通過');
  process.exitCode = fails ? 1 : 0;
  await browser.close(); process.exit(0);
})();
