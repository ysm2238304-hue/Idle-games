// 議事廳組隊布告欄規則單元測試（純邏輯）：欄位收斂、過期過濾、排序、冷卻。用法：node tools/qa/party.mjs
import { buildListing, visibleListings, postCooldownLeft, ageText, remainText, goalLabel, PARTY_TTL_MS, PARTY_MAX_NOTE, PARTY_MAX_SHOWN, PARTY_GOALS } from '../../src/net/partyRules.js';
let bad = 0;
const ok = (n, c, x = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? '：' + x : ''}`); if (!c) bad++; };
const T = 1_700_000_000_000;
{
  const l = buildListing({ name: 'A'.repeat(40), classId: 'mage', level: 12.7, power: 12345.9, chapterIdx: 99 }, 'boss', '  想一起打 <b>王</b>\n快來 '.padEnd(80, '啊'), T);
  ok('名字截到 18 字', l.name.length === 18);
  ok('備註去掉換行與 < >、最多 30 字', l.note.length <= PARTY_MAX_NOTE && !/[<>\n]/.test(l.note), l.note);
  ok('等級、戰力取整數；章節夾在 0～9', l.level === 12 && l.power === 12345 && l.chapterIdx === 9);
  ok('目標合法', l.goal === 'boss');
  ok('30 分鐘後失效', l.expiresAt - l.createdAt === PARTY_TTL_MS && l.createdAt === T);
  ok('不認得的目標退成「不限」', buildListing({}, 'hack', '', T).goal === 'any');
  ok('沒有資料也不出錯', buildListing(null, undefined, undefined, T).name === '冒險者');
  ok('目標標籤', goalLabel('tower').includes('塔') && goalLabel('zzz') === PARTY_GOALS[PARTY_GOALS.length - 1].label);
}
{
  const mk = (uid, createdAt, expiresAt = createdAt + PARTY_TTL_MS) => ({ uid, createdAt, expiresAt });
  const list = [mk('old', T - 40 * 60000), mk('a', T - 5000), mk('me', T - 20 * 60000), mk('b', T - 1000), mk('a', T - 9999), { name: 'noUid', expiresAt: T + 1e6 }];
  const v = visibleListings(list, T, 'me');
  ok('過期的被濾掉、沒有 uid 的被濾掉、重複 uid 只留一則', v.map((x) => x.uid).join(',') === 'me,b,a', v.map((x) => x.uid).join(','));
  ok('自己的排第一，其餘最新在前', v[0].uid === 'me' && v[1].uid === 'b');
  const many = Array.from({ length: 100 }, (_, i) => mk(`u${i}`, T - i * 1000));
  ok(`最多顯示 ${PARTY_MAX_SHOWN} 則`, visibleListings(many, T, null).length === PARTY_MAX_SHOWN);
  ok('空與 null 不出錯', visibleListings([], T).length === 0 && visibleListings(null, T).length === 0);
}
{
  ok('剛發布：還要等 10 秒', postCooldownLeft(T, T) === 10);
  ok('過 4 秒：還要等 6 秒', postCooldownLeft(T, T + 4000) === 6);
  ok('超過 10 秒：可以發', postCooldownLeft(T, T + 10001) === 0);
  ok('時間文字', ageText(T - 5000, T) === '剛剛' && ageText(T - 5 * 60000, T) === '5 分鐘前' && ageText(T - 90 * 60000, T) === '1 小時前' && remainText(T + 90000, T) === '剩 2 分鐘');
}
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
