// 由 tools/story/import_gemini.mjs 自動產生，請勿手改
export default [
 {
  "id": "warrior_c01",
  "kind": "classMain",
  "level": 8,
  "chapter": null,
  "title": "覺醒主線 1：《接過斷劍旗幟》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.8｜覺醒主線 1：《接過斷劍旗幟》",
  "name": "接過斷劍旗幟",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「別一直盯著那套重甲看，{playerName}。頭盔戴上去雖然悶，但它能讓你的腦袋在腐化巨斧劈下來時還留在脖子上。」"
   },
   {
    "speaker": "旁白",
    "text": "老布朗把一面焦黑殘破的鐵灰色旗幟拍在石桌上，旗面中央繡著一柄斷成兩截的長劍。"
   },
   {
    "speaker": "老布朗",
    "text": "「這面旗以前屬於第一守備軍，現在全軍活著的只剩我一個老瘸腿。既然空座的殘光把你推上了戰士的路，先去前哨外面砍翻十五隻魔物，證明你揮得動這把鐵傢伙。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [戰術評估] 典型的老派前線試煉。順便一提，你現在的護甲厚度終於不再像穿雨衣打仗了。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "裝備戰士入門武器，並在 Ch.1 戰場完成 15 次近戰擊殺。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "equip"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "精鋼長劍（戰士入門）",
    "kind": "startWeapon",
    "n": null
   },
   {
    "raw": "基礎戰士技能點（累計補發）",
    "kind": "skillPoints",
    "n": null
   },
   {
    "raw": "強化石 ×5",
    "kind": "dust",
    "n": 5
   }
  ],
  "classId": "warrior",
  "seq": 1,
  "rewardRaw": "精鋼長劍（戰士入門）、基礎戰士技能點（累計補發）、強化石 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:17"
 },
 {
  "id": "warrior_c02",
  "kind": "classSide",
  "level": 12,
  "chapter": null,
  "title": "專屬支線 A：《盾牆實戰委託》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.12｜專屬支線 A：《盾牆實戰委託》",
  "name": "盾牆實戰委託",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「光會砍小怪不算數。深淵裡真正要命的，是那些皮糙肉厚、衝起來像失控馬車的精英魔物。」"
   },
   {
    "speaker": "老布朗",
    "text": "「去把外圍那幾隻重甲精英清理掉。記住，別像個法師一樣往後縮——站穩步子，用技能硬把它的衝鋒劈斷！」"
   },
   {
    "speaker": "主角內心",
    "text": "在地球上你從沒想過要正面扛住一頭兩公尺高的怪物，但握緊劍柄的瞬間，重甲傳來的穩定感意外讓你冷靜下來。"
   }
  ],
  "choices": [],
  "objective": "使用戰士核心技能擊殺 Ch.1 精英怪 3 隻。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill",
    "skillUse"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士熟練度 +20",
    "kind": "mastery",
    "n": 20
   },
   {
    "raw": "中階治療藥水 ×10",
    "kind": "potion",
    "n": 10
   },
   {
    "raw": "粗製護甲片 ×4",
    "kind": "questItem",
    "n": 4
   }
  ],
  "classId": "warrior",
  "seq": 2,
  "rewardRaw": "戰士熟練度 +20、中階治療藥水 ×10、粗製護甲片 ×4。",
  "source": "w1_part2_class_arc_c01_c08.md:33"
 },
 {
  "id": "warrior_c03",
  "kind": "classMain",
  "level": 18,
  "chapter": null,
  "title": "覺醒主線 2：《失落的哨站軍籍冊》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.18｜覺醒主線 2：《失落的哨站軍籍冊》",
  "name": "失落的哨站軍籍冊",
  "lines": [
   {
    "speaker": "旁白",
    "text": "在第二層崩塌的石砌哨站裡，你從一具倚牆而坐的骸骨懷中抽出一本被鐵片夾住的名冊。"
   },
   {
    "speaker": "老布朗",
    "text": "「……你居然把它找回來了。裡面記著三百個名字，全是在『封印外溢』那天死守閘門的弟兄。」"
   },
   {
    "speaker": "老布朗",
    "text": "「上面那些官僚把我們寫成『潰敗逃亡』，好掩蓋空座封印早就裂開的事實。拿著這枚軍徽吧，{playerName}，你現在算半個自己人了。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [檔案比對] 該日誌時間點與「初代空座王封印核心第一次外溢」完全吻合。看來原住民高層隱瞞了不少髒事。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2 收集「焦黑軍籍冊」×1（擊殺哨站守衛型怪物掉落）。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "collectItem"
   ],
   "chapter": [
    2,
    2
   ],
   "items": [
    "焦黑軍籍冊"
   ],
   "compound": false
  },
  "rewards": [],
  "classId": "warrior",
  "seq": 3,
  "rewardRaw": null,
  "source": "w1_part2_class_arc_c01_c08.md:47"
 },
 {
  "id": "warrior_c04",
  "kind": "classMain",
  "level": 24,
  "chapter": null,
  "title": "覺醒主線 3：《叛徒的鐵靴印》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.24｜覺醒主線 3：《叛徒的鐵靴印》",
  "name": "叛徒的鐵靴印",
  "lines": [
   {
    "speaker": "腐化副官・格雷",
    "text": "「呵……老布朗那瘸子又從哪裡撿來一個穿戴整齊的替死鬼？你以為扛著那面破旗，就能攔住深淵吞掉這座城？」"
   },
   {
    "speaker": "旁白",
    "text": "他拔出纏繞著黑霧的重劍，劍刃上還留著與老布朗旗幟相同的斷劍刻痕。"
   },
   {
    "speaker": "腐化副官・格雷",
    "text": "「當年我們把閘門打開，是因為高層早就放棄前線了！既然要死，不如把這具身軀賣給裂縫裡的王座！」"
   },
   {
    "speaker": "主角內心",
    "text": "你壓低重心，透過頭盔視窗盯住對方的破綻。不管他當年遭遇過什麼，現在擋在你前面、對活人揮劍的只是一具瘋狂的怪物。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2–3 擊敗被腐化的前守備軍副官（任務精英）。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill"
   ],
   "chapter": [
    2,
    3
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "副官的斷裂重甲核心（可換高階強化石 ×10）",
    "kind": "dust",
    "n": 10
   },
   {
    "raw": "戰士熟練度 +35",
    "kind": "mastery",
    "n": 35
   }
  ],
  "classId": "warrior",
  "seq": 4,
  "rewardRaw": "副官的斷裂重甲核心（可換高階強化石 ×10）、戰士熟練度 +35。",
  "source": "w1_part2_class_arc_c01_c08.md:67"
 },
 {
  "id": "warrior_c05",
  "kind": "classSide",
  "level": 30,
  "chapter": null,
  "title": "專屬支線 B：《重壓擂台懸賞》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.30｜專屬支線 B：《重壓擂台懸賞》",
  "name": "重壓擂台懸賞",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「廣場懸賞板掛了一頭硬得像城牆的石像鬼，三個小隊都砍崩了刀口回來。」"
   },
   {
    "speaker": "老布朗",
    "text": "「拿這塊高純度磨刀石去。別急著亂放招，抓準它蓄力落地後的兩秒空檔，把你身上這套 `{systemName}` 的力道全灌進去！」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [戰鬥預告] 目標物理抗性偏高。建議把裝備強化一下再進場，省得砍出火星還打不穿。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "在 Ch.3 單挑高防禦石像鬼首領並於 90 秒內擊破。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "timed"
   ],
   "chapter": [
    3,
    3
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "專屬稱號「破甲先鋒」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "鍛造保護石 ×2",
    "kind": "protectStones",
    "n": 2
   },
   {
    "raw": "金幣袋（中）×3",
    "kind": "gold",
    "n": 3
   }
  ],
  "classId": "warrior",
  "seq": 5,
  "rewardRaw": "專屬稱號「破甲先鋒」、鍛造保護石 ×2、金幣袋（中）×3。",
  "source": "w1_part2_class_arc_c01_c08.md:83"
 },
 {
  "id": "warrior_c06",
  "kind": "classMain",
  "level": 36,
  "chapter": null,
  "title": "覺醒主線 4：《第一道血線的真相》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.36｜覺醒主線 4：《第一道血線的真相》",
  "name": "第一道血線的真相",
  "lines": [
   {
    "speaker": "旁白",
    "text": "第四層的地面至今仍呈現玻璃化高溫灼燒的痕跡。一柄比人還高的巨型青銅劍斜插在石碑旁，碑文已經被深淵瘴氣侵蝕得殘缺不全。"
   },
   {
    "speaker": "老布朗",
    "text": "「這裡就是當年『初代空座王』封印最後一次震盪的現場。第一代戰士長為了不讓核心碎片散進主城，用整支重裝團的命築成肉牆。」"
   },
   {
    "speaker": "旁白",
    "text": "你伸手觸碰石碑時，體內的 `{systemName}` 罕見地靜默了兩秒，隨後彈出一行帶著雜訊的紀錄：`>>> [殘響確認] 偵測到高濃度防禦誓約殘留……他們曾試圖阻止「系統」誕生。`"
   },
   {
    "speaker": "主角內心",
    "text": "原來你賴以維生的開掛系統，在當年守軍眼裡正是必須拚死封住的災厄碎片。這份矛盾讓你沉默地收回了手。"
   }
  ],
  "choices": [],
  "objective": "推進至 Ch.4 並調查戰場中央的「斷劍石碑」。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    4,
    4
   ],
   "items": [
    "斷劍石碑"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "戰士熟練度 +45",
    "kind": "mastery",
    "n": 45
   },
   {
    "raw": "中層深淵記憶結晶 ×5",
    "kind": "questItem",
    "n": 5
   }
  ],
  "classId": "warrior",
  "seq": 6,
  "rewardRaw": "戰士熟練度 +45、中層深淵記憶結晶 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:97"
 },
 {
  "id": "warrior_c07",
  "kind": "classMain",
  "level": 40,
  "chapter": null,
  "title": "覺醒主線 5：《禁忌傳承・血戰考驗》*(預留二轉接點)*",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.40｜覺醒主線 5：《禁忌傳承・血戰考驗》*(預留二轉接點)*",
  "name": "禁忌傳承・血戰考驗",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「到四十級了啊，{playerName}。普通的劍法已經教無可教，接下來這道門後面，封著初代重裝軍團留下的『血戰烙印』。」"
   },
   {
    "speaker": "老布朗",
    "text": "「進去之後沒有牧師、沒有援軍，只有你、你的劍，還有你身上那個來自異界的古怪系統。活著走出來，你才有資格談下一步的突破。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [進階接點偵測] 宿主已達 Lv.40 突破門檻（二轉權限將於下一紀元開放）。先拿下這份初代血戰烙印再說！",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "通過 Ch.4 戰士試煉場（連續擊敗 3 波重裝幻影與初代百夫長投影）。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "clear"
   ],
   "chapter": [
    4,
    4
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士中階突破勳章（永久解鎖熟練度上限階梯）",
    "kind": "mastery",
    "n": null
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "warrior",
  "seq": 7,
  "rewardRaw": "戰士中階突破勳章（永久解鎖熟練度上限階梯）、高階強化石 ×15。",
  "source": "w1_part2_class_arc_c01_c08.md:113"
 },
 {
  "id": "warrior_c08",
  "kind": "classSide",
  "level": 48,
  "chapter": null,
  "title": "專屬支線 C：《失傳重刃圖紙》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.48｜專屬支線 C：《失傳重刃圖紙》",
  "name": "失傳重刃圖紙",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「前面第五層的怪物爪子硬得離譜，普通鐵匠打的長劍砍不了幾場就捲刃。」"
   },
   {
    "speaker": "老布朗",
    "text": "「聽說廢棄兵工廠裡還埋著幾塊古鍛鋼。把它們挖出來，讓鐵匠照著第一守備軍的舊圖紙給你重打一批襯手的裝備零件。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 收集 3 塊「古鍛鋼殘片」交回主城鐵匠與老布朗。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "古鍛鋼殘片"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士專屬傳說部位自選素材箱 ×1",
    "kind": "lootBox",
    "n": 1
   },
   {
    "raw": "金幣袋（大）×2",
    "kind": "gold",
    "n": 2
   }
  ],
  "classId": "warrior",
  "seq": 8,
  "rewardRaw": "戰士專屬傳說部位自選素材箱 ×1、金幣袋（大）×2。",
  "source": "w1_part2_class_arc_c01_c08.md:127"
 },
 {
  "id": "ranger_c01",
  "kind": "classMain",
  "level": 8,
  "chapter": null,
  "title": "覺醒主線 1：《兜帽下的第一課》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.8｜覺醒主線 1：《兜帽下的第一課》",
  "name": "兜帽下的第一課",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「歡迎加入活得最久的那群人，{playerName}。先把臉藏進兜帽裡——在深淵裡，高調的傢伙通常活不過第二章。」"
   },
   {
    "speaker": "旁白",
    "text": "凱菈指尖翻轉著一枚刻有貓頭鷹羽毛的暗銀幣，輕輕彈進你的手心。"
   },
   {
    "speaker": "凱菈",
    "text": "「這是邊境情報網的通行印。去外圍清掉十五隻腐化魔物，讓我看看你這位異界來客的眼力與身法，配不配得上這張弓。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [評估] 這位導師很務實。風箏打法確實比硬扛省藥水多了。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "裝備遊俠入門弓／刃，於 Ch.1 遠程無傷或快速擊殺 15 隻魔物。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "equip"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "暗木獵弓（遊俠入門）",
    "kind": "startWeapon",
    "n": null
   },
   {
    "raw": "基礎遊俠技能點（累計補發）",
    "kind": "skillPoints",
    "n": null
   },
   {
    "raw": "強化石 ×5",
    "kind": "dust",
    "n": 5
   }
  ],
  "classId": "ranger",
  "seq": 1,
  "rewardRaw": "暗木獵弓（遊俠入門）、基礎遊俠技能點（累計補發）、強化石 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:141"
 },
 {
  "id": "ranger_c02",
  "kind": "classSide",
  "level": 12,
  "chapter": null,
  "title": "專屬支線 A：《無聲點名委託》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.12｜專屬支線 A：《無聲點名委託》",
  "name": "無聲點名委託",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「剛接到線報，有三隻會噴腐化毒刺的精英獵手躲在補給線旁，已經放倒了兩隊商旅。」"
   },
   {
    "speaker": "凱菈",
    "text": "「戰士跑過去追不上它們，法師吟唱太慢會先被射成刺蝟——這種活，天生就歸我們遊俠處理。」"
   }
  ],
  "choices": [],
  "objective": "擊殺 Ch.1 遠程／迅捷型精英怪 3 隻。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠熟練度 +20",
    "kind": "mastery",
    "n": 20
   },
   {
    "raw": "中階治療藥水 ×10",
    "kind": "potion",
    "n": 10
   },
   {
    "raw": "精密箭矢箱 ×4",
    "kind": "questItem",
    "n": 4
   }
  ],
  "classId": "ranger",
  "seq": 2,
  "rewardRaw": "遊俠熟練度 +20、中階治療藥水 ×10、精密箭矢箱 ×4。",
  "source": "w1_part2_class_arc_c01_c08.md:157"
 },
 {
  "id": "ranger_c03",
  "kind": "classMain",
  "level": 18,
  "chapter": null,
  "title": "覺醒主線 2：《灰霧裡的暗號標記》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.18｜覺醒主線 2：《灰霧裡的暗號標記》",
  "name": "灰霧裡的暗號標記",
  "lines": [
   {
    "speaker": "旁白",
    "text": "你在第二層的石柱陰影處發現了凱菈教過的羽毛暗號——但原本代表「安全通路」的刻痕，卻被人刻意補上了一道反轉斜線。"
   },
   {
    "speaker": "凱菈",
    "text": "「有人在竄改我們的暗哨記號，把新人引進魔物巢穴。能讀懂這套暗號的，只能是情報網內部的人，或是……學會模仿人類痕跡的高階異變種。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [軌跡比對] 刻痕邊緣殘留微弱金屬粉塵，手法太工整了，不像野獸抓的。你背後有人在盯梢。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2 找出 3 處被塗改的「獵場暗哨標記」並擊殺埋伏魔物。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    2,
    2
   ],
   "items": [
    "獵場暗哨標記"
   ],
   "compound": true
  },
  "rewards": [],
  "classId": "ranger",
  "seq": 3,
  "rewardRaw": null,
  "source": "w1_part2_class_arc_c01_c08.md:169"
 },
 {
  "id": "ranger_c04",
  "kind": "classMain",
  "level": 24,
  "chapter": null,
  "title": "覺醒主線 3：《城鎮裡的偽裝者》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.24｜覺醒主線 3：《城鎮裡的偽裝者》",
  "name": "城鎮裡的偽裝者",
  "lines": [
   {
    "speaker": "偽裝刺客・無面者",
    "text": "「你的反應比情報裡快了半秒……異界來的變數，果然不能照原住民的習慣去算。」"
   },
   {
    "speaker": "旁白",
    "text": "對方臉上的普通商人面孔像融化的蠟般剝落，露出一張沒有五官的蒼白面具，雙手瞬間彈出淬毒短刃。"
   },
   {
    "speaker": "凱菈",
    "text": "「抓到你了，老鼠！{playerName}，別讓它縮回霧裡，這傢伙手裡握著第三層走私通道的密鑰！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2–3 追蹤並擊敗冒充斥候的深淵擬態刺客（任務精英）。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill"
   ],
   "chapter": [
    2,
    3
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "暗哨密鑰（可換高階強化石 ×10）",
    "kind": "dust",
    "n": 10
   },
   {
    "raw": "遊俠熟練度 +35",
    "kind": "mastery",
    "n": 35
   }
  ],
  "classId": "ranger",
  "seq": 4,
  "rewardRaw": "暗哨密鑰（可換高階強化石 ×10）、遊俠熟練度 +35。",
  "source": "w1_part2_class_arc_c01_c08.md:187"
 },
 {
  "id": "ranger_c05",
  "kind": "classSide",
  "level": 30,
  "chapter": null,
  "title": "專屬支線 B：《毒霧源頭清剿》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.30｜專屬支線 B：《毒霧源頭清剿》",
  "name": "毒霧源頭清剿",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「第三層西側的毒霧越來越濃，連我們的老手都沒辦法在那裡待超過五分鐘。」"
   },
   {
    "speaker": "凱菈",
    "text": "「我標出了毒囊母體的座標。用最快的速度遠程點掉它，別給它拖時間召小怪的機會。」"
   }
  ],
  "choices": [],
  "objective": "在 Ch.3 限時擊破 1 隻腐化毒囊母體與周圍 10 隻幼蟲。",
  "objectiveInfo": {
   "tags": [
    "timed"
   ],
   "chapter": [
    3,
    3
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "專屬稱號「清霧之矢」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "鍛造保護石 ×2",
    "kind": "protectStones",
    "n": 2
   },
   {
    "raw": "抗毒靈藥 ×5",
    "kind": "potion",
    "n": 5
   }
  ],
  "classId": "ranger",
  "seq": 5,
  "rewardRaw": "專屬稱號「清霧之矢」、鍛造保護石 ×2、抗毒靈藥 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:201"
 },
 {
  "id": "ranger_c06",
  "kind": "classMain",
  "level": 36,
  "chapter": null,
  "title": "覺醒主線 4：《空座獵殺名單》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.36｜覺醒主線 4：《空座獵殺名單》",
  "name": "空座獵殺名單",
  "lines": [
   {
    "speaker": "旁白",
    "text": "展開截獲的羊皮卷，上面密密麻麻列著數十個陌生名字，其中大半都已經被紅筆劃掉——而最底端赫然寫著一行墨跡未乾的字：`異界無名者（持有碎片：{systemName}）`。"
   },
   {
    "speaker": "凱菈",
    "text": "「……看來我們惹上大麻煩了。有人正在整個深淵裡獵殺所有接觸過『空座碎片』的宿主，想把外溢的力量重新收回去。」"
   },
   {
    "speaker": "主角內心",
    "text": "在地球時最多擔心考績，到了這裡直接上了暗殺名單頭條。你冷笑一聲，把羊皮卷折好塞進口袋——既然對方先動手，那誰是獵物還不一定。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.4 截獲暗影信使並取得「加密狩獵名冊」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    4,
    4
   ],
   "items": [
    "加密狩獵名冊"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "遊俠熟練度 +45",
    "kind": "mastery",
    "n": 45
   },
   {
    "raw": "暗哨加密徽章 ×5",
    "kind": "questItem",
    "n": 5
   }
  ],
  "classId": "ranger",
  "seq": 6,
  "rewardRaw": "遊俠熟練度 +45、暗哨加密徽章 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:213"
 },
 {
  "id": "ranger_c07",
  "kind": "classMain",
  "level": 40,
  "chapter": null,
  "title": "覺醒主線 5：《無影獵場・極速試煉》*(預留二轉接點)*",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.40｜覺醒主線 5：《無影獵場・極速試煉》*(預留二轉接點)*",
  "name": "無影獵場・極速試煉",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「既然上了黑名單，你就不可能永遠躲在城牆後面。四十級這道檻，是所有頂尖獵手決定生死的試金石。」"
   },
   {
    "speaker": "凱菈",
    "text": "「進獵場吧。如果連我們情報網留下的幻影狙擊都躲不開，碰到真正的碎片獵手你會死得很難看。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [進階接點偵測] 宿主已達 Lv.40 突破門檻（二轉權限將於下一紀元開放）。先用速度讓這群幻影閉嘴！",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "通過 Ch.4 遊俠暗影獵場（閃避陷阱並於時限內擊殺 3 名幻影狙擊手）。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    4,
    4
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "遊俠中階突破勳章",
    "kind": "medal",
    "n": null
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "ranger",
  "seq": 7,
  "rewardRaw": "遊俠中階突破勳章、高階強化石 ×15。",
  "source": "w1_part2_class_arc_c01_c08.md:227"
 },
 {
  "id": "ranger_c08",
  "kind": "classSide",
  "level": 48,
  "chapter": null,
  "title": "專屬支線 C：《風語弓弦線索》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.48｜專屬支線 C：《風語弓弦線索》",
  "name": "風語弓弦線索",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「進入第五層後，你手裡這張弓的射程跟穿透力都快到極限了。」"
   },
   {
    "speaker": "凱菈",
    "text": "「高崖上的飛翼魔物身上有極佳的弓弦素材。弄三條回來，我請情報網的老師傅幫你換一套真正能穿透重甲的傢伙。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 狩獵高階飛翼魔物，收集 3 條「雷鳴筋腱」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "雷鳴筋腱"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "遊俠專屬傳說部位自選素材箱 ×1",
    "kind": "lootBox",
    "n": 1
   },
   {
    "raw": "金幣袋（大）×2",
    "kind": "gold",
    "n": 2
   }
  ],
  "classId": "ranger",
  "seq": 8,
  "rewardRaw": "遊俠專屬傳說部位自選素材箱 ×1、金幣袋（大）×2。",
  "source": "w1_part2_class_arc_c01_c08.md:241"
 },
 {
  "id": "mage_c01",
  "kind": "classMain",
  "level": 8,
  "chapter": null,
  "title": "覺醒主線 1：《失控公式的接管》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.8｜覺醒主線 1：《失控公式的接管》",
  "name": "失控公式的接管",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「真是荒謬的景象……你的血管裡連一滴原生魔力都沒有，卻靠著體內那枚 `{systemName}` 強行接管了冰霜與星火。」"
   },
   {
    "speaker": "旁白",
    "text": "塞拉斯推了推裂開一角的單片鏡，把一件繡著暗藍符文的寬大兜帽袍丟到你懷裡。"
   },
   {
    "speaker": "塞拉斯",
    "text": "「把臉遮起來，{playerName}。星錨議會那群老頑固要是知道有個外來者能像改寫帳本一樣改寫咒文，明天就會把你綁上解剖台。先去外面測試十五個活體樣本，讓我記錄你的魔力溢出係數。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [備註] 這老頭嘴巴很毒，但他的符文理論確實比街邊神棍靠譜得多。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "裝備法師入門法杖，使用法師技能於 Ch.1 擊殺 15 隻魔物。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "skillUse",
    "equip"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "冰晶枯木杖（法師入門）",
    "kind": "startWeapon",
    "n": null
   },
   {
    "raw": "基礎法師技能點（累計補發）",
    "kind": "skillPoints",
    "n": null
   },
   {
    "raw": "強化石 ×5",
    "kind": "dust",
    "n": 5
   }
  ],
  "classId": "mage",
  "seq": 1,
  "rewardRaw": "冰晶枯木杖（法師入門）、基礎法師技能點（累計補發）、強化石 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:255"
 },
 {
  "id": "mage_c02",
  "kind": "classSide",
  "level": 12,
  "chapter": null,
  "title": "專屬支線 A：《魔力溢出實測》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.12｜專屬支線 A：《魔力溢出實測》",
  "name": "魔力溢出實測",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「對普通野獸丟冰錐誰都會。去城外找三頭天生帶魔力護殼的精英怪，試著用你的異界思維把元素連鎖疊起來。」"
   },
   {
    "speaker": "主角內心",
    "text": "你把法術冷卻與元素反應在腦中當成程式迴圈排了一遍——只要節奏對了，這群怪物的抗性盾根本撐不住三輪轟炸。"
   }
  ],
  "choices": [],
  "objective": "以元素法術擊殺 Ch.1 魔抗／元素型精英怪 3 隻。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill"
   ],
   "chapter": [
    1,
    1
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師熟練度 +20",
    "kind": "mastery",
    "n": 20
   },
   {
    "raw": "中階魔力藥水 ×10",
    "kind": "potion",
    "n": 10
   },
   {
    "raw": "冰藍魔晶碎屑 ×4",
    "kind": "questItem",
    "n": 4
   }
  ],
  "classId": "mage",
  "seq": 2,
  "rewardRaw": "法師熟練度 +20、中階魔力藥水 ×10、冰藍魔晶碎屑 ×4。",
  "source": "w1_part2_class_arc_c01_c08.md:271"
 },
 {
  "id": "mage_c03",
  "kind": "classMain",
  "level": 18,
  "chapter": null,
  "title": "覺醒主線 2：《封存的星錨手稿》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.18｜覺醒主線 2：《封存的星錨手稿》",
  "name": "封存的星錨手稿",
  "lines": [
   {
    "speaker": "旁白",
    "text": "廢棄高塔頂層堆滿燒焦的羊皮紙，唯有壓在星盤下的那份手稿因為封著冰霜蠟印而倖免於難。"
   },
   {
    "speaker": "塞拉斯",
    "text": "「……這是議會百年前下令銷毀的觀測報告！上面寫著：深淵十層的星錨根本不是自然生成的奇觀，而是為了鎖住『初代空座王』所架設的巨型牢籠。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [權限警示] 偵測到高機密文檔。補充說明：這座牢籠現在漏水漏得很嚴重，而我就是漏出來的那一部分。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2 廢棄法師塔取得「封蠟星錨手稿」×1。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    2,
    2
   ],
   "items": [
    "封蠟星錨手稿"
   ],
   "compound": false
  },
  "rewards": [],
  "classId": "mage",
  "seq": 3,
  "rewardRaw": null,
  "source": "w1_part2_class_arc_c01_c08.md:283"
 },
 {
  "id": "mage_c04",
  "kind": "classMain",
  "level": 24,
  "chapter": null,
  "title": "覺醒主線 3：《議會的清道夫》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.24｜覺醒主線 3：《議會的清道夫》",
  "name": "議會的清道夫",
  "lines": [
   {
    "speaker": "異端審判官・維克多",
    "text": "「塞拉斯那個流亡者果然還沒死心，甚至找來了一個沾滿空座污染的異界異端！」"
   },
   {
    "speaker": "旁白",
    "text": "審判官舉起銀白法杖，周圍空氣瞬間凝結出數十道鎖鏈狀的禁魔符文。"
   },
   {
    "speaker": "塞拉斯",
    "text": "「別被他的禁魔陣唬住了，{playerName}！那套舊咒文防的是原生魔力，根本鎖不住你身上的異界系統——正面轟碎他的法杖！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.2–3 擊敗前來滅口的「星錨異端審判官」（任務精英）。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill"
   ],
   "chapter": [
    2,
    3
   ],
   "items": [
    "星錨異端審判官"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "審判官的破損魔核（可換高階強化石 ×10）",
    "kind": "dust",
    "n": 10
   },
   {
    "raw": "法師熟練度 +35",
    "kind": "mastery",
    "n": 35
   }
  ],
  "classId": "mage",
  "seq": 4,
  "rewardRaw": "審判官的破損魔核（可換高階強化石 ×10）、法師熟練度 +35。",
  "source": "w1_part2_class_arc_c01_c08.md:301"
 },
 {
  "id": "mage_c05",
  "kind": "classSide",
  "level": 30,
  "chapter": null,
  "title": "專屬支線 B：《失控元素節點》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.30｜專屬支線 B：《失控元素節點》",
  "name": "失控元素節點",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「第三層的地脈魔力正在劇烈沸騰，再不管它，整條通往中層的傳送節點都會被炸成碎片。」"
   },
   {
    "speaker": "塞拉斯",
    "text": "「去把那團暴走的元素魔像拆掉，順便把核心收回來——那可是現成的高純度強化觸媒。」"
   }
  ],
  "choices": [],
  "objective": "在 Ch.3 穩定 1 處暴走的元素裂口（擊敗湧出的 2 波元素傀儡與核心魔像）。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "clear"
   ],
   "chapter": [
    3,
    3
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "專屬稱號「裂口調律者」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "鍛造保護石 ×2",
    "kind": "protectStones",
    "n": 2
   },
   {
    "raw": "高純魔力原石 ×4",
    "kind": "questItem",
    "n": 4
   }
  ],
  "classId": "mage",
  "seq": 5,
  "rewardRaw": "專屬稱號「裂口調律者」、鍛造保護石 ×2、高純魔力原石 ×4。",
  "source": "w1_part2_class_arc_c01_c08.md:315"
 },
 {
  "id": "mage_c06",
  "kind": "classMain",
  "level": 36,
  "chapter": null,
  "title": "覺醒主線 4：《空座碎片的底層代碼》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.36｜覺醒主線 4：《空座碎片的底層代碼》",
  "name": "空座碎片的底層代碼",
  "lines": [
   {
    "speaker": "旁白",
    "text": "當你將法杖輕觸佈滿裂痕的古代星盤，星盤投射出的不是星座，而是一連串你異常熟悉的結構——數值、倍率、冷卻時間、規則例外。"
   },
   {
    "speaker": "塞拉斯",
    "text": "「不可思議……初代空座王在封印合攏前，把世界運作的底層法則切碎成了三十道獨立的權柄碎片。議會怕得要死，所以把所有接觸到碎片的人都標記為災厄。」"
   },
   {
    "speaker": "主角內心",
    "text": "原來整個深淵的魔法與戰鬥系統，本質上就是一套搖搖欲墜的底層架構；而你拿到的 `{systemName}`，正是三十把能撬動這套架構的後門鑰匙之一。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.4 古代圖書館殘骸解讀「第一紀元星盤」。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    4,
    4
   ],
   "items": [
    "第一紀元星盤"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師熟練度 +45",
    "kind": "mastery",
    "n": 45
   },
   {
    "raw": "星錨觀測殘片 ×5",
    "kind": "questItem",
    "n": 5
   }
  ],
  "classId": "mage",
  "seq": 6,
  "rewardRaw": "法師熟練度 +45、星錨觀測殘片 ×5。",
  "source": "w1_part2_class_arc_c01_c08.md:327"
 },
 {
  "id": "mage_c07",
  "kind": "classMain",
  "level": 40,
  "chapter": null,
  "title": "覺醒主線 5：《星錨議會・魔導考驗》*(預留二轉接點)*",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.40｜覺醒主線 5：《星錨議會・魔導考驗》*(預留二轉接點)*",
  "name": "星錨議會・魔導考驗",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「既然已經看穿了世界的底層邏輯，普通的初階法術只會拖累你。這座迴廊封存著議會成立前的古代魔導試煉。」"
   },
   {
    "speaker": "塞拉斯",
    "text": "「用你自己的方式把裡面那群自以為是的投影轟成灰。過了這關，你才有資格觸碰更深層的法則改寫。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [進階接點偵測] 宿主已達 Lv.40 突破門檻（二轉權限將於下一紀元開放）。去給古代法師們上一堂現代效率課吧！",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "通過 Ch.4 禁忌魔導迴廊（擊敗 3 具高魔抗星盤守衛與大法師投影）。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    4,
    4
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師中階突破勳章",
    "kind": "medal",
    "n": null
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "mage",
  "seq": 7,
  "rewardRaw": "法師中階突破勳章、高階強化石 ×15。",
  "source": "w1_part2_class_arc_c01_c08.md:341"
 },
 {
  "id": "mage_c08",
  "kind": "classSide",
  "level": 48,
  "chapter": null,
  "title": "專屬支線 C：《古星晶杖心線索》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.48｜專屬支線 C：《古星晶杖心線索》",
  "name": "古星晶杖心線索",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「第五層的魔力干擾太重，你手裡這根入門法杖已經開始出現裂紋了。」"
   },
   {
    "speaker": "塞拉斯",
    "text": "「去深層礦脈打三枚無瑕星晶核回來，我替你重新校準法杖導流——免得下一次你放大招時，法杖先在自己手裡炸開。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 擊敗深淵結晶魔像，收集 3 枚「無瑕星晶核」。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "collectItem"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "無瑕星晶核"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "法師專屬傳說部位自選素材箱 ×1",
    "kind": "lootBox",
    "n": 1
   },
   {
    "raw": "金幣袋（大）×2",
    "kind": "gold",
    "n": 2
   }
  ],
  "classId": "mage",
  "seq": 8,
  "rewardRaw": "法師專屬傳說部位自選素材箱 ×1、金幣袋（大）×2。",
  "source": "w1_part2_class_arc_c01_c08.md:355"
 },
 {
  "id": "warrior_c09",
  "kind": "classMain",
  "level": 55,
  "chapter": null,
  "title": "覺醒主線 6：《背叛者的重劍》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.55｜覺醒主線 6：《背叛者的重劍》",
  "name": "背叛者的重劍",
  "lines": [
   {
    "speaker": "鐵面霍克",
    "text": "「你身上那股硬撐到底的臭味，跟老布朗一模一樣。只不過你多了塊來自空座王的異常碎片。」"
   },
   {
    "speaker": "旁白",
    "text": "霍克單手拖著兩公尺長的鋸齒巨劍，每走一步都在黑曜石地面犁出火星。"
   },
   {
    "speaker": "鐵面霍克",
    "text": "「當年我們守了一百天，換來的只有王都的封城令。既然這座深淵註定崩塌，我就替它提前清場！」"
   },
   {
    "speaker": "主角內心",
    "text": "你握緊長劍迎了上去。你來自沒有魔法與王座的現代地球，但你比誰都清楚：把絕望轉嫁給無辜者的傢伙，根本沒資格談背叛。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 擊敗前第一守備軍指揮官「鐵面霍克」（職業宿敵 Boss）。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "鐵面霍克"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "霍克的斷裂指揮印",
    "kind": "questItem",
    "n": null
   },
   {
    "raw": "戰士熟練度 +60",
    "kind": "mastery",
    "n": 60
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "warrior",
  "seq": 9,
  "rewardRaw": "霍克的斷裂指揮印、戰士熟練度 +60、高階強化石 ×15。",
  "source": "w2_part1_class_c09_c15_and_cross.md:10"
 },
 {
  "id": "warrior_c10",
  "kind": "classMain",
  "level": 62,
  "chapter": null,
  "title": "覺醒主線 7：《第七層的無名碑林》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.62｜覺醒主線 7：《第七層的無名碑林》",
  "name": "第七層的無名碑林",
  "lines": [
   {
    "speaker": "旁白",
    "text": "第七層的灰燼之下整齊排列著數百把插在地上的斷劍。每一把劍柄上都刻著戰士才能看懂的軍團番號。"
   },
   {
    "speaker": "老布朗",
    "text": "「原來第一守備軍的最後一戰，不是輸在魔物手裡，而是輸在『封印核心』第一次崩解的衝擊波下。他們連逃跑的機會都沒有。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [頻率共鳴] 這些斷劍仍殘留著微弱的抗腐化磁場。看來原住民的意志比數據模型估算的頑強得多。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7 禁區遺跡解讀 3 座「初代守軍陣亡碑」。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    7,
    7
   ],
   "items": [
    "初代守軍陣亡碑"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士熟練度 +65",
    "kind": "mastery",
    "n": 65
   },
   {
    "raw": "古戰場鍛魂碎屑 ×6",
    "kind": "questItem",
    "n": 6
   }
  ],
  "classId": "warrior",
  "seq": 10,
  "rewardRaw": "戰士熟練度 +65、古戰場鍛魂碎屑 ×6。",
  "source": "w2_part1_class_c09_c15_and_cross.md:26"
 },
 {
  "id": "warrior_c11",
  "kind": "classSide",
  "level": 68,
  "chapter": null,
  "title": "專屬支線 D：《百斬不退試煉》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.68｜專屬支線 D：《百斬不退試煉》",
  "name": "百斬不退試煉",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「前面第八層的怪物不會跟你講單挑，它們會像海浪一樣壓過來。」"
   },
   {
    "speaker": "老布朗",
    "text": "「去禁區前線扛住六十隻魔物的圍攻，別退一步。讓我親眼看看你這套 `{systemName}` 配上重甲，極限究竟在哪裡！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7–8 在單場高壓波次中無死亡擊殺 60 隻重裝魔物。",
  "objectiveInfo": {
   "tags": [
    "kill",
    "noDeath",
    "clear"
   ],
   "chapter": [
    7,
    8
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士高階熟練度點數 +80",
    "kind": "mastery",
    "n": 80
   },
   {
    "raw": "神鑄保護石 ×3",
    "kind": "protectStones",
    "n": 3
   }
  ],
  "classId": "warrior",
  "seq": 11,
  "rewardRaw": "戰士高階熟練度點數 +80、神鑄保護石 ×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:40"
 },
 {
  "id": "warrior_c12",
  "kind": "classMain",
  "level": 75,
  "chapter": null,
  "title": "覺醒主線 8：《第一席位繼任》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.75｜覺醒主線 8：《第一席位繼任》",
  "name": "第一席位繼任",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「……你真的把它帶回來了。拿著吧，{playerName}。從今天起，『第一守備軍』的旗幟不再是我這老頭的執念，而是你的戰旗。」"
   },
   {
    "speaker": "旁白",
    "text": "暗金色的軍團徽記烙印在你的胸甲中央，即使未來歷經輪迴，這份刻進肌肉記憶的戰鬥本能也不會消散。"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [永久印記登錄] 戰士職業巔峰熟練度解鎖，全職共鳴里程碑進度 +1。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "擊敗 Ch.8 守門重裝錨守，取回「斷劍軍團紋章」。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    8,
    8
   ],
   "items": [
    "斷劍軍團紋章"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "稱號「斷劍繼承者」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "永久戰士熟練度印記",
    "kind": "mastery",
    "n": null
   },
   {
    "raw": "傳說強化石 ×20",
    "kind": "dust",
    "n": 20
   }
  ],
  "classId": "warrior",
  "seq": 12,
  "rewardRaw": "稱號「斷劍繼承者」、永久戰士熟練度印記、傳說強化石 ×20。",
  "source": "w2_part1_class_c09_c15_and_cross.md:52"
 },
 {
  "id": "warrior_c13",
  "kind": "classMain",
  "level": 82,
  "chapter": null,
  "title": "覺醒主線 9：《第九層破陣前哨》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.82｜覺醒主線 9：《第九層破陣前哨》",
  "name": "第九層破陣前哨",
  "lines": [
   {
    "speaker": "主城守備隊長",
    "text": "「我們聽說有人扛著斷劍旗殺進了第九層……原來是真的！異界來的戰士，前方的裂縫風暴就靠你幫我們撕開缺口了！」"
   },
   {
    "speaker": "主角內心",
    "text": "身後不再是孤身一人。你舉劍指向風暴中心，準備替所有還活著的人劈出一條直通王座的路。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9 清理 3 處封印裂縫守衛並掩護主城先遣隊建立補給點。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    9,
    9
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "戰士熟練度 +90",
    "kind": "mastery",
    "n": 90
   },
   {
    "raw": "終局生命秘藥 ×10",
    "kind": "potion",
    "n": 10
   }
  ],
  "classId": "warrior",
  "seq": 13,
  "rewardRaw": "戰士熟練度 +90、終局生命秘藥 ×10。",
  "source": "w2_part1_class_c09_c15_and_cross.md:66"
 },
 {
  "id": "warrior_c14",
  "kind": "classSide",
  "level": 90,
  "chapter": null,
  "title": "專屬支線 E：《破界鋼心收集》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.90｜專屬支線 E：《破界鋼心收集》",
  "name": "破界鋼心收集",
  "lines": [
   {
    "speaker": "老布朗",
    "text": "「第十層那位空座王的封印核心，連普通傳說武器都可能砍出缺口。去弄五枚黑曜鋼心回來，老夫這輩子最後一次替人開鋒！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9–10 收集 5 枚「終焉黑曜鋼心」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    9,
    10
   ],
   "items": [
    "終焉黑曜鋼心"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士終局精煉核心 ×1",
    "kind": "questItem",
    "n": 1
   },
   {
    "raw": "金幣袋（特大）×3",
    "kind": "gold",
    "n": 3
   }
  ],
  "classId": "warrior",
  "seq": 14,
  "rewardRaw": "戰士終局精煉核心 ×1、金幣袋（特大）×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:78"
 },
 {
  "id": "warrior_c15",
  "kind": "classMain",
  "level": 98,
  "chapter": null,
  "title": "覺醒主線 10：《凡人之軀的終局見證》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.98｜覺醒主線 10：《凡人之軀的終局見證》",
  "name": "凡人之軀的終局見證",
  "lines": [
   {
    "speaker": "旁白",
    "text": "站在空蕩的初代王座之前，你身上佈滿裂痕的重甲與那柄斬過無數魔物的長劍，成了這座崩壞世界裡最真實的座標。"
   },
   {
    "speaker": "老布朗",
    "text": "「不管這場穿越是誰設的局，你用戰士的脊樑撐住了這十層深淵。去吧，{playerName}——讓王座記住你的名字。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [史詩登錄完成] 戰士職業線《前線斷劍誓約》100% 達成。已寫入永久輪迴檔案。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "以戰士身分完成 Ch.10 終焉星座核心決戰見證。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    10,
    10
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "戰士終局史詩稱號「深淵鐵壁」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "魂晶 ×500",
    "kind": "crystals",
    "n": 500
   }
  ],
  "classId": "warrior",
  "seq": 15,
  "rewardRaw": "戰士終局史詩稱號「深淵鐵壁」、魂晶 ×500。",
  "source": "w2_part1_class_c09_c15_and_cross.md:88"
 },
 {
  "id": "ranger_c09",
  "kind": "classMain",
  "level": 55,
  "chapter": null,
  "title": "覺醒主線 6：《碎片獵手的首領》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.55｜覺醒主線 6：《碎片獵手的首領》",
  "name": "碎片獵手的首領",
  "lines": [
   {
    "speaker": "影鴉・雷恩",
    "text": "「躲在兜帽底下就能逃過我的箭？凡是帶走空座碎片的宿主，最終都會變成下一個失控的災厄——我只是在替世界止血。」"
   },
   {
    "speaker": "凱菈",
    "text": "「別聽他狡辯，{playerName}！這傢伙收的根本不是清理費，他想把三十塊碎片全搶去獻給中層的邪教！」"
   },
   {
    "speaker": "旁白",
    "text": "箭矢在空中交錯炸出火花。你壓低呼吸，鎖死他換氣時僅僅半秒的身位硬直。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 擊敗暗殺名單幕後主使「影鴉・雷恩」（職業宿敵 Boss）。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "影鴉・雷恩"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "影鴉的暗銀箭囊",
    "kind": "questItem",
    "n": null
   },
   {
    "raw": "遊俠熟練度 +60",
    "kind": "mastery",
    "n": 60
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "ranger",
  "seq": 9,
  "rewardRaw": "影鴉的暗銀箭囊、遊俠熟練度 +60、高階強化石 ×15。",
  "source": "w2_part1_class_c09_c15_and_cross.md:104"
 },
 {
  "id": "ranger_c10",
  "kind": "classMain",
  "level": 62,
  "chapter": null,
  "title": "覺醒主線 7：《第七層的幽靈暗哨》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.62｜覺醒主線 7：《第七層的幽靈暗哨》",
  "name": "第七層的幽靈暗哨",
  "lines": [
   {
    "speaker": "旁白",
    "text": "訊號塔亮起的剎那，第七層整片迷霧區域的魔物巡邏路線竟像雷達圖一樣投射進你的視野。"
   },
   {
    "speaker": "凱菈",
    "text": "「這套暗哨網在三百年前就斷訊了。原來當年的遊俠前輩早就標出了通往第十層的秘密小徑，只是一直沒人能活著走到這裡重啟它。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7 禁區修復 3 座失效的「古代斥候訊號塔」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    7,
    7
   ],
   "items": [
    "古代斥候訊號塔"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠熟練度 +65",
    "kind": "mastery",
    "n": 65
   },
   {
    "raw": "暗哨訊號核心 ×6",
    "kind": "questItem",
    "n": 6
   }
  ],
  "classId": "ranger",
  "seq": 10,
  "rewardRaw": "遊俠熟練度 +65、暗哨訊號核心 ×6。",
  "source": "w2_part1_class_c09_c15_and_cross.md:118"
 },
 {
  "id": "ranger_c11",
  "kind": "classSide",
  "level": 68,
  "chapter": null,
  "title": "專屬支線 D：《無影極限獵殺》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.68｜專屬支線 D：《無影極限獵殺》",
  "name": "無影極限獵殺",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「高層的怪物速度越來越鬼魅，反應慢半拍就會被包圍。去獵場跑一次極限清場，讓你的身法跟上 `{systemName}` 的節奏！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7–8 限時 120 秒內擊殺 50 隻高機動魔物與 3 隻精英。",
  "objectiveInfo": {
   "tags": [
    "elite",
    "kill",
    "timed"
   ],
   "chapter": [
    7,
    8
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠高階熟練度點數 +80",
    "kind": "mastery",
    "n": 80
   },
   {
    "raw": "神鑄保護石 ×3",
    "kind": "protectStones",
    "n": 3
   }
  ],
  "classId": "ranger",
  "seq": 11,
  "rewardRaw": "遊俠高階熟練度點數 +80、神鑄保護石 ×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:130"
 },
 {
  "id": "ranger_c12",
  "kind": "classMain",
  "level": 75,
  "chapter": null,
  "title": "覺醒主線 8：《十章無影之首》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.75｜覺醒主線 8：《十章無影之首》",
  "name": "十章無影之首",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「從今天起，整個邊境情報網的最高調度權歸你了，{playerName}。以後不管你轉生幾次、換什麼系統，只要戴上兜帽，這張網永遠替你留著後路。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [永久印記登錄] 遊俠職業巔峰熟練度解鎖，全職共鳴里程碑進度 +1。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "擊敗 Ch.8 巡弋暗影錨守，奪回「灰霧總長暗印」。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    8,
    8
   ],
   "items": [
    "灰霧總長暗印"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "稱號「無影獵首」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "永久遊俠熟練度印記",
    "kind": "mastery",
    "n": null
   },
   {
    "raw": "傳說強化石 ×20",
    "kind": "dust",
    "n": 20
   }
  ],
  "classId": "ranger",
  "seq": 12,
  "rewardRaw": "稱號「無影獵首」、永久遊俠熟練度印記、傳說強化石 ×20。",
  "source": "w2_part1_class_c09_c15_and_cross.md:140"
 },
 {
  "id": "ranger_c13",
  "kind": "classMain",
  "level": 82,
  "chapter": null,
  "title": "覺醒主線 9：《切斷裂隙補給線》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.82｜覺醒主線 9：《切斷裂隙補給線》",
  "name": "切斷裂隙補給線",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「正面攻城交給重裝部隊，我們的任務是在五百步外把裂縫的供能核心一顆一顆點爆。」"
   },
   {
    "speaker": "主角內心",
    "text": "風向、距離、冷卻讀秒在腦海裡瞬間對齊。你扣下弓弦，箭矢劃破第九層的紫黑電網。"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9 精準狙殺 5 隻負責輸送魔力的「虛空共鳴體」。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    9,
    9
   ],
   "items": [
    "虛空共鳴體"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠熟練度 +90",
    "kind": "mastery",
    "n": 90
   },
   {
    "raw": "終局迅捷秘藥 ×10",
    "kind": "potion",
    "n": 10
   }
  ],
  "classId": "ranger",
  "seq": 13,
  "rewardRaw": "遊俠熟練度 +90、終局迅捷秘藥 ×10。",
  "source": "w2_part1_class_c09_c15_and_cross.md:152"
 },
 {
  "id": "ranger_c14",
  "kind": "classSide",
  "level": 90,
  "chapter": null,
  "title": "專屬支線 E：《星塵箭鏃收集》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.90｜專屬支線 E：《星塵箭鏃收集》",
  "name": "星塵箭鏃收集",
  "lines": [
   {
    "speaker": "凱菈",
    "text": "「面對第十層的核心守護者，普通箭頭射上去只會彈開。去弄五份星塵回來，我幫你換成能貫穿王座結界的破界箭。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9–10 收集 5 份「凝固星塵箭材」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    9,
    10
   ],
   "items": [
    "凝固星塵箭材"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠終局精煉核心 ×1",
    "kind": "questItem",
    "n": 1
   },
   {
    "raw": "金幣袋（特大）×3",
    "kind": "gold",
    "n": 3
   }
  ],
  "classId": "ranger",
  "seq": 14,
  "rewardRaw": "遊俠終局精煉核心 ×1、金幣袋（特大）×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:164"
 },
 {
  "id": "ranger_c15",
  "kind": "classMain",
  "level": 98,
  "chapter": null,
  "title": "覺醒主線 10：《陰影之外的見證者》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.98｜覺醒主線 10：《陰影之外的見證者》",
  "name": "陰影之外的見證者",
  "lines": [
   {
    "speaker": "旁白",
    "text": "一直藏身在兜帽與陰影裡的你，終於在第十層耀眼的星光下緩緩放下了長弓。"
   },
   {
    "speaker": "凱菈",
    "text": "「誰想得到，最後揭開這座深淵最大秘密的，居然是個從頭到尾不想當英雄的異界獵人。幹得漂亮，搭檔。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [史詩登錄完成] 遊俠職業線《邊境獵場情報網》100% 達成。已寫入永久輪迴檔案。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "以遊俠身分完成 Ch.10 終焉星座核心決戰見證。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    10,
    10
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "遊俠終局史詩稱號「終焉暗矢」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "魂晶 ×500",
    "kind": "crystals",
    "n": 500
   }
  ],
  "classId": "ranger",
  "seq": 15,
  "rewardRaw": "遊俠終局史詩稱號「終焉暗矢」、魂晶 ×500。",
  "source": "w2_part1_class_c09_c15_and_cross.md:174"
 },
 {
  "id": "mage_c09",
  "kind": "classMain",
  "level": 55,
  "chapter": null,
  "title": "覺醒主線 6：《議會大執政官的審判》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.55｜覺醒主線 6：《議會大執政官的審判》",
  "name": "議會大執政官的審判",
  "lines": [
   {
    "speaker": "大賢者奧爾",
    "text": "「塞拉斯說得沒錯，你確實把神聖的咒文褻瀆成了冷冰冰的算式！異界人，把空座的碎片交出來，讓它回到議會的封存庫裡！」"
   },
   {
    "speaker": "塞拉斯",
    "text": "「別被他騙了！議會封存碎片不是為了保護世界，而是想壟斷改寫法則的權力——轟開他的星陣，{playerName}！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.5 擊敗星錨議會現任執政官「大賢者奧爾」（職業宿敵 Boss）。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    5,
    5
   ],
   "items": [
    "大賢者奧爾"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "奧爾的碎裂星盤",
    "kind": "questItem",
    "n": null
   },
   {
    "raw": "法師熟練度 +60",
    "kind": "mastery",
    "n": 60
   },
   {
    "raw": "高階強化石 ×15",
    "kind": "dust",
    "n": 15
   }
  ],
  "classId": "mage",
  "seq": 9,
  "rewardRaw": "奧爾的碎裂星盤、法師熟練度 +60、高階強化石 ×15。",
  "source": "w2_part1_class_c09_c15_and_cross.md:190"
 },
 {
  "id": "mage_c10",
  "kind": "classMain",
  "level": 62,
  "chapter": null,
  "title": "覺醒主線 7：《第七層的初代法典碑文》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.62｜覺醒主線 7：《第七層的初代法典碑文》",
  "name": "第七層的初代法典碑文",
  "lines": [
   {
    "speaker": "旁白",
    "text": "只有能同時讀懂古代魔導符文與系統數據的人，才能看懂碑文夾層裡藏著的真正留言：「……當封印撐不住第十紀元，就從無魔力的異界召喚空白容器，把三十道失控權柄分散重煉……」"
   },
   {
    "speaker": "塞拉斯",
    "text": "「天哪……原來你不是意外墜落的倒楣鬼，你是初代空座王早在幾百年前就寫進封印裡的『安全閥』！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7 禁區解讀 3 座「初代空座王手記石碑」。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    7,
    7
   ],
   "items": [
    "初代空座王手記石碑"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師熟練度 +65",
    "kind": "mastery",
    "n": 65
   },
   {
    "raw": "初代符文拓片 ×6",
    "kind": "questItem",
    "n": 6
   }
  ],
  "classId": "mage",
  "seq": 10,
  "rewardRaw": "法師熟練度 +65、初代符文拓片 ×6。",
  "source": "w2_part1_class_c09_c15_and_cross.md:202"
 },
 {
  "id": "mage_c11",
  "kind": "classSide",
  "level": 68,
  "chapter": null,
  "title": "專屬支線 D：《元素超載試煉》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.68｜專屬支線 D：《元素超載試煉》",
  "name": "元素超載試煉",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「知道了真相還不夠，你的算力跟魔力導流必須撐得住核心區的反噬。去把那群高魔抗的禁區魔像全融成灰，證明你扛得起這份權柄。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.7–8 使用法術連段於高壓環境下擊殺 60 隻高魔抗敵人。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    7,
    8
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師高階熟練度點數 +80",
    "kind": "mastery",
    "n": 80
   },
   {
    "raw": "神鑄保護石 ×3",
    "kind": "protectStones",
    "n": 3
   }
  ],
  "classId": "mage",
  "seq": 11,
  "rewardRaw": "法師高階熟練度點數 +80、神鑄保護石 ×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:214"
 },
 {
  "id": "mage_c12",
  "kind": "classMain",
  "level": 75,
  "chapter": null,
  "title": "覺醒主線 8：《星錨真理首席》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.75｜覺醒主線 8：《星錨真理首席》",
  "name": "星錨真理首席",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「我研究了一輩子，最後還是讓你這個半路出家的異界人看穿了底層真理。戴上這枚印戒吧——議會的舊時代結束了，現在由你定義新的法則。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [永久印記登錄] 法師職業巔峰熟練度解鎖，全職共鳴里程碑進度 +1。",
    "style": "system"
   }
  ],
  "choices": [],
  "objective": "擊敗 Ch.8 守門魔導錨守，取回「初代星錨印戒」。",
  "objectiveInfo": {
   "tags": [
    "boss",
    "kill"
   ],
   "chapter": [
    8,
    8
   ],
   "items": [
    "初代星錨印戒"
   ],
   "compound": true
  },
  "rewards": [
   {
    "raw": "稱號「真理重構者」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "永久法師熟練度印記",
    "kind": "mastery",
    "n": null
   },
   {
    "raw": "傳說強化石 ×20",
    "kind": "dust",
    "n": 20
   }
  ],
  "classId": "mage",
  "seq": 12,
  "rewardRaw": "稱號「真理重構者」、永久法師熟練度印記、傳說強化石 ×20。",
  "source": "w2_part1_class_c09_c15_and_cross.md:224"
 },
 {
  "id": "mage_c13",
  "kind": "classMain",
  "level": 82,
  "chapter": null,
  "title": "覺醒主線 9：《逆轉第九層魔力風暴》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.82｜覺醒主線 9：《逆轉第九層魔力風暴》",
  "name": "逆轉第九層魔力風暴",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「第九層的魔力亂流足以撕碎任何大法師，但你手裡的 `{systemName}` 本身就是同源碎片——反向對頻，把風暴變成開門的鑰匙！」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9 穩定 3 處瀕臨崩解的星錨節點並擊敗守衛。",
  "objectiveInfo": {
   "tags": [
    "kill"
   ],
   "chapter": [
    9,
    9
   ],
   "items": [],
   "compound": true
  },
  "rewards": [
   {
    "raw": "法師熟練度 +90",
    "kind": "mastery",
    "n": 90
   },
   {
    "raw": "終局魔力秘藥 ×10",
    "kind": "potion",
    "n": 10
   }
  ],
  "classId": "mage",
  "seq": 13,
  "rewardRaw": "法師熟練度 +90、終局魔力秘藥 ×10。",
  "source": "w2_part1_class_c09_c15_and_cross.md:236"
 },
 {
  "id": "mage_c14",
  "kind": "classSide",
  "level": 90,
  "chapter": null,
  "title": "專屬支線 E：《虛空晶核提純》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.90｜專屬支線 E：《虛空晶核提純》",
  "name": "虛空晶核提純",
  "lines": [
   {
    "speaker": "塞拉斯",
    "text": "「去第十層前，把法杖核心換成終焉晶核。面對真正的空座封印核心，任何一點導流延遲都會要了你的命。」"
   }
  ],
  "choices": [],
  "objective": "於 Ch.9–10 收集 5 枚「終焉純淨晶核」。",
  "objectiveInfo": {
   "tags": [
    "collectItem"
   ],
   "chapter": [
    9,
    10
   ],
   "items": [
    "終焉純淨晶核"
   ],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師終局精煉核心 ×1",
    "kind": "questItem",
    "n": 1
   },
   {
    "raw": "金幣袋（特大）×3",
    "kind": "gold",
    "n": 3
   }
  ],
  "classId": "mage",
  "seq": 14,
  "rewardRaw": "法師終局精煉核心 ×1、金幣袋（特大）×3。",
  "source": "w2_part1_class_c09_c15_and_cross.md:246"
 },
 {
  "id": "mage_c15",
  "kind": "classMain",
  "level": 98,
  "chapter": null,
  "title": "覺醒主線 10：《法則之外的觀測者》",
  "tier": null,
  "act": null,
  "rawHeader": "Lv.98｜覺醒主線 10：《法則之外的觀測者》",
  "name": "法則之外的觀測者",
  "lines": [
   {
    "speaker": "旁白",
    "text": "冰晶法杖輕點地面，第十層無數旋轉的符文環在你腳下安靜下來。曾經遙不可及的神明封印，如今在你眼中只是一道等待你親手按下確認鍵的終端指令。"
   },
   {
    "speaker": "塞拉斯",
    "text": "「去吧，{playerName}。替所有死在無知裡的學者看清楚，王座背後究竟還藏著什麼。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [史詩登錄完成] 法師職業線《禁忌星錨議會》100% 達成。已寫入永久輪迴檔案。",
    "style": "system"
   },
   {
    "speaker": "旁白",
    "text": "終焉星座的青色裂縫在你身後緩緩收束。第十層的風聲停歇，空蕩的王座底座浮現出一道旋轉的時空輪盤。"
   },
   {
    "speaker": "初代空座王殘響",
    "text": "「異界來的容器，你已將『{systemName}』與『{className}』淬鍊至極限。但單憑一枚碎片，仍不足以修補崩壞的十層深淵。」"
   },
   {
    "speaker": "系統・{systemName}",
    "text": ">>> [輪迴協議就緒] 你可以留在 Lv.100 繼續刷裝、解終局懸賞與衝刺排行榜；也可以啟動「重新穿越」，保留魂晶、階級、永久職業熟練度與系統圖鑑加成，換一枚全新系統與新職業再次降臨！",
    "style": "system"
   },
   {
    "speaker": "備註預留",
    "text": "*(第二期於此節點掛接 `dual_ending_choice`：吞噬所有碎片成王／親手擊碎系統終結輪迴)*"
   }
  ],
  "choices": [],
  "objective": "以法師身分完成 Ch.10 終焉星座核心決戰見證。",
  "objectiveInfo": {
   "tags": [],
   "chapter": [
    10,
    10
   ],
   "items": [],
   "compound": false
  },
  "rewards": [
   {
    "raw": "法師終局史詩稱號「空座解析者」",
    "kind": "title",
    "n": null
   },
   {
    "raw": "魂晶 ×500",
    "kind": "crystals",
    "n": 500
   }
  ],
  "classId": "mage",
  "seq": 15,
  "rewardRaw": "法師終局史詩稱號「空座解析者」、魂晶 ×500。",
  "source": "w2_part1_class_c09_c15_and_cross.md:256"
 }
];
