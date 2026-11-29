import {createWaveSquad, calcLevelGapExpMult } from '../data/monsters.js?v=324';
import { generateLoot } from './lootGen.js?v=324';

const SAVE_KEY = 'desk_diablo_idle_save_v1';

export function createInitialState(classId = 'warrior') {
  return {
    classId,
    nickname: '',
    characterCreated: false,
    classProgress: null,
    level: 1,
    exp: 0,
    skillPoints: 1,
    skillTree: { w_whirlwind: 1, r_volley: 1, m_meteor: 1, p_hammer: 1, n_skeleton: 1, a_blitz: 1 },
    equippedSkillsByClass: {
      warrior: ['whirlwind', null, null],
      ranger: ['volley', null, null],
      mage: ['meteor', null, null],
      paladin: ['blessed_hammer', null, null],
      necro: ['raise_skeleton', null, null],
      assassin: ['shadow_blitz', null, null],
    },
    soulCrystals: 0,
    rebirthCount: 0,
    gold: 0,
    dust: 0,
    stage: 1,
    wave: 1,
    maxStageReached: 1,
    kills: 0,
    upgrades: {
      atk: 0,
      hp: 0,
      crit: 0,
      speed: 0,
    },
    equipment: {
      weapon: null,
      helm: null,
      armor: null,
      boots: null,
      ring: null,
      amulet: null,
    },
    inventory: [],
    equippedPetId: 'pet_c1',
    pets: [{ uid: 'starter_pet_1', petId: 'pet_c1', name: '火精靈幼雛', rarity: 'common', school: 'fire', emoji: '🔥', obtainedAt: Date.now() }],
    petEssence: 0,
    protectStones: 0,
    userSettings: null,
    equipmentByClass: null,
    petByClass: null,
    claimedAchievements: {},
    activeTitle: '',
    maxTowerFloor: 0,
    autoSalvage: {
      common: false,
      magic: false,
      rare: false,
      legendary: false,
      set: false,
    },
    lastSavedAt: Date.now(),
  };
}

export function saveGame(state) {
  try {
    state.lastSavedAt = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('存檔失敗:', e);
  }
}

