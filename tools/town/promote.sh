#!/bin/bash
# 把某章的 next 版面升為線上版：用法 tools/town/promote.sh <章> <主圖原檔>
# 做的事：align_v2（寫 layouts/chN.json）→ 刪 next/chN.json → 主圖縮放成 4096x2560 webp → decompose 切模組 → 重新產生 layoutIndex.js
set -e
N=$1; SRC=$2
cd "$(dirname "$0")/../.."
node tools/town/align_v2.mjs $N
rm -f assets/towns/layouts/next/ch$N.json
mkdir -p assets/towns/new/ch$N
python3 - "$SRC" assets/towns/new/ch$N/master.webp <<'PY'
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB').resize((4096,2560),Image.LANCZOS)
im.save(sys.argv[2],quality=86,method=6)
PY
rm -f assets/towns/new/ch$N/mod_*.webp
python3 tools/town/decompose.py --layout assets/towns/layouts/ch$N.json --master assets/towns/new/ch$N/master.webp 2>&1 | tail -9
node tools/town/gen_layout_index.mjs
du -ch assets/towns/new/ch$N/*.webp | tail -1
