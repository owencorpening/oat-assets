#!/usr/bin/env python3
"""Draw the diagrams and the chart added to water series Parts II, III and IV
to close their image-free runs (oat-content issue #74).

Usage: python3 make_parts_02_04_figures.py
Writes each PNG beside its CSV in part-02/, part-03/ and part-04/.
Needs matplotlib and the Inter font. Words and numbers come from the CSVs; see
each part's sources.md. Diagrams carry no numbers on purpose: they show the
article's argument, not data. The one chart uses only the two figures the
article cites, from the documents it links to.
"""
import csv, os, textwrap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, FancyBboxPatch

HERE = os.path.dirname(os.path.abspath(__file__))

# OAT design system palette (oat-standards/standards/design-system.md)
INK, GRANITE, STONE, PAPER, WATER, TEAL = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF", "#005F73", "#0A9396"
TINT = "#E6F0F2"  # light water tint for box fills
SITE = "owensappliedthinking.com"
ARGUMENT = "Diagram of the article's argument, not measured data"

for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "text.color": INK})

W = 7.0          # inches; saved at 200 dpi = 1400 px
BODY = 11.5      # pt
LH = 0.215       # inches per wrapped line at BODY size
PAD = 0.14


def rows_of(path):
    with open(os.path.join(HERE, path), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def grouped(path, key, val):
    out = {}
    for r in rows_of(path):
        out.setdefault(r[key], []).append(r[val])
    return out


def chars(width_in, size=BODY):
    return max(12, int(width_in * 72 / (size * 0.51)))


def frame(height, title, subtitle):
    fig = plt.figure(figsize=(W, height))
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, W); ax.set_ylim(0, height); ax.axis("off")
    ax.text(PAD, height - 0.36, title, fontsize=17, fontweight="bold", va="center")
    ax.text(PAD, height - 0.70, subtitle, fontsize=12, color=GRANITE, va="center")
    return fig, ax


def footer(ax, note=ARGUMENT):
    ax.text(PAD, 0.2, note, fontsize=10, color=GRANITE, va="center")
    ax.text(W - PAD, 0.2, SITE, fontsize=10, color=GRANITE, va="center", ha="right")


def save(fig, path):
    fig.savefig(os.path.join(HERE, path), dpi=200, facecolor=PAPER)
    plt.close(fig)
    print(path)


# ---- Columns: a header bar over a list of points, optional arrows between columns
def columns(csv_path, title, subtitle, colors=None, arrows=False, note=ARGUMENT):
    cols = grouped(csv_path, "group", "item")
    n = len(cols)
    gap = 0.42 if arrows else 0.22
    bw = (W - 2 * PAD - gap * (n - 1)) / n
    wrap_body = chars(bw - 0.28)
    wrap_head = chars(bw - 0.28, 13)
    heads = {g: textwrap.wrap(g, wrap_head) for g in cols}
    head_lines = max(len(h) for h in heads.values())
    head = 0.22 + 0.24 * head_lines
    body = max(sum(LH * len(textwrap.wrap(i, wrap_body, break_on_hyphens=False)) + 0.13 for i in items)
               for items in cols.values())
    height = 1.0 + head + 0.18 + body + 0.12 + 0.52
    fig, ax = frame(height, title, subtitle)
    top, bottom = height - 1.0, 0.52
    colors = colors or [WATER] * n
    for i, ((group, items), c) in enumerate(zip(cols.items(), colors)):
        x = PAD + i * (bw + gap)
        ax.add_patch(Rectangle((x, bottom), bw, top - bottom, fc=PAPER, ec=STONE, lw=1.2))
        ax.add_patch(Rectangle((x, top - head), bw, head, fc=c, ec=c, lw=1.2))
        ax.text(x + 0.14, top - head / 2, "\n".join(heads[group]), fontsize=13, fontweight="bold",
                color=PAPER, va="center", linespacing=1.2)
        y = top - head - 0.18
        for item in items:
            lines = textwrap.wrap(item, wrap_body, break_on_hyphens=False)
            ax.text(x + 0.14, y, "\n".join(lines), fontsize=BODY, va="top", linespacing=1.3)
            y -= LH * len(lines) + 0.13
        if arrows and i < n - 1:
            ax.annotate("", xy=(x + bw + gap - 0.05, (top + bottom) / 2), xytext=(x + bw + 0.05, (top + bottom) / 2),
                        arrowprops=dict(arrowstyle="-|>", color=GRANITE, lw=2, mutation_scale=16))
    footer(ax, note)
    save(fig, csv_path.replace(".csv", ".png"))


