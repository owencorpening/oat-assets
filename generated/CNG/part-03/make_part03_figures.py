#!/usr/bin/env python3
"""Draw CNG Part 3 ("The Year America Breathed Again") figures and pull quotes.

Usage: python3 make_part03_figures.py <output dir>
Needs matplotlib, Pillow, the Inter font and Liberation Sans Italic (Arial metrics).
Data and sources: sources.md beside the output.
"""
import sys, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

# OAT design system palette (oat-standards/standards/design-system.md)
INK, GRANITE, STONE, PAPER = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF"
WATER, TEAL, BRASS_DEEP = "#005F73", "#0A9396", "#7A5A07"

for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "font.size": 13, "text.color": INK,
                     "axes.edgecolor": STONE, "axes.labelcolor": GRANITE,
                     "xtick.color": GRANITE, "ytick.color": GRANITE})

def finish(fig, ax, name):
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    fig.savefig(os.path.join(OUT, name), dpi=200, facecolor=PAPER)
    plt.close(fig)

# ---- Figure 1: CO2 per unit of energy (EPA GHG Emission Factors Hub 2024, Table 1)
fuels = [("Diesel (distillate No. 2)", 73.96), ("Motor gasoline", 70.22), ("Natural gas", 53.06)]
fig, ax = plt.subplots(figsize=(7, 3.7))
fig.subplots_adjust(left=0.30, right=0.93, top=0.79, bottom=0.25)
for i, (name, v) in enumerate(fuels):
    c = WATER if name == "Natural gas" else GRANITE
    ax.barh(i, v, color=c, height=0.62)
    ax.text(v + 1, i, f"{v:.2f}", va="center", ha="left", fontsize=13,
            fontweight="bold" if name == "Natural gas" else "normal", color=c)
ax.set_yticks(range(len(fuels)), [f[0] for f in fuels])
ax.set_xlim(0, 85)
ax.set_xlabel("kg CO₂ per million Btu burned")
ax.tick_params(axis="y", length=0)
gas, gasoline, diesel = 53.06, 70.22, 73.96
fig.text(0.02, 0.93, "Same energy, less carbon", fontsize=17, fontweight="bold", color=INK)
fig.text(0.02, 0.85, f"Natural gas: {100*(gasoline-gas)/gasoline:.0f}% less CO₂ than gasoline, "
         f"{100*(diesel-gas)/diesel:.0f}% less than diesel", fontsize=12, color=GRANITE)
fig.text(0.02, 0.03, "Source: U.S. EPA, GHG Emission Factors Hub (2024), Table 1", fontsize=10, color=GRANITE)
finish(fig, ax, "part03-chart-co2PerEnergy.png")

# ---- Figure 2: US transit buses by fuel (APTA 2023 Fact Book via DOE AFDC, data/10302)
# 2012, 2021 and 2022 are left out on purpose: APTA published no fuel shares for them, and
# AFDC fills them in (2012 = average of 2011 and 2013; 2021-2022 = 2020's shares). See sources.md.
rows = [  # year, diesel, gasoline, natural gas, hybrid, biodiesel, other
 (2007,52068.702,391.494,10178.844,1500.727,0,1109.233),
 (2008,46687.212,332.530,12303.610,2527.228,4389.396,266.024),
 (2009,44669.248,453.824,11864.256,3176.768,4149.248,518.656),
 (2010,43585.262,463.673,12320.454,4636.730,5100.403,132.478),
 (2011,43926.125,553.400,12866.550,6087.400,5464.825,276.700),
 (2013,40051.257,711.390,11951.352,12733.881,5477.703,213.417),
 (2014,42467.676,650.130,11031.138,11691.804,5030.213,195.039),
 (2015,39139.933,773.449,15391.272,11414.858,5223.390,132.040),
 (2016,36091.217,1130.544,18218.552,11391.980,4990.904,132.784),
 (2017,32717.939,1382.965,20799.729,10557.996,6662.267,266.104),
 (2018,29988.574,1076.145,20446.755,14994.287,4591.552,645.687),
 (2019,30374.144,1180.813,21762.566,12859.599,5925.138,563.884),
 (2020,30846.907,1083.615,21816.782,13581.308,4045.496,1011.374),
 (2023,34568.179,1033.908,18332.258,13077.154,2552.683,1746.948),
]
years = [r[0] for r in rows]
share = lambda i: [100 * r[i] / sum(r[1:]) for r in rows]
dsl, ng, hyb = share(1), share(3), share(4)
with open(os.path.join(OUT, "part03-chart-transitBusFuel.csv"), "w") as f:
    f.write("year,diesel,gasoline,natural_gas,hybrid,biodiesel,other,natural_gas_share_pct,diesel_share_pct,hybrid_share_pct\n")
    for r, a, b, c in zip(rows, ng, dsl, hyb):
        f.write(",".join(str(x) for x in r) + f",{a:.1f},{b:.1f},{c:.1f}\n")
