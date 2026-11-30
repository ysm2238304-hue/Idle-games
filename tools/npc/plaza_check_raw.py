#!/usr/bin/env python3
"""檢查 art/npc_raw/plaza/ 裡廣場 11 位 NPC 的原始圖是否齊全、背景是否為綠幕。
用法：python3 tools/npc/plaza_check_raw.py"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
DIR = os.path.join(ROOT, 'art', 'npc_raw', 'plaza')
ROLES = [('warden', '裂隙守望者', True), ('herald', '引路人', True), ('steward', '議事官', False), ('master', '技能導師', False),
         ('forger', '裂隙鍛造師', False), ('mixer', '餘燼煉金師', False), ('merchant', '萬界商人', False), ('marshal', '懸賞官', False),
         ('keeper', '金庫管事', False), ('seer', '輪迴祭司', False), ('navigator', '星門領航員', False)]
# 檔名 → (說明, 巡邏角色才需要?)
KINDS = [('front', '正面定稿', False), ('side_ref', '側面定稿', False), ('back_ref', '背面定稿', True),
         ('walk_side', '側面走路 3×2', False), ('walk_front', '正面走路 3×2', True), ('walk_back', '背面走路 3×2', True)]


def bg_ok(path):
    try:
        im = Image.open(path).convert('RGB'); w, h = im.size
        pts = [(2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)]
        ok = sum(1 for p in pts if (lambda c: c[1] > 200 and c[0] < 80 and c[2] < 80)(im.getpixel(p)))
        return im.size, ok >= 3
    except Exception as e:
        return None, False


def find(role, kind):
    for ext in ('png', 'webp', 'jpg', 'jpeg'):
        p = os.path.join(DIR, f'{role}_{kind}.{ext}')
        if os.path.exists(p): return p
    return None


def main():
    print('資料夾：', os.path.relpath(DIR, ROOT), '（存在）' if os.path.isdir(DIR) else '（不存在）')
    have = need = 0
    for role, name, patrol in ROLES:
        cells = []
        for kind, label, patrol_only in KINDS:
            required = (not patrol_only) or patrol      # 非巡邏角色只需要：正面、側面定稿、側面走路
            p = find(role, kind)
            if p:
                size, ok = bg_ok(p); have += 1
                cells.append(f"{kind}✓{'' if ok else '(背景不是綠幕?)'}")
            elif required:
                cells.append(f'{kind}✗缺');
            else:
                cells.append(f'{kind}–')
            need += 1 if required else 0
        print(f"{role:10s}{name}{'★' if patrol else ' '} ", '  '.join(cells))
    print('✓＝已有　✗缺＝必要但缺　–＝這個角色不需要（非巡邏角色只做 front、side_ref、walk_side）')


if __name__ == '__main__':
    main()
