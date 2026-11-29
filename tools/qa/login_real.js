// 官方 Firebase SDK 10.8.0 + 本機模擬器的登入／雲端存檔測試（見 tools/qa/fbemu/README.md）
// 用法：node tools/qa/login_real.js <S> <BASE> <fbemu 資料夾（含 node_modules 與 dist）> [chromium|firefox|webkit]
const pw = require('playwright');
const [,, S, BASE, FB, BR] = process.argv;
const fs = require('fs');
const path = require('path');
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085';
process.env.FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099';
const admin = require(path.join(FB, 'node_modules/firebase-admin'));
admin.initializeApp({ projectId: 'hoshino-game' });
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|net::ERR|Failed to create WebGL|WebglAllowWindowsNativeGl/;
const out = [];
const rec = (name, pass, extra = '') => out.push(`${pass ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const bname = BR || 'chromium';
  // 重設模擬器資料並預先建立帳號與雲端存檔
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/hoshino-game/accounts', { method: 'DELETE' });
  await fetch('http://127.0.0.1:8085/emulator/v1/projects/hoshino-game/databases/(default)/documents', { method: 'DELETE' });
  await admin.auth().createUser({ uid: 'uid_old', email: 'old@test.com', password: 'secret1' });
  await admin.auth().createUser({ uid: 'uid_n2', email: 'new2@test.com', password: 'secret2' });
  const db = admin.firestore();
  await db.doc('idle_arpg_saves/uid_old').set({ classId: 'warrior', level: 33, gold: 98765, nickname: 'CloudHero', characterCreated: true, stage: 11, maxStageReached: 20, lastSavedAt: Date.now() - 5000, inventory: [], skillTree: { w_whirlwind: 1 } });

  await db.collection('idle_arpg_chat').add({ sender: 'ChatBot', uid: 'bot', channel: 'world', target: '', text: 'HELLO_FROM_EMULATOR', createdAt: Date.now() });
  const browser = await pw[bname].launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e.message).slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t) && !/status of 4\d\d|404/.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs.*firebase-analytics\.js/, (r) => r.abort());
  await p.route(/gstatic\.com\/firebasejs\/10\.8\.0\/(.+)$/, (r) => {
    const f = path.join(FB, 'dist', r.request().url().split('/10.8.0/')[1]);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) });
  });
  // 只擋「主機名稱」是 Google 的請求；模擬器網址路徑裡也有 identitytoolkit.googleapis.com，不能誤擋
  await p.route(/^https?:\/\/[^/]*(googleapis\.com|firebaseio|google-analytics)/, (r) => r.abort());
  await p.addInitScript(() => { let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } }); });
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const jsClick = (sel) => p.evaluate((x) => document.querySelector(x)?.click(), sel);
  const vis = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none'; }, sel);
  const msg = () => p.evaluate(() => document.getElementById('auth-msg-box')?.textContent || '');
  const fill = async (email, pw2, pw3) => { await p.fill('#auth-email-input', email); await p.fill('#auth-pass-input', pw2); if (pw3 !== undefined) await p.fill('#auth-pass2-input', pw3); };
  const submit = async (ms = 1800) => { await p.click('#btn-email-submit'); await p.waitForTimeout(ms); };
  const cloud = async (uid) => { const d = await db.doc(`idle_arpg_saves/${uid}`).get(); return d.exists ? d.data() : null; };

  rec('真實 SDK 載入（模擬器）：停在登入畫面、不自動登入', await vis('#welcome-step-auth') && !(await vis('#welcome-step-class')));
  await fill('bad-email', '123456'); await submit(); rec('Email 格式錯誤有提示', /Email/.test(await msg()), await msg());
  await fill('a@b.com', '123'); await submit(); rec('密碼太短有提示', /6/.test(await msg()), await msg());
  await fill('nobody@test.com', 'abcdef'); await submit(); const m1 = await msg();
  rec('不存在帳號：有可理解的提示', /找不到|註冊|帳號或密碼錯誤/.test(m1), m1);
  await fill('old@test.com', 'wrongpw'); await submit(); const m2 = await msg(); rec('密碼錯誤有提示', /密碼錯誤|帳號或密碼錯誤/.test(m2), m2);
  rec('登入失敗後按鈕可再按', await p.evaluate(() => !document.getElementById('btn-email-submit').disabled));
  await p.fill('#auth-email-input', 'old@test.com'); await p.click('#btn-email-reset'); await p.waitForTimeout(1500); const m3 = await msg(); rec('忘記密碼：寄出成功訊息', /已寄出/.test(m3), m3);
  await jsClick('#auth-tab-register');
  await fill('old@test.com', 'abcdef', 'abcdef'); await submit(); const m4 = await msg(); rec('註冊：Email 已存在有提示', /已經註冊|已註冊/.test(m4), m4);
  await fill('weak@test.com', '12345', '12345'); await submit(); const m5 = await msg(); rec('註冊：密碼過短有提示', /6|強度/.test(m5), m5);
  await jsClick('#auth-tab-login');
  await fill('old@test.com', 'secret1'); await submit(2500);
  rec('登入成功進入選角畫面', await vis('#welcome-step-class'));
  const summary = await p.evaluate(() => document.getElementById('welcome-save-summary')?.textContent || '');
  rec('選角畫面顯示雲端角色（Lv.33、CloudHero）', /Lv\.33/.test(summary) && /CloudHero/.test(summary), summary);
  await p.click('#btn-start-game', { force: true }); await p.waitForTimeout(10000);
  const d1 = await cloud('uid_old');
  rec('進遊戲後雲端存檔沒有被新手資料覆蓋', !!d1 && d1.level >= 33 && d1.nickname === 'CloudHero', JSON.stringify(d1 && { lv: d1.level, g: d1.gold, n: d1.nickname }));
  rec('雲端狀態徽章顯示帳號', await p.evaluate(() => /old@test\.com/.test(document.getElementById('hud-cloud-status')?.textContent || '')), await p.evaluate(() => document.getElementById('hud-cloud-status')?.textContent));
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().gold = 424242; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.waitForTimeout(3500);
  const d2 = await cloud('uid_old');
  rec('金幣變動後雲端存檔更新（寫入通過安全規則）', !!d2 && d2.gold === 424242, String(d2 && d2.gold));
  // V329：雲端文件瘦身（省略與 vaultTabs[0] 相同的 vaultItems、省略目前英雄的 heroProfiles 副本）並帶版本與統計
  rec('雲端文件含 saveVersion 與 playStats', !!d2 && d2.saveVersion === 1 && !!d2.playStats && typeof d2.playStats.playMs === 'number', JSON.stringify(d2 && { v: d2.saveVersion, pm: d2.playStats && d2.playStats.playMs }));
  rec('雲端文件已瘦身：省略重複的 vaultItems 與目前英雄的 heroProfiles 副本', !!d2 && !('vaultItems' in d2) && !(d2.heroProfiles && d2.heroProfiles[d2.classId]), JSON.stringify({ vaultItems: d2 && 'vaultItems' in d2, hp: d2 && d2.heroProfiles ? Object.keys(d2.heroProfiles) : null }));
  // 巢狀陣列轉換：真實 Firestore 不接受巢狀陣列，確認寫入的資料可還原
  rec('雲端文件為合法 Firestore 資料（含 skillTree、inventory）', !!d2 && typeof d2.skillTree === 'object' && Array.isArray(d2.inventory));
  // 規則：他人文件不可讀
  const denied = await p.evaluate(async () => { const m = await import(`/src/auth/firebase.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/)||[])[1]}`); const r = await m.loadCloudSave('uid_n2'); return r === null; });
  rec('安全規則：讀取他人存檔被拒（回傳 null、不拋錯）', denied);
  // 世界頻道：遊戲在登入前就訂閱（被規則擋下），登入後應自動重新訂閱並收到訊息
  await p.waitForTimeout(2500);
  const chatText = await p.evaluate(() => document.body.innerText.includes('HELLO_FROM_EMULATOR'));
  rec('世界頻道：登入後遊戲自己的訂閱收到訊息', chatText);
  const chatSend = await p.evaluate(async () => { const m = await import(`/src/auth/firebase.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/)||[])[1]}`); const r = await m.sendWorldChatMessage({ sender: 'T', channel: 'world', text: 'SEND_TEST' }); return r.ok; });
  rec('世界頻道：登入後可發言（寫入通過規則）', chatSend);
  // 主城多人即時同步（town_presence_chN）：遊戲每幾秒寫入自己的位置、並訂閱同章其他玩家
  const presence = await p.evaluate(async () => {
    const m = await import(`/src/auth/firebase.js?v=${(document.querySelector('script[src*="main.js"]').src.match(/v=(\d+)/)||[])[1]}`);
    const pub = await m.publishTownPresence(0, { name: 'T', classId: 'warrior', level: 33, x: 100, y: 100, dir: 'down', moving: false, power: 1 });
    const sub = await new Promise((res) => { let done = false; m.subscribeTownPresence(0, () => { if (!done) { done = true; res('ok'); } }, (e) => { if (!done) { done = true; res('err:' + String(e).slice(0, 60)); } }).catch(() => res('throw')); setTimeout(() => { if (!done) { done = true; res('timeout'); } }, 5000); });
    return { pub: pub.ok ? 'ok' : (pub.reason || 'fail').slice(0, 60), sub };
  });
  rec('主城多人同步：寫入自己的位置並可訂閱（需 town_presence_chN 規則）', presence.pub === 'ok' && presence.sub === 'ok', JSON.stringify(presence));
  rec('登出按鈕顯示', await vis('#btn-cloud-logout'));
  await p.evaluate(() => document.getElementById('btn-cloud-logout')?.click()); await p.waitForTimeout(1500);
  rec('登出後回到登入畫面', await vis('#welcome-step-auth'));
  rec('登出後登入按鈕可再使用', await p.evaluate(() => !document.getElementById('btn-email-submit').disabled));
  await jsClick('#auth-tab-login'); await fill('new2@test.com', 'secret2'); await submit(2500);
  const sum2 = await p.evaluate(() => document.getElementById('welcome-save-summary')?.textContent || '');
  const nick2 = await p.evaluate(() => document.getElementById('input-hero-nickname')?.value || '');
  rec('換另一個新帳號：不沿用前一帳號角色', /首次創角/.test(sum2) && nick2 === '', `summary="${sum2}" nick="${nick2}"`);
  const leak = await cloud('uid_n2');
  rec('新帳號雲端沒有被寫入前一帳號資料', !leak || (leak.nickname !== 'CloudHero'), JSON.stringify(leak && { n: leak.nickname }));
  // 全新註冊
  await p.evaluate(() => document.getElementById('btn-cloud-logout')?.click()); await p.waitForTimeout(1500);
  await jsClick('#auth-tab-register'); await fill('brandnew@test.com', 'abcdef', 'abcdef'); await submit(3000);
  rec('全新註冊成功進入選角畫面', await vis('#welcome-step-class'));
  const created = await admin.auth().getUserByEmail('brandnew@test.com').then((u) => !!u.uid).catch(() => false);
  rec('Auth 內確實建立了新帳號', created);
  console.log(`\n=== ${bname}`);
  console.log(out.join('\n'));
  console.log('錯誤', errs.length, [...new Set(errs)].slice(0, 6));
  await browser.close();
  process.exit(0);
})().catch((e) => { console.log(out.join('\n')); console.log('CRASH', String(e).slice(0, 400)); process.exit(1); });
