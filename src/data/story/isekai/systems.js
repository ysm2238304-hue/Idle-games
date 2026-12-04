// 由 tools/story/import_gemini.mjs 自動產生，請勿手改
export default [
 {
  "systemId": "SYS-01",
  "name": "萬物詞條提取器",
  "persona": "吹毛求疵的古代檔案修復師（愛把好詞條剪下來重拼）",
  "intro": ">>> [綁定成功] 這麼好的金色詞條長在一件垃圾白裝上，簡直是暴殄天物！把多餘裝備交給我拆解，我替你把詞條抽出來移植（單件限鎖一條，別想破壞品質底線）。",
  "bountyTemplates": [
   {
    "type": "extract_affix",
    "title": "詞條拓印・第 {tier} 階",
    "desc": "成功分解並提取裝備詞條累計 {count} 次。",
    "comment": "切口非常工整，像用手術刀裁下來的金箔。",
    "rewardPool": [
     "詞條洗煉石",
     "詞條鎖定符",
     "強化石"
    ]
   },
   {
    "type": "graft_affix",
    "title": "完美嫁接檢定",
    "desc": "將提取出的詞條成功移植至現有裝備 {count} 次。",
    "comment": "這才像一件配得上你身分的裝備。",
    "rewardPool": [
     "高階洗煉粉",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "M"
 },
 {
  "systemId": "SYS-02",
  "name": "百分百暴擊核心",
  "persona": "追求極致一瞬的狂熱檢定官（語氣急促、痴迷弱點與爆發數字）",
  "intro": ">>> [綁定成功] 慢吞吞地磨血是弱者的習慣。我會替你標出世間萬物的致命破綻——代價是出招慢兩成。怕了嗎？",
  "bountyTemplates": [
   {
    "type": "crit_hits",
    "title": "弱點校準・第 {tier} 階",
    "desc": "以暴擊命中敵人累計 {count} 次。每一擊都必須精準切進縫隙。",
    "comment": "不錯的聲音，清脆得像骨頭裂開。",
    "rewardPool": [
     "暴傷寶石",
     "弱點藥劑",
     "神鑄碎屑"
    ]
   },
   {
    "type": "boss_crit",
    "title": "單點破防測試",
    "desc": "在精英或首領戰中觸發連擊暴擊 {count} 次。",
    "comment": "護甲再厚，只要有破口就跟紙一樣。",
    "rewardPool": [
     "暴傷強化核心",
     "金幣袋"
    ]
   }
  ],
  "engineId": "crit_core",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-03",
  "name": "逆向負數反轉",
  "persona": "冷笑嘲諷的悖論煉金術士（專門把詛咒翻成祝福）",
  "intro": ">>> [綁定成功] 怕詛咒裝備？太天真了！只要帶有「詛咒」標籤的負面詞條，在我手裡通通反轉成等額增益（單項封頂 +25%）。別人不敢碰的垃圾，才是你的神裝。",
  "bountyTemplates": [
   {
    "type": "curse_equip",
    "title": "悖論穿戴・第 {tier} 階",
    "desc": "穿戴帶有詛咒詞條的裝備並擊殺敵人累計 {count} 隻。",
    "comment": "越毒的詛咒，翻過來就越甜美。",
    "rewardPool": [
     "淨化印記",
     "詛咒遺物箱",
     "強化石"
    ]
   },
   {
    "type": "curse_boss",
    "title": "逆轉試煉",
    "desc": "在至少 2 條詛咒反轉生效下擊敗精英或首領 {count} 隻。",
    "comment": "深淵想害你，結果反倒替你上了滿身 Buff。",
    "rewardPool": [
     "悖論結晶",
     "高階藥水"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "M"
 },
 {
  "systemId": "SYS-04",
  "name": "強化保底儀",
  "persona": "固執暴躁的古代神匠（嫌棄現代工藝粗糙、對掉級深惡痛絕）",
  "intro": ">>> [綁定成功] 強化失敗還會掉級？哪個庸才寫的破規矩！有老夫在，你的武器只會越敲越硬——當然，工本費得收足一倍半。",
  "bountyTemplates": [
   {
    "type": "enhance_count",
    "title": "黑曜鐵砧鍛打・第 {tier} 階",
    "desc": "累計進行裝備強化 {count} 次，檢驗爐火純度。",
    "comment": "敲得太輕了！沒吃飯嗎？再砸一次！",
    "rewardPool": [
     "鍛造保護石",
     "強化折扣券",
     "精煉鐵礦"
    ]
   },
   {
    "type": "enhance_level",
    "title": "神鑄不滅證明",
    "desc": "將任意一件裝備強化至 +{count} 以上。",
    "comment": "哼，這才勉強像把能見血的傢伙。",
    "rewardPool": [
     "高階強化石",
     "專屬洗煉粉"
    ]
   }
  ],
  "engineId": "enhance_guard",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-05",
  "name": "屬性等價置換儀",
  "persona": "極端奉行「進攻即防禦」的狂熱天平（把所有護甲全換成刀鋒）",
  "intro": ">>> [綁定成功] 活人穿那麼厚的鐵殼幹嘛？只要對面先倒下，護甲就是零也能滿血通關！我會把你的護甲與魔抗按上限轉成純粹攻擊力，準備好走鋼索了嗎？",
  "bountyTemplates": [
   {
    "type": "glass_kills",
    "title": "極致攻刃・第 {tier} 階",
    "desc": "在屬性置換啟動狀態下擊殺敵人累計 {count} 隻。",
    "comment": "別看防禦欄位，只管看對面血條蒸發的速度！",
    "rewardPool": [
     "極致攻刃徽章",
     "高階吸血石",
     "強化石"
    ]
   },
   {
    "type": "fast_burst",
    "title": "先手殲滅檢定",
    "desc": "在進入戰鬥後 15 秒內擊敗精英怪累計 {count} 次。",
    "comment": "這才叫等價交換的藝術。",
    "rewardPool": [
     "吸血秘藥",
     "金幣袋"
    ]
   }
  ],
  "engineId": "stat_swap",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-06",
  "name": "幸運累積簽到機",
  "persona": "熱衷算機率與保底的異界發牌員（每次沒出金就幫你疊幸運值）",
  "intro": ">>> [綁定成功] 刷了一小時都沒出傳說？別摔滑鼠，我會把你每一次落空都存成幸運值（上限 +120%），直到下一件橘裝掉出來為止！",
  "bountyTemplates": [
   {
    "type": "luck_stack",
    "title": "機率天平・第 {tier} 階",
    "desc": "累計觸發幸運值增幅後的裝備掉落 {count} 件。",
    "comment": "機率女神只是遲到，從不缺席。",
    "rewardPool": [
     "幸運骰",
     "尋寶羅盤",
     "金幣袋"
    ]
   },
   {
    "type": "legendary_drop",
    "title": "保底兌現慶典",
    "desc": "藉由累積幸運值成功收穫高階或傳說裝備 {count} 件。",
    "comment": "叮！天平倒向你這邊了！",
    "rewardPool": [
     "稀有鑑定卷軸",
     "強化石"
    ]
   }
  ],
  "engineId": "luck_stack",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-07",
  "name": "萬界黑市拍賣行",
  "persona": "西裝筆挺的跨位面神秘拍賣官（只收怪物靈魂，講求限購規矩）",
  "intro": ">>> [綁定成功] 歡迎成為黑市 VIP，{playerName}。打怪順便收點靈魂，隨時能跟我換指定部位的好貨——不過規矩得說在前頭，每章限購兩件，免得擾亂位面行情。",
  "bountyTemplates": [
   {
    "type": "soul_trade",
    "title": "黑市成交紀錄・第 {tier} 階",
    "desc": "在萬界黑市完成靈魂兌換或交易累計 {count} 次。",
    "comment": "感謝惠顧，您的信用等級又往上跳了一格。",
    "rewardPool": [
     "黑市貴賓券",
     "靈魂幣",
     "強化石"
    ]
   },
   {
    "type": "soul_collect",
    "title": "高純靈魂進貨",
    "desc": "擊殺精英與首領收集黑市專用靈魂累計 {count} 份。",
    "comment": "成色極佳，下層商會肯定搶著要。",
    "rewardPool": [
     "拍賣行折價券",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 },
 {
  "systemId": "SYS-08",
  "name": "點石成金煉成陣",
  "persona": "斤斤計較又愛炫富的古代鍊金算盤（把每一件白藍裝都算成純金）",
  "intro": ">>> [綁定成功] 背包又塞滿白藍垃圾裝了？別手動賣商店浪費時間，我幫你自動熔煉成金幣，順便按你的金幣儲備替武器鍍上一層純金增傷（對數曲線封頂 +35%）。",
  "bountyTemplates": [
   {
    "type": "auto_smelt",
    "title": "純金熔爐・第 {tier} 階",
    "desc": "透過煉成陣自動熔煉白藍裝備累計 {count} 件。",
    "comment": "叮噹作響！這才是全世界最動聽的音樂。",
    "rewardPool": [
     "煉金觸媒",
     "金幣袋倍率符",
     "強化石"
    ]
   },
   {
    "type": "gold_hoard",
    "title": "金庫儲備檢定",
    "desc": "單輪累計賺取並持有金幣達 {count}。",
    "comment": "有錢能使鬼推磨，在深淵也一樣。",
    "rewardPool": [
     "純金護符",
     "中階金幣袋"
    ]
   }
  ],
  "engineId": "gold_forge",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-09",
  "name": "首殺遺物探測儀",
  "persona": "熱血亢奮的古蹟尋寶獵人（專盯每張地圖的隱藏首殺寶匣）",
  "intro": ">>> [綁定成功] 訊號滿格！每推進到新章節第一次砍翻守關首領，我都能幫你多挖出一個藏在地脈裡的傳說遺物箱（全帳號每章限一次，別想重複刷 Bug 喔）。",
  "bountyTemplates": [
   {
    "type": "boss_first_clear",
    "title": "首殺開箱・第 {tier} 階",
    "desc": "成功擊敗各章首領並開啟遺物探測獎勵 {count} 次。",
    "comment": "這盒裡的古董，比外頭商店貨強了十條街！",
    "rewardPool": [
     "探測儀燃料",
     "遺跡鑰匙",
     "強化石"
    ]
   },
   {
    "type": "elite_scan",
    "title": "地脈熱點掃描",
    "desc": "於當前推進章節擊殺精英怪累計 {count} 隻。",
    "comment": "嘀嘀嘀——前面那個轉角有大傢伙在守寶箱！",
    "rewardPool": [
     "尋寶羅盤",
     "高階藥水"
    ]
   }
  ],
  "engineId": "relic_probe",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-10",
  "name": "氣運偷竊之手",
  "persona": "油滑貪財的黑市掮客（句句不離本錢、利潤與順手牽羊）",
  "intro": ">>> [綁定成功] 合作愉快，老闆！打死怪物才撿東西太沒效率了，不如邊打邊從它們口袋裡摸點材料出來——記得，只摸耗材，別太貪心被系統稽查盯上。",
  "bountyTemplates": [
   {
    "type": "steal_count",
    "title": "無本生意・第 {tier} 階",
    "desc": "透過普攻成功從怪物身上竊取材料或藥水 {count} 次。",
    "comment": "漂亮！這批貨轉手就夠你喝一週藥水了。",
    "rewardPool": [
     "黑市密鑰",
     "強化材料禮包",
     "金幣袋"
    ]
   },
   {
    "type": "elite_steal",
    "title": "大戶光顧行動",
    "desc": "從精英怪或首領身上成功順走補給品 {count} 次。",
    "comment": "連首領的私房錢都敢摸，我喜歡你的膽子。",
    "rewardPool": [
     "稀有寶箱鑰匙",
     "高級治療藥水"
    ]
   }
  ],
  "engineId": "luck_thief",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-11",
  "name": "限額亡靈爐",
  "persona": "低語收集執念的冥河擺渡人（語氣幽冷平靜、尊重亡者）",
  "intro": ">>> [綁定成功] 倒下的軀殼不該白白腐爛。借我一點餘燼，我能替你喚起最多兩名暗影隨從並肩作戰——不多，但足夠替你擋下背後的冷箭。",
  "bountyTemplates": [
   {
    "type": "minion_kills",
    "title": "餘燼收編・第 {tier} 階",
    "desc": "由暗影隨從參與擊殺敵人累計 {count} 隻。",
    "comment": "他們曾是戰士，如今只是換了面旗幟。",
    "rewardPool": [
     "亡靈延長符",
     "召喚物抗性核心",
     "靈魂塵"
    ]
   },
   {
    "type": "minion_uptime",
    "title": "雙影同行試煉",
    "desc": "同時維持 2 名暗影隨從在場並贏得 {count} 場戰鬥。",
    "comment": "秩序井然，亡者從不背叛約定。",
    "rewardPool": [
     "冥火精粹",
     "強化石"
    ]
   }
  ],
  "engineId": "undead_furnace",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-12",
  "name": "深淵契約獸欄",
  "persona": "性格溫柔卻護短的古代馴獸師（把所有怪物都當毛小孩養）",
  "intro": ">>> [綁定成功] 聽見這顆獸卵裡的心跳了嗎？它會一路跟著你吞噬多餘魔核進化，成為你唯一且最忠誠的契約戰友——放心，這傢伙走獨立欄位，不搶死靈師的隨從名額。",
  "bountyTemplates": [
   {
    "type": "pet_assists",
    "title": "並肩狩獵・第 {tier} 階",
    "desc": "與契約魔獸協同擊殺敵人累計 {count} 隻。",
    "comment": "干得好！回去多賞牠兩顆高純魔核當點心。",
    "rewardPool": [
     "魔核飼料",
     "契約覺醒石",
     "強化石"
    ]
   },
   {
    "type": "pet_boss",
    "title": "主僕合擊試煉",
    "desc": "在契約魔獸存活狀態下擊敗精英或首領 {count} 隻。",
    "comment": "牠雖然不會說話，但擋在你身前的姿勢比誰都堅定。",
    "rewardPool": [
     "獸欄強化符",
     "高級治療藥水"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 },
 {
  "systemId": "SYS-13",
  "name": "英靈分身投影",
  "persona": "沉默寡言卻可靠的前代旅人殘影（每 18 秒現身協戰 8 秒）",
  "intro": ">>> [綁定成功] 在你之前，也有許多不屈的影子走到這裡。每隔十八秒，我會將一位英靈殘影投射至你身旁協同攻擊（繼承一半屬性、持續八秒）。你並不孤單。",
  "bountyTemplates": [
   {
    "type": "clone_summon",
    "title": "殘影呼喚・第 {tier} 階",
    "desc": "累計召喚英靈分身協同作戰 {count} 次。",
    "comment": "劍鋒所指之處，前人的意志與你同在。",
    "rewardPool": [
     "投影穩定器",
     "同步符文",
     "強化石"
    ]
   },
   {
    "type": "clone_kills",
    "title": "雙影破陣紀錄",
    "desc": "於英靈分身在場期間擊敗精英或首領 {count} 隻。",
    "comment": "那一瞬間，彷彿看見昔日的英雄再度揮劍。",
    "rewardPool": [
     "英靈餘暉",
     "金幣袋"
    ]
   }
  ],
  "engineId": "spirit_clone",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-14",
  "name": "自律砲台廠",
  "persona": "精密冷靜的異界機械工程師（熱愛射界、火力覆蓋率與座標參數）",
  "intro": ">>> [綁定成功] 人類的肌肉會疲勞，但齒輪與元素砲管不會。站穩腳步，我將在你的側翼自動部署最多兩座自律砲台。注意：換位置需要三秒重新校準。",
  "bountyTemplates": [
   {
    "type": "turret_damage",
    "title": "火力覆蓋驗證・第 {tier} 階",
    "desc": "自律砲台累計擊殺敵人 {count} 隻。",
    "comment": "彈道誤差小於 0.4%，符合工廠出廠標準。",
    "rewardPool": [
     "異界齒輪",
     "砲台超載芯",
     "金幣袋"
    ]
   },
   {
    "type": "turret_deploy",
    "title": "陣地架設演習",
    "desc": "累計完成元素砲台部署 {count} 次。",
    "comment": "陣地建立完成，請宿主專心負責吸引仇恨。",
    "rewardPool": [
     "精密零件盒",
     "強化石"
    ]
   }
  ],
  "engineId": "auto_turret",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-15",
  "name": "NPC 羈絆援護令",
  "persona": "重視人脈與情義的主城聯絡官（記得每個你救過的人）",
  "intro": ">>> [綁定成功] 靠自己單打獨鬥太累了吧？只要在隨機劇本裡結交夠多主城或裂隙裡的夥伴，Boss 戰時我就能幫你拉響援護信號，請他們進場放一次大招助陣！",
  "bountyTemplates": [
   {
    "type": "ally_assist",
    "title": "盟友信號・第 {tier} 階",
    "desc": "在首領戰中成功發動 NPC 羈絆援護大招 {count} 次。",
    "comment": "這就是平時多幫人積陰德的回報！",
    "rewardPool": [
     "援護信號彈",
     "NPC 好感徽章",
     "強化石"
    ]
   },
   {
    "type": "quest_bonds",
    "title": "戰場人脈拓展",
    "desc": "完成隨機劇本或交會事件並獲得盟友認可 {count} 次。",
    "comment": "越來越多人願意在背後替你撐腰了。",
    "rewardPool": [
     "主城補給券",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 },
 {
  "systemId": "SYS-16",
  "name": "死亡回溯印記",
  "persona": "冰冷殘酷的倒帶記錄者（把每次死亡都當成寶貴的實驗樣本）",
  "intro": ">>> [綁定成功] 死亡在這裡不是終點，只是下一輪修正誤差的起點。每次倒下，我都會把敵人的破綻刻進你的記憶裡——但每章最多三層，別把自己玩壞了。",
  "bountyTemplates": [
   {
    "type": "revenge_kill",
    "title": "誤差修正紀錄・第 {tier} 階",
    "desc": "持有殘響增傷狀態下，反殺同章節精英或首領 {count} 次。",
    "comment": "樣本有效。你比上一具屍體聰明多了。",
    "rewardPool": [
     "回溯護符",
     "職業熟練度加速券",
     "靈魂結晶"
    ]
   },
   {
    "type": "survive_waves",
    "title": "極限抗壓測試",
    "desc": "在無死亡狀態下連續清理 {count} 波怪物。",
    "comment": "看來這次你終於學會躲開致命攻擊了。",
    "rewardPool": [
     "高級生命藥水",
     "強化石"
    ]
   }
  ],
  "engineId": "death_echo",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-17",
  "name": "離線加速鐘",
  "persona": "焦慮倒數的時間管理者（痛恨浪費每一秒、隨時在算產出效率）",
  "intro": ">>> [綁定成功] 你以為關掉視窗時間就會等你？錯了，我會幫你把每一分鐘壓榨出額外收益（最多 +35%，別想卡 Bug 疊爆率）。現在，立刻去提升你的每小時產出！",
  "bountyTemplates": [
   {
    "type": "offline_claim",
    "title": "時間壓榨報表・第 {tier} 階",
    "desc": "累計領取離線掛機收益 {count} 次。",
    "comment": "效率還行，但你的裝備更新速度落後進度 4%。",
    "rewardPool": [
     "時間沙粒",
     "離線收菜加倍券",
     "金幣袋"
    ]
   },
   {
    "type": "fast_clear",
    "title": "節拍提速考核",
    "desc": "在 60 秒內完成指定層數清怪累計 {count} 次。",
    "comment": "很好，這才是對得起這座加速鐘的節奏。",
    "rewardPool": [
     "沙漏碎片",
     "強化石"
    ]
   }
  ],
  "engineId": "offline_clock",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-18",
  "name": "劇本預知與重骰",
  "persona": "彷彿看過整本劇本的懶散旁觀者（愛劇透、喜歡看宿主挑釁命運）",
  "intro": ">>> [綁定成功] 唉，這段劇情我上個紀元看過三遍了。放心，關鍵劇本我會先偷偷告訴你哪個選項藏著好東西，還能幫你重骰一次命運——但掉寶箱歸深淵管，我可沒辦法幫你作弊。",
  "bountyTemplates": [
   {
    "type": "quest_choices",
    "title": "劇透實戰・第 {tier} 階",
    "desc": "累計完成隨機劇本或交會事件抉擇 {count} 次。",
    "comment": "我就知道你會選這個，人類真是好懂。",
    "rewardPool": [
     "預知卷軸",
     "劇本重骰幣",
     "奇遇信物"
    ]
   },
   {
    "type": "rare_outcome",
    "title": "逆轉劇本走向",
    "desc": "在劇本事件中成功觸發隱藏獎勵結果 {count} 次。",
    "comment": "不錯嘛，連原作者都沒想到你會這麼玩。",
    "rewardPool": [
     "命運書籤",
     "強化材料箱"
    ]
   }
  ],
  "engineId": "script_preview",
  "engineDone": false,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-19",
  "name": "冷卻節拍器",
  "persona": "講求極致節奏感與手速的異界樂手（痛恨技能在冷卻中發呆）",
  "intro": ">>> [綁定成功] 放完一招就站在原地等讀秒？節奏全斷掉了！每次施法或擊殺，我都有三成機率幫你把冷卻往前敲掉兩秒——八秒一次內部節拍，抓緊拍點吧！",
  "bountyTemplates": [
   {
    "type": "cdr_triggers",
    "title": "節拍壓制・第 {tier} 階",
    "desc": "成功觸發冷卻縮減效果累計 {count} 次。",
    "comment": "一、二、跳！這才像一場像樣的連段演奏。",
    "rewardPool": [
     "節拍核心",
     "減 CD 寶石",
     "強化石"
    ]
   },
   {
    "type": "skill_spam",
    "title": "極限連招檢定",
    "desc": "於單場首領戰中施放主動技能達 {count} 次。",
    "comment": "對面連喘氣的空檔都找不到，完美！",
    "rewardPool": [
     "魔力秘藥",
     "金幣袋"
    ]
   }
  ],
  "engineId": "cooldown_rewind",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-20",
  "name": "命運骰子庫",
  "persona": "戴著絲絨手套的宿命莊家（每章只借出三枚絕對大成功的骰子）",
  "intro": ">>> [綁定成功] 機率檢定總是在關鍵時刻背叛人，對吧？每進一章我借你三枚「命運點」，讓你在劇本抉擇時直接強行大成功——但掉寶箱歸深淵管，莊家不幫人作弊開箱。",
  "bountyTemplates": [
   {
    "type": "fate_dice",
    "title": "因果賭局・第 {tier} 階",
    "desc": "於隨機劇本或交會事件中消耗命運點累計 {count} 次。",
    "comment": "漂亮的六點。放心，這筆帳我們慢慢算。",
    "rewardPool": [
     "命運籌碼",
     "奇遇觸發券",
     "強化石"
    ]
   },
   {
    "type": "fate_wins",
    "title": "莊家驗收",
    "desc": "完成帶有命運檢定選項的事件並取得勝利 {count} 次。",
    "comment": "你很會挑最划算的籌碼押注，我欣賞你。",
    "rewardPool": [
     "稀有鑑定卷軸",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "M"
 },
 {
  "systemId": "SYS-21",
  "name": "封頂吞噬進化胃",
  "persona": "永遠處於半飢餓狀態的深淵暴食核心（嚴格遵守每章吞噬上限）",
  "intro": ">>> [綁定成功] 背包裡那些破銅爛鐵別扔！全部餵給我嚼碎，我能幫你轉化成實打實的基礎屬性——不過為了防止你撐爆數值溢出，每章都有進食配額上限，別太貪吃。",
  "bountyTemplates": [
   {
    "type": "devour_gear",
    "title": "進食配額・第 {tier} 階",
    "desc": "透過進化胃吞噬多餘裝備累計 {count} 件。",
    "comment": "喀滋喀滋……鐵味重了點，但營養價值極高！",
    "rewardPool": [
     "消化酵素",
     "屬性上限突破石",
     "強化石"
    ]
   },
   {
    "type": "devour_elite",
    "title": "高純核心吞嚥",
    "desc": "吞噬稀有品質以上裝備或核心 {count} 件。",
    "comment": "這才像樣！嚼起來有股淡淡的星錨焦香。",
    "rewardPool": [
     "高階強化石",
     "生命秘藥"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "M"
 },
 {
  "systemId": "SYS-22",
  "name": "Boss 技能竊取錄",
  "persona": "熱衷收集怪物絕招的武學拓印師（同時僅限裝配 1 招）",
  "intro": ">>> [綁定成功] 看見那頭章節首領的大招很羨慕吧？親手打倒牠，我就能幫你把牠的成名絕技拓印進你的技能欄（同時最多裝一招，省得把介面塞爆）。",
  "bountyTemplates": [
   {
    "type": "boss_skill_kills",
    "title": "以彼之道・第 {tier} 階",
    "desc": "使用竊取來的首領技能擊殺敵人累計 {count} 隻。",
    "comment": "用怪物自己的招式送牠們上路，真是百看不厭。",
    "rewardPool": [
     "技藝拓印紙",
     "竊取專精石",
     "強化石"
    ]
   },
   {
    "type": "boss_collect",
    "title": "絕技圖譜擴充",
    "desc": "累計撃敗章節首領並拓印新技能 {count} 次。",
    "comment": "這本技能書越來越厚實了。",
    "rewardPool": [
     "高階魔力藥水",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 },
 {
  "systemId": "SYS-23",
  "name": "殺敵淬鍊血刃",
  "persona": "渴望千場實戰開鋒的古戰場兵器靈（設全局封頂防失控）",
  "intro": ">>> [綁定成功] 好刀不是在鐵匠鋪敲出來的，是在戰場上殺出來的！每斬倒一波敵人，你的刀鋒就會更利一分（設每章軟上限與全局 +25% 紅線，保證穩定不溢位）。",
  "bountyTemplates": [
   {
    "type": "blood_kills",
    "title": "千戰開鋒・第 {tier} 階",
    "desc": "累計擊殺敵人並觸發血刃淬鍊 {count} 隻。",
    "comment": "聽見劍鳴了嗎？這才叫剛剛好見血的溫度。",
    "rewardPool": [
     "淬火磨刀石",
     "血刃精華",
     "強化石"
    ]
   },
   {
    "type": "blood_elites",
    "title": "強敵試鋒",
    "desc": "在血刃增益累積狀態下擊敗精英或首領 {count} 隻。",
    "comment": "砍完普通小怪只是熱身，砍翻這些大傢伙才算開鋒！",
    "rewardPool": [
     "高階磨刀石",
     "金幣袋"
    ]
   }
  ],
  "engineId": "blood_blade",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-24",
  "name": "鏡像雙重詠",
  "persona": "彼此拌嘴的雙生迴響（一個冷靜、一個好戰，常在對話裡互接話）",
  "intro": ">>> [綁定成功] 「一招太寂寞了。」「那就幫你再補一發 45% 的鏡像吧——每六秒一次，別太依賴我們喔。」",
  "bountyTemplates": [
   {
    "type": "echo_casts",
    "title": "雙重迴響共鳴・第 {tier} 階",
    "desc": "成功觸發鏡像技能複製釋放累計 {count} 次。",
    "comment": "「這發打歪了吧？」「閉嘴，至少補到傷害了！」",
    "rewardPool": [
     "鏡面碎片",
     "詠唱強化石",
     "魔力藥水"
    ]
   },
   {
    "type": "skill_kills",
    "title": "連攜清場檢定",
    "desc": "使用主動技能與鏡像技擊殺敵人累計 {count} 隻。",
    "comment": "「完美同步！」「下一次換我搶最後一擊。」",
    "rewardPool": [
     "共鳴結晶",
     "強化石"
    ]
   }
  ],
  "engineId": "mirror_cast",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-25",
  "name": "經驗蓄能壓級鎖",
  "persona": "喜歡先抑後揚、憋大招的蓄能反應爐（把溢出經驗存成短時爆發）",
  "intro": ">>> [綁定成功] 升級太順暢反而容易撞牆？手動開啟壓級鎖，把溢出經驗全存進反應爐裡！等你解鎖釋放的那一刻，將換來十分鐘最高 +20% 的全屬性爆發！",
  "bountyTemplates": [
   {
    "type": "xp_bank_release",
    "title": "臨界釋放・第 {tier} 階",
    "desc": "成功累積並釋放壓級爆發增益累計 {count} 次。",
    "comment": "壓縮到極限再炸開的瞬間，連空氣都在震動！",
    "rewardPool": [
     "蓄能結晶",
     "爆發時間延長符",
     "強化石"
    ]
   },
   {
    "type": "burst_boss",
    "title": "蓄能破關檢定",
    "desc": "於壓級爆發增益期間擊敗精英或首領 {count} 隻。",
    "comment": "十分鐘夠你連拆三道防線了，衝吧！",
    "rewardPool": [
     "高階經驗秘藥",
     "金幣袋"
    ]
   }
  ],
  "engineId": "xp_bank",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-26",
  "name": "元素異常共振",
  "persona": "沉迷化學連鎖反應的狂氣鍊金術師（冰火電毒亂燉專家）",
  "intro": ">>> [綁定成功] 單一屬性太無聊了！從現在起你的普攻會隨機掛上冰凍、灼燒、感電或劇毒——疊滿層數直接觸發小規模元素爆破（五秒一次內部冷卻），準備好放煙火了嗎？",
  "bountyTemplates": [
   {
    "type": "element_burst",
    "title": "元素連鎖・第 {tier} 階",
    "desc": "成功觸發元素異常共振爆破累計 {count} 次。",
    "comment": "冰火交加再補一記感電——多麼美妙的反應式！",
    "rewardPool": [
     "元素觸媒",
     "異常增傷石",
     "強化石"
    ]
   },
   {
    "type": "status_elites",
    "title": "多相侵蝕試煉",
    "desc": "以元素共振爆破擊殺精英怪累計 {count} 隻。",
    "comment": "管牠是物理抗性還是魔抗，混合異常面前眾生平等！",
    "rewardPool": [
     "高純元素核",
     "魔力藥水"
    ]
   }
  ],
  "engineId": "element_resonance",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-27",
  "name": "瀕死鎖血核",
  "persona": "腎上腺素狂飆的求生本能（低血量時最興奮、把殘血當主場）",
  "intro": ">>> [綁定成功] 滿血打架有什麼意思？等你血條見底的那一刻，我會硬生生替你撐起三秒護盾並拉滿吸血——45 秒冷卻，撐過去，然後把對面撕碎！",
  "bountyTemplates": [
   {
    "type": "shield_triggers",
    "title": "絕境反打紀錄・第 {tier} 階",
    "desc": "成功觸發瀕死護盾並存活下來累計 {count} 次。",
    "comment": "心跳飆破 160 了嗎？這才是活著的感覺！",
    "rewardPool": [
     "急救血清",
     "護盾核心",
     "高階生命藥水"
    ]
   },
   {
    "type": "low_hp_kills",
    "title": "殘血收割試煉",
    "desc": "在血量低於 40% 的狀態下擊殺敵人累計 {count} 隻。",
    "comment": "太狂了！再壓低一點血線，把恐懼還給怪物！",
    "rewardPool": [
     "狂戰血晶",
     "強化石"
    ]
   }
  ],
  "engineId": "last_stand_core",
  "engineDone": true,
  "difficulty": "mapped"
 },
 {
  "systemId": "SYS-28",
  "name": "跨職技能借用盤",
  "persona": "四處蒐羅他職武學晶片的萬能駭客（不動主職業與武器，專借一招）",
  "intro": ">>> [綁定成功] 誰說戰士不能偷丟法師的冰錐、法師不能借遊俠的後跳？我不改你的職業與武器綁定，只幫你合法外掛一招「其他已熟練職業」的主動技！",
  "bountyTemplates": [
   {
    "type": "cross_skill_casts",
    "title": "越界借招・第 {tier} 階",
    "desc": "在戰鬥中施放借用來的他職主動技累計 {count} 次。",
    "comment": "原住民看傻眼了吧？這就叫跨界融合。",
    "rewardPool": [
     "記憶晶片",
     "跨職共鳴石",
     "強化石"
    ]
   },
   {
    "type": "cross_combo",
    "title": "異職連攜檢定",
    "desc": "使用借用技能搭配本職技能擊殺精英或首領 {count} 隻。",
    "comment": "打破職業圍牆的感覺真暢快，對吧？",
    "rewardPool": [
     "技能冷卻晶片",
     "金幣袋"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 },
 {
  "systemId": "SYS-29",
  "name": "混沌代價增幅器",
  "persona": "在理智邊緣誘惑宿主的深淵低語（激進選項疊狂亂換高傷）",
  "intro": ">>> [綁定成功] 當聖人太憋屈了！只要在隨機劇本裡挑那些高風險、不講武德的激進選項，我就送你「狂亂層數」——最高換取 +20% 全傷害，代價嘛，只扣一成護甲而已。",
  "bountyTemplates": [
   {
    "type": "frenzy_kills",
    "title": "狂亂代價・第 {tier} 階",
    "desc": "於狂亂增益生效下擊殺敵人累計 {count} 隻。",
    "comment": "再狠一點！深淵只聽得懂拳頭的語言。",
    "rewardPool": [
     "混沌印記",
     "高風險寶箱",
     "強化石"
    ]
   },
   {
    "type": "bold_choices",
    "title": "越界抉擇紀錄",
    "desc": "於劇本事件中選擇激進／高風險選項累計 {count} 次。",
    "comment": "沒錯，好人往往活不過第五層。",
    "rewardPool": [
     "狂亂結晶",
     "高階藥水"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "M"
 },
 {
  "systemId": "SYS-30",
  "name": "深淵管理員後門",
  "persona": "帶著神明除錯權限的神秘終端（可微調每章地圖規則）",
  "intro": ">>> [綁定成功] 恭喜抽中權限等級最高的後門碎片，{playerName}。每進一章，你都能手動切換一條地圖規則——比如拿雙倍精英難度換高掉率，或降攻換回血。小心使用你的權限。",
  "bountyTemplates": [
   {
    "type": "rule_toggle_clear",
    "title": "規則除錯・第 {tier} 階",
    "desc": "在開啟管理員地圖規則修改的狀態下清理怪物波次 {count} 次。",
    "comment": "底層參數運行正常，未偵測到世界線崩潰。",
    "rewardPool": [
     "除錯代幣",
     "專屬外觀稱號券",
     "強化石"
    ]
   },
   {
    "type": "admin_boss",
    "title": "高壓規則首領戰",
    "desc": "於高風險規則修改狀態下擊敗章節首領 {count} 次。",
    "comment": "敢把難度條往右拉還打贏，你確實有資格進後台。",
    "rewardPool": [
     "管理員權杖碎屑",
     "傳說強化石"
    ]
   }
  ],
  "engineId": null,
  "engineDone": false,
  "difficulty": "L"
 }
];
