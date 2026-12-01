// V360 榜單：真實 Firebase SDK 10.8.0 + 本機 Auth／Firestore 模擬器。
// 階段 A（正式規則，沒有 lb_*）：榜單被擋 → 遊戲安靜降級、個人紀錄照常、榜單頁說明「尚未開通」、沒有頁面錯誤。
// 階段 B（firestore.rules.proposed）：兩人自動送出個人最佳 → 榜單頁看得到彼此與名次 → 一連串作弊寫入都被規則擋下
//   （倒退、暴衝、太頻繁、超過上限、別人的文件、未知榜、多餘欄位、客戶端時間、名字太長）→ 站長封鎖後被擋且從榜單消失 → 退出榜單會刪除紀錄。
// 前置：同 tools/qa/fbemu/README.md（模擬器已啟動、/tmp/fbemu 有 dist；專案根 python3 -m http.server 8080）。
// 用法：node tools/qa/lb_real.js <S> <BASE> <fbemu 資料夾>   （約 4 分鐘）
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
const note = (m) => out.push('note ' + m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RULES = path.join(FB, 'firestore.rules');
const RULES_PROD = fs.readFileSync(RULES, 'utf8');
const RULES_NEW = fs.readFileSync(path.join(FB, 'firestore.rules.proposed'), 'utf8');

async function newPlayer(browser, email, password) {
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('dialog', (d) => d.accept().catch(() => {}));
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
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  await p.fill('#auth-email-input', email); await p.fill('#auth-pass-input', password);
  await p.click('#btn-email-submit'); await p.waitForTimeout(2500);
  await p.click('#btn-start-game', { force: true }); await p.waitForTimeout(12000);
  await p.evaluate(() => { document.getElementById('btn-claim-offline')?.click(); document.getElementById('login-popup')?.classList.add('hidden'); });
  return { p, errs, ctx };
}

// 在頁面內用同一份官方 SDK 直接寫入（可以送惡意資料）。回傳 'ok' 或錯誤碼
const attempt = (p, col, id, data, tsMode = 'server') => p.evaluate(async ([col, id, data, tsMode]) => {
  const FSM = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
  const APP = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js');
  const db = FSM.getFirestore(APP.getApps()[0]);
  const body = { ...data };
  if (tsMode === 'server') body.updatedAt = FSM.serverTimestamp(); else if (tsMode === 'client') body.updatedAt = FSM.Timestamp.fromMillis(Date.now() - 3600e3);
  try { await FSM.setDoc(FSM.doc(db, col, id), body); return 'ok'; } catch (e) { return e.code || String(e.message).slice(0, 60); }
}, [col, id, data, tsMode]);
const myUid = (p) => p.evaluate(async () => { const A = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js'); const APP = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js'); return A.getAuth(APP.getApps()[0]).currentUser?.uid; });
const setState = (p, fn, arg) => p.evaluate(([fn, arg]) => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return (new Function('s', 'a', fn))(s, arg); }, [fn, arg]);

