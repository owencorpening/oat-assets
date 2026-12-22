#!/usr/bin/env python3
"""Draw CNG Part 4 ("The Decade of Restoration") diagrams and pull quotes.

Usage: python3 make_part04_figures.py <output dir>
Needs matplotlib, Pillow, the Inter font and Liberation Sans Italic (Arial metrics).
The words in the diagrams come from the CSVs beside this script; see sources.md.
The diagrams carry no numbers on purpose: the article cites no source for its own.
"""
import csv, os, sys, textwrap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

# OAT design system palette (oat-standards/standards/design-system.md)
INK, GRANITE, STONE, PAPER, WATER = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF", "#005F73"
SITE = "owensappliedthinking.com"

for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "text.color": INK})

def groups(name):
    """CSV rows (group, item) as an ordered {group: [items]}."""
    out = {}
    with open(os.path.join(HERE, name), encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            out.setdefault(r["group"], []).append(r["item"])
    return out

def diagram(name, title, subtitle, cols, height, wrap, colors, arrows):
    W = 7.0
    fig = plt.figure(figsize=(W, height))
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, W); ax.set_ylim(0, height); ax.axis("off")
    ax.text(0.14, height - 0.36, title, fontsize=17, fontweight="bold", va="center")
    ax.text(0.14, height - 0.70, subtitle, fontsize=12, color=GRANITE, va="center")
    gap = 0.42 if arrows else 0.25
    bw = (W - 0.28 - gap * (len(cols) - 1)) / len(cols)
    top, bottom, head = height - 1.0, 0.52, 0.46
    for i, ((group, items), c) in enumerate(zip(cols.items(), colors)):
        x = 0.14 + i * (bw + gap)
        ax.add_patch(Rectangle((x, bottom), bw, top - bottom, fc=PAPER, ec=STONE, lw=1.2))
        ax.add_patch(Rectangle((x, top - head), bw, head, fc=c, ec=c, lw=1.2))
        ax.text(x + 0.14, top - head / 2, group, fontsize=13, fontweight="bold", color=PAPER, va="center")
        y = top - head - 0.18
        for item in items:
            lines = textwrap.wrap(item, wrap, break_on_hyphens=False)
            ax.text(x + 0.14, y, "\n".join(lines), fontsize=11.5, va="top", linespacing=1.3)
            y -= 0.215 * len(lines) + 0.13
        if arrows and i < len(cols) - 1:
            ax.annotate("", xy=(x + bw + gap - 0.05, (top + bottom) / 2), xytext=(x + bw + 0.05, (top + bottom) / 2),
                        arrowprops=dict(arrowstyle="-|>", color=GRANITE, lw=2, mutation_scale=16))
    ax.text(0.14, 0.2, "The article's scenario, not measured data", fontsize=10, color=GRANITE, va="center")
    ax.text(W - 0.14, 0.2, SITE, fontsize=10, color=GRANITE, va="center", ha="right")
    fig.savefig(os.path.join(OUT, name), dpi=200, facecolor=PAPER)
    plt.close(fig)

diagram("part04-diagram-decarbonizationPhases.png", "Decarbonization in three steps",
        "Each phase adds to the one before it", groups("part04-diagram-decarbonizationPhases.csv"),
        3.6, 22, (WATER, WATER, WATER), arrows=True)
diagram("part04-diagram-refineryProducts.png", "The end of boutique gasoline",
        "What disappears and what is still made after the CNG transition",
        groups("part04-diagram-refineryProducts.csv"), 3.75, 38, (GRANITE, WATER), arrows=False)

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
    name = f"part04-pullquote-{descriptor(text)}.png"
    im.save(os.path.join(OUT, name))
    return name

for q in ("The profit model shifted from high-margin new sales to high-volume conversions, rebuilds, and CNG system installations.",
          "Americans tolerated the inconvenience of vapor recovery handles because they accepted smog as inevitable.",
          "America hadn't just transitioned its fuel source. It had rebuilt its relationship with machines, maintenance, and self-reliance."):
    print(pullquote(q))
