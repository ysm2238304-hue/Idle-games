// V382 穿越重構：30 個開局系統的「資料」。這裡只放識別、分類與上限說明；效果實作在 src/systems/（M1 逐批接上）。
// 欄位：n＝編號、id、name、cat（attack/defense/summon/economy/story）、kind（平衡驗收分軌：combat/economy/utility/story）、
//       rarity（1 常見／2 稀有／3 傳說，只影響抽取機率與外觀，不影響強度）、hook（主要掛鉤）、friendly（新手友善，抽卡保底用）、
//       desc（一句話）、cap（硬上限或冷卻，供介面與模擬核對）
export const HOOKS = ['onTick', 'onAttack', 'onKill', 'onDrop', 'onQuest', 'onDeath', 'modifyStats', 'onSkillCast', 'onOffline', 'onDamageTaken', 'onEnhance'];
const S = (n, id, name, cat, kind, rarity, hook, desc, cap, friendly = false) => ({ n, id, name, cat, kind, rarity, hook, desc, cap, friendly, batch: rarity - 1 });

export const SYSTEMS = [
  S(1, 'enhance_guard', '強化保底儀', 'economy', 'economy', 3, 'onEnhance', '高階強化失敗不降級。', '強化金幣 ×1.5'),
  S(2, 'death_echo', '死亡回溯印記', 'defense', 'combat', 2, 'onDeath', '戰死保留該層熟練並獲得殘響增傷。', '每章最高 +18%'),
  S(3, 'crit_core', '暴擊核心', 'attack', 'combat', 2, 'modifyStats', '大幅提高暴擊率，攻速變慢。', '攻速 −20%，走 statCalc 上限通道'),
  S(4, 'luck_thief', '氣運偷竊之手', 'attack', 'economy', 1, 'onAttack', '普攻機率偷取材料與藥水。', '每隻怪最多偷 1 次'),
  S(5, 'undead_furnace', '限額亡靈爐', 'summon', 'combat', 2, 'onKill', '擊殺轉化暗影隨從協戰。', '獨立上限 2 隻'),
  S(6, 'auto_turret', '自律砲台廠', 'summon', 'combat', 2, 'onTick', '站樁時自動架設砲台。', '獨立上限 2 座'),
  S(7, 'mirror_cast', '鏡像雙重詠', 'attack', 'combat', 3, 'onSkillCast', '施放技能時複製一次弱化版。', '傷害 45%，ICD 6 秒'),
  S(8, 'last_stand_core', '瀕死鎖血核', 'defense', 'combat', 3, 'onDamageTaken', '低血量時短暫護盾與吸血。', '持續 3 秒，ICD 45 秒'),
  S(9, 'script_preview', '劇本預知與重骰', 'story', 'story', 3, 'onQuest', '顯示劇本隱藏獎勵，可重選劇本選項。', '不可重骰掉寶'),
  S(10, 'offline_clock', '離線加速鐘', 'economy', 'economy', 2, 'onOffline', '離線收益結算更快。', '總加成封頂 +35%'),
  S(11, 'blood_pact', '吸血契約', 'attack', 'combat', 1, 'onAttack', '命中吸血。', '吸血上限 8%', true),
  S(12, 'thorn_reflect', '荊棘反噬', 'defense', 'combat', 1, 'onDamageTaken', '受傷時反彈部分傷害。', '反彈 20%，單次 ≤ 最大生命 5%', true),
  S(13, 'chain_lightning', '連鎖閃電核', 'attack', 'combat', 2, 'onKill', '擊殺時機率連鎖閃電。', '25% 觸發 3 目標，ICD 2 秒'),
  S(14, 'hunt_mark', '狩獵標記', 'attack', 'combat', 1, 'onAttack', '對精英與首領疊標記增傷。', '最高 +15%'),
  S(15, 'gold_magnet', '金幣磁場', 'economy', 'economy', 1, 'onDrop', '金幣拾取量提高。', '+20%，不影響裝備掉落', true),
  S(16, 'material_doubler', '材料翻倍器', 'economy', 'economy', 1, 'onDrop', '材料類掉落機率 ×2。', '5% 機率，每小時有上限', true),
  S(17, 'exp_crystal', '經驗結晶', 'economy', 'economy', 1, 'onKill', '擊殺時機率掉經驗結晶。', '3% 機率，每分鐘最多 2 顆', true),
  S(18, 'cooldown_rewind', '冷卻回溯', 'attack', 'combat', 2, 'onSkillCast', '施放後機率回復其他技能冷卻。', '30% 機率回復 2 秒，ICD 8 秒'),
  S(19, 'quest_bonus', '任務獎勵加成', 'story', 'economy', 1, 'onQuest', '任務資源獎勵提高。', '+20%，不含掉寶與裝備', true),
  S(20, 'lucky_dice', '幸運骰', 'economy', 'economy', 1, 'onDrop', '每 N 次掉落保底一次較高品質。', '不影響神話機率', true),
  S(21, 'shield_gen', '護盾發生器', 'defense', 'combat', 1, 'onTick', '脫戰後生成護盾。', '10% 最大生命，戰鬥中每 30 秒一次', true),
  S(22, 'time_slow', '時間減速場', 'defense', 'combat', 2, 'onDamageTaken', '受重擊時短暫減速周圍敵人。', '1.5 秒、減速 30%，ICD 20 秒'),
  S(23, 'kill_chain', '擊殺連鎖', 'attack', 'combat', 1, 'onKill', '連續擊殺疊加攻速。', '最高 +20%，3 秒斷鏈'),
  S(24, 'star_chart', '星圖導航', 'story', 'utility', 1, 'onQuest', '任務追蹤與路徑顯示（便利型）。', '無數值', true),
  S(25, 'pet_resonance', '寵物共鳴', 'summon', 'combat', 1, 'onTick', '出戰寵物技能冷卻縮短。', '冷卻 −15%'),
  S(26, 'poison_mist', '毒霧領域', 'attack', 'combat', 2, 'onTick', '周圍持續毒傷。', '攻擊 8%／秒，首領減半'),
  S(27, 'gambler_chip', '賭徒籌碼', 'economy', 'economy', 1, 'onEnhance', '強化失敗時機率退還材料。', '20% 退還'),
  S(28, 'fate_coin', '命運硬幣', 'defense', 'combat', 3, 'onDeath', '戰死時機率免死。', '30%，每 10 分鐘最多 1 次'),
  S(29, 'soul_reaper', '靈魂收割', 'defense', 'combat', 1, 'onKill', '擊殺精英與首領回復生命。', '2% 最大生命', true),
  S(30, 'adaptive_all', '全能適應', 'defense', 'combat', 2, 'modifyStats', '依最近受傷類型提供抗性。', '最高 +15%'),
  // V397 S6：劇情新增系統（編號 31 起；只出現在穿越模式的劇情抽取池）
  S(31, 'stat_swap', '屬性等價置換儀', 'attack', 'combat', 2, 'modifyStats', '護甲打折並按比例轉成攻擊力。', '護甲 −30%～−60%，轉攻上限 +35% 基礎攻擊'),
  S(32, 'relic_probe', '首殺遺物探測儀', 'economy', 'economy', 2, 'onKill', '每章首次擊殺章節首領，額外挖出傳說遺物箱。', '每章限一次'),
  S(33, 'spirit_clone', '英靈分身投影', 'summon', 'combat', 2, 'onTick', '每 18 秒投射英靈殘影協戰 8 秒。', '分身 40%～60% 攻擊，同時 1 隻'),
  S(34, 'blood_blade', '殺敵淬鍊血刃', 'attack', 'combat', 2, 'onKill', '擊殺累積刀鋒，永久增加攻擊。', '每章軟上限 +1.0%～+2.5%，全局 +25%'),
  // V398 S6 第 2 批
  S(35, 'luck_stack', '幸運累積簽到機', 'economy', 'economy', 2, 'onDrop', '每次沒出傳說就存一點幸運值，加成掉寶率，出傳說歸零。', '掉寶率加成上限 +60%～+120%'),
  S(36, 'gold_forge', '點石成金煉成陣', 'economy', 'economy', 2, 'modifyStats', '白藍裝備自動熔成金幣，持有金幣越多攻擊越高。', '金幣轉攻擊（對數）上限 +35%'),
  S(37, 'element_resonance', '元素異常共振', 'attack', 'combat', 2, 'onAttack', '攻擊隨機附加冰火電毒，疊滿引發元素爆破。', '爆破 90%～180% 攻擊，5 秒一次'),
  S(38, 'xp_bank', '經驗蓄能壓級鎖', 'economy', 'economy', 2, 'modifyStats', '手動上鎖存經驗，解鎖後全屬性爆發 10 分鐘。', '全屬性最高 +10%～+20%，蓄滿才吃滿'),
];