# ---- Chains: vertical steps joined by arrows; several chains side by side
def chains(csv_path, title, subtitle, link=False, last_highlight=False, note=ARGUMENT, steps_linked=None):
    ch = grouped(csv_path, "chain", "step")
    n = len(ch)
    gap = 0.5 if link else 0.3
    bw = (W - 2 * PAD - gap * (n - 1)) / n
    wrap = chars(bw - 0.3)
    arrow = 0.3
    box_h = {k: [0.2 + LH * len(textwrap.wrap(s, wrap, break_on_hyphens=False)) for s in v] for k, v in ch.items()}
    col_h = max(sum(h) + arrow * (len(h) - 1) for h in box_h.values())
    height = 1.0 + 0.42 + col_h + 0.2 + 0.5
    fig, ax = frame(height, title, subtitle)
    top = height - 1.0
    for i, (name, steps) in enumerate(ch.items()):
        x = PAD + i * (bw + gap)
        ax.text(x, top - 0.18, name, fontsize=12.5, fontweight="bold", color=WATER, va="center")
        y = top - 0.42
        for j, (s, h) in enumerate(zip(steps, box_h[name])):
            hot = last_highlight and j == len(steps) - 1
            ax.add_patch(FancyBboxPatch((x, y - h), bw, h, boxstyle="round,pad=0,rounding_size=0.06",
                                        fc=WATER if hot else TINT, ec=WATER, lw=1.2))
            ax.text(x + 0.15, y - h / 2, "\n".join(textwrap.wrap(s, wrap, break_on_hyphens=False)),
                    fontsize=BODY, va="center", linespacing=1.3, color=PAPER if hot else INK,
                    fontweight="bold" if hot else "normal")
            if j < len(steps) - 1 and (steps_linked is None or steps_linked[i]):
                ax.annotate("", xy=(x + bw / 2, y - h - arrow + 0.03), xytext=(x + bw / 2, y - h - 0.03),
                            arrowprops=dict(arrowstyle="-|>", color=GRANITE, lw=1.8, mutation_scale=14))
            y -= h + arrow
        if link and i < n - 1:
            mid = top - 0.42 - col_h / 2
            ax.annotate("", xy=(x + bw + gap - 0.06, mid), xytext=(x + bw + 0.06, mid),
                        arrowprops=dict(arrowstyle="-|>", color=GRANITE, lw=2, mutation_scale=16))
    footer(ax, note)
    save(fig, csv_path.replace(".csv", ".png"))


# ---- Table: a coloured label cell, then one or two text cells per row
def table(csv_path, title, subtitle, headers, widths, note=ARGUMENT):
    rows = rows_of(csv_path)
    keys = list(rows[0].keys())
    total = W - 2 * PAD
    ws = [total * w for w in widths]
    wraps = [chars(w - 0.28, 14.5 if k == 0 else BODY) for k, w in enumerate(ws)]  # bold label runs wide
    cells = [[textwrap.wrap(r[k], wraps[c], break_on_hyphens=False) for c, k in enumerate(keys)] for r in rows]
    heights = [0.22 + max(LH * len(c) for c in row) for row in cells]
    hh = 0.36
    height = 1.0 + hh + sum(heights) + 0.2 + 0.5
    fig, ax = frame(height, title, subtitle)
    y = height - 1.0
    x = PAD
    for c, (h, w) in enumerate(zip(headers, ws)):
        ax.text(x + 0.14, y - hh / 2, h, fontsize=11, fontweight="bold", color=GRANITE, va="center")
        x += w
    y -= hh
    ax.plot([PAD, W - PAD], [y, y], color=STONE, lw=1.2)
    for row, h in zip(cells, heights):
        x = PAD
        for c, (lines, w) in enumerate(zip(row, ws)):
            if c == 0:
                ax.add_patch(Rectangle((x, y - h + 0.04), w - 0.08, h - 0.08, fc=WATER, ec=WATER))
            ax.text(x + 0.14, y - h / 2, "\n".join(lines), fontsize=12.5 if c == 0 else BODY,
                    fontweight="bold" if c == 0 else "normal", color=PAPER if c == 0 else INK,
                    va="center", linespacing=1.3)
            x += w
        y -= h
        ax.plot([PAD, W - PAD], [y, y], color=STONE, lw=1.0)
    footer(ax, note)
    save(fig, csv_path.replace(".csv", ".png"))


