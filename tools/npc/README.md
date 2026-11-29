# NPC 走路圖工具

從 AI 出圖到進遊戲，一共三步：**整理 → 驗證／合圖 → 遊戲自動載入**。提示詞在 `docs/npc-ai-prompts.md`，規格在 `docs/npc-art-spec.md`。

需要 Python 3、`pillow`、`numpy`（`pip install pillow numpy`）。

## 1. 從影片取畫面（方案 A：圖生影片）
把影片放進 `raw/`，先全部拆成圖片（24 fps 即可）：
```bash
mkdir -p raw/ch1_guard_side && ffmpeg -i raw/ch1_guard_side.mp4 -vf fps=24 raw/ch1_guard_side/%03d.png
```
打開資料夾，找出**剛好一個完整走路循環**（左右各一步、首尾相接）的起訖畫面，記下序號（`000.png` 起算為 0）。

## 2. 整理成規格單張：`prep_npc_frames.py`
```bash
python3 tools/npc/prep_npc_frames.py --chapter 1 --role guard --kind walk --dir side \
    --src raw/ch1_guard_side --start 12 --end 36 --pick 6 \
    --out art/npc_dir/ch1 --key green
```
- `--start/--end`：只取那個循環；`--pick 6`：從中等距挑 6 張（待機用 `--kind idle --pick 4`）。
- `--key green|magenta|auto|none`：背景色。第 2、7 章用洋紅（`magenta`）。已經是透明底用 `none`。
- 角色朝左：加 `--mirror`（側面圖一律要朝右）。
- 做的事：去背（含去色溢、內縮 1px 去殘邊）→ 依該角色現有圖的人物大小統一縮放 → 腳底對齊 94% 高度 → 置中 → 輸出到該角色的畫布尺寸。
- 逐格生圖（方案 B）：把 6 張圖放同一資料夾，不加 `--pick` 即可。

整理完每個方向各跑一次（`walk side/front/back`、`idle side/back`），檔案會是 `guard_walk_side_0.png` 這種名稱。

## 3. 驗證並合圖：`pack_npc_dir.py`
```bash
python3 tools/npc/pack_npc_dir.py --chapter 1 --src art/npc_dir/ch1 --check-only   # 只驗證
python3 tools/npc/pack_npc_dir.py --chapter 1 --src art/npc_dir/ch1                 # 驗證通過就合圖並啟用
```
- 可以分批、重複執行；新圖與既有方向圖集合併，同名覆蓋；舊的 idle／walk 圖不動。
- 有「錯誤」不會寫檔；「警告」會寫檔但請檢查（腳底位置、白邊、置中）。
- 合圖後會更新 `src/town/npcDirConfig.js`（該章加入清單、快取版本 +1）與 `assets/towns/atlas_town_npc_dir_chN.(png|json)`。
- 其他：`--sizes --chapter N` 列出該章各角色畫布尺寸；`--replace` 整份重做不合併。

## 4. 在遊戲裡確認
`python3 -m http.server 8080` 後開 `http://localhost:8080/index.html`，進入該章主城，看巡邏的守衛與走動的 NPC：
水平走動用側面（往左自動翻轉）、往下走用正面、往上走用背面；沒有交圖的角色維持舊動畫。
自動化驗證可用 `tools/qa/dirtest.js`。


## Gemini 提示詞整合包
`docs/npc-prompts-gemini-index.md` 是總表；各章檔案 `docs/npc-prompts-chN-gemini.md` 由 `python3 tools/npc/gen_gemini_prompts.py --chapters 2-10` 依 `docs/npc-ai-prompts.md` 的角色描述自動產生（改描述後重跑即可）。


## 批次處理 Gemini 3×2 走路圖（V330）
`art/npc_raw/chN/<角色>_walk_<side|front|back>.png` 是 Gemini 產生的整張 3×2 走路圖（6 格，背景為綠或洋紅）。
```bash
python3 tools/npc/batch_prep.py --chapters 2-10             # 拆格、去背、縮放、腳底對齊 → art/npc_dir/chN/（可加 --mirror ch3:temple 修正朝左的角色）
python3 tools/npc/pack_npc_dir.py --chapter 2 --src art/npc_dir/ch2   # 逐章驗證並合圖（圖集寬 4096，高度壓在 4096 內）
```
`art/npc_dir/` 是可重新產生的中間檔，不進版控（`.gitignore`）；圖集與 `src/town/npcDirConfig.js` 才進版控。
