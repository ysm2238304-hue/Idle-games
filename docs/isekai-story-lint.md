# 穿越重構・Gemini 文案匯入檢查報告（自動產生）

產生者：`node tools/story/import_gemini.mjs`；來源：`docs/story-source/gemini-w1-w5/`。請勿手改，重跑即可更新。

## 1. 數量

| 項目 | 數量 |
|---|---|
| 序章 | 1 |
| 強制劇本 | 3 |
| 覺醒儀式 | 3 |
| 章節開頭承接 | 10 |
| 系統簡介 | 30 |
| 系統升階幕 | 240 |
| 職業任務（戰遊法） | 45 |
| 職業任務（第二期三職） | 45 |
| 交會事件 | 30 |
| 結局 | 2 |
| 對白句數 | 554 |

## 2. 結果：錯誤 0、警告 1

沒有錯誤。

### 警告
- 來源筆誤：necro_c13 與 paladin_c13 併寫於同一標題，但 necro_c13 已另有定義 → 此段只當作 paladin_c13


## 3. 系統對照與實作狀態

| 劇情 ID | 名稱 | 引擎 ID | 程式狀態 | 難度 |
|---|---|---|---|---|
| SYS-01 | 萬物詞條提取器 | — | 尚未實作 | M |
| SYS-02 | 百分百暴擊核心 | crit_core | 已完成 | — |
| SYS-03 | 逆向負數反轉 | — | 尚未實作 | M |
| SYS-04 | 強化保底儀 | enhance_guard | 已完成 | — |
| SYS-05 | 屬性等價置換儀 | stat_swap | 已完成 | — |
| SYS-06 | 幸運累積簽到機 | luck_stack | 已完成 | — |
| SYS-07 | 萬界黑市拍賣行 | — | 尚未實作 | L |
| SYS-08 | 點石成金煉成陣 | gold_forge | 已完成 | — |
| SYS-09 | 首殺遺物探測儀 | relic_probe | 已完成 | — |
| SYS-10 | 氣運偷竊之手 | luck_thief | 已完成 | — |
| SYS-11 | 限額亡靈爐 | undead_furnace | 已完成 | — |
| SYS-12 | 深淵契約獸欄 | — | 尚未實作 | L |
| SYS-13 | 英靈分身投影 | spirit_clone | 已完成 | — |
| SYS-14 | 自律砲台廠 | auto_turret | 已完成 | — |
| SYS-15 | NPC 羈絆援護令 | — | 尚未實作 | L |
| SYS-16 | 死亡回溯印記 | death_echo | 已完成 | — |
| SYS-17 | 離線加速鐘 | offline_clock | 已完成 | — |
| SYS-18 | 劇本預知與重骰 | script_preview | 尚未實作 | — |
| SYS-19 | 冷卻節拍器 | cooldown_rewind | 已完成 | — |
| SYS-20 | 命運骰子庫 | — | 尚未實作 | M |
| SYS-21 | 封頂吞噬進化胃 | — | 尚未實作 | M |
| SYS-22 | Boss 技能竊取錄 | — | 尚未實作 | L |
| SYS-23 | 殺敵淬鍊血刃 | blood_blade | 已完成 | — |
| SYS-24 | 鏡像雙重詠 | mirror_cast | 已完成 | — |
| SYS-25 | 經驗蓄能壓級鎖 | xp_bank | 已完成 | — |
| SYS-26 | 元素異常共振 | element_resonance | 已完成 | — |
| SYS-27 | 瀕死鎖血核 | last_stand_core | 已完成 | — |
| SYS-28 | 跨職技能借用盤 | — | 尚未實作 | L |
| SYS-29 | 混沌代價增幅器 | — | 尚未實作 | M |
| SYS-30 | 深淵管理員後門 | — | 尚未實作 | L |

## 4. 委託模板類型（`systemBounty.type`）

