// V398 S6 第 2 批：幸運累積簽到機、點石成金煉成陣、經驗蓄能壓級鎖的純邏輯公式與持久資料（旗標關閉時完全不被讀取）。
const lerp = (a, b, tier) => a + (b - a) * Math.max(0, Math.min(9, tier || 0)) / 9;

// ---- 幸運累積簽到機：每件「沒出傳說」的裝備掉落存 1 點，每點加成掉寶率，上限 +60%（T0）～ +120%（T9）；出傳說（含套裝、神話）即歸零 ----
export const LUCK = { perMissPct: [1, 2.5], capPct: [60, 120], maxStacks: 400 };
export const luckPct = (stacks, tier) => Math.min(lerp(LUCK.capPct[0], LUCK.capPct[1], tier), Math.max(0, stacks || 0) * lerp(LUCK.perMissPct[0], LUCK.perMissPct[1], tier));
export const isLuckHit = (rarity) => rarity === 'legendary' || rarity === 'set' || rarity === 'mythic';
/** 記一次裝備掉落；回傳 { reset, had }（reset＝這次掉出傳說而歸零、had＝歸零前累積的點數） */
export function luckStep(isekai, rarity) {
  if (!isekai) return { reset: false, had: 0 };
  const had = isekai.luck || 0;
  if (isLuckHit(rarity)) { isekai.luck = 0; return { reset: true, had }; }
  isekai.luck = Math.min(LUCK.maxStacks, had + 1);
  return { reset: false, had };
}

// ---- 點石成金煉成陣：白／藍裝備自動熔煉成金幣（×1.2～×2.0）；持有金幣按對數曲線轉成攻擊％，封頂 +35% ----
export const GOLD_FORGE = { smeltMult: [1.2, 2.0], rarities: ['common', 'magic'], atkPerDecade: 5, atkCapPct: 35, goldBase: 200 };
export const goldForgeAtkPct = (gold) => Math.min(GOLD_FORGE.atkCapPct, GOLD_FORGE.atkPerDecade * Math.log10(1 + Math.max(0, Number(gold) || 0) / GOLD_FORGE.goldBase));

// ---- 經驗蓄能壓級鎖：上鎖期間經驗存進反應爐（不升級），上限＝目前升級所需經驗的 3 倍；解鎖時一次發放並獲得 10 分鐘全屬性爆發 ----
export const XP_BANK = { capMult: 3, burstMs: 10 * 60 * 1000, burstPct: [10, 20] };
export const emptyXpBank = () => ({ on: false, bank: 0, until: 0, pct: 0 });
/** 上鎖中把經驗存進去。回傳實際存入量（超過上限的部分丟棄） */
export function bankDeposit(xb, amount, expToNext) {
  if (!xb || !xb.on) return 0;
  const cap = Math.max(1, Math.round(expToNext * XP_BANK.capMult));
  const add = Math.max(0, Math.min(cap - xb.bank, Math.round(amount)));
  xb.bank += add; return add;
}
export const bankFill = (xb, expToNext) => Math.min(1, (xb?.bank || 0) / Math.max(1, expToNext * XP_BANK.capMult));
/** 解鎖：回傳 { exp, pct, until }；蓄滿 100% 才有該階級的最高爆發，沒蓄多少就只有一點點 */
export function bankRelease(xb, expToNext, tier, now = Date.now()) {
  if (!xb || !xb.on) return null;
  const fill = bankFill(xb, expToNext);
  const exp = xb.bank;
  const pct = Math.round(lerp(XP_BANK.burstPct[0], XP_BANK.burstPct[1], tier) * fill * 100) / 100;
  xb.on = false; xb.bank = 0;
  if (pct > 0) { xb.until = now + XP_BANK.burstMs; xb.pct = pct; }
  return { exp, pct, until: xb.until };
}
export const burstActive = (xb, now = Date.now()) => !!xb && xb.pct > 0 && xb.until > now;
