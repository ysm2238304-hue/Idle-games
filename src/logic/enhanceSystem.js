import { BALANCE } from '../data/balance.js?v=330';

// 裝備與寵物統一 +10 強化系統 (v86)；v329 起係數集中在 data/balance.js
// 成功率：+1~+5 (100%)、+6 (40%)、+7 (30%)、+8 (20%)、+9 (10%)、+10 (1%)
export const ENHANCE_RATES = BALANCE.enhance.rates;
export const MAX_ENHANCE_LEVEL = BALANCE.enhance.max;

export function getEnhanceRate(currentLv = 0) {
  if (currentLv >= MAX_ENHANCE_LEVEL) return 0;
  return ENHANCE_RATES[Math.max(0, currentLv)] ?? 1;
}

export function getEquipEnhanceCost(item) {
  const lv = item?.upgradeLevel || 0;
  const c = BALANCE.enhance.equip;
  const gold = Math.round(c.goldBase * Math.pow(c.goldGrowth, lv) + (item?.level || 1) * c.goldPerItemLevel);
  const dust = lv >= c.dustFromLv ? Math.round(c.dustBase * Math.pow(c.dustGrowth, lv - (c.dustFromLv - 1))) : 0;
  return { gold, dust };
}

export function getPetEnhanceCost(pet) {
  const lv = pet?.upgradeLevel || 0;
  const c = BALANCE.enhance.pet;
  const rarMult = c.rarityMult[pet?.rarity] || 1;
  const gold = Math.round(c.goldBase * Math.pow(c.goldGrowth, lv) * rarMult);
  const essence = Math.round(c.essenceBase + lv * c.essencePerLv * rarMult);
  return { gold, essence };
}

export function rollEnhance(entity, useProtectStone, gameState) {
  const lv = entity.upgradeLevel || 0;
  if (lv >= MAX_ENHANCE_LEVEL) return { maxed: true };
  const rate = getEnhanceRate(lv);
  const ok = Math.random() * 100 < rate;
  if (ok) {
    entity.upgradeLevel = lv + 1;
    return { ok: true, prevLv: lv, newLv: entity.upgradeLevel, rate, protectedUsed: false, demoted: false };
  }
  // v322: 保護石只在「+6 以上強化失敗」時消耗（商店說明如此）。
  // 原本在擲骰前就先扣，連強化成功、以及 +5→+6（本來就不會降階）也被白白消耗。
  let protectedUsed = false;
  if (lv >= BALANCE.enhance.protectFromLv && useProtectStone && (gameState?.protectStones || 0) > 0) {
    gameState.protectStones -= 1;
    protectedUsed = true;
  }
  let demoted = false;
  if (lv >= BALANCE.enhance.protectFromLv && !protectedUsed && Math.random() < BALANCE.enhance.demoteChance) {
    entity.upgradeLevel = Math.max(BALANCE.enhance.demoteFloor, lv - 1);
    demoted = true;
  }
  return { ok: false, prevLv: lv, newLv: entity.upgradeLevel || 0, rate, protectedUsed, demoted };
}
