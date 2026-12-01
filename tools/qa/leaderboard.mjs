// V360 榜單純邏輯測試：個人最佳只增不減、輪迴不掉榜、上限、待送出、排名（同分／黑名單／自己）、存檔往返、
// 以及「firestore.rules.proposed 的數字」與 src/data/leaderboard.js 完全一致（兩邊不同步就會讓玩家寫入被擋）。
// 用法：node tools/qa/leaderboard.mjs <專案根> <版號>
import fs from 'fs';
const ROOT = process.argv[2];
const R = ROOT + '/src';
const mem = {};
globalThis.localStorage = { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const ver = '?v=' + process.argv[3];
const save = await import(`${R}/logic/saveSystem.js${ver}`);
const LB = await import(`${R}/logic/leaderboard.js${ver}`);
const LD = await import(`${R}/data/leaderboard.js${ver}`);
const out = []; let fail = 0;
const ok = (m) => out.push('ok   ' + m);
const bad = (m) => { out.push('FAIL ' + m); fail++; };
const chk = (c, m, x = '') => (c ? ok(m) : bad(m + (x ? '：' + x : '')));
const fresh = () => { const s = save.createInitialState('warrior'); s.characterCreated = true; return s; };

// 1 個人最佳
{
  const s = fresh();
  LB.updateRecords(s);
  chk(s.playStats.records.level === 1 && s.playStats.records.tower === 0 && LB.pendingPublish(s, {}).length === 0, '全新帳號（1 級）：只有等級 1 的個人紀錄，不會被送上榜單', JSON.stringify(s.playStats.records));
  s.level = 80; s.maxTowerFloor = 33; s.abyssTierMax = 4; s.rebirthCount = 7; s.playStats.codex = { mythic: { a: 1, b: 1, c: 1 } };
  chk(LB.updateRecords(s), '數值變高 → 刷新');
  const r = s.playStats.records;
  chk(r.level === 80 && r.tower === 33 && r.tier === 4 && r.rebirth === 7 && r.mythic === 3, '五個榜的個人最佳正確', JSON.stringify(r));
  // 輪迴：等級回到 1、塔層歸零（模擬），個人最佳不掉
  s.level = 1; s.maxTowerFloor = 0; s.rebirthCount = 8;
  LB.updateRecords(s);
  chk(s.playStats.records.level === 80 && s.playStats.records.tower === 33 && s.playStats.records.rebirth === 8, '輪迴後等級歸 1：個人最佳不下降，輪迴次數照常增加', JSON.stringify(s.playStats.records));
  chk(!LB.updateRecords(s), '沒有新高：不會誤報刷新');
}

// 2 上限與壞資料
{
  const s = fresh(); s.level = 999999; s.maxTowerFloor = 1e9; s.abyssTierMax = 99; s.rebirthCount = 1e9;
  LB.updateRecords(s);
  const r = s.playStats.records;
  chk(r.level === 300 && r.tower === 300 && r.tier === 16 && r.rebirth === 5000, '超過上限的數值一律截到上限（防止存檔被改壞就送出天文數字）', JSON.stringify(r));
  const d = LB.sanitizeRecords({ tower: -5, level: 'x', tier: 3.9, rebirth: null, mythic: 1e9, evil: 1 });
  chk(d.tower === 0 && d.level === 0 && d.tier === 3 && d.rebirth === 0 && d.mythic === 32 && !('evil' in d), '壞資料清理', JSON.stringify(d));
}

// 3 待送出
{
  const s = fresh(); s.level = 50; s.maxTowerFloor = 12; LB.updateRecords(s);
  const p1 = LB.pendingPublish(s, {});
  chk(p1.length === 2 && p1.some((x) => x.board === 'level' && x.value === 50) && p1.some((x) => x.board === 'tower' && x.value === 12), '第一次：兩個有紀錄的榜都要送（0 的不送）', JSON.stringify(p1));
  chk(LB.pendingPublish(s, { level: 50, tower: 12 }).length === 0, '送過了：不重送');
  s.maxTowerFloor = 15; LB.updateRecords(s);
  const p2 = LB.pendingPublish(s, { level: 50, tower: 12 });
  chk(p2.length === 1 && p2[0].board === 'tower' && p2[0].value === 15, '塔層變高：只補送塔榜', JSON.stringify(p2));
}

// 4 排名
{
  const list = [
    { uid: 'a', name: 'A', value: 50, updatedAtMs: 3000 }, { uid: 'b', name: 'B', value: 80, updatedAtMs: 2000 },
    { uid: 'c', name: 'C', value: 50, updatedAtMs: 1000 }, { uid: 'cheat', name: '作弊者', value: 9999, updatedAtMs: 1 },
    { uid: 'me', name: 'ME', value: 10, updatedAtMs: 5000 }, { name: '沒有uid', value: 1 }, { uid: 'nan', value: 'x' },
  ];
  const rows = LB.arrangeBoard(list, 'me', new Set(['cheat']));
  chk(rows.map((r) => r.uid).join(',') === 'b,c,a,me', '排序：高分在前；同分先達成者在前；黑名單與壞資料被濾掉', rows.map((r) => r.uid).join(','));
  chk(rows.map((r) => r.rank).join(',') === '1,2,2,4', '同分同名次、下一名跳號（1,2,2,4）', rows.map((r) => r.rank).join(','));
  chk(rows.find((r) => r.uid === 'me').mine && !rows.find((r) => r.uid === 'b').mine, '標記自己');
  chk(LB.arrangeBoard(null, 'x').length === 0, '空資料不拋錯');
}

// 5 個人紀錄列
{
  const s = fresh(); s.level = 120; s.playStats.playMs = 3 * 3600e3 + 20 * 60e3; s.playStats.kills = 123456; s.bestDummyDps = 5e7; LB.updateRecords(s);
  const rows = LB.personalRows(s);
  chk(rows.length >= 12 && rows.every((r) => r.icon && r.label && typeof r.value === 'string'), '個人紀錄至少 12 列，每列有圖示／名稱／文字值', String(rows.length));
  chk(rows.find((r) => /遊玩時間/.test(r.label)).value === '3 小時 20 分', '遊玩時間格式', rows.find((r) => /遊玩時間/.test(r.label)).value);
  chk(rows.find((r) => /累計擊殺/.test(r.label)).value === '12.3 萬', '擊殺數用「萬」', rows.find((r) => /累計擊殺/.test(r.label)).value);
  chk(LB.fmtBoardValue('tier', 5) === 'T5' && LB.fmtBoardValue('tower', 33) === '33 層', '榜單數值格式');
}

// 6 存檔往返
{
  const s = fresh(); s.level = 77; LB.updateRecords(s); save.saveGame(s);
  const l = save.loadGame();
  chk(l.playStats.records.level === 77, '存檔往返：個人最佳保留');
  mem['desk_diablo_idle_save_v1'] = JSON.stringify({ classId: 'warrior', gold: 5 });
  chk(JSON.stringify(save.loadGame().playStats.records) === JSON.stringify({ tower: 0, tier: 0, level: 0, rebirth: 0, mythic: 0 }), '舊存檔：補預設（全 0）');
}

// 7 資料表與 Firestore 規則一致
{
  const rules = fs.readFileSync(ROOT + '/tools/qa/fbemu/firestore.rules.proposed', 'utf8');
  const fn = (name) => { const m = rules.match(new RegExp(`function ${name}\\(b\\)\\s*\\{\\s*return (.+?);\\s*\\}`)); return m ? m[1] : ''; };
  const parse = (expr, fallback) => { const o = {}; const re = /b == '(\w+)' \? ([\d.]+)/g; let m; while ((m = re.exec(expr))) o[m[1]] = Number(m[2]); const tail = expr.match(/: ([\d.]+|-1)\s*$/); o._else = tail ? Number(tail[1]) : fallback; return o; };
  const cap = parse(fn('lbCap')), base = parse(fn('lbBase')), per = parse(fn('lbPerMin'));
  for (const b of LD.BOARDS) {
    chk(cap[b.id] === b.cap, `規則上限 ${b.id}：${cap[b.id]} = 資料表 ${b.cap}`);
    const baseRule = base[b.id] ?? base._else, perRule = per[b.id] ?? per._else;
    chk(baseRule === b.base && perRule === b.perMin, `規則成長 ${b.id}：base ${baseRule}／每分鐘 ${perRule} = 資料表 ${b.base}／${b.perMin}`);
  }
  chk(/>= 20000/.test(rules) && LD.LB_RULE_GAP_S === 20, '兩次寫入至少相隔 20 秒（規則與資料表）');
  chk(LD.LB_PUBLISH_GAP_MS >= LD.LB_RULE_GAP_S * 1000, '客戶端節流間隔 ≥ 規則下限（不會被規則擋）');
  chk(/lb_\(tower\|tier\|level\|rebirth\|mythic\)/.test(rules) && LD.BOARDS.map((b) => b.id).join('|') === 'tower|tier|level|rebirth|mythic', '規則的集合名稱清單 = 資料表五個榜');
  chk(/match \/lb_ban\/\{uid\}/.test(rules) && /allow write: if false/.test(rules), '黑名單集合：玩家不能寫（只有站長在後台新增）');
}

console.log(out.join('\n'));
console.log(fail ? `失敗 ${fail} 項` : '全部通過');
process.exit(fail ? 1 : 0);
