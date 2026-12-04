// 人物 12 向走路：純邏輯測試（不開瀏覽器）
//  ‧ 方向挑選：上下左右與 8 個斜向、左右對稱、扇區邊界、防抖（hysteresis）、零向量
//  ‧ 就緒清單與動畫命名；圖集 JSON 完整（7 視角 × 8 格、每格 224×224）且 PNG 存在
// 用法：node tools/qa/dir12.mjs <專案根> <版號>
import fs from 'node:fs';
const ROOT = process.argv[2] || process.cwd();
const ver = '?v=' + (process.argv[3] || '396');
const M = await import(`${ROOT}/src/combat/HeroDir12.js${ver}`);
let fail = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) fail++; };
const P = (vx, vy, prev = null, prevFlip = false) => M.pickSector12(vx, vy, prev, prevFlip);

// 基本方向（角度：0＝往下、90＝往右、180＝往上）
ok('往下 → 0°、不翻轉', P(0, 1).angle === 0 && P(0, 1).flip === false);
ok('往右 → 90°、不翻轉', P(1, 0).angle === 90 && P(1, 0).flip === false);
ok('往左 → 90°、翻轉', P(-1, 0).angle === 90 && P(-1, 0).flip === true);
ok('往上 → 180°、不翻轉', P(0, -1).angle === 180 && P(0, -1).flip === false);
ok('右下 45° → 60°（扇區邊界取較大者）', P(1, 1).angle === 60 && !P(1, 1).flip);
ok('左下 → 60°、翻轉', P(-1, 1).angle === 60 && P(-1, 1).flip);
ok('右上 → 150°、不翻轉', P(1, -1).angle === 150 && !P(1, -1).flip);
ok('左上 → 150°、翻轉', P(-1, -1).angle === 150 && P(-1, -1).flip);
ok('零向量不爆（沒有上一個方向 → 0°）', P(0, 0).angle === 0);
ok('零向量沿用上一個方向與翻轉（停下瞬間不彈成 0°）', P(0, 0, 60, true).angle === 60 && P(0, 0, 60, true).flip === true);
// 左右對稱：x 取負後角度相同、翻轉相反
let sym = true;
for (let d = 0; d <= 180; d += 7) {
  const r = d * Math.PI / 180, vx = Math.sin(r), vy = Math.cos(r);
  if (vx >= 0.12) { const a = P(vx, vy), b = P(-vx, vy); if (a.angle !== b.angle || a.flip === b.flip) sym = false; }
}
ok('左右對稱（角度相同、翻轉相反）', sym);
// 12 個扇區：每 30° 中心點都落在自己的扇區
const centers = M.DIR12_ANGLES.every((a) => { const r = a * Math.PI / 180; return P(Math.sin(r) || 0.0001, Math.cos(r)).angle === a; });
ok('7 個視角中心點各自落在自己的扇區', centers);
// 幾乎正上/正下走時沿用上一次的翻轉（不因 vx 的微小正負而左右閃）
ok('正上方走、vx 微小正負：沿用翻轉（true）', P(0.01, -1, 180, true).flip === true && P(-0.01, -1, 180, true).flip === true);
ok('正下方走、vx 微小正負：沿用翻轉（false）', P(0.01, 1, 0, false).flip === false && P(-0.01, 1, 0, false).flip === false);
ok('橫向分量夠大時照 vx 決定（不被舊翻轉影響）', P(-1, 1, 60, false).flip === true && P(1, 1, 60, true).flip === false);
// 防抖
const deg = (d) => { const r = d * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; };
ok('防抖：上一個是 30°，46°（剛過邊界 1°）仍留在 30°', P(...deg(46), 30).angle === 30);
ok('防抖：上一個是 30°，52°（超過緩衝）換成 60°', P(...deg(52), 30).angle === 60);
ok('防抖：上一個是 60°，42°（只低於邊界 3°）仍留在 60°', P(...deg(42), 60).angle === 60);
ok('防抖：上一個是 60°，38° 換成 30°', P(...deg(38), 60).angle === 30);
// 在邊界上抖動不會每幀換方向
let flips = 0, prev = 30;
for (let i = 0; i < 200; i++) { const d = 45 + Math.sin(i * 0.9) * 3; const a = P(...deg(d), prev).angle; if (a !== prev) flips++; prev = a; }
ok('邊界 ±3° 抖動 200 幀：換方向次數 0', flips === 0, `換了 ${flips} 次`);

// 就緒清單與命名
ok('法師已就緒、其他職業未就緒（沿用舊 4 向）', M.dir12Ready('mage') && !M.dir12Ready('warrior') && !M.dir12Ready('ranger') && !M.dir12Ready('paladin') && !M.dir12Ready('necro') && !M.dir12Ready('assassin'));
ok('動畫命名', M.dir12AnimKey('mage', 30) === 'm12_a30_walk');
ok('走路速度基準合理（100～200 px/s）', M.DIR12_REF_SPEED > 100 && M.DIR12_REF_SPEED < 200, String(M.DIR12_REF_SPEED));

