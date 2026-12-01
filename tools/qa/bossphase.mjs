// V364 首領階段與手動獎勵純測試。用法：node tools/qa/bossphase.mjs <專案根> <版號>
const R = process.argv[2] + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const B = await import(`${R}/logic/bossPhases.js${ver}`);
const out = []; let fail = 0;
const chk = (c, m, x = '') => { out.push((c ? 'ok   ' : 'FAIL ') + m + (!c && x ? '：' + x : '')); if (!c) fail++; };
const fresh = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; return s; };
chk(B.chapterMech(1) === 'shield' && B.chapterMech(10) === 'shield' && B.chapterMech(11) === 'nova' && B.chapterMech(21) === 'shield' && B.chapterMech(100) === 'nova', '奇數章護盾、偶數章震波（依關卡換算章節）');
chk(B.chapterOfStage(0) === 1 && B.chapterOfStage(100) === 10 && B.chapterOfStage(999) === 10, '章節換算夾在 1～10');
{
  const m = { maxHp: 1000, _shield: 0 }; m._shield = B.shieldAmount(m);
  chk(m._shield === 100, '護盾 = 10% 血量');
  let r = B.absorbShield(m, 40); chk(r.dmg === 0 && r.absorbed === 40 && m._shield === 60, '護盾吸收小傷害');
  r = B.absorbShield(m, 100); chk(r.dmg === 40 && m._shield === 0, '護盾被打穿：剩餘傷害穿透');
  r = B.absorbShield(m, 50); chk(r.dmg === 50 && r.absorbed === 0, '沒有護盾：不影響傷害');
  chk(B.absorbShield({}, 5).dmg === 5 && B.absorbShield(null, 5).dmg === 5, '缺欄位不拋錯');
}
const T = new Date(2026, 5, 10, 12, 0, 0).getTime();
{
  const s = fresh(); const d0 = s.dust || 0;
  chk(B.settleBossFight(s, 5, 0, 0, T) === null && (s.dust || 0) === d0, '沒閃避過：沒有獎勵（放置玩家不受影響也不被懲罰）');
  const r = B.settleBossFight(s, 25, 4, 0, T);
  chk(r && r.flawless && r.dust === 30 * 3 + 20 && s.dust === d0 + 110, '無傷擊殺：30×章節＋5×閃避', JSON.stringify(r));
  chk(B.settleBossFight(s, 25, 4, 0, T + 60000) === null, '5 分鐘內再打：冷卻中');
  const r2 = B.settleBossFight(s, 25, 3, 2, T + 6 * 60000);
  chk(r2 && !r2.flawless && r2.dust === 15, '被打中過：只給閃避獎勵 5×次數', JSON.stringify(r2));
  chk(B.settleBossFight(s, 25, 99, 0, T + 12 * 60000).dust === 30 * 3 + 50, '閃避獎勵最多算 10 次');
  const m = s.playStats.manual; chk(m.flawless === 2 && m.dayN === 3, '統計：無傷 2 次、今日 3 次');
}
{
  const s = fresh(); let n = 0; for (let i = 0; i < 20; i++) if (B.settleBossFight(s, 10, 2, 0, T + i * 6 * 60000)) n++;
  chk(n === B.MANUAL_DAILY_CAP, `每日上限 ${B.MANUAL_DAILY_CAP} 次`, String(n));
  chk(B.settleBossFight(s, 10, 2, 0, T + 24 * 3600000 + 3 * 3600000) !== null, '隔天重置');
  B.noteDodge(s, 3); chk(s.playStats.manual.dodges === 3, 'noteDodge 累計');
}
{
  const d = B.sanitizeManual({ dodges: -5, flawless: 'x', lastAt: 'a', dayKey: 5, dayN: 1e9 });
  chk(d.dodges === 0 && d.flawless === 0 && d.lastAt === 0 && d.dayKey === '' && d.dayN === 999, '壞資料清理');
  const s = fresh(); s.playStats.manual.dodges = 7; save.saveGame(s);
  chk(save.loadGame().playStats.manual.dodges === 7, '存檔往返');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  chk(save.loadGame().playStats.manual.dodges === 0, '舊存檔補預設');
}
console.log(out.join('\n')); console.log(fail ? `失敗 ${fail} 項` : '全部通過'); process.exit(fail ? 1 : 0);
