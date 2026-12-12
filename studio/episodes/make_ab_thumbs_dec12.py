"""A/B test thumbnails (12 Dec 2026) for V04 Infinite IQ and V09 Grandchild.
Frames: V04 from renders/v04_clean_nosubs.mp4 (t=70, 76, 110), V09 from renders/Video09_FINAL.mp4 (t=246).
Usage: python make_ab_thumbs_dec12.py <frames_dir>   (frames named v4_70.png, v4_76.png, v4_110.png, v9_246.png)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
from fontTools.ttLib import TTFont

FR = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(FR, "ArchivoBlack.ttf")
if not os.path.exists(FONT):
    f = TTFont(os.path.join(HERE, "..", "public", "fonts", "ArchivoBlack.woff2")); f.flavor = None; f.save(FONT)
INK, AMBER, CREAM, RED, NAVY = (27, 26, 31), (232, 176, 74), (246, 241, 231), (214, 40, 40), (31, 47, 94)
TOP, BOT = 118, 962  # letterbox: active picture rows

def frame(name, x0, w):
    im = Image.open(os.path.join(FR, name)).convert("RGB").crop((x0, TOP, x0 + w, BOT))
    im = ImageEnhance.Contrast(im).enhance(1.1)
    return ImageEnhance.Color(im).enhance(1.15)

def text(d, s, size, xy, fill, anchor="la", stroke=12):
    f = ImageFont.truetype(FONT, size)
    x, y = xy
    d.text((x + 9, y + 9), s, font=f, fill=INK, anchor=anchor, stroke_width=stroke, stroke_fill=INK)
    d.text((x, y), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=INK)

def stamp(im, s, center, size, angle):
    f = ImageFont.truetype(FONT, size)
    tw = int(f.getlength(s)) + 80; th = size + 70
    layer = Image.new("RGBA", (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.rounded_rectangle((6, 6, tw - 6, th - 6), 22, outline=RED + (255,), width=14)
    d.text((tw // 2, th // 2), s, font=f, fill=RED + (255,), anchor="mm")
    layer = layer.rotate(angle, expand=True, resample=Image.BICUBIC)
    im.paste(layer, (center[0] - layer.width // 2, center[1] - layer.height // 2), layer)

def save(im, path):
    im.save(path, quality=92); print(path, os.path.getsize(path) // 1024, "KB")

out4 = os.path.join(HERE, "video04", "renders"); out9 = os.path.join(HERE, "video09", "renders")

# V04 B: board (left) + fallen professor (right), SOLVED stamp
L = frame("v4_70.png", 450, 891).resize((760, 720), Image.LANCZOS)
R = frame("v4_76.png", 640, 610).resize((520, 720), Image.LANCZOS)
a = Image.new("RGB", (1280, 720)); a.paste(L, (0, 0)); a.paste(R, (760, 0))
d = ImageDraw.Draw(a)
d.rectangle((754, 0, 766, 720), fill=AMBER)
stamp(a, "SOLVED", (380, 480), 130, 12)
text(d, "IN 9 SEC", 80, (1020, 620), AMBER, anchor="mm")
save(a, os.path.join(out4, "Video04_Thumb_B_solved.jpg"))

# V04 C: chess hustler panics, "11 MOVES"
b = frame("v4_110.png", 120, 1500).resize((1280, 720), Image.LANCZOS)
d = ImageDraw.Draw(b)
d.rectangle((1090, 0, 1280, 120), fill=None)
text(d, "11 MOVES", 140, (40, 540), CREAM, anchor="la")
save(b, os.path.join(out4, "Video04_Thumb_C_chess.jpg"))

# V09 C: grandpa whispers to the baby, "Nice call on the Cubs." + YEAR 2086
c = frame("v9_246.png", 360, 1500).resize((1280, 720), Image.LANCZOS)
d = ImageDraw.Draw(c)
d.rectangle((0, 0, 330, 150), fill=None)
fq = ImageFont.truetype(FONT, 58)
q = '"Nice call on the Cubs."'
qw = int(fq.getlength(q))
d.rounded_rectangle((640 - qw // 2 - 34, 548, 640 + qw // 2 + 34, 648), 26, fill=CREAM, outline=INK, width=8)
d.text((640, 598), q, font=fq, fill=NAVY, anchor="mm")
d.rectangle((0, 0, 360, 160), fill=(70, 78, 110)); d.rounded_rectangle((28, 26, 470, 128), 22, fill=AMBER, outline=INK, width=8)
d.text((253, 79), "YEAR 2086", font=ImageFont.truetype(FONT, 64), fill=INK, anchor="mm")
save(c, os.path.join(out9, "Video09_Thumb_C_cubs.jpg"))

# V09 B: the earlier SAME PERSON? split, resized for upload
s = Image.open(os.path.join(out9, "Video09_Thumbnail.jpg")).convert("RGB").resize((1280, 720), Image.LANCZOS)
save(s, os.path.join(out9, "Video09_Thumb_B_sameperson.jpg"))
