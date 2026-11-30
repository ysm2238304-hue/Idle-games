// V344：主城版面資料檢查（純邏輯，不需瀏覽器）。檢查格式、錨點、全點對可達、走廊寬度、門前空地、地基重疊。
// 用法：node tools/qa/townlayout.mjs [章號…]（不給就檢查 assets/towns/layouts 底下全部）
import fs from 'fs';
import { analyzeLayout } from '../../src/logic/townLayout.js';
import { findPath, nearestWalkable } from '../../src/logic/townNav.js';

const argv = process.argv.slice(2);
const sub = argv.includes('--dir') ? argv[argv.indexOf('--dir') + 1] : '';
const DIR = new URL('../../assets/towns/layouts/', import.meta.url).pathname + (sub ? sub + '/' : '');
const want = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--dir').map((a) => (a === 'plaza' ? 99 : Number(a)));   // plaza＝廣場（檔名 plaza.json，排在第 10 章之後）
const chNo = (f) => (f === 'plaza.json' ? 99 : parseInt(f.slice(2)));
const files = fs.readdirSync(DIR).filter((f) => /^(ch\d+|plaza)\.json$/.test(f)).sort((a, b) => chNo(a) - chNo(b))
  .filter((f) => !want.length || want.includes(chNo(f)));
let bad = false; const out = [];
{
  // 引擎資源清單必須與版面檔同步
  const { spawnSync } = await import('child_process');
  const r = spawnSync('node', [new URL('../town/gen_layout_index.mjs', import.meta.url).pathname, '--check'], { encoding: 'utf8' });
  if (r.status === 0) out.push('ok   引擎資源清單 layoutIndex.js 與版面檔同步'); else { bad = true; out.push('FAIL 引擎資源清單 layoutIndex.js 與版面檔不同步：' + (r.stderr || '').trim()); }
}

// ── 自我檢驗：故意弄壞版面，確認檢查器真的抓得到問題（避免「全部通過」其實是檢查器壞了）──
{
  const base = JSON.parse(fs.readFileSync(new URL('../../assets/towns/layouts/ch1.json', import.meta.url).pathname, 'utf8')); // 自我檢驗固定用線上第 1 章當底稿（與 --dir 無關）
  const clone = () => JSON.parse(JSON.stringify(base));
  const expectErr = (name, mut, re) => {
    const L = clone(); mut(L); const r = analyzeLayout(L);
    const hit = r.errors.concat(r.warnings).some((m) => re.test(m));
    if (!hit) { bad = true; out.push(`FAIL 自我檢驗「${name}」沒被抓到`); } else out.push(`ok   自我檢驗「${name}」`);
  };
  expectErr('門被蓋在建築地基裡', (L) => { const b = L.buildings[0]; b.door = { x: b.x, y: b.y - 60, facing: 'S' }; }, /站不住/);
  expectErr('兩棟建築地基重疊', (L) => { const b0 = L.buildings[0], b1 = L.buildings[1]; b1.footprint = b0.footprint ? b0.footprint.map((p) => [p[0] + 30, p[1]]) : undefined; if (!b0.footprint) { b1.x = b0.x + 60; b1.y = b0.y; } }, /重疊/);
  expectErr('一道牆把庭院切成兩半', (L) => { L.terrain.blocked.push({ id: 'cut', kind: 'wall', poly: [[1650, 400], [1950, 400], [1950, 1800], [1650, 1800]] }); }, /走不到/);
  expectErr('走廊被擠到 < 160px', (L) => { L.props.push({ id: 'squeeze_a', x: 1560, y: 1170, radius: 100 }, { id: 'squeeze_b', x: 1560, y: 1320, radius: 100 }); }, /最窄處|站不住|走不到/);
  expectErr('缺少必要欄位', (L) => { delete L.buildings[2].door; }, /door/);
}
for (const f of files) {
  const L = JSON.parse(fs.readFileSync(DIR + f, 'utf8'));
  const t0 = Date.now();
  const r = analyzeLayout(L);
  const head = `第 ${L.chapter} 章 ${L.name}（${L.status || 'final'}）`;
  if (r.errors.length) { bad = true; out.push(`FAIL ${head}`); r.errors.forEach((e) => out.push(`     ✗ ${e}`)); }
  else out.push(`ok   ${head}：錨點 ${r.stats.anchors}、可走 ${r.stats.walkablePct}%、最窄走廊 ${r.stats.minCorridorPx}px（${r.stats.minCorridorAt}）、${Date.now() - t0}ms`);
  r.warnings.forEach((w) => out.push(`     ⚠ ${w}`));
  if (r.grid && !r.errors.length) {
    // 全點對：每兩個錨點之間必須找得到路，且繞路比合理
    let n = 0, fail = 0, worst = 0, worstPair = '';
    const pts = r.anchors.filter((a) => a.kind !== 'patrol');
    for (const a of pts) for (const b of pts) {
      if (a === b) continue; n++;
      const p = findPath(r.grid, a.x, a.y, b.x, b.y);
      if (!p.ok) { fail++; out.push(`     ✗ ${a.id} → ${b.id} 找不到路`); continue; }
      let len = 0, px = a.x, py = a.y; for (const q of p.points) { len += Math.hypot(q.x - px, q.y - py); px = q.x; py = q.y; }
      const ratio = len / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
      if (ratio > worst) { worst = ratio; worstPair = `${a.id} → ${b.id}`; }
    }
    if (fail) bad = true;
    out.push(`     全點對 ${n - fail}/${n} 找得到路；最大繞路比 ${worst.toFixed(2)}（${worstPair}）`);
    if (worst > 3.2) out.push(`     ⚠ 繞路比偏高：${worstPair}，檢查是否被障礙擋成大迴圈`);
  }
}
console.log(out.join('\n'));
console.log(bad ? '有失敗項目' : '全部通過');
process.exit(bad ? 1 : 0);
