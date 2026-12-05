from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import os
D = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(D, "ArchivoBlack.ttf")
INK, AMBER, CREAM = (27, 26, 31), (232, 176, 74), (246, 241, 231)
OUT = r"C:\English Channel\studio\episodes\video03\renders"

def base(frame, box):
    im = Image.open(os.path.join(D, frame)).convert("RGB").crop(box).resize((1280, 720), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    return ImageEnhance.Color(im).enhance(1.15)

def text(im, lines, x, y, anchor="la"):
    d = ImageDraw.Draw(im)
    for t, size, col in lines:
        f = ImageFont.truetype(F, size)
        for dx, dy in ((9, 9),):  # drop shadow
            d.text((x + dx, y + dy), t, font=f, fill=INK, anchor=anchor, stroke_width=12, stroke_fill=INK)
        d.text((x, y), t, font=f, fill=col, anchor=anchor, stroke_width=12, stroke_fill=INK)
        y += int(size * 1.02)
    return im

def vignette(im, strength=0.55):
    w, h = im.size
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m)
    d.ellipse((-w * 0.25, -h * 0.3, w * 1.25, h * 1.3), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new("RGB", (w, h), (5, 7, 13))
    return Image.composite(im, Image.blend(im, dark, strength), m)

# A: giant mammoth + tiny Max. Crop out the subtitle (bottom) and keep the pill under the text.
a = base("full_60.5.png", (60, 0, 1660, 900))
a = vignette(a, 0.35)
# battery icon
d = ImageDraw.Draw(a)
d.rounded_rectangle((28, 20, 800, 300), 34, fill=(31, 47, 94), outline=AMBER, width=8)
bx, by = 64, 52
d.rounded_rectangle((bx, by, bx + 230, by + 112), 18, fill=INK)
d.rounded_rectangle((bx + 14, by + 14, bx + 216, by + 98), 10, fill=(40, 40, 48))
d.rounded_rectangle((bx + 14, by + 14, bx + 14 + int(202 * 0.41), by + 98), 10, fill=(255, 92, 72))
d.rectangle((bx + 230, by + 36, bx + 246, by + 76), fill=INK)
text(a, [("41%", 150, AMBER)], 330, 22)
text(a, [("BATTERY", 96, CREAM)], 64, 180)
# arrow-ish highlight ring on Max
mx, my = 968, 598
d.ellipse((mx - 70, my - 95, mx + 70, my + 95), outline=AMBER, width=9)
a.save(os.path.join(OUT, "Video03_Thumb_B_mammoth.jpg"), quality=92)

# B: Max up the tree, wolves circling below. Crop out the subtitle.
b = base("full_135.png", (370, 0, 1920, 872))
b = ImageEnhance.Brightness(b).enhance(1.12)
b = vignette(b, 0.45)
text(b, [("DON'T", 112, CREAM), ("LOOK DOWN", 112, AMBER)], 640, 470, anchor="ma")
b.save(os.path.join(OUT, "Video03_Thumb_C_wolves.jpg"), quality=92)
print("ok")