(async () => {
  const browser = await pw.chromium.launch();
  const db = admin.firestore();
  const reset = async () => {
    await fetch('http://127.0.0.1:9099/emulator/v1/projects/hoshino-game/accounts', { method: 'DELETE' });
    await fetch('http://127.0.0.1:8085/emulator/v1/projects/hoshino-game/databases/(default)/documents', { method: 'DELETE' });
    await admin.auth().createUser({ uid: 'uid_a', email: 'alice@test.com', password: 'secret1' });
    await admin.auth().createUser({ uid: 'uid_b', email: 'bob@test.com', password: 'secret2' });
    const base = { saveVersion: 2, characterCreated: true, lastSavedAt: Date.now() - 5000, inventory: [], skillTree: {}, playStats: { guide: { inited: true, finished: true, legacy: true, rewarded: true } } };
    await db.doc('idle_arpg_saves/uid_a').set({ ...base, classId: 'warrior', level: 80, gold: 5000, nickname: 'AliceHero', stage: 12, maxStageReached: 12, maxTowerFloor: 20, abyssTierMax: 3 });
    await db.doc('idle_arpg_saves/uid_b').set({ ...base, classId: 'mage', level: 50, gold: 9000, nickname: 'BobHero', stage: 25, maxStageReached: 25, maxTowerFloor: 35 });
  };
  const openRank = async (p, board) => {
    await p.evaluate(() => { document.getElementById('btn-open-ach-tower')?.click(); });
    await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-achtab="rank"]')?.click());
    await p.waitForTimeout(300);
    if (board) await p.evaluate((b) => document.querySelector(`[data-rk-board="${b}"]`)?.click(), board);
    await p.waitForTimeout(2500);
    return p.evaluate(() => ({ text: document.getElementById('ach-tower-body')?.innerText || '', rows: [...document.querySelectorAll('#ach-tower-body div[style*="border-radius:8px"]')].length }));
  };

  // ───────── 階段 A：正式規則 ─────────
  fs.writeFileSync(RULES, RULES_PROD); await sleep(2500);
  await reset();
  {
    const A = await newPlayer(browser, 'alice@test.com', 'secret1');
    await setState(A.p, 's.level = 80; s.maxTowerFloor = 20;');
    await sleep(6000);
    const rec1 = await setState(A.p, 'return s.playStats.records;');
    rec('［正式規則］個人最佳照常記錄（不需要網路）', rec1.level === 80 && rec1.tower === 20, JSON.stringify(rec1));
    const docs = await db.collection('lb_level').get();
    rec('［正式規則］線上榜單被規則擋下：雲端沒有榜單文件（目前線上的狀態）', docs.size === 0, `lb_level 文件數=${docs.size}`);
    const r = await openRank(A.p, 'level');
    rec('［正式規則］榜單頁說明「尚未開通」，沒有壞掉', /尚未開通/.test(r.text), r.text.replace(/\s+/g, ' ').slice(0, 120));
    await A.p.evaluate(() => document.querySelector('[data-rk-sub="personal"]')?.click());
    await A.p.waitForTimeout(400);
    const pr = await A.p.evaluate(() => document.getElementById('ach-tower-body').innerText);
    rec('［正式規則］個人紀錄頁照常顯示（等級 80、塔 20 層）', /80 級/.test(pr) && /20 層/.test(pr), pr.replace(/\s+/g, ' ').slice(0, 140));
    rec('［正式規則］頁面沒有錯誤', A.errs.length === 0, A.errs.slice(0, 3).join(' | '));
    await A.ctx.close();
  }

  // ───────── 階段 B：新規則 ─────────
  fs.writeFileSync(RULES, RULES_NEW); await sleep(3000);
  await reset();
  const A = await newPlayer(browser, 'alice@test.com', 'secret1');
  const B = await newPlayer(browser, 'bob@test.com', 'secret2');
  await sleep(7000);
  const t0 = Date.now();
  const dA = (await db.doc('lb_level/uid_a').get()).data(), dB = (await db.doc('lb_tower/uid_b').get()).data();
  rec('A 的個人最佳自動送上榜：lb_level 80、lb_tower 20、lb_tier 3', dA?.value === 80 && (await db.doc('lb_tower/uid_a').get()).data()?.value === 20 && (await db.doc('lb_tier/uid_a').get()).data()?.value === 3, JSON.stringify(dA));
  rec('文件內容：名字、職業、等級、伺服器時間', dA?.name === 'AliceHero' && dA?.classId === 'warrior' && dA?.level === 80 && dA?.updatedAt?.toMillis, JSON.stringify({ n: dA?.name, c: dA?.classId }));
  rec('B 的塔層 35 也上榜；B 沒有的榜（輪迴、神話）不會建立空文件', dB?.value === 35 && !(await db.doc('lb_rebirth/uid_b').get()).exists && !(await db.doc('lb_mythic/uid_a').get()).exists);

  // 榜單頁
  const rk = await openRank(A.p, 'tower');
  rec('A 開「榜單」頁：深淵塔榜 B（35）排第 1、A（20）排第 2，自己有標示', /BobHero/.test(rk.text) && /AliceHero/.test(rk.text) && rk.text.indexOf('BobHero') < rk.text.indexOf('AliceHero') && /（你）/.test(rk.text), rk.text.replace(/\s+/g, ' ').slice(0, 220));
  rec('顯示我的名次（第 2 名）', /第 2 名/.test(rk.text));
  await A.p.screenshot({ path: S + '/lb_rank_tab.png' });
  await A.p.evaluate(() => document.querySelector('[data-rk-board="level"]')?.click());
  await A.p.waitForTimeout(2500);
  const lv = await A.p.evaluate(() => document.getElementById('ach-tower-body').innerText);
  rec('切到「英雄等級」榜：A（80）在 B（50）前面', lv.indexOf('AliceHero') < lv.indexOf('BobHero') && lv.indexOf('AliceHero') > -1, lv.replace(/\s+/g, ' ').slice(0, 140));
  await A.p.evaluate(() => document.getElementById('btn-close-ach-tower')?.click());

  // 作弊測試：先等 22 秒，讓「兩次寫入間隔」不是失敗原因，才能單獨驗證各條規則
  const waitMs = 23000 - (Date.now() - t0); if (waitMs > 0) await sleep(waitMs);
  const uidA = await myUid(A.p), uidB = await myUid(B.p);
  const good = { uid: uidA, name: 'AliceHero', classId: 'warrior', level: 80 };
  rec('規則：倒退（80 → 79）被擋', (await attempt(A.p, 'lb_level', uidA, { ...good, value: 79 })) === 'permission-denied');
  rec('規則：暴衝（80 → 200）被擋', (await attempt(A.p, 'lb_level', uidA, { ...good, value: 200 })) === 'permission-denied');
  rec('規則：超過榜單上限（建立 lb_rebirth = 5001）被擋', (await attempt(A.p, 'lb_rebirth', uidA, { ...good, value: 5001 })) === 'permission-denied');
  rec('規則：別人的文件（寫 lb_level/B）被擋', (await attempt(A.p, 'lb_level', uidB, { ...good, uid: uidB, value: 81 })) === 'permission-denied');
  rec('規則：冒用別人的 uid 欄位被擋', (await attempt(A.p, 'lb_mythic', uidA, { ...good, uid: uidB, value: 1 })) === 'permission-denied');
  rec('規則：不存在的榜（lb_hack）被擋', (await attempt(A.p, 'lb_hack', uidA, { ...good, value: 1 })) === 'permission-denied');
  rec('規則：多餘欄位（hack:1）被擋', (await attempt(A.p, 'lb_mythic', uidA, { ...good, value: 1, hack: 1 })) === 'permission-denied');
  rec('規則：客戶端自填時間（updatedAt 不是伺服器時間）被擋', (await attempt(A.p, 'lb_mythic', uidA, { ...good, value: 1 }, 'client')) === 'permission-denied');
  rec('規則：名字超過 18 字被擋', (await attempt(A.p, 'lb_mythic', uidA, { ...good, name: 'n'.repeat(19), value: 1 })) === 'permission-denied');
  rec('規則：等級欄位 401（超過 400）被擋', (await attempt(A.p, 'lb_mythic', uidA, { ...good, level: 401, value: 1 })) === 'permission-denied');
  rec('規則：小數（80.5）被擋（必須是整數）', (await attempt(A.p, 'lb_level', uidA, { ...good, value: 80.5 })) === 'permission-denied');
  const okRise = await attempt(A.p, 'lb_level', uidA, { ...good, value: 85 });
  rec('規則：合理成長（80 → 85，距上次 > 20 秒）允許', okRise === 'ok', okRise);
  rec('規則：緊接著再寫（< 20 秒）被擋', (await attempt(A.p, 'lb_level', uidA, { ...good, value: 86 })) === 'permission-denied');
  rec('資料庫裡的值沒有被作弊改動（85）', (await db.doc('lb_level/uid_a').get()).data().value === 85);
  // 未登入不能讀
  const noAuth = await fetch('http://127.0.0.1:8085/v1/projects/hoshino-game/databases/(default)/documents/lb_level').then((r) => r.status);
  rec('規則：未登入不能讀榜單（403）', noAuth === 403, String(noAuth));
  // 已知限制（誠實記錄）
  const first = await attempt(A.p, 'lb_rebirth', uidA, { ...good, value: 5000 });
  note(`已知限制：第一次寫入只受「上限」約束——A 可以直接建立 lb_rebirth = 5000（結果 ${first}）。嚴格防作弊要伺服器端驗證（見 docs/leaderboard.md）；站長可用 lb_ban 封鎖。`);
  await db.doc('lb_rebirth/uid_a').delete();

  // 站長封鎖：B 之後的寫入被擋，榜單把 B 隱藏
  await db.doc('lb_ban/uid_b').set({ note: 'test' });
  await sleep(1500);
  const bBanned = await attempt(B.p, 'lb_tower', uidB, { uid: uidB, name: 'BobHero', classId: 'mage', level: 55, value: 36 });
  rec('站長封鎖 B（lb_ban/uid_b）：B 的寫入被擋', bBanned === 'permission-denied', bBanned);
  await A.p.evaluate(() => { document.getElementById('btn-open-ach-tower')?.click(); });
  await A.p.waitForTimeout(300);
  await A.p.evaluate(() => document.querySelector('[data-achtab="rank"]')?.click());
  await A.p.evaluate(() => document.querySelector('[data-rk-board="tower"]')?.click());
  await A.p.waitForTimeout(500);
  // 快取 30 秒內不會重新讀；等快取過期（或直接清空）再看
  await A.p.waitForTimeout(31000);
  await A.p.evaluate(() => document.querySelector('[data-rk-board="level"]')?.click());
  await A.p.waitForTimeout(500);
  await A.p.evaluate(() => document.querySelector('[data-rk-board="tower"]')?.click());
  await A.p.waitForTimeout(3000);
  const afterBan = await A.p.evaluate(() => document.getElementById('ach-tower-body').innerText);
  rec('榜單頁把被封鎖的 B 隱藏', !/BobHero/.test(afterBan) && /AliceHero/.test(afterBan), afterBan.replace(/\s+/g, ' ').slice(0, 140));

  // 退出榜單：刪除自己的紀錄
  await A.p.evaluate(() => document.querySelector('[data-rk-remove]')?.click());
  await sleep(2500);
  let left = 0; for (const b of ['tower', 'tier', 'level', 'rebirth', 'mythic']) if ((await db.doc(`lb_${b}/uid_a`).get()).exists) left++;
  rec('「退出並刪除我的榜單紀錄」：A 在所有榜上的文件都刪掉（B 的不受影響）', left === 0 && (await db.doc('lb_level/uid_b').get()).exists, `A 剩 ${left} 份`);
  await sleep(4000);
  const resent = (await db.collection('lb_level').get()).docs.some((d) => d.id === 'uid_a');
  rec('退出後不會再自動送出', !resent);

  rec('兩位玩家的頁面都沒有錯誤', A.errs.length === 0 && B.errs.length === 0, [...A.errs, ...B.errs].slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  fs.writeFileSync(RULES, RULES_PROD);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log(out.join('\n')); console.log('CRASH', String(e).slice(0, 700)); try { fs.writeFileSync(RULES, RULES_PROD); } catch (x) { /* ignore */ } process.exit(1); });
