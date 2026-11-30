// 人多時的顯示規則單元測試（純邏輯，不需瀏覽器）：離我最近的 N 位、名牌名單、心跳與移動才送出位置。
// 用法：node tools/qa/mpcrowd.mjs
import { pickNearest, labelUids, needsPublish, MP_MAX_VISIBLE, MP_LABEL_NEAR, MP_HEARTBEAT_MS } from '../../src/net/crowdRules.js';

let bad = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? '：' + extra : ''}`); if (!cond) bad++; };

// 1. 離我最近的 N 位（不是「最近更新的」）
{
  const players = Array.from({ length: 200 }, (_, i) => ({ uid: `u${i}`, x: i * 50, y: 0, updatedAt: 1e12 - i }));   // 越遠的 updatedAt 越新
  const near = pickNearest(players, 0, 0, MP_MAX_VISIBLE);
  ok(`200 人只取最近 ${MP_MAX_VISIBLE} 位`, near.length === MP_MAX_VISIBLE);
  ok('取到的是 u0～u39（距離最近），不是最近更新的', near.every((p, i) => p.uid === `u${i}`), near.slice(0, 3).map((p) => p.uid).join(','));
  ok('不改動原陣列', players[0].uid === 'u0' && players.length === 200);
  const mid = pickNearest(players, 5000, 0, 3).map((p) => p.uid);
  ok('以任意座標為中心也對（5000,0 → u100 與兩側鄰居）', mid.includes('u100') && mid.length === 3, mid.join(','));
  ok('人數少於 N 時全取', pickNearest(players.slice(0, 5), 0, 0, 40).length === 5);
  ok('空陣列不出錯', pickNearest([], 0, 0, 40).length === 0);
}
// 2. 名牌名單：只有最近 12 位
{
  const actors = Array.from({ length: 40 }, (_, i) => ({ uid: `a${i}`, x: 100 + i * 30, y: 0 }));
  const set = labelUids(actors, 0, 0);
  ok(`名牌最多 ${MP_LABEL_NEAR} 位`, set.size === MP_LABEL_NEAR);
  ok('名牌給的是最近的 12 位', [...set].every((u) => Number(u.slice(1)) < MP_LABEL_NEAR));
  ok('人少於 12 位時全有名牌', labelUids(actors.slice(0, 5), 0, 0).size === 5);
}
// 3. 送出位置：移動、心跳、強制
{
  const t = 1_000_000;
  ok('剛送過、沒動：不送', !needsPublish({ now: t + 1000, lastAt: t, moved: 0 }));
  ok('移動 ≥ 24px 且距上次 ≥ 450ms：送', needsPublish({ now: t + 500, lastAt: t, moved: 30 }));
  ok('移動 ≥ 24px 但距上次 < 450ms：不送（限速）', !needsPublish({ now: t + 200, lastAt: t, moved: 30 }));
  ok('移動 < 24px：不送', !needsPublish({ now: t + 5000, lastAt: t, moved: 10 }));
  ok(`站著不動 ${MP_HEARTBEAT_MS / 1000} 秒：心跳送出（否則別人 65 秒後就看不到你）`, needsPublish({ now: t + MP_HEARTBEAT_MS, lastAt: t, moved: 0 }));
  ok('站著不動 19.9 秒：還不送', !needsPublish({ now: t + MP_HEARTBEAT_MS - 100, lastAt: t, moved: 0 }));
  ok('強制（說話／表情）：一定送', needsPublish({ now: t + 10, lastAt: t, moved: 0, force: true }));
  // 以 20 秒心跳持續站著，每個 65 秒視窗內至少送 3 次
  let last = 0, sent = 0; for (let now = 0; now <= 65000; now += 16) { if (needsPublish({ now, lastAt: last, moved: 0 })) { last = now; sent++; } }
  ok('站著不動 65 秒內至少送 3 次心跳', sent >= 3, `送了 ${sent} 次`);
}
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
