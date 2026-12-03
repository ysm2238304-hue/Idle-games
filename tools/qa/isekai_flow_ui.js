// V391 S2b：開局流程真實瀏覽器走完：選性別→序章→抽系統→Lv.2/4/6 強制劇本→Lv.8 覺醒。用法：QA_FF=isekai node tools/qa/isekai_flow_ui.js <S> <BASE>
const { boot } = require('./lib.js');
const [,, S, BASE] = process.argv;
(async () => {
  process.env.QA_FF = process.env.QA_FF || 'isekai';
  const seed = { classId: 'warrior', nickname: 'Flow01', characterCreated: true, saveVersion: 3, isekai: { awakening: { stage: 'novice' } } };
  const { b, p, errs } = await boot({ S, BASE, seed, startBattle: true, waitAfterStart: 4000 });
  let fail = 0; const ok = (v, n) => { console.log(`${v ? 'ok  ' : 'FAIL'} ${n}`); if (!v) fail++; };
  const st = () => p.evaluate(() => { const s = window.__IDLE_ARPG_BRIDGE__.getState(); return { cls: s.classId, lv: s.level, g: s.isekai.gender, sys: s.isekai.system.id, stage: s.isekai.awakening.stage, seen: Object.keys(s.isekai.scripts.seen), flags: s.isekai.scripts.flags, dust: s.dust, atk: window.__IDLE_ARPG_BRIDGE__.getStats().atk }; });
  const panelText = () => p.evaluate(() => document.querySelector('#isekai-scene .is-panel')?.innerText || '');
  const waitPanel = async (re, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const t = await panelText(); if (re.test(t)) return t; await p.waitForTimeout(150); } return await panelText(); };
  const finishDialogue = async () => { for (let i = 0; i < 12; i++) { if (!(await p.$('#isekai-scene .is-next'))) break; await p.click('#isekai-scene .is-skip'); await p.waitForTimeout(120); } };

  let t = await waitPanel(/你的樣貌/);
  ok(/你的樣貌/.test(t), '第一步：選性別畫面');
  await p.screenshot({ path: S + '/isekai_01_gender.png' });
  await p.click('[data-g="f"]');
  t = await waitPanel(/斷電之夜|異常終端/);
  ok(/斷電之夜/.test(t), '序章：標題出現');
  await p.waitForTimeout(600);
  await p.screenshot({ path: S + '/isekai_02_prologue.png' });
  await p.click('#isekai-scene .is-skip');
  t = await waitPanel(/你的選擇/);
  ok(/伸手觸碰三枚系統光環/.test(t), '序章選項出現');
  await p.screenshot({ path: S + '/isekai_03_choice.png' });
  await p.click('#isekai-scene .is-ch[data-k="1"]');
  t = await waitPanel(/綁定開局系統/);
  ok(/綁定開局系統/.test(t) && (await p.$$('#isekai-scene .is-card')).length === 3, '抽系統：三張卡');
  await p.screenshot({ path: S + '/isekai_04_draw.png' });
  const names1 = await p.$$eval('#isekai-scene .is-card .nm', (a) => a.map((x) => x.textContent));
  await p.click('#isekai-scene .is-reroll');
  await p.waitForTimeout(300);
  const names2 = await p.$$eval('#isekai-scene .is-card .nm', (a) => a.map((x) => x.textContent));
  ok(names2.length === 3 && names2.join() !== names1.join(), `重新抽取換了一組：${names1} → ${names2}`);
  ok((await p.$eval('#isekai-scene .is-reroll', (e) => e.disabled)), '免費重抽只能一次');
  await p.click('#isekai-scene .is-card');
  t = await waitPanel(/綁定完成/);
  await finishDialogue();
  await p.waitForTimeout(500);
  let s = await st();
  ok(!!s.g && s.g === 'f' && !!s.sys && s.seen.includes('draw') && s.seen.includes('main_ch0_prologue'), `系統已綁定：${s.sys}，性別 ${s.g}`);
  ok(!(await p.$('#isekai-scene')), '回到戰鬥畫面（沒有殘留遮罩）');

  // 強制劇本依等級
  const setLv = (lv) => p.evaluate((v) => { window.__IDLE_ARPG_BRIDGE__.getState().level = v; }, lv);
  for (const [lv, title, key] of [[2, '裂隙邊緣的生鏽軍牌', 'A'], [4, '霧中求救的斷臂斥候', 'C'], [6, '廢棄聖壇的空座殘碑', 'C']]) {
    await setLv(lv);
    t = await waitPanel(new RegExp(title), 6000);
    ok(new RegExp(title).test(t), `Lv.${lv} 強制劇本出現`);
    await p.click('#isekai-scene .is-skip');
    await waitPanel(/你的選擇/);
    if (lv === 2) await p.screenshot({ path: S + '/isekai_05_forced.png' });
    await p.click(`#isekai-scene .is-ch[data-k="${key}"]`);
    await p.waitForTimeout(700);
  }
  s = await st();
  ok(s.seen.includes('main_isekai_lv02') && s.seen.includes('main_isekai_lv04') && s.seen.includes('main_isekai_lv06'), '三段強制劇本都記錄為已看過');
  ok(s.flags.t_war >= 1 && s.flags.t_mag >= 3 && s.dust > 0, `傾向與獎勵已套用：${JSON.stringify(s.flags)} 粉塵 ${s.dust}`);

  // 覺醒
  const atkBefore = s.atk;
  await setLv(8);
  t = await waitPanel(/Lv\.8 覺醒/);
  ok(/Lv\.8 覺醒/.test(t) && (await p.$$('#isekai-scene .is-card')).length === 3, '覺醒：三職業卡');
  await p.screenshot({ path: S + '/isekai_06_awaken.png' });
  await p.click('#isekai-scene .is-card[data-c="mage"]');
  t = await waitPanel(/法師導師|塞拉斯/);
  ok(/塞拉斯|法師/.test(t), '法師覺醒對白');
  await p.screenshot({ path: S + '/isekai_07_awk_dialog.png' });
  await finishDialogue();
  await p.waitForTimeout(1200);
  s = await st();
  ok(s.cls === 'mage' && s.stage === 'awakened', `覺醒成法師：${s.cls}/${s.stage}`);
  ok(s.atk !== atkBefore, `數值切換為法師版（${Math.round(atkBefore)} → ${Math.round(s.atk)}）`);
  ok(!(await p.$('#isekai-scene')), '覺醒後沒有殘留遮罩');
  await p.waitForTimeout(6000);
  await p.screenshot({ path: S + '/isekai_08_after.png' });
  const bad = errs.filter((e) => !/firebase|gstatic|googleapis|net::/i.test(e));
  ok(bad.length === 0, '沒有頁面錯誤' + (bad.length ? '：' + bad.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fail ? `失敗 ${fail}` : '全部通過'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
