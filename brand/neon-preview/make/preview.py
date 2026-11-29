"""Old-versus-new contact sheets for the neon brand set. Run from oat-assets/brand.
usage: preview.py <outdir>"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
PICKS = ['banner/*readme*-dark.png', 'banner/*social-hero*.png', 'icon/*-icon-dark-512.png',
         'icon/*-icon-512.png', 'wordmark/*-dark@2x.png', 'master/*-hero-512.png']
CS = ['exports/linkedin-banner-1584x396.png', 'exports/github-profile-banner-1280x640.png',
      'oatLogoGraniteGold.png', 'exports/oat-badge-square-400.png', 'exports/favicon-180.png']
COL = 620; PAD = 20; BG = (58, 61, 66)
def fit(p, maxh):
    im = Image.open(p).convert('RGBA')
    s = min(COL / im.width, maxh / im.height, 1.0 if im.width >= 300 else 4.0)
    return im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
sheets = []
for tool in sorted(d for d in os.listdir('.') if os.path.isdir(f'{d}/neon')):
    rels = CS if tool == 'oat-cornerstone' else [os.path.relpath(m, tool) for pat in PICKS for m in sorted(glob.glob(f'{tool}/{pat}'))[:1]]
    rows = []
    for rel in rels:
        a, b = f'{tool}/{rel}', f'{tool}/neon/{rel}'
        if os.path.exists(a) and os.path.exists(b):
            rows.append((rel, fit(a, 330), fit(b, 330)))
    H = 70 + sum(max(r[1].height, r[2].height) + 46 for r in rows)
    W = 2 * COL + 3 * PAD
    img = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(img)
    d.text((PAD, 18), f'{tool}', font=FB, fill=(240, 240, 240))
    d.text((PAD + COL // 2 - 30, 52), 'Now', font=F, fill=(200, 200, 200))
    d.text((2 * PAD + COL + COL // 2 - 30, 52), 'Neon', font=F, fill=(200, 200, 200))
    y = 80
    for rel, a, b in rows:
        d.text((PAD, y), rel, font=F, fill=(170, 170, 170)); y += 26
        img.paste(a, (PAD + (COL - a.width) // 2, y), a)
        img.paste(b, (2 * PAD + COL + (COL - b.width) // 2, y), b)
        y += max(a.height, b.height) + 20
    p = f'{out}/{tool}.png'; img.save(p, optimize=True); sheets.append(p); print(p, img.size)
