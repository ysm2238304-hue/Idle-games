// 六職業成長模擬總表：每個職業各跑一次 growth.mjs，印出關鍵里程碑與警示，方便每個階段改版後對照基準線。
// 用法：node tools/sim/run_all.mjs --root <專案根> --ver <版本號> [--hours 1000] [其餘參數會原樣傳給 growth.mjs]
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
const A = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
const hours = A.includes('--hours') ? A[A.indexOf('--hours') + 1] : '1000';
const rest = A.filter((x, i) => !(x === '--hours' || A[i - 1] === '--hours'));
const rows = [];
for (const c of ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin']) {
  const out = execFileSync('node', [path.join(here, 'growth.mjs'), ...rest, '--class', c, '--hours', hours, '--quiet'], { encoding: 'utf8' });
  const ms = (out.match(/里程碑（模擬小時）：(.*)/) || [])[1] || '';
  const get = (k) => { const m = ms.match(new RegExp(k + ' ([0-9.]+)h')); return m ? m[1] + 'h' : '—'; };
  const fin = (out.match(/終點：Lv\.(\d+)（歷史最高 Lv\.(\d+)）、最高關 (\d+)、擊殺 (\d+).*魂晶 (\d+)、最高DPS (\d+)、最高解鎖階級 T(\d+)/) || []);
  const flags = (out.split('警示：')[1] || '').split('\n').map((s) => s.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  rows.push({ c, lv50: get('Lv.50'), lv100: get('Lv.100'), lv200: get('Lv.200'), lv300: get('Lv.300'), s50: get('第50關'), s100: get('第100關'), rb: get('首次輪迴'), peakLv: fin[2], endCrystals: fin[5], peakDps: Number(fin[6] || 0), tierMax: Number(fin[7] || 0), tHours: ['T1', 'T4', 'T8', 'T16'].map((k) => get(k)).join('/'), flags });
}
console.log(`六職業成長模擬（${hours} 小時）`);
console.log('職業      Lv.50   Lv.100   Lv.200   Lv.300   第50關   第100關   首次輪迴   最高等級  終點魂晶  最高DPS   最高階  T1/T4/T8/T16');
rows.forEach((r) => console.log(`${r.c.padEnd(9)} ${r.lv50.padEnd(7)} ${r.lv100.padEnd(8)} ${r.lv200.padEnd(8)} ${r.lv300.padEnd(8)} ${r.s50.padEnd(8)} ${r.s100.padEnd(9)} ${r.rb.padEnd(10)} ${String(r.peakLv).padEnd(9)} ${String(r.endCrystals).padEnd(9)} ${r.peakDps >= 1e6 ? (r.peakDps / 1e6).toFixed(1) + 'M' : (r.peakDps / 1e3).toFixed(0) + 'K'}  ${('T' + r.tierMax).padEnd(7)}${r.tHours}`));
const all = new Set(rows.flatMap((r) => r.flags).map((f) => f.replace(/\d+/g, 'N'))); if (all.size) console.log('\n警示（任一職業）：\n  - ' + [...all].join('\n  - '));
