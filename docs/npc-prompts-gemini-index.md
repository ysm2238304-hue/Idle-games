# NPC 出圖提示詞整合包（Gemini，第 1～10 章）

共 110 個角色，每章一份檔案，每個提示詞都可整段複製。第 1 章已用守衛完整跑過一遍（側面／背面定稿、三組走路 6 格、切圖、去背、打包檢查皆通過）。

| 章 | 主題 | 背景色 | ★巡邏角色（①～⑤ 全做） | 特殊動作 | 檔案 |
|---|---|---|---|---|---|
| 1 | 村落／人類 | 綠 #00FF00 | `guard`、`bounty` | — | `docs/npc-prompts-ch1-gemini.md` |
| 2 | 哥布林地下市集 | 洋紅 #FF00FF | `guard`、`miner` | — | `docs/npc-prompts-ch2-gemini.md` |
| 3 | 亡靈墓園 | 綠 #00FF00 | `guard`、`monk` | `portal`（滑行） | `docs/npc-prompts-ch3-gemini.md` |
| 4 | 火山矮人熔爐 | 綠 #00FF00 | `guard`、`worker` | `market`（坐著不走） | `docs/npc-prompts-ch4-gemini.md` |
| 5 | 地獄宮廷 | 綠 #00FF00 | `guard`、`imp` | `imp`（飄浮） | `docs/npc-prompts-ch5-gemini.md` |
| 6 | 冰原北境 | 綠 #00FF00 | `guard`、`hunter` | — | `docs/npc-prompts-ch6-gemini.md` |
| 7 | 沼澤部落 | 洋紅 #FF00FF | `guard`、`fisher` | — | `docs/npc-prompts-ch7-gemini.md` |
| 8 | 蒸汽城市 | 綠 #00FF00 | `guard`、`mechanic` | — | `docs/npc-prompts-ch8-gemini.md` |
| 9 | 聖十字教堂 | 綠 #00FF00 | `guard`、`nun` | — | `docs/npc-prompts-ch9-gemini.md` |
| 10 | 宇宙觀星塔 | 綠 #00FF00 | `guard`、`scholar` | — | `docs/npc-prompts-ch10-gemini.md` |

## 做法（每章一樣）
1. `python3 tools/npc/export_refs.py --chapter N --out refs/chN` 匯出該章 11 張參考圖（第 2、7 章自動用洋紅底）。
2. 每個角色開**新對話**，依檔案內 ①～⑤ 的順序：上傳指定圖 → 貼提示詞 → 存結果。
3. 6 格圖用 `prep_npc_frames.py --grid 3x2 --key green|magenta` 切好去背，最後 `pack_npc_dir.py --chapter N --src art/npc_dir/chN` 打包。各章檔案開頭有可直接貼的指令。
4. 全部圖好之後再一次放進遊戲測試（朝向、巡邏）。

## 建議順序
先做每章的 ★巡邏角色（只有 ① 到 ⑤ 全做才能完整解決倒著走），其他設施角色先做 ①③ 即可。

## 注意
- 提示詞都是依現有角色描述自動產生（`tools/npc/gen_gemini_prompts.py`），**只有第 1 章守衛實測過**，其他角色（尤其是飄浮、滑行、有光效的角色）Gemini 的實際出圖效果還沒驗證。
- 第 2 章有三個角色有紫色物件、背景又是洋紅，去背可能傷到紫色；第 7 章全用洋紅是因為角色多為綠色。若切圖後邊緣破損，回報我調整工具。
- 不要用白底；遊戲會自己加腳下陰影，圖內不要有地面陰影。
