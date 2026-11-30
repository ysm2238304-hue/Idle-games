#!/usr/bin/env python3
"""產生主城「技術參考圖」：灰階、不帶任何風格，只鎖視角、比例與建築檔次。
輸出 docs/town-ref/tech_ref_labeled.png（給人看，有標註）與 tech_ref_clean.png（給出圖 AI 當比例參考，無文字）。
主圖尺寸 2048x1280；世界尺寸 4096x2560，換算係數 K = 1/2。
用法：python3 tools/town/make_tech_ref.py"""
import os
from PIL import Image, ImageDraw, ImageFont

K = 0.5      # 世界 4096×2560 → 主圖 2048×1280
W, H = 2048, 1280
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'town-ref')
FONT = '/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'

TIERS = {  # 世界 px：(外觀寬, 外觀高, 地基寬, 地基深)
    'S': (300, 340, 200, 120),
    'M': (420, 440, 280, 170),
    'L': (560, 520, 380, 220),
    'XL': (420, 720, 260, 160),
}

def diamond(cx, by, fw, fh):
    return [(cx, by), (cx + fw / 2, by - fh / 2), (cx, by - fh), (cx - fw / 2, by - fh / 2)]

def prism(d, cx, by, fw, fh, height, tone=(150, 150, 150), door=None):
    """畫一個灰色等角方塊；(cx,by) 為地基最前面的角。回傳外框。"""
    b = (cx, by); r = (cx + fw / 2, by - fh / 2); t = (cx, by - fh); l = (cx - fw / 2, by - fh / 2)
    up = lambda p: (p[0], p[1] - height)
    d.polygon([l, b, up(b), up(l)], fill=tuple(int(v * 0.78) for v in tone), outline=(60, 60, 60))
    d.polygon([b, r, up(r), up(b)], fill=tuple(int(v * 0.62) for v in tone), outline=(60, 60, 60))
    d.polygon([up(l), up(b), up(r), up(t)], fill=tone, outline=(60, 60, 60))
    if door:
        dw, dh = door
        # 門畫在右前面（朝下偏右）的中央
        mx = (b[0] + r[0]) / 2; my = (b[1] + r[1]) / 2
        d.polygon([(mx - dw / 2, my + dw / 4), (mx + dw / 2, my - dw / 4), (mx + dw / 2, my - dw / 4 - dh), (mx - dw / 2, my + dw / 4 - dh)], fill=(40, 40, 40))

def person(d, x, base_y, h, tone):
    """人形剪影：頭＋身體＋腳底橢圓。x 為中心，base_y 為腳底。"""
    d.ellipse([x - h * 0.26, base_y - h * 0.08, x + h * 0.26, base_y + h * 0.08], fill=(0, 0, 0, 0), outline=(80, 80, 80))
    body_top = base_y - h * 0.78
    d.rounded_rectangle([x - h * 0.2, body_top, x + h * 0.2, base_y - h * 0.04], radius=int(h * 0.1), fill=tone)
    d.ellipse([x - h * 0.15, base_y - h, x + h * 0.15, base_y - h * 0.72], fill=tone)

