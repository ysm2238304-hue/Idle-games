# 廣場 11 位 NPC 的原始圖（放這裡）

檔名規則（全小寫、英文代號、PNG）：`<代號>_<種類>.png`

| 種類 | 說明 | 誰要做 |
|---|---|---|
| `front` | 正面定稿（綠幕 #00FF00） | 11 位全部 |
| `side_ref` | 側面定稿（朝右） | 11 位全部 |
| `back_ref` | 背面定稿 | 只有巡邏角色（warden、herald） |
| `walk_side` | 側面走路 3×2 六格圖 | 11 位全部 |
| `walk_front` | 正面走路 3×2 六格圖 | 只有巡邏角色 |
| `walk_back` | 背面走路 3×2 六格圖 | 只有巡邏角色 |

代號：`warden`★ `herald`★ `steward` `master` `forger` `mixer` `merchant` `marshal` `keeper` `seer` `navigator`

放好後檢查：`python3 tools/npc/plaza_check_raw.py`
詳見 `docs/npc-prompts-plaza-gemini.md`。
