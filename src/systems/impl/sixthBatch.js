// V388 M1b 第六批：掉落類三個系統（材料翻倍器、幸運骰、氣運偷竊之手）。
// 範圍定義（使用者交給我決定）：「材料」＝符文掉落；每小時有上限；完全不動神話機率與裝備掉落率。
import { registerImpl } from '../CheatSystemRegistry.js?v=388';

const lerp = (a, b, tier) => a + (b - a) * (Math.max(0, Math.min(9, tier)) / 9);

// 材料翻倍器（onDrop，kind 'rune'）：符文掉落沒中時，再額外擲一次（等於符文掉落率約 ×2）；額外擲中的符文每小時最多 6 個
export const MATERIAL_DOUBLER = { capPerHour: [6, 10] };
registerImpl('material_doubler', { hooks: {
  onDrop: (ctx, api) => (ctx.kind === 'rune' ? { extraRoll: true, capPerHour: Math.round(lerp(MATERIAL_DOUBLER.capPerHour[0], MATERIAL_DOUBLER.capPerHour[1], api.tier)) } : null),
} });

// 幸運骰（onDrop，kind 'item'）：每 N 件裝備掉落中，第 N 件保底至少「稀有」品質（N 由 15 隨階級降到 9）。
// 只替換普通／魔法品質的那一件；神話機率與一般掉落率完全不變（保底重擲遇到神話會丟棄再擲）
export const LUCKY_DICE = { every: [15, 9], minRarity: 'rare' };
registerImpl('lucky_dice', { hooks: {
  onDrop: (ctx, api) => {
    if (ctx.kind !== 'item') return null;
    const every = Math.round(lerp(LUCKY_DICE.every[0], LUCKY_DICE.every[1], api.tier));
    return (Number(ctx.sinceLast) || 0) + 1 >= every ? { guarantee: LUCKY_DICE.minRarity, every } : { guarantee: null, every };
  },
} });

// 氣運偷竊之手（onAttack）：普通攻擊命中時 3% 機率偷到東西；每隻怪最多偷 1 次。
// 偷到的是一份小材料（粉塵）或 1 格藥水充能，各一半
export const LUCK_THIEF = { chance: 0.03 };
registerImpl('luck_thief', { hooks: {
  onAttack: (ctx) => (!ctx.stolen && !ctx.isProc && Math.random() < LUCK_THIEF.chance ? { steal: true } : null),
} });