def build(labeled):
    img = Image.new('RGB', (W, H), (178, 178, 178))
    d = ImageDraw.Draw(img, 'RGBA')
    f = lambda s: ImageFont.truetype(FONT, s)
    # 等角地磚（世界 192x96 → 主圖 128x64）
    tw, th = 128, 64
    for gy in range(-2, H // (th // 2) + 3):
        for gx in range(-2, W // tw + 3):
            ox = gx * tw + (tw // 2 if gy % 2 else 0)
            oy = gy * (th // 2)
            d.polygon([(ox, oy - th // 2), (ox + tw // 2, oy), (ox, oy + th // 2), (ox - tw // 2, oy)], outline=(160, 160, 160), fill=(182, 182, 182) if (gx + gy) % 2 else (176, 176, 176))
    # 標準人與門（左下）
    hero_h, npc_h = 120 * K, 130 * K
    door_w, door_h = 110 * K, 200 * K
    gx0, gy0 = 110, 1150
    person(d, gx0, gy0, hero_h, (70, 90, 120))
    person(d, gx0 + 90, gy0, npc_h, (120, 90, 70))
    # 門
    dx = gx0 + 230
    d.rectangle([dx - door_w / 2, gy0 - door_h, dx + door_w / 2, gy0], fill=(45, 45, 45))
    d.rectangle([dx - door_w / 2 - 8, gy0 - door_h - 8, dx + door_w / 2 + 8, gy0], outline=(90, 90, 90), width=3)
    person(d, dx + 120, gy0, hero_h, (70, 90, 120))   # 英雄站在門旁比高度
    # 建築檔次（中央一排）
    xs = {'S': 560, 'M': 880, 'L': 1280, 'XL': 1760}
    by = 1000
    for name, (aw, ah, fw, fd) in TIERS.items():
        cx = xs[name]
        fw2, fd2, ah2 = fw * K, fd * K, ah * K
        d.polygon(diamond(cx, by, fw2, fd2), outline=(30, 30, 30), fill=(120, 120, 120, 90))
        prism(d, cx, by, fw2, fd2, ah2 - fd2, door=(door_w * 0.9, door_h * 0.9) if name != 'XL' else (door_w * 0.9, door_h * 0.9))
        # 外觀最大範圍框（虛線感）
        d.rectangle([cx - aw * K / 2, by - ah * K, cx + aw * K / 2, by], outline=(210, 60, 60, 200), width=2)
        # 門前空地（220x140）
        cw, ch = 220 * K, 140 * K
        fy = by + ch / 2 + 14
        d.polygon([(cx, fy + ch / 2), (cx + cw / 2, fy), (cx, fy - ch / 2), (cx - cw / 2, fy)], outline=(40, 120, 220, 220), fill=(60, 140, 230, 40))
        if labeled:
            d.text((cx - 60, by + 140), f"{name} 外觀 ≤ {aw}×{ah}\n地基 {fw}×{fd}", font=f(20), fill=(30, 30, 30))
    # 走廊寬度條（世界 160 px）
    cor = 160 * K
    cy = 1250
    d.rectangle([60, cy - 8, 60 + cor, cy + 8], fill=(40, 120, 220))
    d.rectangle([60 + cor + 40, cy - 8, 60 + cor + 40 + 120 * K, cy + 8], fill=(40, 170, 120))
    if labeled:
        d.text((60 + cor + 40 + 120 * K + 20, cy - 14), '走廊：主要 ≥ 160px（藍）、次要 ≥ 120px（綠）', font=f(20), fill=(20, 20, 20))
        d.text((gx0 - 40, gy0 + 24), f'英雄 {int(120)}px　NPC {int(130)}px　門 {round(door_h / K)}×{int(door_w / K)}px', font=f(20), fill=(20, 20, 20))
        d.rectangle([20, 20, 1090, 250], fill=(255, 255, 255, 215))
        lines = [
            '主城技術參考圖（灰階・不含任何風格）',
            '視角：約 50° 俯視、輕微透視（同 assets/bg/town_ch1.jpg）；主圖 2048×1280 → 放大 ×2 = 4096×2560',
            '標註尺寸皆為「世界 px」；此圖已換算成主圖尺寸（×1/2）',
            '紅框＝建築外觀最大範圍　藍菱形＝門前空地 220×140（NPC 與英雄站這裡）',
            '門一律朝畫面下方（允許偏左或偏右 ≤ 30°）',
            '灰色方塊只表示大小與位置，建築造型請依風格設定書；風格＝暗黑寫實、全幅、無描邊',
        ]
        for i, s in enumerate(lines):
            d.text((36, 30 + i * 36), s, font=f(26 if i == 0 else 22), fill=(15, 15, 15))
    return img

os.makedirs(OUT, exist_ok=True)
build(True).save(os.path.join(OUT, 'tech_ref_labeled.png'))
build(False).save(os.path.join(OUT, 'tech_ref_clean.png'))
print('ok', os.path.abspath(OUT))
