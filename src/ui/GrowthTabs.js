// V340 階段 6.1／6.2：成長面板與每日／每週任務分頁（由 AchievementTowerModal 呼叫）
import { growthReport, fmtDuration } from '../logic/growth.js?v=340';
import { ensureQuests, questProgress, questDone } from '../logic/quests.js?v=340';
import { QUEST_METRIC_LABEL, DAILY_SLOTS, WEEKLY_SLOTS, DAILY_BONUS, WEEKLY_BONUS } from '../data/questPool.js?v=340';

const num = (n) => {
  n = Math.round(Number(n) || 0);
  if (Math.abs(n) >= 1e12) return (n / 1e12).toFixed(2) + ' 兆';
  if (Math.abs(n) >= 1e8) return (n / 1e8).toFixed(2) + ' 億';
  if (Math.abs(n) >= 1e4) return (n / 1e4).toFixed(1) + ' 萬';
  return n.toLocaleString('en-US');
};
const sign = (n) => (n > 0 ? `<span style="color:#4ade80">+${num(n)}</span>` : n < 0 ? `<span style="color:#f87171">${num(n)}</span>` : '<span style="color:#94a3b8">0</span>');

const SLOT_BY_ID = {};
for (const g of [...DAILY_SLOTS, ...WEEKLY_SLOTS]) for (const q of g) SLOT_BY_ID[q.id] = q;

function rewardText(r) {
  const p = [];
  if (r.crystals) p.push(`🔮×${r.crystals}`);
  if (r.protectStones) p.push(`🛡️×${r.protectStones}`);
  if (r.dust) p.push(`💎×${r.dust}`);
  if (r.petEssence) p.push(`✨×${r.petEssence}`);
  if (r.runeTier) p.push(`🔶符文(${r.runeTier}階)`);
  return p.join(' ');
}

export function renderGrowthTab(body, st, dps) {
  const rep = growthReport(st, dps);
  const row = (p) => `
    <tr>
      <td style="padding:5px 8px;color:#fde68a;white-space:nowrap;">${p.label}${p.sinceMs ? `<div style="font-size:10px;color:#64748b;">${fmtDuration(p.sinceMs)}</div>` : ''}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.kills)}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.boss)}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.exp)}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.gold)}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.rare)}</td>
      <td style="padding:5px 8px;text-align:right;">${num(p.mythic)}</td>
      <td style="padding:5px 8px;text-align:right;">${fmtDuration(p.playMs)}</td>
    </tr>`;
  const cmp = (c) => c.found
    ? `<div style="padding:8px 10px;border:1px solid rgba(100,116,139,0.4);border-radius:8px;background:rgba(15,23,42,0.6);min-width:150px;">
         <div style="color:#fde68a;font-weight:700;">${c.label}（${fmtDuration(c.sinceMs)}前）</div>
         <div style="font-size:12px;margin-top:4px;line-height:1.7;">
           等級 ${c.levelDelta === null ? '<span style="color:#64748b">換過英雄</span>' : sign(c.levelDelta)}<br>
           戰力指標（DPS） ${c.dpsDelta === null ? '<span style="color:#64748b">換過英雄</span>' : sign(c.dpsDelta)}<br>
           經驗 ${sign(c.exp)}　金幣 ${sign(c.gold)}
         </div></div>`
    : `<div style="padding:8px 10px;border:1px dashed rgba(100,116,139,0.4);border-radius:8px;min-width:150px;color:#64748b;font-size:12px;">${c.label}：資料累積中（每小時記錄一次）</div>`;
  body.innerHTML = `
    <div class="set-section" style="margin-bottom:10px;">
      <div style="color:#cbd5e1;font-size:12px;line-height:1.6;">📈 本次遊玩＝這次開啟網頁以來；今日／本週依<b>本地時間</b>換日（週一換週）。數字為帳號合計（所有英雄）。</div>
    </div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;color:#e2e8f0;">
        <thead><tr style="color:#94a3b8;border-bottom:1px solid rgba(100,116,139,0.4);">
          <th style="padding:5px 8px;text-align:left;">期間</th><th style="padding:5px 8px;text-align:right;">擊殺</th><th style="padding:5px 8px;text-align:right;">首領</th>
          <th style="padding:5px 8px;text-align:right;">經驗</th><th style="padding:5px 8px;text-align:right;">金幣</th><th style="padding:5px 8px;text-align:right;">稀有+</th><th style="padding:5px 8px;text-align:right;">神話</th><th style="padding:5px 8px;text-align:right;">遊玩</th>
        </tr></thead>
        <tbody>${rep.periods.map(row).join('') || '<tr><td colspan="8" style="padding:10px;color:#64748b;">尚無資料</td></tr>'}</tbody>
      </table>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">${rep.compare.map(cmp).join('')}</div>
    <div style="margin-top:12px;font-size:12px;color:#94a3b8;line-height:1.7;">
      目前：Lv.${st.level || 1}・DPS ${num(dps)}・累計擊殺 ${num((st.playStats && st.playStats.kills) || 0)}・累計遊玩 ${fmtDuration((st.playStats && st.playStats.playMs) || 0)}
    </div>`;
}

