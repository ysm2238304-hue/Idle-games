// V342 階段 7.2／7.3：週首領與限時挑戰（共用「副本」流程：獨立關卡、限時、離開後回主城）
// 週首領：每週輪替 6 位，各有專屬機制與專屬神話掉落；挑戰：規則限制（由戰鬥場景強制執行）。

export const WEEKLY_BOSSES = [
  { id: 'wb_carlos',  name: '焚世魔將・卡洛斯',   tpl: 'boss_demon', mechanic: 'enrage', mythicId: 'mythic_doombringer', desc: '血量低於 50% 時狂暴：攻擊 ×1.6、移動 ×1.25。' },
  { id: 'wb_hydra',   name: '多頭毒蛇・黑德拉',   tpl: 'boss_demon', mechanic: 'summon', mythicId: 'mythic_andariel',    desc: '每 14 秒召喚 3 隻爪牙，打王前先清場。' },
  { id: 'wb_aegis',   name: '不滅衛士・艾基斯',   tpl: 'boss_demon', mechanic: 'shield', mythicId: 'mythic_tyrael',      desc: '每 18 秒展開 4 秒絕對護盾，期間完全免疫傷害。' },
  { id: 'wb_storm',   name: '裂空風暴・薩爾',     tpl: 'boss_demon', mechanic: 'barrage', mythicId: 'mythic_flickerstep', desc: '每 3 秒釋放一次地面紅圈重擊，持續移動才能存活。' },
  { id: 'wb_lich',    name: '白骨君王・莫特',     tpl: 'boss_demon', mechanic: 'regen',  mythicId: 'mythic_abyss_heart', desc: '血量低於 70% 後每秒回復 1.5% 生命，需要爆發輸出壓過回復。' },
  { id: 'wb_chaos',   name: '混沌之王・恩圖斯',   tpl: 'boss_demon', mechanic: 'chaos',  mythicId: 'mythic_starless',    desc: '狂暴＋召喚＋紅圈三機制並行的終極考驗。' },
];
export const WEEKLY = {
  minStage: 30,           // 需通關到第 30 關才能挑戰
  fightSec: 75,           // 以玩家 DPS 估算：全力輸出約 75 秒可打倒
  timeSec: 150,           // 時限
  atkMult: 1.6,           // 首領攻擊倍率（疊加在關卡曲線上）
  rewardClears: 5,        // 每週最多 5 次通關有獎勵
  mythicChance: 0.30,     // 每次通關掉落專屬神話的機率
  first: { crystals: 20, crystalsPerTier: 2, protectStones: 4, petEssence: 80, runeTier: 3 },
  repeat: { crystals: 4, runeTier: 2 },
};

export const CHALLENGES = [
  { id: 'ch_silent',   name: '寂靜修行',   timeSec: 90,  mobs: 12, rule: { noHeal: true },                      desc: '禁止一切回復（藥水、吸血、治療全部無效），90 秒內清空 12 隻怪。' },
  { id: 'ch_single',   name: '一技之長',   timeSec: 90,  mobs: 12, rule: { allowSlots: [0] },                   desc: '只能使用第 1 格技能，90 秒內清空 12 隻怪。' },
  { id: 'ch_basic',    name: '徒手搏鬥',   timeSec: 100, mobs: 10, rule: { allowSlots: [] },                    desc: '禁止施放任何技能，只能普通攻擊，100 秒內清空 10 隻怪。' },
  { id: 'ch_glass',    name: '玻璃大砲',   timeSec: 80,  mobs: 12, rule: { hpCap: 0.3 },                        desc: '最大生命只剩 30%，80 秒內清空 12 隻怪。' },
  { id: 'ch_rush',     name: '疾風突襲',   timeSec: 45,  mobs: 20, rule: {},                                    desc: '只有 45 秒，要清空 20 隻怪。' },
];
export const CHALLENGE_REWARD = { crystals: 10, runeTier: 2, runeCount: 2, protectStones: 2 };
export const CHALLENGE_MIN_STAGE = 10;

export function weeklyBossForWeek(weekKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(weekKey));
  if (!m) return WEEKLY_BOSSES[0];
  const days = Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
  return WEEKLY_BOSSES[Math.floor(days / 7) % WEEKLY_BOSSES.length];
}