fig, ax = plt.subplots(figsize=(7, 4.2))
fig.subplots_adjust(left=0.09, right=0.80, top=0.80, bottom=0.14)
span = range(years[0], years[-1] + 1)
gap = lambda ys: [dict(zip(years, ys)).get(y, float("nan")) for y in span]  # NaN breaks the line
ax.plot(span, gap(dsl), color=GRANITE, lw=2.2)
ax.plot(span, gap(ng), color=WATER, lw=3.2)
ax.plot(span, gap(hyb), color=TEAL, lw=1.8, ls=(0, (4, 2)))
for ys, c, s in ((dsl, GRANITE, 5), (ng, WATER, 7), (hyb, TEAL, 5)):  # 2023 stands alone after the gap
    ax.plot(years[-1], ys[-1], "o", color=c, ms=s, clip_on=False)
for ys, lab, c, w in ((dsl, "Diesel", GRANITE, "normal"), (ng, "Natural gas", WATER, "bold"), (hyb, "Hybrid", TEAL, "normal")):
    ax.text(2023.4, ys[-1], f"{lab} {ys[-1]:.0f}%", va="center", color=c, fontsize=12, fontweight=w)
ax.text(2007, ng[0] - 4.5, f"{ng[0]:.0f}%", color=WATER, fontsize=11, ha="center")
ax.set_ylim(0, 85); ax.set_xlim(2006.5, 2023.3)
ax.set_xticks([2007, 2011, 2015, 2019, 2023])
ax.set_yticks([0, 20, 40, 60, 80], ["0%", "20%", "40%", "60%", "80%"])
ax.grid(axis="y", color=STONE, lw=0.6); ax.set_axisbelow(True)
ax.tick_params(length=0)
fig.text(0.02, 0.93, "Transit buses already run on natural gas", fontsize=17, fontweight="bold", color=INK)
fig.text(0.02, 0.86, "Share of U.S. transit buses by fuel, 2007–2023 (gaps: no data for 2012, 2021, 2022)", fontsize=12, color=GRANITE)
fig.text(0.02, 0.03, "Source: APTA 2023 Public Transportation Fact Book, via U.S. DOE Alternative Fuels Data Center",
         fontsize=9.5, color=GRANITE)
finish(fig, ax, "part03-chart-transitBusFuel.png")
print(f"NG share {ng[0]:.1f}% -> {ng[-1]:.1f}% (peak {max(ng):.1f}% in {years[ng.index(max(ng))]}); "
      f"diesel {dsl[0]:.1f}% -> {dsl[-1]:.1f}%; hybrid {hyb[-1]:.1f}%")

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
    name = f"part03-pullquote-{descriptor(text)}.png"
    im.save(os.path.join(OUT, name))
    return name

for q in ("CNG conversion bays had replaced shuttered car dealerships.",
          "The kind of problems you can fix with a wrench and an invoice, not a treaty."):
    print(pullquote(q))