// 圖集完整性（走路 7 視角×8 格＋待機 7 視角×4 格）
const atlas = JSON.parse(fs.readFileSync(`${ROOT}/assets/heroes/atlas_mage_dir12.json`, 'utf8'));
const names = Object.keys(atlas.frames);
ok('圖集共 112 格（走路 56＋待機 28＋普攻 1 共 28）', names.length === 112, String(names.length));
let all = true, bad = '';
for (const a of M.DIR12_ANGLES) for (const [act, n] of [['walk', 8], ['idle', 4], ['atk1', 4]]) for (let i = 0; i < n; i++) {
  const f = atlas.frames[`mf12_a${a}_${act}_${i}`];
  if (!f || f.frame.w !== 224 || f.frame.h !== 224 || f.frame.x + 224 > atlas.meta.size.w || f.frame.y + 224 > atlas.meta.size.h) { all = false; bad = `a${a}_${act}_${i}`; }
}
ok('7 視角 × （走路 8 格＋待機 4 格＋普攻 4 格）、每格 224×224 且在圖內', all, bad);
ok('圖集 PNG 存在且高度 ≤ 4096（手機 GPU 紋理上限）', fs.existsSync(`${ROOT}/assets/heroes/atlas_mage_dir12.png`) && atlas.meta.size.h <= 4096 && atlas.meta.size.w <= 4096, `${atlas.meta.size.w}×${atlas.meta.size.h}`);
ok('普攻動畫命名', M.dir12AnimKey('mage', 120, 'atk1') === 'm12_a120_atk1');
ok('待機動畫命名', M.dir12AnimKey('mage', 60, 'idle') === 'm12_a60_idle');
// 面向設定與舊 4 向換算
const st = {}; M.setDir12Facing(st, -1, 1);
ok('setDir12Facing：朝左下 → 60°、翻轉', st.dir12Angle === 60 && st.dir12Flip === true);
ok('舊 4 向換算：down→0°、up→180°、右→90°不翻、左（翻轉）→90°翻', M.dir12FromLegacy('down', false).angle === 0 && M.dir12FromLegacy('up', false).angle === 180 && M.dir12FromLegacy('right', false).flip === false && M.dir12FromLegacy('right', true).flip === true);

// V393：男女主角（無職旅人）專屬 12 向圖集（走路 8＋待機 4＋普攻 4，7 個角度，與法師同格式）
for (const [nid, pre] of [['novice_m', 'xm'], ['novice_f', 'xf']]) {
  const A = JSON.parse(fs.readFileSync(`${ROOT}/assets/heroes/atlas_${nid}_dir12.json`, 'utf8'));
  let allN = true, badN = '';
  for (const a of M.DIR12_ANGLES) for (const [act, n] of [['walk', 8], ['idle', 4], ['atk1', 4]]) for (let i = 0; i < n; i++) {
    const f = A.frames[`${pre}12_a${a}_${act}_${i}`];
    if (!f || f.frame.w !== 224 || f.frame.h !== 224 || f.frame.x + 224 > A.meta.size.w || f.frame.y + 224 > A.meta.size.h) { allN = false; badN = `${pre}12_a${a}_${act}_${i}`; }
  }
  ok(`${nid}：7 視角完整、每格 224×224 且在圖內`, allN, badN);
  ok(`${nid}：圖集高度 ≤ 4096、已列入就緒、動畫命名`, A.meta.size.h <= 4096 && M.dir12Ready(nid) && M.dir12AnimKey(nid, 30, 'atk1') === `${pre}12_a30_atk1`);
}
// dir12Cid：旗標關閉＝一律原職業；旗標開啟＋無職旅人＋有性別＝專屬圖；已覺醒＝原職業
const ffm = await import(`${ROOT}/src/config/featureFlags.js${ver}`);
const novice = (g) => ({ classId: 'warrior', isekai: { gender: g, awakening: { stage: 'novice' } } });
globalThis.location = { search: '' }; ffm.resetFeatureFlagCache();
ok('dir12Cid 旗標關閉：無職旅人也回傳原職業', M.dir12Cid(novice('f'), 'warrior') === 'warrior');
globalThis.location = { search: '?ff=isekai' }; ffm.resetFeatureFlagCache();
ok('dir12Cid 旗標開啟：男→novice_m、女→novice_f', M.dir12Cid(novice('m'), 'warrior') === 'novice_m' && M.dir12Cid(novice('f'), 'warrior') === 'novice_f');
ok('dir12Cid 還沒選性別→原職業；已覺醒→原職業', M.dir12Cid(novice(null), 'warrior') === 'warrior' && M.dir12Cid({ classId: 'mage', isekai: { gender: 'f', awakening: { stage: 'awakened' } } }, 'mage') === 'mage');
ok('dir12Cid 舊存檔（沒有 isekai 欄位）→原職業', M.dir12Cid({ classId: 'ranger' }, 'ranger') === 'ranger' && M.dir12Cid(null, 'warrior') === 'warrior');

console.log(fail ? `\n${fail} 項失敗` : '\n全部通過');
process.exit(fail ? 1 : 0);