export function renderQuestsTab(body, st, h) {
  ensureQuests(st);
  const q = st.playStats.quests;
  const section = (kind, title, set, bonus, endsHint) => {
    if (!set) return '';
    const doneN = set.list.filter((x) => set.claimed[x.id]).length;
    const allClaimed = doneN === set.list.length && set.list.length > 0;
    return `
      <div class="set-section" style="margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
          <b style="color:#fde68a;font-size:14px;">${title} <span style="color:#94a3b8;font-weight:400;font-size:11.5px;">（${doneN}/${set.list.length} 已領取・${endsHint}）</span></b>
          <button type="button" class="${allClaimed && !set.bonusClaimed ? 'btn-epic-gold' : 'btn-ghost-sm'}" data-qbonus="${kind}" ${allClaimed && !set.bonusClaimed ? '' : 'disabled'}>
            ${set.bonusClaimed ? '✓ 全勤已領' : '🎁 全勤獎勵'}：${rewardText(bonus)}
          </button>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${set.list.map((x) => {
            const slot = SLOT_BY_ID[x.id];
            const text = slot ? slot.text(x.goal) : `${QUEST_METRIC_LABEL[x.metric] || x.metric} ${x.goal}`;
            const cur = questProgress(st, x), done = questDone(st, x), claimed = !!set.claimed[x.id];
            const pct = Math.round((cur / x.goal) * 100);
            return `<div style="display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;background:rgba(16,13,18,0.9);border:1px solid ${claimed ? 'rgba(34,197,94,0.4)' : (done ? '#f59e0b' : 'rgba(138,102,50,0.35)')};">
              <div style="flex:1;min-width:0;">
                <div style="color:#f8fafc;font-size:13px;">${text}</div>
                <div style="display:flex;align-items:center;gap:8px;margin-top:4px;">
                  <div style="flex:1;height:6px;background:#1e293b;border-radius:999px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:${done ? '#4ade80' : '#f59e0b'};"></div></div>
                  <span style="font-size:10.5px;color:#cbd5e1;min-width:70px;text-align:right;">${cur} / ${x.goal}</span>
                </div>
                <div style="font-size:11px;color:#86efac;margin-top:2px;">獎勵：${rewardText(x.reward)}</div>
              </div>
              <button type="button" class="${done && !claimed ? 'btn-gold-sm' : 'btn-ghost-sm'}" data-qclaim="${kind}:${x.id}" ${done && !claimed ? '' : 'disabled'}>${claimed ? '✓ 已領取' : (done ? '🎁 領取' : '進行中')}</button>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  };
  body.innerHTML = section('daily', '📅 每日任務', q.daily, DAILY_BONUS, `${q.dayKey} 換日`) + section('weekly', '🗓️ 每週任務', q.weekly, WEEKLY_BONUS, `${q.weekKey} 起一週`)
    + '<div style="font-size:11.5px;color:#94a3b8;line-height:1.7;">任務進度以建立當下的累計值為基準，在線與離線領取的擊殺、掉落都會累計。換日／換週以本地時間為準；已領取不會重複，系統時鐘往回調不會重置任務。</div>';
  body.querySelectorAll('[data-qclaim]').forEach((b) => { b.onclick = () => { const [kind, id] = b.dataset.qclaim.split(':'); h.onClaimQuest?.(kind, id); h.rerender?.(); }; });
  body.querySelectorAll('[data-qbonus]').forEach((b) => { b.onclick = () => { h.onClaimQuestBonus?.(b.dataset.qbonus); h.rerender?.(); }; });
}