| 類型 | 系統 |
|---|---|
| `crit_hits` | SYS-02 |
| `boss_crit` | SYS-02 |
| `enhance_count` | SYS-04 |
| `enhance_level` | SYS-04 |
| `steal_count` | SYS-10 |
| `elite_steal` | SYS-10 |
| `minion_kills` | SYS-11 |
| `minion_uptime` | SYS-11 |
| `turret_damage` | SYS-14 |
| `turret_deploy` | SYS-14 |
| `revenge_kill` | SYS-16 |
| `survive_waves` | SYS-16 |
| `offline_claim` | SYS-17 |
| `fast_clear` | SYS-17 |
| `quest_choices` | SYS-18 |
| `rare_outcome` | SYS-18 |
| `echo_casts` | SYS-24 |
| `skill_kills` | SYS-24 |
| `shield_triggers` | SYS-27 |
| `low_hp_kills` | SYS-27 |
| `extract_affix` | SYS-01 |
| `graft_affix` | SYS-01 |
| `curse_equip` | SYS-03 |
| `curse_boss` | SYS-03 |
| `glass_kills` | SYS-05 |
| `fast_burst` | SYS-05 |
| `luck_stack` | SYS-06 |
| `legendary_drop` | SYS-06 |
| `soul_trade` | SYS-07 |
| `soul_collect` | SYS-07 |
| `auto_smelt` | SYS-08 |
| `gold_hoard` | SYS-08 |
| `boss_first_clear` | SYS-09 |
| `elite_scan` | SYS-09 |
| `pet_assists` | SYS-12 |
| `pet_boss` | SYS-12 |
| `clone_summon` | SYS-13 |
| `clone_kills` | SYS-13 |
| `ally_assist` | SYS-15 |
| `quest_bonds` | SYS-15 |
| `cdr_triggers` | SYS-19 |
| `skill_spam` | SYS-19 |
| `fate_dice` | SYS-20 |
| `fate_wins` | SYS-20 |
| `devour_gear` | SYS-21 |
| `devour_elite` | SYS-21 |
| `boss_skill_kills` | SYS-22 |
| `boss_collect` | SYS-22 |
| `blood_kills` | SYS-23 |
| `blood_elites` | SYS-23 |
| `xp_bank_release` | SYS-25 |
| `burst_boss` | SYS-25 |
| `element_burst` | SYS-26 |
| `status_elites` | SYS-26 |
| `cross_skill_casts` | SYS-28 |
| `cross_combo` | SYS-28 |
| `frenzy_kills` | SYS-29 |
| `bold_choices` | SYS-29 |
| `rule_toggle_clear` | SYS-30 |
| `admin_boss` | SYS-30 |

## 5. 任務目標分類（一條目標可有多個標籤）

| 標籤 | 次數 |
|---|---|
| kill | 174 |
| elite | 74 |
| boss | 65 |
| collectItem | 38 |
| equip | 25 |
| skillUse | 18 |
| minion | 16 |
| clear | 15 |
| scriptChoice | 14 |
| steal | 12 |
| timed | 8 |
| crit | 8 |
| enhance | 7 |
| turret | 7 |
| mirror | 7 |
| offline | 6 |
| noDeath | 5 |
| lowHp | 5 |
| shield | 4 |
| echo | 2 |

