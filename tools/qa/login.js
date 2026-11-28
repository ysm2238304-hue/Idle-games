const { chromium } = require('playwright');
const [,, S, BASE] = process.argv;
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
const fs = require('fs');
const R = (n) => fs.readFileSync(`${S}/fb/${n}.js`, 'utf8');
const out = [];
const rec = (name, pass, extra = '') => out.push(`${pass ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`);
(async () => {
  const browser = await chromium.launch();
  process.on('unhandledRejection', (e) => { console.log(out.join('\n')); console.log('CRASH', String(e).slice(0, 300)); process.exit(1); });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/googleapis/, (r) => r.abort());
  const js = (b) => ({ status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: b });
  await p.route(/gstatic\.com\/firebasejs\/.*firebase-app\.js/, (r) => r.fulfill(js(R('app'))));
  await p.route(/gstatic\.com\/firebasejs\/.*firebase-auth\.js/, (r) => r.fulfill(js(R('auth'))));
  await p.route(/gstatic\.com\/firebasejs\/.*firebase-firestore\.js/, (r) => r.fulfill(js(R('fs'))));
  await p.route(/gstatic\.com\/firebasejs\/.*firebase-analytics\.js/, (r) => r.fulfill(js(R('analytics'))));
  await p.addInitScript(() => {
    let _P; Object.defineProperty(window, 'Phaser', { configurable: true, get() { return _P; }, set(v) { _P = v; const B = v.Game; v.Game = class extends B { constructor(c) { super(c); window.__G = this; } }; } });
  });
  // 預先放入 old@test.com 的雲端存檔（等級 33 戰士，金幣 98765）與一份本機舊檔（另一個人：mage Lv.12）
  const cloud = { classId: 'warrior', level: 33, gold: 98765, nickname: 'CloudHero', characterCreated: true, stage: 11, maxStageReached: 20, lastSavedAt: Date.now() - 5000 };
  await p.addInitScript(([cloud]) => {
    window.__FB = { users: { 'old@test.com': { pw: 'secret1', uid: 'uid_old' }, 'new2@test.com': { pw: 'secret2', uid: 'uid_n2' } }, docs: { 'idle_arpg_saves/uid_old': cloud }, writes: [], cbs: [], current: null, popup: 'ok', resetSent: [] };
  }, [cloud]);
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  const vis = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none'; }, sel);
  const msg = () => p.evaluate(() => document.getElementById('auth-msg-box')?.textContent || '');
  const fill = async (email, pw, pw2) => { await p.fill('#auth-email-input', email); await p.fill('#auth-pass-input', pw); if (pw2 !== undefined) await p.fill('#auth-pass2-input', pw2); };
  const submit = async () => { await p.click('#btn-email-submit'); await p.waitForTimeout(900); };

  rec('進入網頁後停在登入畫面（不自動登入）', await vis('#welcome-step-auth') && !(await vis('#welcome-step-class')));
  // 登入前端驗證
  await fill('bad-email', '123456'); await submit(); rec('Email 格式錯誤有提示', /Email/.test(await msg()), await msg());
  await fill('a@b.com', '123'); await submit(); rec('密碼太短有提示', /6/.test(await msg()), await msg());
  // 不存在帳號、錯誤密碼
  await fill('nobody@test.com', 'abcdef'); await submit(); rec('不存在帳號：提示請先註冊', /找不到|註冊/.test(await msg()), await msg());
  await fill('old@test.com', 'wrongpw'); await submit(); rec('密碼錯誤有提示', /密碼錯誤/.test(await msg()), await msg());
  rec('登入失敗後按鈕可再按', await p.evaluate(() => !document.getElementById('btn-email-submit').disabled));
  // 忘記密碼
  await p.fill('#auth-email-input', ''); await p.click('#btn-email-reset'); rec('忘記密碼：未填 Email 有提示', /Email/.test(await msg()), await msg());
  await p.fill('#auth-email-input', 'old@test.com'); await p.click('#btn-email-reset'); await p.waitForTimeout(500); rec('忘記密碼：寄出成功訊息', /已寄出/.test(await msg()), await msg());
  // 註冊
  await p.click('#auth-tab-register'); rec('切到註冊顯示確認密碼欄', await p.evaluate(() => getComputedStyle(document.getElementById('auth-pass2-field')).display !== 'none'));
  await fill('fresh@test.com', 'abcdef', 'abcxyz'); await submit(); rec('註冊：兩次密碼不一致有提示', /不一致/.test(await msg()), await msg());
  await fill('old@test.com', 'abcdef', 'abcdef'); await submit(); rec('註冊：Email 已存在有提示', /已經註冊|已註冊/.test(await msg()), await msg());
  // 登入既有帳號（有雲端存檔）
  await p.click('#auth-tab-login');
  await fill('old@test.com', 'secret1'); await submit(); await p.waitForTimeout(1500);
  rec('登入成功進入選角畫面', await vis('#welcome-step-class'));
  const summary = await p.evaluate(() => document.getElementById('welcome-save-summary')?.textContent || '');
  rec('選角畫面顯示雲端角色（Lv.33、CloudHero）', /Lv\.33/.test(summary) && /CloudHero/.test(summary), summary);
  rec('暱稱已鎖定為雲端暱稱', await p.evaluate(() => { const i = document.getElementById('input-hero-nickname'); return i.value === 'CloudHero' && i.disabled; }));
  // 選角：6 職業卡片
  const cards = await p.evaluate(() => document.querySelectorAll('#welcome-class-list > *').length);
  rec('職業列表 6 個', cards === 6, 'cards=' + cards);
  // 進入遊戲（若暱稱未鎖定，補填）
  const locked = await p.evaluate(() => document.getElementById('input-hero-nickname').disabled);
  if (!locked) await p.fill('#input-hero-nickname', 'Tester');
  await p.click('#btn-start-game', { force: true }); await p.waitForTimeout(9000);
  const afterStartDoc = await p.evaluate(() => { const d = window.__FB.docs['idle_arpg_saves/uid_old']; return d && { level: d.level, gold: d.gold, nick: d.nickname }; });
  rec('進遊戲後雲端存檔沒有被新手預設資料覆蓋', !!afterStartDoc && afterStartDoc.level === 33 && afterStartDoc.gold === 98765, JSON.stringify(afterStartDoc));
  const st = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__?.getState?.(); return s && { level: s.level, gold: s.gold, nick: s.nickname, classId: s.classId }; });
  rec('遊戲內是雲端存檔資料', !!st && st.level >= 33 && st.nick === 'CloudHero', JSON.stringify(st));
  rec('雲端狀態徽章顯示帳號', await p.evaluate(() => /old@test\.com/.test(document.getElementById('hud-cloud-status')?.textContent || '')), await p.evaluate(() => document.getElementById('hud-cloud-status')?.textContent));
  await p.waitForTimeout(500);
  const w = await p.evaluate(() => window.__FB.writes.length);
  rec('進遊戲後有寫回雲端存檔', w > 0, 'writes=' + w);
  await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState().gold = 424242; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.waitForTimeout(600);
  rec('雲端存檔金幣更新', await p.evaluate(() => window.__FB.docs['idle_arpg_saves/uid_old']?.gold === 424242), await p.evaluate(() => String(window.__FB.docs['idle_arpg_saves/uid_old']?.gold)));
  // 登出
  rec('登出按鈕顯示', await vis('#btn-cloud-logout'));
  await p.click('#btn-cloud-logout'); await p.waitForTimeout(1200);
  rec('登出後回到登入畫面', await vis('#welcome-step-auth'));
  const btnState = await p.evaluate(() => { const b = document.getElementById('btn-email-submit'); return { disabled: b.disabled, text: b.textContent }; });
  rec('登出後登入按鈕可再使用', !btnState.disabled, JSON.stringify(btnState));
  // 換帳號：另一人登入（有雲端存檔較舊），檢查是否沿用前一人的本機資料
  await p.evaluate(() => { document.getElementById('btn-email-submit').disabled = false; });
  await p.click('#auth-tab-login');
  await fill('new2@test.com', 'secret2'); await submit(); await p.waitForTimeout(1500);
  const sum2 = await p.evaluate(() => document.getElementById('welcome-save-summary')?.textContent || '');
  const nick2 = await p.evaluate(() => document.getElementById('input-hero-nickname')?.value || '');
  rec('換另一個新帳號：不應沿用前一帳號的角色（應為首次創角、暱稱空白）', /首次創角/.test(sum2) && nick2 === '', `summary="${sum2}" nick="${nick2}"`);
  const leak = await p.evaluate(() => window.__FB.docs['idle_arpg_saves/uid_n2'] ? { nick: window.__FB.docs['idle_arpg_saves/uid_n2'].nickname, gold: window.__FB.docs['idle_arpg_saves/uid_n2'].gold } : null);
  rec('新帳號雲端沒有被寫入前一帳號資料', !leak || (leak.nick !== 'CloudHero' && leak.nick !== 'Tester'), JSON.stringify(leak));
  // 換回原帳號：雲端資料應仍在
  await p.evaluate(() => { document.getElementById('btn-cloud-logout')?.click(); });
  await p.waitForTimeout(1000);
  await p.click('#auth-tab-login'); await fill('old@test.com', 'secret1'); await submit(); await p.waitForTimeout(1500);
  const sum3 = await p.evaluate(() => document.getElementById('welcome-save-summary')?.textContent || '');
  rec('換回原帳號仍看到自己的角色', /Lv\.\d+/.test(sum3) && !/首次創角/.test(sum3), sum3);
  // Google
  await p.evaluate(() => { window.__FB.popup = 'closed'; });
  await p.evaluate(() => { document.getElementById('btn-cloud-logout')?.click(); });
  await p.waitForTimeout(1000);
  console.log(out.join('\n'));
  console.log('錯誤', errs.length, errs.slice(0, 6));
  await browser.close();
})();
