import sys
from PIL import Image, ImageDraw, ImageFont
old = sys.argv[1]; new = sys.argv[2]; outp = sys.argv[3]
bars = [("Your toolbar", (48, 66, 56)), ("Chrome dark", (32, 33, 36)), ("Chrome light", (241, 243, 244)), ("White", (255, 255, 255))]
try:
    F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except Exception:
    F = ImageFont.load_default()
Z = 4  # zoom so 16 px icons are visible in a chat
rowh = 40 * Z
W = 240 + 2 * 260
img = Image.new("RGB", (W, 40 + rowh * len(bars) + 230), (250, 250, 250))
d = ImageDraw.Draw(img)
d.text((260, 12), "Old (1.2.2)", fill=(20, 20, 20), font=F)
d.text((520, 12), "New (neon)", fill=(20, 20, 20), font=F)
for i, (name, bg) in enumerate(bars):
    y = 40 + i * rowh
    d.rectangle([0, y, W, y + rowh - 4], fill=bg)
    tc = (240, 240, 240) if sum(bg) < 400 else (20, 20, 20)
    d.text((12, y + rowh // 2 - 8), name, fill=tc, font=F)
    for j, src in enumerate((old, new)):
        x = 260 + j * 260
        for k, s in enumerate((16, 32)):
            ic = Image.open(f"{src}/icon{s}.png").convert("RGBA")
            # 16 shown at 4x (one toolbar pixel = 4 px); 32 shown at 2x (HiDPI toolbar)
            ic = ic.resize((64, 64), Image.NEAREST)
            tile = Image.new("RGBA", (64, 64), bg + (255,))
            tile.alpha_composite(ic)
            img.paste(tile.convert("RGB"), (x + k * 100, y + (rowh - 64) // 2))
y = 40 + rowh * len(bars) + 10
d.text((12, y), "Actual size on your toolbar colour (16 px, then 32 px for HiDPI), old then new:", fill=(20, 20, 20), font=F)
strip = Image.new("RGBA", (W, 60), (48, 66, 56, 255))
x = 20
for src in (old, new):
    for s in (16, 32):
        ic = Image.open(f"{src}/icon{s}.png").convert("RGBA")
        strip.alpha_composite(ic, (x, 30 - s // 2)); x += 60
    x += 80
img.paste(strip.convert("RGB"), (0, y + 30))
d.text((12, y + 100), "Store and extensions page sizes (48, 128), old then new, on Chrome dark:", fill=(20, 20, 20), font=F)
strip = Image.new("RGBA", (W, 130), (32, 33, 36, 255))
x = 20
for src in (old, new):
    for s in (48, 128):
        ic = Image.open(f"{src}/icon{s}.png").convert("RGBA")
        strip.alpha_composite(ic, (x, 1 + (128 - s) // 2)); x += s + 30
    x += 60
img = img.crop((0, 0, W, y + 100))
big = Image.new("RGB", (W, img.height + 140), (250, 250, 250)); big.paste(img, (0, 0))
ImageDraw.Draw(big).text((12, img.height + 2), "Store and extensions page sizes (48, 128), old then new, on Chrome dark:", fill=(20, 20, 20), font=F)
big.paste(strip.convert("RGB"), (0, img.height + 22))
big.save(outp)