需要特定道具的目標（任務道具名稱，共 65 種）：「焦黑軍籍冊」、「斷劍石碑」、「古鍛鋼殘片」、「獵場暗哨標記」、「加密狩獵名冊」、「雷鳴筋腱」、「封蠟星錨手稿」、「星錨異端審判官」、「第一紀元星盤」、「無瑕星晶核」、「焦黑鍛造碎屑」、「古代神匠殘錘」、「加密帳本殘頁」、「殘破齒輪核心」、「倒帶刻痕」、「凝固時砂」、「深淵寒霜液」、「鐵面霍克」、「初代守軍陣亡碑」、「斷劍軍團紋章」、「終焉黑曜鋼心」、「影鴉・雷恩」、「古代斥候訊號塔」、「灰霧總長暗印」、「虛空共鳴體」、「凝固星塵箭材」、「大賢者奧爾」、「初代空座王手記石碑」、「初代星錨印戒」、「終焉純淨晶核」、「深淵黑火炭」、「星錨鍛鋼」、「虛空秘庫複本」、「古代導能齒輪」、「破損倒帶晶體」、「禁區時砂」、「第一紀元金秤」、「第一紀元金磚」、「碎裂象牙骰」、「古龍骨片」、「星錨調壓閥」、「異變元素灰」、「跨職戰技手札」、「除錯許可碎屑」、「初代維護者石碑」、「冥河守墓冊」、「亡者擺渡碑」、「純淨幽魂粉塵」、「白骨大祭司・維爾」、「初代擺渡者骨戒」、「終焉冥晶」、「暗刃密令」、「毒牙・薩克」、「淬暗星鐵」、「千面暗王・凱爾」、「初代暗衛斷刃」、「暗刃總長銀面」、「終焉暗毒晶」、「焦金・蘭斯」、「第一騎士團殘碑」

## 6. 獎勵分類

| 類別 | 次數 |
|---|---|
| questItem | 94 |
| dust | 48 |
| mastery | 28 |
| gold | 25 |
| potion | 22 |
| title | 14 |
| utility | 8 |
| protectStones | 7 |
| skillPoints | 6 |
| crystals | 5 |
| startWeapon | 4 |
| lootBox | 3 |
| medal | 2 |

未對應的獎勵（劇情道具，共 94 種；預設只顯示不進背包）：

粗製護甲片 ×4、中層深淵記憶結晶 ×5、精密箭矢箱 ×4、暗哨加密徽章 ×5、冰藍魔晶碎屑 ×4、高純魔力原石 ×4、星錨觀測殘片 ×5、霍克的斷裂指揮印、古戰場鍛魂碎屑 ×6、戰士終局精煉核心 ×1、影鴉的暗銀箭囊、暗哨訊號核心 ×6、遊俠終局精煉核心 ×1、奧爾的碎裂星盤、初代符文拓片 ×6、法師終局精煉核心 ×1、黑鐵雙短刃、灰燼騎士戰盾、解鎖終局圖鑑《新座加冕》、解鎖終局圖鑑《歸零黎明》、暴傷寶石、弱點藥劑、神鑄碎屑、暴傷強化核心、強化折扣券、精煉鐵礦、專屬洗煉粉、強化材料禮包、亡靈延長符、召喚物抗性核心、靈魂塵、冥火精粹、異界齒輪、砲台超載芯、精密零件盒、回溯護符、靈魂結晶、時間沙粒、離線收菜加倍券、沙漏碎片、劇本重骰幣、奇遇信物、命運書籤、強化材料箱、鏡面碎片、共鳴結晶、護盾核心、狂戰血晶、詞條洗煉石、詞條鎖定符、高階洗煉粉、詛咒遺物箱、悖論結晶、極致攻刃徽章、高階吸血石、幸運骰、黑市貴賓券、靈魂幣、拍賣行折價券、煉金觸媒、純金護符、探測儀燃料、魔核飼料、契約覺醒石、獸欄強化符、投影穩定器、同步符文、英靈餘暉、援護信號彈、NPC 好感徽章、主城補給券、節拍核心、減 CD 寶石、命運籌碼、奇遇觸發券、消化酵素、屬性上限突破石、技藝拓印紙、竊取專精石、淬火磨刀石、血刃精華、高階磨刀石、蓄能結晶、爆發時間延長符、元素觸媒、異常增傷石、高純元素核、記憶晶片、跨職共鳴石、技能冷卻晶片、高風險寶箱、狂亂結晶、除錯代幣、管理員權杖碎屑

## 7. 佔位符使用

`{count}` 60 次、`{playerName}` 32 次、`{tier}` 30 次、`{systemName}` 14 次、`{className}` 2 次