# ---- Part III chart: what two neutral bodies already cost a year (sourced)
def budgets(csv_path):
    rows = rows_of(csv_path)
    height = 3.4
    fig, ax0 = frame(height, "Neutral bodies already work across front lines",
                     "What two of them spend in a year, in € million, as each reports it")
    ax = fig.add_axes([0.40, 0.30, 0.50, 0.42])
    labels = [f"{r['body']}\n{r['measure']}, {r['year']}" for r in rows]
    vals = [float(r["eur_million"]) for r in rows]
    ax.barh(range(len(rows)), vals, color=WATER, height=0.55)
    ax.set_yticks(range(len(rows)), labels, fontsize=11)
    ax.invert_yaxis()
    for i, v in enumerate(vals):
        ax.text(v + 30, i, f"€{v:,.1f}M", va="center", fontsize=12, fontweight="bold", color=INK)
    ax.set_xlim(0, max(vals) * 1.22)
    ax.xaxis.set_visible(False)
    for s in ("top", "right", "bottom"):
        ax.spines[s].set_visible(False)
    ax.spines["left"].set_color(STONE)
    ax.tick_params(axis="y", length=0)
    ax0.text(PAD, 0.52, "Sources: IAEA, Programme and Budget 2024–2025, GC(67)/5; MSF International Financial Report 2023.",
             fontsize=9.5, color=GRANITE, va="center")
    footer(ax0, "Chart: OAT")
    save(fig, csv_path.replace(".csv", ".png"))


if __name__ == "__main__":
    # Part II
    columns("part-02/part02-diagram-threeControls.csv", "Three physical controls keep the water clean",
            "Pressure, not treatment alone, decides what reaches the tap")
    columns("part-02/part02-diagram-wastewaterBridge.csv", "The wastewater bridge",
            "What each watershed hub does with its wastewater", colors=(GRANITE, WATER, TEAL))
    table("part-02/part02-diagram-retentionModel.csv", "Ownable, not just operable",
          "Four parts of the article's plan to keep trained operators in the village",
          ["Part", "How it works", "Where it leads"], [0.24, 0.38, 0.38],
          note="Diagram of the article's proposal, not measured data")
    chains("part-02/part02-diagram-basraFailureChain.csv", "Maintenance is the system",
           "The Basra plant: one missing part, step by step", last_highlight=True,
           note="Diagram of the article's account")
    columns("part-02/part02-diagram-smsHeartbeat.csv", "The SMS heartbeat",
            "Preventive maintenance as a state machine, not a calendar", arrows=False)
    # Part III
    budgets("part-03/part03-chart-neutralBodyBudgets.csv")
    chains("part-03/part03-diagram-rapidDeployment.csv", "Rapid deployment, from alarm to public report",
           "The IWEC protocol for a damaged pipeline", note="Diagram of the article's proposal, not measured data")
    chains("part-03/part03-diagram-enforcementCase.csv", "Enforcement without armies",
           "The article's case study, step by step", last_highlight=True,
           note="Diagram of the article's scenario, not measured data")
    table("part-03/part03-diagram-phases.csv", "Five phases, from treaty text to global norm",
          "What each phase of the plan builds", ["Phase", "What it builds"], [0.36, 0.64],
          note="Diagram of the article's proposal, not measured data")
    # Part IV
    chains("part-04/part04-diagram-migrationDominoes.csv", "Water crises cascade across borders",
           "The article's two examples of one failed watershed straining the next",
           note="Diagram of the article's argument; the Nile chain is its projection")
    table("part-04/part04-diagram-fourFatalFlaws.csv", "The four fatal flaws, and the fix for each",
          "Same structural failures in every watershed", ["Flaw", "The problem", "The fix"], [0.28, 0.38, 0.34])
    chains("part-04/part04-diagram-hostageParadox.csv", "The infrastructure hostage paradox",
           "Why downstream nations can't retaliate, and how interdependence breaks the cycle", link=True,
           steps_linked=(True, False))
    table("part-04/part04-diagram-failureModeTiers.csv", "Start with the easy wins",
          "Failure modes in order of difficulty", ["Failure mode", "Watershed", "Engineering fix"], [0.42, 0.24, 0.34])
    columns("part-04/part04-diagram-coloradoPillars.csv", "Why the Colorado Compact holds",
            "Four pieces of governance the article says Asia's basins lack",
            colors=(WATER, WATER, WATER, WATER))
