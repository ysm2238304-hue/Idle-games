#!/usr/bin/env python3
"""V368：把 art/story（原圖）縮成遊戲用的 webp 放進 assets/story。用法：python3 tools/story/pack_art.py
立繪 768×1024 → 384×512（保留透明）；標題卡／揭露圖 1920×1080 → 1280×720；碎片 512 → 256；印章／圖示 256 → 128；日誌背景 → 512×683；地圖 → 1280×800。
檔名對照：story_portrait_sigvar→sigva、story_portrait_aruwa→aruva（程式用的 npc key）。"""
import os, glob
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..', '..')
A, O = os.path.join(R, 'art', 'story'), os.path.join(R, 'assets', 'story')
RENAME = {'sigvar': 'sigva', 'aruwa': 'aruva', 'mathilda': 'matilda'}
def pack(src, dst, size, q=82):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src); im = im.convert('RGBA' if im.mode == 'RGBA' else 'RGB'); im = im.resize(size, Image.LANCZOS)
    im.save(dst, 'WEBP', quality=q, method=6)
n = 0
for f in glob.glob(f'{A}/portraits/story_portrait_*.png'):
    k = os.path.basename(f)[len('story_portrait_'):-4]; pack(f, f'{O}/portraits/{RENAME.get(k, k)}.webp', (384, 512), 85); n += 1
for sub, pre in (('cards', 'story_card_'), ('reveals', 'story_reveal_')):
    for f in glob.glob(f'{A}/{sub}/{pre}*.png'):
        pack(f, f'{O}/{sub}/{os.path.basename(f)[len(pre):-4]}.webp', (1280, 720), 78); n += 1
for f in glob.glob(f'{A}/fragments/story_frag_*.png'):
    pack(f, f'{O}/fragments/{os.path.basename(f)[len("story_frag_"):-4]}.webp', (256, 256), 80); n += 1
for f in glob.glob(f'{A}/ui/story_stamp_*.png') + glob.glob(f'{A}/ui/story_icon_*.png'):
    pack(f, f'{O}/ui/{os.path.basename(f)[len("story_"):-4]}.webp', (128, 128), 85); n += 1
for f in glob.glob(f'{A}/cosmetics/cos_aura_*.png'):
    pack(f, f'{O}/cosmetics/{os.path.basename(f)[len("cos_"):-4]}.webp', (512, 192), 85); n += 1
for f in glob.glob(f'{A}/cosmetics/cos_frame_*.png'):
    pack(f, f'{O}/cosmetics/{os.path.basename(f)[len("cos_"):-4]}.webp', (256, 256), 85); n += 1
if os.path.exists(f'{A}/ui/story_journal_bg.png'): pack(f'{A}/ui/story_journal_bg.png', f'{O}/ui/journal_bg.webp', (512, 683), 75); n += 1
if os.path.exists(f'{A}/map/story_map_ring.png'): pack(f'{A}/map/story_map_ring.png', f'{O}/map/ring.webp', (1280, 800), 75); n += 1
print('packed', n)
