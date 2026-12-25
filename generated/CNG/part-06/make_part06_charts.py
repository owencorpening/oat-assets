#!/usr/bin/env python3
"""Draw the CNG Part 6 (California) charts from the CSVs beside this script.

Usage: python3 make_part06_charts.py <output dir>
Needs matplotlib and the Inter font. Data and sources: sources.md.
"""
import csv, os, sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

# OAT design system palette (oat-standards/standards/design-system.md)
INK, GRANITE, STONE, PAPER, WATER, BRASS = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF", "#005F73", "#7A5A07"
for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "font.size": 13, "text.color": INK, "axes.edgecolor": STONE,
                     "xtick.color": GRANITE, "ytick.color": GRANITE})

def rows(name):
    with open(os.path.join(HERE, name), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

def finish(fig, ax, name, title, subtitle, source):
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    ax.tick_params(length=0)
    fig.text(0.02, 0.93, title, fontsize=17, fontweight="bold")
    fig.text(0.02, 0.86, subtitle, fontsize=12, color=GRANITE)
    fig.text(0.02, 0.03, source, fontsize=9, color=GRANITE)
    fig.savefig(os.path.join(OUT, name), dpi=200, facecolor=PAPER)
    plt.close(fig)

# ---- California prices by month. A month EIA hasn't reported breaks the line.
data = rows("part06-chart-caPrices.csv")
num = lambda v: float(v) if v else float("nan")
gasoline = [num(r["gasoline_usd_per_gal"]) for r in data]
cng = [num(r["home_cng_usd_per_gge"]) for r in data]
fig, ax = plt.subplots(figsize=(7, 4.2))
fig.subplots_adjust(left=0.08, right=0.80, top=0.80, bottom=0.20)
ax.plot(gasoline, color=GRANITE, lw=2.4)
ax.plot(cng, color=WATER, lw=3.2)
last = max(i for i, v in enumerate(cng) if v == v)
ax.text(len(data) - 0.6, gasoline[-1], f"Gasoline\n${gasoline[-1]:.2f}", va="center", color=GRANITE, fontsize=12)
ax.text(last + 0.4, cng[last], f"Home CNG\n${cng[last]:.2f} (Aug)", va="center", color=WATER, fontsize=12, fontweight="bold")
ax.set_ylim(0, 7); ax.set_xlim(-0.8, len(data) - 1); ax.tick_params(axis="x", pad=8)
ax.set_yticks([0, 2, 4, 6], ["$0", "$2", "$4", "$6"])
ax.set_xticks([0, 6, 12, 18], ["Jan 2025", "Jul", "Jan 2026", "Jul"])
ax.grid(axis="y", color=STONE, lw=0.6); ax.set_axisbelow(True)
finish(fig, ax, "part06-chart-caPrices.png", "The gap at the California pump",
       "Dollars per gallon, or per gallon-equivalent before compressor electricity",
       "Source: U.S. EIA, all-grades gasoline and residential natural gas; DOE, 123.57 cubic feet per\n"
       "gallon-equivalent. Gap in the CNG line: no EIA gas price for April or May 2026.")

# ---- CNG retrofit systems on CARB's list, by model year
data = rows("part06-chart-carbCngKits.csv")
years = [int(r["model_year"]) for r in data]
light = [int(r["car_or_light_truck"]) for r in data]
heavy = [int(r["medium_or_heavy"]) for r in data]
fig, ax = plt.subplots(figsize=(7, 4.2))
fig.subplots_adjust(left=0.04, right=0.97, top=0.80, bottom=0.20)
ax.bar(years, light, color=BRASS, width=0.72)
ax.bar(years, heavy, bottom=light, color=GRANITE, width=0.72, edgecolor=PAPER, linewidth=1)
for y, a, b in zip(years, light, heavy):
    ax.text(y, a + b + 0.2, str(a + b), ha="center", fontsize=11.5, color=GRANITE)
ax.text(2016.2, 9.6, "Medium- and heavy-duty", color=GRANITE, fontsize=12, fontweight="bold")
ax.text(2016.2, 8.6, "Cars and light trucks: none after 2013", color=BRASS, fontsize=12, fontweight="bold")
ax.set_ylim(0, 12); ax.set_yticks([]); ax.set_xticks(range(2012, 2027, 2))
finish(fig, ax, "part06-chart-carbCngKits.png", "Few CNG kits, and none for a newer car",
       "CNG conversion systems certified for sale in California, by vehicle model year",
       "Source: California Air Resources Board, certified retrofit systems, list updated December 16, 2026.\n"
       "Counts each listed vehicle or engine family. CNG/diesel dual-fuel systems left out.")
