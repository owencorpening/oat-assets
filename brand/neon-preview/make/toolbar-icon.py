"""Neon Search Grid toolbar icon: dark glass tile, bright cyan rim, three cyan cells, one gold cell.
Each size is drawn on its own pixel grid (no downscaling) so 16 and 32 stay crisp."""
import sys
from PIL import Image, ImageDraw, ImageFilter
CYAN = (61, 245, 255, 255)
GOLD = (255, 194, 26, 255)
TILE = (10, 14, 18, 255)
SS = 8  # supersample for anti-aliased corners

def tile(size, art, rim, gap, mid, radius, glow):
    """size: canvas; art: tile side; rim: rim width; gap: rim-to-cell gap; mid: gap between cells."""
    W = size * SS
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    o = (size - art) // 2
    def R(x0, y0, x1, y1, r, fill):
        d.rounded_rectangle([(o + x0) * SS, (o + y0) * SS, (o + x1) * SS - 1, (o + y1) * SS - 1], r * SS, fill=fill)
    R(0, 0, art, art, radius, CYAN)                       # rim
    R(rim, rim, art - rim, art - rim, max(radius - rim, 0), TILE)  # glass face
    cell = (art - 2 * rim - 2 * gap - mid) // 2
    a = rim + gap
    b = a + cell + mid
    cr = 0 if size <= 16 else cell * 0.18
    R(a, a, a + cell, a + cell, cr, GOLD)                 # newest result
    R(b, a, b + cell, a + cell, cr, CYAN)
    R(a, b, a + cell, b + cell, cr, CYAN)
    R(b, b, b + cell, b + cell, cr, CYAN)
    img = img.resize((size, size), Image.BOX)
    if glow:
        halo = img.filter(ImageFilter.GaussianBlur(glow))
        r, g, bb, al = halo.split()
        al = al.point(lambda v: int(v * 0.9))
        halo = Image.merge("RGBA", (r, g, bb, al))
        halo.alpha_composite(img)
        img = halo
    return img

SPECS = {  # size: art, rim, gap, mid, radius, glow
    16: (16, 1, 1, 2, 2, 0),
    32: (32, 2, 2, 4, 6, 0),
    48: (44, 3, 3, 4, 8, 1.2),
    128: (96, 6, 7, 10, 18, 6),
}
out = sys.argv[1]
for s, spec in SPECS.items():
    tile(s, *spec).save(f"{out}/icon{s}.png")
