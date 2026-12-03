// V381 穿越重構：無職旅人（Lv.1～覺醒前）的基礎數值。
// 不新增 classId：無職階段沿用 warrior 的戰鬥引擎，只在 statCalc 以這組數值覆蓋基礎值，
// 並且沒有職業天賦（innateBonus）。覺醒後 classId 改成所選職業，這組數值即不再使用。
export const NOVICE_BASE = {
  baseStats: {
    hp: 150, atk: 13, atkIntervalMs: 1300,
    critRate: 5, critDmg: 150, armor: 6, dodge: 3,
    lifesteal: 0, goldFind: 0, magicFind: 0,
  },
  perLevel: { hp: 17, atk: 2.2, armor: 0.9 },
  innateBonus: {},
};
