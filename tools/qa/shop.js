const { chromium } = require('playwright');
const [,, S, BASE, SEEDFILE] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
const IGNORE = /Firebase SDK|GL Driver|ERR_FAILED|ERR_TUNNEL|gstatic|firebasejs|Failed to load resource: net::ERR/;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  p.on('console', (m) => { const t = m.text(); if (m.type() === 'error' && !IGNORE.test(t)) errs.push('console ' + t.slice(0, 200)); });
  await p.route('**/phaser.min.js', (r) => r.fulfill({ path: S + '/ph/package/dist/phaser.min.js', contentType: 'application/javascript' }));
  await p.route(/firebasejs|gstatic|googleapis/, (r) => r.abort());
  await p.addInitScript(([s]) => { try { if (!sessionStorage.getItem('__s')) { sessionStorage.setItem('__s', '1'); localStorage.setItem('desk_diablo_idle_save_v1', JSON.stringify(s)); } } catch (e) {} }, [{ ...seed, lastSavedAt: Date.now() }]);
  const boot = async () => {
    await p.waitForTimeout(5000);
    await p.evaluate(() => { document.querySelectorAll('[id^="welcome-step"]').forEach((e) => e.classList.add('hidden')); document.getElementById('welcome-step-class')?.classList.remove('hidden'); });
    await p.waitForTimeout(600);
    await p.click('#btn-start-game', { force: true, timeout: 4000 }).catch(() => {});
    await p.waitForTimeout(7000);
  };
  await p.goto(BASE + '/index.html', { waitUntil: 'load' });
  await boot();
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { gold: s.gold, dust: s.dust, crystals: s.soulCrystals, ess: s.petEssence, prot: s.protectStones, inv: s.inventory.length, pets: s.pets.length, buffs: Object.keys(s.potionBuffs || {}).length }; });
  const results = [];
  await p.keyboard.press('KeyB'); // 商店快捷鍵（若不是 B，下面用按鈕備援）
  await p.waitForTimeout(500);
  if (await p.evaluate(() => document.getElementById('modal-shop')?.classList.contains('hidden'))) await p.evaluate(() => document.getElementById('btn-open-shop')?.click());
  await p.waitForTimeout(500);
  for (const tab of ['basic', 'gear', 'pet', 'potion']) {
    await p.evaluate((t) => document.querySelector(`.shop-tab-btn[data-shoptab="${t}"]`)?.click(), tab);
    await p.waitForTimeout(300);
    const ids = await p.evaluate(() => [...document.querySelectorAll('[data-shop-buy]')].map((b) => b.dataset.shopBuy));
    for (const id of ids) {
      const b = await st(); const e0 = errs.length;
      await p.evaluate((i) => document.querySelector(`[data-shop-buy="${i}"]`)?.click(), id);
      await p.waitForTimeout(250);
      const a = await st();
      results.push({ id, d: { gold: a.gold - b.gold, dust: a.dust - b.dust, crystals: a.crystals - b.crystals, ess: a.ess - b.ess, prot: a.prot - b.prot, inv: a.inv - b.inv, pets: a.pets - b.pets, buffs: a.buffs - b.buffs }, errs: errs.slice(e0) });
    }
  }
  results.forEach((r) => console.log(r.id.padEnd(16), JSON.stringify(Object.fromEntries(Object.entries(r.d).filter(([, v]) => v !== 0))), r.errs.length ? 'ERR ' + r.errs.join('|') : ''));
  // 買不起時按鈕應該 disabled
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.gold = 0; s.dust = 0; s.soulCrystals = 0; s.petEssence = 0; });
  await p.evaluate(() => document.querySelector('.shop-tab-btn[data-shoptab="basic"]')?.click());
  await p.waitForTimeout(300);
  const dis = await p.evaluate(() => [...document.querySelectorAll('[data-shop-buy]')].map((b) => b.disabled));
  console.log('零資源時按鈕全部 disabled:', dis.every(Boolean), dis.length);
  const before = await st();
  await p.evaluate(() => document.querySelector('[data-shop-buy="dust_pouch"]')?.click());
  const after0 = await st();
  console.log('零資源硬點購買不會成功:', JSON.stringify(before) === JSON.stringify(after0));

  // 存檔重載：先補資源並買一次，再 reload
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.gold = 777777; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await p.evaluate(() => document.querySelector('[data-shop-buy="protect_stone_g"]')?.click());
  await p.waitForTimeout(400);
  const pre = await st();
  const raw1 = await p.evaluate(() => localStorage.getItem('desk_diablo_idle_save_v1'));
  const saved = JSON.parse(raw1);
  console.log('買完後 localStorage 已更新:', saved.gold === pre.gold && saved.protectStones === pre.prot && saved.inventory.length === pre.inv && saved.pets.length === pre.pets, JSON.stringify({ ls: [saved.gold, saved.protectStones, saved.inventory.length, saved.pets.length], mem: [pre.gold, pre.prot, pre.inv, pre.pets] }));
  await p.reload({ waitUntil: 'load' });
  await boot();
  const post = await st();
  console.log('重新載入後資料一致:', JSON.stringify(pre) === JSON.stringify({ ...post, buffs: pre.buffs }) || JSON.stringify(pre), JSON.stringify(post));
  const offlineShown = await p.evaluate(() => !document.getElementById('modal-offline')?.classList.contains('hidden'));
  console.log('重載（離開 <25 秒）不應出現離線收益視窗:', !offlineShown);
  console.log('總錯誤數', errs.length, errs.slice(0, 5));
  await browser.close();
})();
