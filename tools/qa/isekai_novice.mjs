// V381 M0b：無職階段數值覆蓋（旗標關閉時與 V380 相同）。用法：node tools/qa/isekai_novice.mjs <專案根> <版本號>
import { pathToFileURL } from 'node:url';
const [root, ver = '386'] = process.argv.slice(2);
const u = (p) => pathToFileURL(`${root}/${p}`).href + `?v=${ver}`;
let query = '';
globalThis.location = { get search() { return query; } };
const store = {};
globalThis.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
const ff = await import(u('src/config/featureFlags.js'));
const sc = await import(u('src/logic/statCalc.js'));
const sv = await import(u('src/logic/saveSystem.js'));
let fail = 0;
const ok = (c, n) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${n}`); if (!c) fail++; };

const mk = (stage, lv = 1) => { const s = sv.createInitialState('warrior'); s.level = lv; s.isekai.awakening.stage = stage; return s; };
const hp = (s) => sc.recalcPlayerStats(s).maxHp;
const atk = (s) => sc.recalcPlayerStats(s).atk;

// 旗標關閉：無職階段不改變數值
const A = mk('awakened'), B = mk('novice');
ok(hp(A) === hp(B) && atk(A) === atk(B), '旗標關閉：stage=novice 不改數值（與 V380 相同）');

// 旗標開啟（?ff=isekai）：無職階段較弱，覺醒後恢復
query = '?ff=isekai'; ff.resetFeatureFlagCache();
ok(ff.isFeatureOn('isekai') === true, '?ff=isekai 可開啟旗標');
const N = mk('novice'), W = mk('awakened');
ok(hp(N) < hp(W) && atk(N) < atk(W), `旗標開啟：無職 HP/ATK 低於戰士（${hp(N)}/${atk(N)} < ${hp(W)}/${atk(W)}）`);
ok(hp(mk('awakened')) === hp(A), '旗標開啟：已覺醒者數值與 V380 完全相同');
for (const lv of [1, 4, 8, 20]) { const s = mk('novice', lv); const t = sc.recalcPlayerStats(s); ok(Number.isFinite(t.maxHp) && Number.isFinite(t.atk) && t.maxHp > 0 && t.atk > 0, `無職 Lv.${lv} 數值為有限正數`); }
ok(hp(mk('novice', 8)) > hp(mk('novice', 1)), '無職隨等級成長');
console.log(fail ? `\n失敗 ${fail} 項` : '\n全部通過');
process.exit(fail ? 1 : 0);
