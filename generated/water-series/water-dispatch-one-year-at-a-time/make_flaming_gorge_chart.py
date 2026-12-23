#!/usr/bin/env python3
"""Draw the Flaming Gorge storage chart for "One Year at a Time" (oat-content #74).

Usage: python3 make_flaming_gorge_chart.py
Reads the CSV beside it (Bureau of Reclamation daily storage) and writes the PNG.
Needs matplotlib and the Inter font. See sources.md.
"""
import csv, datetime as dt, os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm

NAME = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                    "water-dispatch-one-year-at-a-time-chart-flamingGorgeStorage")
# OAT design system palette (oat-standards/standards/design-system.md)
INK, GRANITE, STONE, PAPER, WATER = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF", "#005F73"
CONTEXT = "#B9B4AA"
for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "text.color": INK})

years = {}
with open(NAME + ".csv", newline="") as f:
    for r in csv.DictReader(f):
        d = dt.date.fromisoformat(r["date"])
        if (d.month, d.day) != (2, 29):  # one shared 365-day axis
            years.setdefault(d.year, []).append((d.replace(year=2001), float(r["storage_acre_feet"]) / 1e6))

W, H = 7.0, 5.0
fig = plt.figure(figsize=(W, H))
bg = fig.add_axes([0, 0, 1, 1]); bg.set_xlim(0, W); bg.set_ylim(0, H); bg.axis("off")
bg.text(0.14, H - 0.36, "Flaming Gorge's buffer is the lowest since 2000", fontsize=17, fontweight="bold", va="center")
bg.text(0.14, H - 0.70, "Water stored in Flaming Gorge Reservoir by day, million acre-feet", fontsize=12, color=GRANITE, va="center")
bg.text(0.14, 0.45, "Source: U.S. Bureau of Reclamation, daily reservoir storage, through Dec 21, 2026.",
        fontsize=10, color=GRANITE, va="center")
bg.text(0.14, 0.2, "Chart: OAT. Scale starts at 2.0.", fontsize=10, color=GRANITE, va="center")
bg.text(W - 0.14, 0.2, "owensappliedthinking.com", fontsize=10, color=GRANITE, va="center", ha="right")

ax = fig.add_axes([0.075, 0.185, 0.765, 0.635])
for y, pts in years.items():
    if y != 2026:
        ax.plot(*zip(*pts), color=CONTEXT, lw=0.9, alpha=0.75)
now = years[2026]
ax.plot(*zip(*now), color=WATER, lw=3)
ax.plot(*now[-1], "o", color=WATER, ms=7, clip_on=False)
ax.text(now[-1][0] + dt.timedelta(9), now[-1][1], f"2026\n{now[-1][1]:.2f}", color=WATER, fontsize=12.5,
        fontweight="bold", va="center", linespacing=1.2)
ax.text(dt.date(2002, 1, 3), 3.2, "2000–2025,\none line\na year", color=GRANITE, fontsize=11, va="center", linespacing=1.25)
start = dt.date(2001, 4, 23)
v = dict(now)[start]
ax.plot(start, v, "o", color=PAPER, mec=WATER, mew=2.2, ms=8, zorder=5)
ax.annotate(f"Apr 23: extra releases\nto Lake Powell begin ({v:.2f})", xy=(start, v - 0.03), xytext=(dt.date(2001, 1, 12), 2.27),
            fontsize=11.5, fontweight="bold", va="center", linespacing=1.3,
            arrowprops=dict(arrowstyle="-", color=INK, lw=1, shrinkB=4))
ax.set_ylim(2.0, 3.75); ax.set_xlim(dt.date(2001, 1, 1), dt.date(2001, 12, 31))
ax.set_yticks([2.0, 2.5, 3.0, 3.5])
ax.set_xticks([dt.date(2001, m, 1) for m in (1, 4, 7, 10)], ["Jan", "Apr", "Jul", "Oct"], ha="left")
ax.grid(axis="y", color=STONE, lw=0.8); ax.set_axisbelow(True)
for s in ("top", "right", "left"):
    ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color(STONE)
ax.tick_params(length=0, labelsize=11, labelcolor=GRANITE)
fig.savefig(NAME + ".png", dpi=200, facecolor=PAPER)

# Facts used in the caption and sources.md
old = min((v, y) for y, p in years.items() if y != 2026 for _, v in p)
print("Apr 23 2026", v, "last", now[-1], "drop", v - now[-1][1], "2000-2025 minimum", old)
print("first 2026 day below it", next(d for d, x in now if x < old[0]))
drops = sorted((dict(p)[start] - dict(p)[dt.date(2001, 12, 21)], y) for y, p in years.items())
print("largest Apr 23-Dec 21 drops", drops[-3:])