// v324: 裝備物件的最低完整性（槽位、稀有度、基礎屬性），壞檔裡殘缺的項目一律丟棄
function isValidItem(it) {
  return !!it && typeof it === 'object' && !Array.isArray(it)
    && typeof it.slot === 'string' && typeof it.rarity === 'string'
    && !!it.baseStat && typeof it.baseStat === 'object';
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // v324: 職業代號防呆（壞檔可能是不存在的職業，會導致找不到職業圖資）
    const VALID_CLASSES = ['warrior', 'ranger', 'mage', 'paladin', 'necro', 'assassin'];
    if (!VALID_CLASSES.includes(parsed.classId)) parsed.classId = 'warrior';
    const base = createInitialState(parsed.classId);
    const merged = {
      ...base,
      ...parsed,
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      equipment: { ...base.equipment, ...(parsed.equipment || {}) },
      autoSalvage: { ...base.autoSalvage, ...(parsed.autoSalvage || {}) },
      skillTree: { w_whirlwind: 1, r_volley: 1, m_meteor: 1, p_hammer: 1, n_skeleton: 1, a_blitz: 1, ...(parsed.skillTree || {}) },
      equippedSkillsByClass: {
        ...base.equippedSkillsByClass,
        ...(parsed.equippedSkillsByClass || {}),
      },
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      characterCreated: !!parsed.characterCreated,
      classProgress: (parsed.classProgress && typeof parsed.classProgress === 'object') ? parsed.classProgress : null,
      // v324: 背包過濾掉殘缺的壞項目（null、缺 slot／rarity／baseStat 會讓讀取 rarity／value 拋錯、遊戲無法啟動）
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory.filter(isValidItem) : [],
      equippedPetId: parsed.equippedPetId !== undefined ? parsed.equippedPetId : 'pet_c1',
      pets: Array.isArray(parsed.pets) && parsed.pets.length ? parsed.pets : [{ uid: 'starter_pet_1', petId: 'pet_c1', name: '火精靈幼雛', rarity: 'common', school: 'fire', emoji: '🔥', obtainedAt: Date.now() }],
      petEssence: parsed.petEssence || 0,
      protectStones: parsed.protectStones || 0,
      userSettings: parsed.userSettings || null,
      equipmentByClass: parsed.equipmentByClass || null,
      petByClass: parsed.petByClass || null,
      claimedAchievements: parsed.claimedAchievements || {},
      activeTitle: parsed.activeTitle || '',
      maxTowerFloor: parsed.maxTowerFloor || 0,
    };
    // v324: 核心數值防呆（壞檔／舊檔可能是 null、字串、負數或 0）：等級與關卡至少為 1，資源不得為負或非有限值
    const toNum = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
    // 已穿戴裝備：只接受物件，壞值（字串、數字）視為未穿戴
    for (const k of Object.keys(merged.equipment)) {
      const e = merged.equipment[k];
      if (e !== null && !isValidItem(e)) merged.equipment[k] = null;
    }
    merged.level = Math.max(1, Math.floor(toNum(parsed.level, base.level)));
    merged.stage = Math.max(1, Math.floor(toNum(parsed.stage, base.stage)));
    merged.maxStageReached = Math.max(merged.stage, Math.floor(toNum(parsed.maxStageReached, base.maxStageReached)));
    merged.wave = Math.max(1, Math.floor(toNum(parsed.wave, base.wave)));
    for (const k of ['exp', 'gold', 'dust', 'soulCrystals', 'rebirthCount']) merged[k] = Math.max(0, toNum(parsed[k], base[k]));
    // v322: 舊版法師技能 void_beam／mana_overload／icicle_rain 已不在技能資料中，舊檔若裝備了就清掉
    const REMOVED_SKILLS = new Set(['void_beam', 'mana_overload', 'icicle_rain']);
    for (const cid of Object.keys(merged.equippedSkillsByClass)) {
      const arr = merged.equippedSkillsByClass[cid];
      if (Array.isArray(arr)) merged.equippedSkillsByClass[cid] = arr.map((s) => (REMOVED_SKILLS.has(s) ? null : s));
    }
    if (!merged.equippedSkillsByClass.mage || merged.equippedSkillsByClass.mage.every((s) => !s)) {
      merged.equippedSkillsByClass.mage = ['meteor', null, null];
    }
    if (!merged.equippedSkillsByClass.paladin || merged.equippedSkillsByClass.paladin.every((s) => !s)) {
      merged.equippedSkillsByClass.paladin = ['blessed_hammer', null, null];
    }
    if (!merged.equippedSkillsByClass.necro || merged.equippedSkillsByClass.necro.every((s) => !s)) {
      merged.equippedSkillsByClass.necro = ['raise_skeleton', null, null];
    }
    if (!merged.equippedSkillsByClass.assassin || merged.equippedSkillsByClass.assassin.every((s) => !s)) {
      merged.equippedSkillsByClass.assassin = ['shadow_blitz', null, null];
    }
    // 相容舊版單一 equippedSkills
    if (Array.isArray(parsed.equippedSkills) && !parsed.equippedSkillsByClass) {
      merged.equippedSkillsByClass.warrior = parsed.equippedSkills;
    }
    // v322: 預設技能樹有 6 項各 1 點（含 p/n/a），原本只扣 3，補算時會少給 3 點
    const freeDefaults = Object.values(base.skillTree).reduce((s, v) => s + v, 0);
    const spent = Math.max(0, Object.values(merged.skillTree).reduce((s, v) => s + v, 0) - freeDefaults);
    if (merged.level - 1 > spent + (merged.skillPoints || 0)) {
      merged.skillPoints = Math.max(0, (merged.level - 1) - spent);
    }
    return merged;
  } catch (e) {
    console.warn('讀檔失敗:', e);
    return null;
  }
}

export function calcOfflineProgress(state, computedStats) {
  const now = Date.now();
  const elapsedSec = Math.floor((now - (state.lastSavedAt || now)) / 1000);
  if (elapsedSec < 25) return null;

  const offTree = state.skillTree?.greed_offline || 0;
  const capHours = 6 + offTree;
  const effRate = 0.50 + offTree * 0.08;
  const cappedSec = Math.min(elapsedSec, capHours * 3600);

  const squad = createWaveSquad(state.stage, 1);
  const sampleMob = squad[0];
  // v322: 屬性異常（NaN／負值）時不要把 NaN 寫進金幣與經驗而污染存檔
  const dps = Number.isFinite(computedStats.dps) ? Math.max(1, computedStats.dps) : 1;
  const timePerKill = Math.max(1.8, sampleMob.maxHp / dps + 0.9);
  const estKills = Math.floor((cappedSec / timePerKill) * effRate);

  if (estKills <= 0) return null;

  const goldFind = Number.isFinite(computedStats.goldFind) ? computedStats.goldFind : 0;
  const goldEarned = Math.round(estKills * sampleMob.gold * (1 + goldFind / 100));
  const gapMult = calcLevelGapExpMult(state.level || 1, state.stage || 1);
  const expEarned = Math.round(estKills * sampleMob.exp * (Number.isFinite(computedStats.expMult) ? computedStats.expMult : 1) * 0.45 * gapMult);
  const itemsFound = [];
  const rollCount = Math.min(6, Math.floor(estKills / 6));
  for (let i = 0; i < rollCount; i++) {
    const loot = generateLoot(state.stage, false, Number.isFinite(computedStats.magicFind) ? computedStats.magicFind : 0, false);
    if (loot) itemsFound.push(loot);
  }

  return {
    elapsedSec: cappedSec,
    kills: estKills,
    goldEarned,
    expEarned,
    itemsFound,
  };
}
