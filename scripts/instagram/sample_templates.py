# -*- coding: utf-8 -*-
"""Instagram 見た目サンプル（仮）。同じ文面を3つの型で描く。W=1080,H=1350 (4:5)。"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1350
OUT = Path(__file__).parent
FONTS = Path("C:/Windows/Fonts")
MINCHO = str(FONTS / "yumin.ttf")
MINCHO_B = str(FONTS / "yumindb.ttf")
PHOTO = Path(__file__).parent.parent / "img36" / "img.jpg"

INK = (26, 26, 26)
CHARCOAL = (46, 44, 42)
PAPER = (250, 248, 245)
PAPER_DARK = (242, 238, 232)
BEIGE = (217, 207, 194)
BROWN = (107, 85, 69)
GREIGE = (184, 175, 164)


def font(path, size):
    return ImageFont.truetype(path, size)


def spaced(draw, xy, text, fnt, fill, spacing=0):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + spacing


def width_spaced(draw, text, fnt, spacing):
    return sum(draw.textlength(ch, font=fnt) + spacing for ch in text) - spacing


def layout(img, fg, sub, rule, phrase_lines, kicker, y_start=830):
    d = ImageDraw.Draw(img)
    mx = 86  # 左右余白 8%
    # 上部は空ける。ブランド名は右下に小さく
    spaced(d, (mx, y_start - 64), kicker, font(MINCHO, 26), sub, spacing=6)
    d.line([(mx, y_start - 14), (mx + 72, y_start - 14)], fill=rule, width=2)
    f = font(MINCHO_B, 88)
    y = y_start + 20
    for line in phrase_lines:
        d.text((mx, y), line, font=f, fill=fg)
        y += 128
    fb = font(MINCHO, 28)
    label = "MEN'S GROOMING SPA  umbrella"
    wlab = width_spaced(d, label, fb, 4)
    spaced(d, (W - mx - wlab, H - 110), label, fb, sub, spacing=4)


def look_sumi(phrase, kicker):
    img = Image.new("RGB", (W, H), CHARCOAL)
    layout(img, PAPER, GREIGE, BROWN, phrase, kicker)
    return img


def look_kinari(phrase, kicker):
    img = Image.new("RGB", (W, H), PAPER_DARK)
    layout(img, INK, BROWN, BEIGE, phrase, kicker)
    return img


def look_photo(phrase, kicker):
    ph = Image.open(PHOTO).convert("RGB")
    w, h = ph.size
    target_h = int(w * 5 / 4)
    top = max(0, (h - target_h) // 2)
    ph = ph.crop((0, top, w, top + target_h)).resize((W, H), Image.LANCZOS)
    # 低彩度・暗めに寄せる
    gray = ph.convert("L").convert("RGB")
    ph = Image.blend(ph, gray, 0.55)
    ph = Image.blend(ph, Image.new("RGB", (W, H), CHARCOAL), 0.25)
    # 下40%に黒グラデーション 0→70%
    grad = Image.new("L", (W, H), 0)
    gd = ImageDraw.Draw(grad)
    start = int(H * 0.52)
    for y in range(start, H):
        a = int(255 * 0.78 * (y - start) / (H - start))
        gd.line([(0, y), (W, y)], fill=a)
    ph.paste(Image.new("RGB", (W, H), (20, 19, 18)), (0, 0), grad)
    layout(ph, PAPER, BEIGE, BEIGE, phrase, kicker, y_start=880)
    return ph


def main():
    phrase = ["月に一度、", "自分を整える。"]
    kicker = "MENS GROOMING"
    looks = {
        "1_sumi": look_sumi(phrase, kicker),
        "2_kinari": look_kinari(phrase, kicker),
        "3_photo": look_photo(phrase, kicker),
    }
    for name, im in looks.items():
        im.save(OUT / f"{name}.jpg", quality=90)
    # 並べて見る用
    scale = 0.5
    tw, th = int(W * scale), int(H * scale)
    sheet = Image.new("RGB", (tw * 3 + 40 * 4, th + 80), (235, 235, 235))
    for i, im in enumerate(looks.values()):
        sheet.paste(im.resize((tw, th), Image.LANCZOS), (40 + i * (tw + 40), 40))
    sheet.save(OUT / "sheet.jpg", quality=88)
    print("ok", [p.name for p in OUT.glob("*.jpg")])


main()
