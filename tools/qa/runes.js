// V336 通用符文（真實點擊）：背包符文出現在技能面板、下拉裝備、輔助符文限制、合成按鈕、存檔、
// 施放時符文效果真的套用（_activeBuildMods）、掉落（呼叫 onMonsterKilled）。
// 用法：node tools/qa/runes.js <S> <BASE> <seedskill 資料夾> [職業]
const { boot } = require('./lib.js');
const fs = require('fs');
const [,, S, BASE, DIR, CLS] = process.argv;
(async () => {
  const cls = CLS || 'warrior';
  const seed = JSON.parse(fs.readFileSync(`${DIR}/seedskill_${cls}.json`, 'utf8'));
  const { b, p, errs } = await boot({ S, BASE, seed: { ...seed, stage: 11 }, startBattle: true });
  const out = [];
  const rec = (n, ok, x = '') => out.push(`${ok ? 'ok  ' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
  await p.evaluate(() => {
    const s = window.__IDLE_ARPG_BRIDGE__.getState();
    s.runes = { bag: { 'r_flame:1': 3, 'r_might:2': 1, 'r_guard:1': 1, 'r_swift:1': 4 }, equipped: {} };
    window.__IDLE_ARPG_BRIDGE__.refreshUI();
  });
  await p.keyboard.press('KeyK'); await p.waitForTimeout(600); await p.keyboard.press('KeyK'); await p.waitForTimeout(400);
  await p.evaluate(() => window.__IDLE_ARPG_BRIDGE__.refreshUI());
  const ui = await p.evaluate(() => ({ sels: document.querySelectorAll('#skill-select-container select.rune-sel').length, fuse: [...document.querySelectorAll('#skill-select-container [data-rune-fuse]')].map((b) => ({ k: b.dataset.runeFuse, d: b.disabled })) }));
  rec('技能面板有符文下拉選單（每個已裝技能一個）', ui.sels >= 2, `${ui.sels} 個`);
  rec('合成鈕：3 個以上才可按（烈焰 ×3、迅捷 ×4 可合成，蠻力 ×1 不可）', ui.fuse.find((f) => f.k === 'r_flame:1')?.d === false && ui.fuse.find((f) => f.k === 'r_swift:1')?.d === false && ui.fuse.find((f) => f.k === 'r_might:2')?.d === true, JSON.stringify(ui.fuse));
  // 裝備烈焰到第一個技能
  const first = await p.evaluate(() => { const s = document.querySelector('#skill-select-container select.rune-sel'); const role = s.dataset.runeRole; const sk = s.dataset.runeSkill; const opt = [...s.options].find((o) => o.value === 'r_flame:1'); if (!opt) return { sk, role, ok: false }; s.value = 'r_flame:1'; s.dispatchEvent(new Event('change')); const st = window.__IDLE_ARPG_BRIDGE__.getState(); return { sk, role, ok: true, eq: st.runes.equipped[st.classId], bag: st.runes.bag['r_flame:1'] }; });
  rec('選「烈焰符文」後裝到該技能、背包 -1', first.ok && first.eq?.[first.sk] === 'r_flame:1' && first.bag === 2, JSON.stringify(first));
  // 輔助符文只出現在輔助技能的選單
  const guardOpts = await p.evaluate(() => [...document.querySelectorAll('#skill-select-container select.rune-sel')].map((s) => ({ role: s.dataset.runeRole, hasGuard: [...s.options].some((o) => o.value === 'r_guard:1') })));
  rec('輔助符文（守護）只出現在增益／防禦／戰術技能的選單', guardOpts.every((g) => g.hasGuard === ['buff', 'defensive', 'tactical'].includes(g.role)), JSON.stringify(guardOpts));
  // 合成
  const fused = await p.evaluate(() => { const bt = document.querySelector('#skill-select-container [data-rune-fuse="r_swift:1"]'); bt.click(); const st = window.__IDLE_ARPG_BRIDGE__.getState(); const tot = Object.entries(st.runes.bag).filter(([k]) => /:2$/.test(k)).reduce((a, [, v]) => a + v, 0); return { swift: st.runes.bag['r_swift:1'], tier2: tot }; });
  rec('合成後：迅捷符文 4→1，多出 1 個二階符文（含原本的蠻力二階）', fused.swift === 1 && fused.tier2 >= 2, JSON.stringify(fused));
  // 實戰：施放該技能時 buildMods 帶烈焰異常
  const cast = await p.evaluate(() => {
    const sc = window.__G.scene.getScene('BattleScene'); const st = window.__IDLE_ARPG_BRIDGE__.getState();
    const eq = st.equippedSkillsByClass[st.classId]; const idx = eq.findIndex((x) => x === Object.keys(st.runes.equipped[st.classId])[0]);
    sc.slotCdTimers[idx] = 1e9; sc.playerMp = sc.playerMaxMp; // 讓冷卻就緒、魔力充足
    const ok = sc.castSkillSlot(idx);
    const m = sc._activeBuildMods; // 施放當下同步讀取
    return { ok, status: m ? [...m.applyStatuses] : null, idx };
  });
  rec('實戰施放後，技能修正帶有符文附加的「burn」異常', cast.ok && (cast.status || []).includes('burn'), JSON.stringify(cast));
  // 掉落
  const drop = await p.evaluate(() => { const st = window.__IDLE_ARPG_BRIDGE__.getState(); const before = Object.values(st.runes.bag).reduce((a, b) => a + b, 0); const orig = Math.random; let seq = 0; Math.random = () => (seq++ < 400 ? 0.0001 : orig()); try { window.__G.scene.getScene('BattleScene').callbacks.onMonsterKilled({ stage: 60, isBoss: true, gold: 1, exp: 1, name: 'x' }, false); } catch (e) { Math.random = orig; return { err: String(e) }; } Math.random = orig; const after = Object.values(st.runes.bag).reduce((a, b) => a + b, 0); return { before, after }; });
  rec('擊殺首領時符文掉入背包（強制擲出 0 機率）', !drop.err && drop.after > drop.before, JSON.stringify(drop));
  // 存檔
  const saved = await p.evaluate(() => { window.__IDLE_ARPG_BRIDGE__.saveNow?.(); const raw = JSON.parse(localStorage.getItem('desk_diablo_idle_save_v1') || '{}'); return { has: !!raw.runes, eq: JSON.stringify(raw.runes?.equipped || {}).includes('r_flame:1'), runes: JSON.stringify(raw.runes), live: JSON.stringify(window.__IDLE_ARPG_BRIDGE__.getState().runes.equipped) }; });
  rec('符文寫入存檔', saved.has && saved.eq, JSON.stringify(saved));
  rec('全程無錯誤', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  console.log(out.join('\n') + `\n錯誤 ${errs.length}`);
  console.log(out.some((l) => l.startsWith('FAIL')) ? '有失敗項目' : '全部通過');
  await b.close();
})();
