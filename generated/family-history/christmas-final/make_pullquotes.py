#!/usr/bin/env python3
"""Pull quote cards for "The Christmas Final" (oat-content drafts/family-history/christmasFinal.md).

Usage: python3 make_pullquotes.py <out dir>
Needs Pillow and the Liberation fonts. Same look and watermark as the CNG Part 4 cards
(generated/CNG/part-04/make_part04_figures.py). Quotes are verbatim sentences from the article.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]

# ---- Pull quotes: same look as table-tools' renderPullquoteHtml (sop-blockquote-image.md), drawn at 2x
def descriptor(t):
    import re
    w = re.sub(r"[^a-zA-Z0-9 ]", "", t).split()[:6]
    return "".join(x.lower() if i == 0 else x.capitalize() for i, x in enumerate(w))

def pullquote(text):
    S = 2
    f = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf", 24 * S)
    g1 = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf", 48 * S)
    g2 = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf", 20 * S)
    wm = ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", 11 * S)
    maxw = (640 - 8 - 44 - 52) * S
    d0 = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    tw = lambda s, ft: d0.textlength(s, font=ft)
    lead = tw("“", g1) + 4 * S
    words, lines, cur = text.split(), [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        room = maxw - (lead if not lines else 0) - tw("”", g2) - 2 * S
        if tw(cand, f) <= room or not cur:
            cur = cand
        else:
            lines.append(cur); cur = w
    lines.append(cur)
    lh = int(24 * 1.3 * S)
    widths = [tw(l, f) + (lead if i == 0 else 0) + (tw("”", g2) + 2 * S if i == len(lines) - 1 else 0)
              for i, l in enumerate(lines)]
    inner = int(max(widths))
    W = 8 * S + 52 * S + inner + 44 * S
    H = 10 * S + lh * len(lines) + 4 * S + 14 * S + 8 * S
    im = Image.new("RGB", (W, H), "#d2e8ee")
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 8 * S - 1, H], fill="#005f73")
    y = 10 * S
    for i, l in enumerate(lines):
        x = 8 * S + 52 * S + (inner - widths[i]) / 2
        base = y + int(lh * 0.78)
        if i == 0:
            d.text((x, base + 10 * S), "“", font=g1, fill="#005f73", anchor="ls")
            x += lead
        d.text((x, base), l, font=f, fill="#003366", anchor="ls")
        if i == len(lines) - 1:
            d.text((x + tw(l, f) + 2 * S, base), "”", font=g2, fill="#005f73", anchor="ls")
        y += lh
    d.text((W - 44 * S, H - 8 * S), "owensappliedthinking.com", font=wm, fill="#5a7a8f", anchor="rs")
    name = f"christmas-final-pullquote-{descriptor(text)}.png"
    im.save(os.path.join(OUT, name))
    return name

QUOTES = (
    "I had two hours. It was Christmas out there.",
    "No incomplete to finish, no course to drop and retake, no procedural path. The door was simply closed.",
    "What I know is that CE wanted me, and I had something to offer it, and the work I did for the next four decades was real and useful and grounded in the things those courses actually taught.",
)

for q in QUOTES:
    print(pullquote(q))
