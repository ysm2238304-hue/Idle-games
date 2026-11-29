// 寵物完整流程：召喚（精華扣除、機率分佈）→ 出戰／卸下 → 強化至 +20（含突破）→ 單隻分解／一鍵分解重複 → 圖鑑與里程碑 → 帶寵物戰鬥
// 用法：node tools/qa/pets.js <S> <BASE> <seed.json>
const { boot } = require('./lib.js');
const [,, S, BASE, SEEDFILE] = process.argv;
const seed = JSON.parse(require('fs').readFileSync(SEEDFILE, 'utf8'));
(async () => {
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11, petEssence: 0, pets: [], unlockedPets: [], equippedPetId: null }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  const S0 = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { ess: s.petEssence || 0, n: (s.pets || []).length, unl: (s.unlockedPets || []).length, eq: s.equippedPetId, gold: s.gold, prot: s.protectStones || 0, bad: ['petEssence', 'gold', 'protectStones'].filter((k) => !Number.isFinite(s[k] || 0)) }; });
  const openPets = async () => { await p.keyboard.press('KeyP'); await p.waitForTimeout(700); };
  const closeW = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
  const click = (sel, n = 1) => p.evaluate(([sel, n]) => { let c = 0; for (let i = 0; i < n; i++) { const b = document.querySelector(sel + ':not([disabled])'); if (!b) break; b.click(); c++; } return c; }, [sel, n]);
  // 1) 精華不足時按鈕不可按
  await openPets();
  rec('精華不足（0）時召喚鈕為停用', (await p.evaluate(() => document.querySelector('#v294-win-pets .btn-summon-pet')?.disabled)) === true);
  // 2) 召喚 10 次：每次扣 30、寵物 +1
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.petEssence = 300; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await closeW(); await openPets();
  const a0 = await S0();
  const c1 = await click('#v294-win-pets .btn-summon-pet', 10);
  const a1 = await S0();
  rec('連續召喚 10 次：精華扣 300、寵物 +10', c1 === 10 && a0.ess - a1.ess === 300 && a1.n - a0.n === 10, JSON.stringify({ c1, ess: [a0.ess, a1.ess], n: [a0.n, a1.n] }));
  rec('召喚後精華為 0 時按鈕停用', (await p.evaluate(() => document.querySelector('#v294-win-pets .btn-summon-pet')?.disabled)) === true);
  rec('首次召喚自動出戰、圖鑑解鎖數 ≥ 1', !!a1.eq && a1.unl >= 1, JSON.stringify({ eq: a1.eq, unl: a1.unl }));
  // 3) 機率分佈（300 次，預期 set 2.5% / legendary 7.5% / rare 18% / magic 34% / common 38%）
  const dist = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.pets = []; s.petEssence = 30 * 400; window.__IDLE_ARPG_BRIDGE__.refreshUI(); let n = 0; for (let i = 0; i < 400; i++) { const b = document.querySelector('#v294-win-pets .btn-summon-pet:not([disabled])'); if (!b) break; b.click(); n++; } const cnt = {}; s.pets.forEach((x) => { cnt[x.rarity] = (cnt[x.rarity] || 0) + 1; }); return { n, cnt, total: s.pets.length }; });
  const pct = (k) => ((dist.cnt[k] || 0) / dist.total * 100);
  const okDist = Math.abs(pct('common') - 38) < 9 && Math.abs(pct('magic') - 34) < 9 && Math.abs(pct('rare') - 18) < 8 && pct('legendary') < 14 && pct('set') < 8;
  rec('召喚稀有度分佈符合設定（400 次）', dist.total === 400 && okDist, `common ${pct('common').toFixed(0)}% magic ${pct('magic').toFixed(0)}% rare ${pct('rare').toFixed(0)}% legendary ${pct('legendary').toFixed(0)}% set ${pct('set').toFixed(0)}%`);
  // 4) 出戰／卸下
  await closeW(); await openPets();
  const eqOk = await p.evaluate(() => { const b = document.querySelector('#v294-win-pets [data-equip-pet]'); if (!b) return null; const id = b.dataset.equipPet; b.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { id, eq: s.equippedPetId, byCls: (s.petByClass || {})[s.classId] }; });
  rec('出戰：equippedPetId 與 petByClass 更新', !!eqOk && eqOk.eq === eqOk.id && eqOk.byCls === eqOk.id, JSON.stringify(eqOk));
  await p.evaluate(() => document.querySelector('#v294-win-pets .btn-unequip-pet')?.click());
  rec('卸下後 equippedPetId 為空', (await S0()).eq == null);
  // 5) 強化：給足金幣、精華、保護石，把第一隻強化到 +10
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); s.pets = s.pets.slice(0, 3); s.gold = 1e16; s.petEssence = 1e9; s.protectStones = 99999; s.pets[0].upgradeLevel = 0; window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await closeW(); await openPets();
  let lv = 0, tries = 0, maxSeen = 0;
  let sawBreak = false;
  while (tries < 4000) {
    const r = await p.evaluate(() => { const b = document.querySelector('#v294-win-pets [data-enh-pet]:not([disabled])'); if (!b) return null; b.click(); const s = window.__IDLE_ARPG_BRIDGE__.getState(); return s.pets.find((x) => x.uid === b.dataset.enhPet)?.upgradeLevel; });
    if (r == null) break; lv = r; maxSeen = Math.max(maxSeen, r); tries++;
    if (lv === 10 && !sawBreak) { sawBreak = true; const t = await p.evaluate(() => document.querySelector('#v294-win-pets [data-enh-pet]:not([disabled])')?.textContent || ''); rec('+10 時按鈕改為「突破」', /突破/.test(t), t); }
    if (lv >= 20) break;
  }
  const e1 = await S0();
  rec('強化（含突破）最高可達 +20 且不超過', maxSeen === 20, `嘗試 ${tries} 次，最高 +${maxSeen}`);
  rec('強化資源無 NaN、精華與金幣有扣除', e1.bad.length === 0 && e1.ess < 1e9 && e1.gold < 1e16, JSON.stringify({ ess: e1.ess, gold: e1.gold, prot: e1.prot }));
  const atMax = await p.evaluate(() => { const b = document.querySelector('#v294-win-pets [data-enh-pet]'); return b ? b.disabled || /滿/.test(b.textContent) : null; });
  rec('+20 後強化鈕停用', atMax === true || atMax === null);
  // 6) 單隻分解與一鍵分解重複
  const sv = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const n0 = s.pets.length, e0 = s.petEssence; const b = document.querySelector('#v294-win-pets [data-salvage-pet]'); const uid = b?.dataset.salvagePet; b?.click(); return { n0, n1: s.pets.length, gain: s.petEssence - e0, uid }; });
  rec('單隻分解：寵物 -1、精華增加', sv.n1 === sv.n0 - 1 && sv.gain > 0, JSON.stringify(sv));
  const dup = await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); const base = s.pets[0]; for (let i = 0; i < 4; i++) s.pets.push({ ...base, uid: 'dup' + i, upgradeLevel: 0 }); window.__IDLE_ARPG_BRIDGE__.refreshUI(); const n0 = s.pets.length, e0 = s.petEssence; document.querySelector('#v294-win-pets .btn-salvage-dup-pets')?.click(); const same = s.pets.filter((x) => x.petId === base.petId).length; return { n0, n1: s.pets.length, same, gain: s.petEssence - e0 }; });
  rec('一鍵分解重複：每種只保留 1 隻、精華增加', dup.same === 1 && dup.gain > 0, JSON.stringify(dup));
  // 7) 圖鑑
  await p.evaluate(() => document.querySelector('#v294-win-pets [data-petsub="codex"]')?.click()); await p.waitForTimeout(400);
  const codex = await p.evaluate(() => ({ cards: document.querySelectorAll('#v294-win-pets [style*="grid-template-columns:1fr 1fr"] > div').length, text: (document.querySelector('#v294-win-pets')?.innerText || '').match(/完整圖鑑 \((\d+)\/(\d+)\)/) }));
  const s2 = await S0();
  rec('圖鑑頁顯示解鎖數與總數', !!codex.text && Number(codex.text[1]) === s2.unl && Number(codex.text[2]) >= 30, JSON.stringify({ shown: codex.text && codex.text.slice(1, 3), unl: s2.unl }));
  // 8) 帶寵物戰鬥
  await p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); if (s.pets[0]) { s.equippedPetId = s.pets[0].petId; } window.__IDLE_ARPG_BRIDGE__.refreshUI(); });
  await closeW(); const e0 = errs.length; await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.getState()._k0 = window.__IDLE_ARPG_BRIDGE__.getState().kills || 0; });
  await p.waitForTimeout(25000);
  const k = await p.evaluate(() => (window.__IDLE_ARPG_BRIDGE__.getState().kills || 0) - (window.__IDLE_ARPG_BRIDGE__.getState()._k0 || 0));
  rec('帶寵物戰鬥 25 秒：有擊殺、無新錯誤', k > 0 && errs.length === e0, `擊殺 ${k}`);
  console.log(out.join('\n')); console.log('錯誤', errs.length, [...new Set(errs)].slice(0, 5));
  await b.close();
})();
