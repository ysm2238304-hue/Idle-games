// 開局系統平衡矩陣（V382）：系統 × 職業，兩層驗收。
//  第一層（確定性）：等效戰力指數 P = dps × surv^0.5 × gold^0.35 × exp^0.35 × (1 + mf × 0.01)，要求每個系統落在同職業、同分軌中位數 ±12% 內。
//  第二層（多種子取樣）：用 tools/sim/growth.mjs 套上系統模型，取多個種子的「達到 Lv.50 所需小時」平均，與同職業中位數比較，只抓離譜異常（容許 ±25%，因為模擬本身雜訊約 ±8%）；同時檢查所有輸出為有限值（NaN 掃描）。
//  注意：兩層都只驗「模型數字」。遊戲內實作必須另外量測、並落在模型範圍內（M1b 逐系統做）。
// 用法：node tools/sim/system_matrix.mjs --root <專案根> --ver <版本號> [--classes warrior,ranger,mage] [--seeds 8] [--hours 6] [--band 0.12] [--band2 0.25] [--conc 4] [--out report.md] [--l1only]
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import os from 'node:os';
import fs from 'node:fs';
const A = process.argv.slice(2);
const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const ROOT = arg('root', process.cwd()), VER = arg('ver', '382');
const CLASSES = arg('classes', 'warrior,ranger,mage').split(',');
const SEEDS = Number(arg('seeds', 12)), HOURS = Number(arg('hours', 6)), BAND = Number(arg('band', 0.12)), BAND2 = Number(arg('band2', 0.25)), CONC = Number(arg('conc', Math.max(2, os.cpus().length - 1)));
const OUT = arg('out', ''), L1ONLY = A.includes('--l1only');
const imp = (p) => import(pathToFileURL(`${ROOT}/src/${p}`).href + `?v=${VER}`);
const { SYSTEMS } = await imp('data/systems/index.js');
const { getSimModel } = await imp('data/systems/simModels.js');

const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const power = (m) => m.dps * Math.sqrt(m.surv) * Math.pow(m.gold, 0.35) * Math.pow(m.exp, 0.35) * (1 + m.mf * 0.01);

function runOne(cls, sys, seed) {
  return new Promise((resolve) => {
    const args = ['tools/sim/growth.mjs', '--root', ROOT, '--ver', VER, '--class', cls, '--hours', String(HOURS), '--quiet', '--seed', String(seed), '--every', '1'];
    if (sys) args.push('--sys', sys);
    const p = spawn('node', args, { cwd: ROOT }); let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', () => {});
    p.on('close', () => { const l = out.split('\n').find((x) => x.startsWith('SIMJSON ')); try { resolve(JSON.parse(l.slice(8))); } catch { resolve(null); } });
  });
}
async function pool(tasks) {
  const res = new Array(tasks.length); let i = 0;
  await Promise.all(Array.from({ length: CONC }, async () => { while (i < tasks.length) { const k = i++; res[k] = await tasks[k](); } }));
  return res;
}

const report = []; let flags = 0, nanBad = 0;
const log = (s = '') => { console.log(s); report.push(s); };
log(`# 開局系統平衡矩陣（${new Date().toISOString().slice(0, 10)}）`);
log(`職業：${CLASSES.join('、')}；第一層容許 ±${(BAND * 100).toFixed(0)}%、第二層容許 ±${(BAND2 * 100).toFixed(0)}%；第二層：${L1ONLY ? '略過' : `${SEEDS} 個種子 × ${HOURS} 小時`}\n`);

for (const cls of CLASSES) {
  const rows = SYSTEMS.map((s) => ({ s, m: getSimModel(s.id, cls) })).map((r) => ({ ...r, P: power(r.m), exempt: r.m.exempt }));
  // 第一層：依分軌（combat／economy）各取中位數
  for (const kind of ['combat', 'economy']) {
    const g = rows.filter((r) => !r.exempt && r.s.kind === kind);
    const med = median(g.map((r) => r.P));
    for (const r of g) { r.l1med = med; r.l1dev = r.P / med - 1; r.l1bad = Math.abs(r.l1dev) > BAND; }
  }
  // 第二層：多種子取樣
  let base = null;
  if (!L1ONLY) {
    const jobs = [];
    for (const sys of [null, ...rows.filter((r) => !r.exempt).map((r) => r.s.id)]) for (let sd = 1; sd <= SEEDS; sd++) jobs.push(() => runOne(cls, sys, sd).then((d) => ({ sys, sd, d })));
    const got = await pool(jobs);
    const by = {};
    for (const { sys, d } of got) { if (!d) { nanBad++; continue; } if (!d.finite) nanBad++; (by[sys || '_base'] ||= []).push(d); }
    const lv50 = (a) => { const v = a.map((d) => d.milestones['Lv.50'] ?? HOURS); return v.reduce((x, y) => x + y, 0) / v.length; };
    base = lv50(by._base || []);
    for (const r of rows) { if (r.exempt) continue; const a = by[r.s.id] || []; r.l2 = a.length ? lv50(a) : NaN; r.l2speed = base / r.l2; }
    const med2 = median(rows.filter((r) => !r.exempt).map((r) => r.l2speed));
    for (const r of rows) if (!r.exempt) { r.l2dev = r.l2speed / med2 - 1; r.l2bad = Math.abs(r.l2dev) > BAND2 || !Number.isFinite(r.l2dev); }
  }
  log(`## ${cls}${base ? `（基準 Lv.50 平均 ${base.toFixed(2)} 小時）` : ''}`);
  log('| # | 系統 | 分軌 | 稀有 | 戰力指數 P | 第一層偏差 | 第二層速度比 | 第二層偏差 | 判定 |');
  log('|---|---|---|---|---|---|---|---|---|');
  for (const r of rows) {
    if (r.exempt) { log(`| ${r.s.n} | ${r.s.name} | ${r.s.kind} | ${'★'.repeat(r.s.rarity)} | — | — | — | — | 豁免（另有專屬檢查） |`); continue; }
    const bad = r.l1bad || r.l2bad; if (bad) flags++;
    log(`| ${r.s.n} | ${r.s.name} | ${r.s.kind} | ${'★'.repeat(r.s.rarity)} | ${r.P.toFixed(3)} | ${(r.l1dev * 100).toFixed(1)}% | ${r.l2speed ? r.l2speed.toFixed(3) : '—'} | ${r.l2dev !== undefined ? (r.l2dev * 100).toFixed(1) + '%' : '—'} | ${bad ? '❌ 超出' : '✅'} |`);
  }
  log();
}
log(`**結果**：超出容許範圍 ${flags} 項；NaN／無效輸出 ${nanBad} 項。`);
if (OUT) fs.writeFileSync(OUT, report.join('\n') + '\n');
process.exit(flags || nanBad ? 1 : 0);
