// 真實 Firebase SDK 10.8.0 + 本機 Auth／Firestore 模擬器：兩位真人同時在王都廣場。
// 階段 A：用「使用者提供的正式規則」（firestore.rules）→ 多人同步與組隊布告欄被拒，遊戲要安靜降級、不報錯。
// 階段 B：換成 firestore.rules.proposed → 兩人互相看得到、移動會同步、站著不動靠心跳不會消失、隱藏他人、
//         組隊布告欄發布／瀏覽／回應／撤下、安全規則（不能寫別人的文件、欄位超長、有效期過長都被擋）。
// 前置：見 tools/qa/fbemu/README.md（/tmp/fbemu 已 npm i、esbuild 打包、模擬器已啟動；專案根 python3 -m http.server 8080）。
// 用法：node tools/qa/mp_real.js <S> <BASE> <fbemu 資料夾>   （整個約 3 分鐘，含 75 秒的「站著不動」心跳測試）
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

async function newPlayer(browser, email, password) {
  const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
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
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });   // 預設就是王都廣場
  await p.waitForTimeout(6000);
  await p.fill('#auth-email-input', email); await p.fill('#auth-pass-input', password);
  await p.click('#btn-email-submit'); await p.waitForTimeout(2500);
  await p.click('#btn-start-game', { force: true }); await p.waitForTimeout(12000);
  await p.evaluate(() => { document.getElementById('btn-claim-offline')?.click(); document.getElementById('login-popup')?.classList.add('hidden'); });   // V374：V360 的每日簽到彈窗會擋住點擊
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
  const reset = async () => {
    await fetch('http://127.0.0.1:9099/emulator/v1/projects/hoshino-game/accounts', { method: 'DELETE' });
    await fetch('http://127.0.0.1:8085/emulator/v1/projects/hoshino-game/databases/(default)/documents', { method: 'DELETE' });
    await admin.auth().createUser({ uid: 'uid_a', email: 'alice@test.com', password: 'secret1' });
    await admin.auth().createUser({ uid: 'uid_b', email: 'bob@test.com', password: 'secret2' });
    await db.doc('idle_arpg_saves/uid_a').set({ classId: 'warrior', level: 40, gold: 5000, nickname: 'AliceHero', characterCreated: true, stage: 12, maxStageReached: 12, lastSavedAt: Date.now() - 5000, inventory: [], skillTree: {} });
    await db.doc('idle_arpg_saves/uid_b').set({ classId: 'mage', level: 55, gold: 9000, nickname: 'BobHero', characterCreated: true, stage: 25, maxStageReached: 25, lastSavedAt: Date.now() - 5000, inventory: [], skillTree: {} });
  };

  // ───────── 階段 A：正式規則（沒有 town_presence／party_board）─────────
  fs.writeFileSync(RULES, RULES_PROD); await sleep(2500);
  await reset();
  {
    const A = await newPlayer(browser, 'alice@test.com', 'secret1');
    await sleep(8000);
    const t = await A.town();
    rec('［正式規則］登入後進入王都廣場', t?.id === 'town_plaza', JSON.stringify(t && { id: t.id }));
    const pres = await db.collection('town_presence_ch10').get();
    rec('［正式規則］多人同步被規則擋下：雲端沒有任何在線文件（目前線上的遊戲就是這個狀態）', pres.size === 0, `town_presence_ch10 文件數=${pres.size}`);
    // 開議事廳 → 組隊頁：要顯示「規則尚未開通」而不是壞掉
    await A.scene(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.executeInteraction(sc.interactables.find((i) => i.id === 'hall')); });
    await A.p.waitForTimeout(1000);
    await A.p.click('button[data-council-tab="party"]'); await A.p.waitForTimeout(2500);
    const st = await A.p.evaluate(() => document.getElementById('council-status')?.textContent || '');
    rec('［正式規則］組隊布告欄：顯示「雲端規則尚未開通」並降級', /離線/.test(st) && /規則/.test(st), st);
    rec('［正式規則］遊戲沒有因為被拒而報錯', A.errs.length === 0, A.errs.slice(0, 3).join(' | '));
    await A.ctx.close();
  }

  // ───────── 階段 B：加上 proposed 規則 ─────────
  fs.writeFileSync(RULES, RULES_NEW); await sleep(3000);
  await reset();
  const A = await newPlayer(browser, 'alice@test.com', 'secret1');
  const B = await newPlayer(browser, 'bob@test.com', 'secret2');
  await sleep(8000);
  const tA = await A.town(); const tB = await B.town();
  rec('［新規則］兩人都在王都廣場', tA?.id === 'town_plaza' && tB?.id === 'town_plaza');
  const pres = await db.collection('town_presence_ch10').get();
  rec('［新規則］雲端有兩份在線文件（town_presence_ch10）', pres.size === 2, [...pres.docs].map((d) => d.id).join(','));
  // 互相看得到：兩人出生在同一點（腳下重疊），先把 B 移到 A 旁邊 300px
  await B.scene(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(sc.hero.x + 300, sc.hero.y - 120); sc.cameras.main.centerOn(sc.hero.x, sc.hero.y); });
  const waitSeen = async (viewer, target, tol = 60, ms = 16000) => { const t0 = Date.now(); for (;;) { const v = await viewer.town(); const t = await target.town(); if (v.remote[0] && Math.hypot(v.remote[0].x - t.hero[0], v.remote[0].y - t.hero[1]) < tol) return true; if (Date.now() - t0 > ms) return false; await sleep(500); } };
  await waitSeen(A, B);
  const a1 = await A.town(); const b1 = await B.town();
  rec('A 看得到 B（名字、0.56 倍、線上 2 人）', a1.remote.length === 1 && /BobHero/.test(a1.remote[0].name) && a1.remote[0].scale === 0.56 && a1.online === 2, JSON.stringify(a1.remote));
  rec('B 看得到 A', b1.remote.length === 1 && /AliceHero/.test(b1.remote[0].name) && b1.online === 2, JSON.stringify(b1.remote));
  rec('B 的位置在 A 的畫面裡跟得上（誤差 < 60px）', Math.hypot(a1.remote[0].x - b1.hero[0], a1.remote[0].y - b1.hero[1]) < 60, `A 看到 B=(${a1.remote[0].x},${a1.remote[0].y})、B 實際=(${b1.hero})`);
  // 移動同步
  await B.scene(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.hero.setPosition(sc.hero.x - 150, sc.hero.y + 400); });
  await waitSeen(A, B);
  const a2 = await A.town(); const b2 = await B.town();
  rec('B 走到新位置，A 的畫面跟著更新（誤差 < 60px）', Math.hypot(a2.remote[0].x - b2.hero[0], a2.remote[0].y - b2.hero[1]) < 60, `A 看到 B=(${a2.remote[0].x},${a2.remote[0].y})、B 實際=(${b2.hero})`);
  // 隱藏他人
  await A.p.click('#v274-hide-others', { force: true }); await sleep(1500);
  const a3 = await A.town();
  rec('A 按 👥 隱藏他人：畫面 0 位、線上人數仍是 2', a3.remote.length === 0 && a3.online === 2, JSON.stringify({ n: a3.remote.length, online: a3.online }));
  await A.p.click('#v274-hide-others', { force: true }); await sleep(1500);
  rec('再按一次：B 回來', (await A.town()).remote.length === 1);

  // 組隊布告欄（兩人都開議事廳）
  const openCouncil = async (P) => { await P.scene(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.executeInteraction(sc.interactables.find((i) => i.id === 'hall')); }); await P.p.waitForTimeout(900); await P.p.click('button[data-council-tab="party"]'); await P.p.waitForTimeout(2200); };
  await openCouncil(A); await openCouncil(B);
  const stA = await A.p.evaluate(() => document.getElementById('council-status')?.textContent || '');
  rec('［新規則］組隊頁：已連線', /已連線/.test(stA), stA);
  await A.p.selectOption('#council-goal', 'boss'); await A.p.fill('#council-note', 'E2E 組隊測試'); await A.p.click('#council-post'); await sleep(2500);
  const docA = await db.doc('party_board/uid_a').get();
  rec('A 發布：雲端有 party_board/uid_a，有效期 30 分鐘、欄位正確', docA.exists && docA.data().goal === 'boss' && docA.data().note === 'E2E 組隊測試' && docA.data().expiresAt - docA.data().createdAt === 1800000 && docA.data().name === 'AliceHero', JSON.stringify(docA.exists ? { goal: docA.data().goal, ttl: (docA.data().expiresAt - docA.data().createdAt) / 60000, name: docA.data().name } : null));
  const worldAnn = await db.collection('idle_arpg_chat').get();
  rec('發布時順手在世界頻道喊話', [...worldAnn.docs].some((d) => /組隊/.test(d.data().text) && /AliceHero/.test(d.data().text)), [...worldAnn.docs].map((d) => d.data().text).join(' / ').slice(0, 120));
  await sleep(1500);
  const listB = await B.p.evaluate(() => [...document.querySelectorAll('#council-list .npc-card-title')].map((e) => e.textContent.trim()));
  rec('B 的布告欄即時看到 A 的公告', listB.some((t) => /AliceHero/.test(t)), JSON.stringify(listB));
  await B.p.click('#council-list button[data-party-act="respond"]'); await sleep(2500);
  const chat = await db.collection('idle_arpg_chat').get();
  rec('B 按「回應」：世界頻道出現「@AliceHero」的回應訊息', [...chat.docs].some((d) => /@AliceHero/.test(d.data().text) && /BobHero/.test(d.data().text)), [...chat.docs].map((d) => d.data().text).join(' / ').slice(0, 160));
  await B.p.click('#council-post'); await sleep(800);   // 冷卻中也不會壞
  await B.p.selectOption('#council-goal', 'tower'); await B.p.fill('#council-note', 'B 也來發一則'); await sleep(10500); await B.p.click('#council-post'); await sleep(2500);
  const both = await A.p.evaluate(() => [...document.querySelectorAll('#council-list .npc-card-title')].map((e) => e.textContent.trim()));
  rec('B 發布後，A 的清單即時多出 B 的公告', both.some((t) => /BobHero/.test(t)), JSON.stringify(both));
  await A.p.click('button[data-party-act="remove"]'); await sleep(2500);
  const gone = await db.doc('party_board/uid_a').get();
  rec('A 按「撤下」：雲端文件刪除', !gone.exists);
  const bAfter = await B.p.evaluate(() => [...document.querySelectorAll('#council-list .npc-card-title')].map((e) => e.textContent.trim()));
  rec('B 的清單即時移除 A 的公告', !bAfter.some((t) => /AliceHero/.test(t)), JSON.stringify(bAfter));
  await A.p.click('#btn-close-town-modal', { force: true }).catch(() => {}); await B.p.click('#btn-close-town-modal', { force: true }).catch(() => {});

  // 站著不動 75 秒：心跳讓對方一直看得到（原本 65 秒後會消失）
  await B.scene(() => { const sc = window.__G.scene.getScenes(true).find((s) => s.scene.key === 'TownScene'); sc.moveTarget = null; });
  const hb0 = (await db.doc('town_presence_ch10/uid_b').get()).data().updatedAt;
  await sleep(75000);
  const hb1 = (await db.doc('town_presence_ch10/uid_b').get()).data().updatedAt;
  const a4 = await A.town();
  rec('B 站著不動 75 秒：雲端的 updatedAt 有更新（心跳）', hb1 - hb0 >= 18000, `前進 ${Math.round((hb1 - hb0) / 1000)} 秒`);
  rec('B 站著不動 75 秒：A 仍然看得到 B', a4.remote.length === 1 && /BobHero/.test(a4.remote[0].name), JSON.stringify(a4.remote.map((r) => r.name)));

  // 安全規則（REST + B 的 ID token）
  const tok = async (email, pw2) => (await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password: pw2, returnSecureToken: true }) })).json()).idToken;
  const tokB = await tok('bob@test.com', 'secret2');
  const put = async (token, col, id, f) => (await fetch(`http://127.0.0.1:8085/v1/projects/hoshino-game/databases/(default)/documents/${col}/${id}`, { method: 'PATCH', headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), 'content-type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) }])) }) })).status;
  const now = Date.now();
  const ok1 = { uid: 'uid_b', name: 'B', note: 'ok', goal: 'boss', createdAt: now, expiresAt: now + 1800000 };
  rec('規則：登入者可寫自己的公告（200）', (await put(tokB, 'party_board', 'uid_b', ok1)) === 200);
  rec('規則：不能寫別人的公告（403）', (await put(tokB, 'party_board', 'uid_a', { ...ok1, uid: 'uid_a' })) === 403);
  rec('規則：不能冒用別人的 uid 欄位（403）', (await put(tokB, 'party_board', 'uid_b', { ...ok1, uid: 'uid_a' })) === 403);
  rec('規則：備註超過 30 字被擋（403）', (await put(tokB, 'party_board', 'uid_b', { ...ok1, note: 'x'.repeat(31) })) === 403);
  rec('規則：名字超過 18 字被擋（403）', (await put(tokB, 'party_board', 'uid_b', { ...ok1, name: 'n'.repeat(19) })) === 403);
  rec('規則：有效期超過 1 小時被擋（403）', (await put(tokB, 'party_board', 'uid_b', { ...ok1, expiresAt: now + 4 * 3600000 })) === 403);
  rec('規則：未登入不能寫公告（403）', (await put('', 'party_board', 'uid_b', ok1)) === 403);
  rec('規則：不能寫別人的在線位置（403）', (await put(tokB, 'town_presence_ch10', 'uid_a', { uid: 'uid_a', name: 'x', x: 1, y: 1 })) === 403);
  rec('規則：可寫自己的在線位置（200）', (await put(tokB, 'town_presence_ch10', 'uid_b', { uid: 'uid_b', name: 'B', x: 1, y: 1 })) === 200);

  rec('兩位玩家的頁面都沒有錯誤', A.errs.length === 0 && B.errs.length === 0, [...A.errs, ...B.errs].slice(0, 4).join(' | '));
  console.log(out.join('\n'));
  console.log(fail ? `失敗 ${fail} 項` : '全部通過');
  fs.writeFileSync(RULES, RULES_PROD);   // 還原模擬器規則
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log(out.join('\n')); console.log('CRASH', String(e).slice(0, 600)); try { fs.writeFileSync(RULES, RULES_PROD); } catch (x) { /* ignore */ } process.exit(1); });
