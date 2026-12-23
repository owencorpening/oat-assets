#!/usr/bin/env python3
"""Draw the charts and diagrams that close the image gaps (oat-content #74).

Usage: python3 make_image_gap_figures.py <oat-assets root>
Writes each figure into its article's folder under generated/. Needs matplotlib
and the Inter font. Palette and type follow oat-standards/standards/design-system.md.
Charts plot only numbers the article sources; see sources.md beside this script.
Diagrams carry the article's own plan or argument and say so on the image.
"""
import os, sys, textwrap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, FancyBboxPatch

ROOT = sys.argv[1]
INK, GRANITE, STONE, PAPER, WATER, TEAL = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF", "#005F73", "#0A9396"
CONTEXT = "#B9B4AA"  # a darker stone, for the context series in a chart
SITE = "owensappliedthinking.com"

for f in fm.findSystemFonts():
    if "Inter" in os.path.basename(f) and "Display" not in f:
        fm.fontManager.addfont(f)
plt.rcParams.update({"font.family": "Inter", "text.color": INK})


def out(rel):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


def canvas(height, title, subtitle, footer):
    W = 7.0
    fig = plt.figure(figsize=(W, height))
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, W); ax.set_ylim(0, height); ax.axis("off")
    ax.text(0.14, height - 0.36, title, fontsize=17, fontweight="bold", va="center")
    ax.text(0.14, height - 0.70, subtitle, fontsize=12, color=GRANITE, va="center")
    ax.text(0.14, 0.2, footer, fontsize=10, color=GRANITE, va="center")
    ax.text(W - 0.14, 0.2, SITE, fontsize=10, color=GRANITE, va="center", ha="right")
    return fig, ax, W


def save(fig, rel):
    fig.savefig(out(rel), dpi=200, facecolor=PAPER)
    plt.close(fig)
    print(rel)


def columns(rel, title, subtitle, footer, cols, height, wrap, colors, arrows):
    """Boxed columns, each a heading and short items, optionally joined by arrows.
    The figure grows to fit the longest column; `height` is a minimum."""
    hfont = 12.5 if len(cols) < 4 else 11.5
    wrapped = [[textwrap.wrap(it, wrap, break_on_hyphens=False) for it in items] for _, items in cols]
    need = max(sum(0.21 * len(l) + 0.13 for l in col) for col in wrapped)
    head = 0.46
    height = max(height, 1.0 + head + 0.18 + need + 0.12 + 0.52)
    fig, ax, W = canvas(height, title, subtitle, footer)
    gap = 0.42 if arrows else 0.25
    bw = (W - 0.28 - gap * (len(cols) - 1)) / len(cols)
    top, bottom = height - 1.0, 0.52
    for i, ((group, _), lines_list, c) in enumerate(zip(cols, wrapped, colors)):
        x = 0.14 + i * (bw + gap)
        ax.add_patch(Rectangle((x, bottom), bw, top - bottom, fc=PAPER, ec=STONE, lw=1.2))
        ax.add_patch(Rectangle((x, top - head), bw, head, fc=c, ec=c, lw=1.2))
        ax.text(x + 0.12, top - head / 2, group, fontsize=hfont, fontweight="bold", color=PAPER, va="center")
        y = top - head - 0.18
        for lines in lines_list:
            ax.text(x + 0.12, y, "\n".join(lines), fontsize=11, va="top", linespacing=1.3)
            y -= 0.21 * len(lines) + 0.13
        if arrows and i < len(cols) - 1:
            ax.annotate("", xy=(x + bw + gap - 0.05, (top + bottom) / 2), xytext=(x + bw + 0.05, (top + bottom) / 2),
                        arrowprops=dict(arrowstyle="-|>", color=GRANITE, lw=2, mutation_scale=16))
    save(fig, rel)


# ---- Water Part X: one segment's 36 months (section 7) ----
def three_year_cycle():
    rel = "generated/water-series/part-10/part10-diagram-threeYearCycle.png"
    fig, ax, W = canvas(3.6, "Thirty-six months for one modular segment",
                        "The three-year cycle covers one segment, not the whole corridor",
                        "The article's plan, not measured data")
    phases = [(1, 12, "Factory production", "pipes, pumps, turbines, rail"),
              (13, 18, "Transport", "by rail or ship to site"),
              (19, 30, "On-site assembly", "and integration"),
              (31, 36, "Commissioning", "testing, certification")]
    x0, x1 = 2.35, W - 0.2
    sx = lambda m: x0 + (m - 1) / 36 * (x1 - x0)
    for i, (a, b, name, note) in enumerate(phases):
        y = 2.45 - i * 0.5
        c = WATER if i % 2 == 0 else TEAL
        ax.text(0.14, y + 0.07, name, fontsize=11.5, fontweight="bold", va="center")
        ax.text(0.14, y - 0.14, note, fontsize=9.5, color=GRANITE, va="center")
        ax.add_patch(FancyBboxPatch((sx(a) + 0.015, y - 0.16), sx(b + 1) - sx(a) - 0.03, 0.32,
                                    boxstyle="round,pad=0,rounding_size=0.04", fc=c, ec="none"))
        ax.text(sx(b + 1) - 0.06, y, f"{a}–{b}", ha="right", va="center", fontsize=9.5, color=PAPER, fontweight="bold")
    for m in (1, 13, 19, 31, 37):
        ax.plot([sx(m), sx(m)], [0.62, 2.72], color=STONE, lw=0.8, zorder=0)
    ax.text(sx(1), 0.5, "Month 1", ha="left", va="center", fontsize=9.5, color=GRANITE)
    ax.text(sx(37), 0.5, "Month 36", ha="right", va="center", fontsize=9.5, color=GRANITE)
    save(fig, rel)


# ---- Water Part X: who builds, certifies, operates (section 9) ----
def who_builds():
    columns("generated/water-series/part-10/part10-diagram-whoBuildsCertifiesOperates.png",
            "Who builds, who certifies, who operates",
            "Three separate roles, none held by one global contractor",
            "The article's plan, not measured data",
            [("Manufacturing", ["Many manufacturers building to SIDC standards",
                                "Competitive bidding without quality loss",
                                "No monopoly pricing, no single bottleneck"]),
             ("Certification", ["Regional universities teach SIDC curricula",
                                "Accredited through a regional academic consortium",
                                "Academic and national, not corporate"]),
             ("Operations", ["National utilities run the corridor",
                             "Municipal utilities handle local distribution",
                             "GER gives 2–3 years of support after commissioning"])],
            4.25, 25, (WATER, TEAL, WATER), arrows=True)


# ---- Already Doing It: the hillfort search's top 100 detections ----
def hillfort_top100():
    rel = "generated/standalone/already-doing-it/already-doing-it-chart-hillfortTop100.png"
    fig, ax, W = canvas(4.25, "15 of the top 100 detections were hillforts",
                        "Molise, Italy: AI detections with confidence above 0.94, checked by hand",
                        "Data: Landauer, Maddison, Fontana & Posluschny (2025), JCAA, Table 5")
    kinds = [("Hillforts", 15, WATER), ("Villages", 10, CONTEXT), ("Field systems", 10, CONTEXT),
             ("Terrain features", 65, CONTEXT)]
    cells = [c for _, n, c in kinds for _ in range(n)]
    s, g = 0.235, 0.04
    gx, gy = 0.3, 0.6
    for i, c in enumerate(cells):
        r, k = divmod(i, 10)
        ax.add_patch(FancyBboxPatch((gx + k * (s + g), gy + (9 - r) * (s + g)), s, s,
                                    boxstyle="round,pad=0,rounding_size=0.03", fc=c, ec="none"))
    lx = gx + 10 * (s + g) + 0.35
    ax.add_patch(Rectangle((lx, 2.82), 0.2, 0.2, fc=WATER))
    ax.text(lx + 0.32, 2.92, "15 hillforts", fontsize=13, fontweight="bold", va="center")
    ax.add_patch(Rectangle((lx, 1.92), 0.2, 0.2, fc=CONTEXT))
    ax.text(lx + 0.32, 2.02, "85 false positives", fontsize=13, fontweight="bold", va="center")
    ax.text(lx + 0.32, 1.66, "10 villages", fontsize=11, color=GRANITE, va="center")
    ax.text(lx + 0.32, 1.40, "10 field systems", fontsize=11, color=GRANITE, va="center")
    ax.text(lx + 0.32, 1.14, "65 terrain features", fontsize=11, color=GRANITE, va="center")
    ax.text(lx, 0.72, "One square = one detection", fontsize=10, color=GRANITE, va="center")
    save(fig, rel)


# ---- CNG Part 1: combustion CO2 per unit of fuel energy (EPA) ----
def cng_co2():
    rel = "generated/CNG/part-01/part01-chart-co2PerMmbtu.png"
    fig, ax, W = canvas(3.0, "Natural gas emits 24% less CO₂ than gasoline",
                        "Kilograms of CO₂ per million Btu of fuel burned",
                        "Data: EPA GHG Emission Factors Hub, 2025, Table 1. Combustion only")
    rows = [("Motor gasoline", 70.22, CONTEXT), ("Natural gas", 53.06, WATER)]
    x0, scale = 1.75, (W - 1.75 - 1.0) / 75
    for i, (name, v, c) in enumerate(rows):
        y = 1.65 - i * 0.72
        ax.text(x0 - 0.15, y, name, ha="right", va="center", fontsize=12)
        ax.add_patch(FancyBboxPatch((x0, y - 0.22), v * scale, 0.44,
                                    boxstyle="round,pad=0,rounding_size=0.04", fc=c, ec="none"))
        ax.text(x0 + v * scale + 0.1, y, f"{v:.2f}", va="center", fontsize=12, fontweight="bold")
    ax.plot([x0, x0], [0.62, 2.05], color=GRANITE, lw=1)
    save(fig, rel)


# ---- Water Part VIII: bespoke vs standardized (section 3) ----
def bespoke_vs_standard():
    columns("generated/water-series/part-08/part08-diagram-bespokeVsStandardized.png",
            "Customization is the enemy of speed and scale",
            "The same corridor, built two ways",
            "The article's argument, not measured data",
            [("Bespoke", ["Site-specific redesign", "Long regulatory cycles",
                          "Contractor-locked expertise", "Decade-scale deployment"]),
             ("Standardized", ["Fixed, pre-certified designs", "Parallel manufacturing",
                               "Transferable certification", "36-month deployment cycles"])],
            3.2, 34, (GRANITE, WATER), arrows=True)


# ---- Water Part VII: the bottom-up sequence ----
def surge_sequence():
    columns("generated/water-series/part-07/part07-diagram-surgeSequence.png",
            "The surge runs from the tap outward",
            "Bottom-up: start at the household, then build outward",
            "The article's plan, not measured data",
            [("1  Plumbing", ["Household kits: taps, toilets, greywater",
                              "Fees set below tanker water"]),
             ("2  Sanitation", ["Precast septic, biodigesters",
                                "Greywater to aquifer recharge"]),
             ("3  Desalination", ["One plant per watershed",
                                  "Nuclear and gas power"]),
             ("4  Corridors", ["Water, gas, power, fiber",
                               "Too valuable to sabotage"])],
            3.1, 15, (WATER, TEAL, WATER, TEAL), arrows=True)


# ---- Water Part I: holding water for hard days (section 5) ----
def retention_options():
    columns("generated/water-series/part-01/part01-diagram-retentionOptions.png",
            "Four ways to hold water before it is lost",
            "From the surface down to the aquifer",
            "The article's plan, not measured data",
            [("Berms, dams", ["Earthen berms and check dams slow runoff"]),
             ("Wadis", ["Dry valleys used as detention basins"]),
             ("Cisterns", ["Roof runoff stored at home"]),
             ("Recharge", ["Infiltration trenches and direct aquifer recharge"])],
            2.6, 15, (WATER, TEAL, WATER, TEAL), arrows=False)


# ---- Image attribution bookmarklet: the capture flow ----
def bookmarklet_flow():
    columns("generated/standalone/image-attribution-bookmarklet/bookmarklet-diagram-captureFlow.png",
            "One click, logged at the moment of choice",
            "From the image page to a ready credit line",
            "The article's system, as the article describes it",
            [("Bookmarklet", ["Reads the page title and URL", "Finds the photographer and license"]),
             ("Apps Script", ["Checks the secret token", "Fills gaps from the Unsplash and Pexels APIs"]),
             ("Google Sheet", ["One row per image, with a timestamp", "A searchable record"]),
             ("Your post", ["Paste the formatted credit line"])],
            2.9, 14, (WATER, TEAL, WATER, TEAL), arrows=True)


# ---- Water roadmap: the Planetary Aquifer Registry's seven dimensions ----
def registry_dimensions():
    rel = "generated/water-series/roadmap/roadmap-diagram-registryDimensions.png"
    dims = [("Depletion rate", "volume per year against natural recharge"),
            ("Recharge potential", "geological capacity for managed recharge"),
            ("Intervention complexity", "engineering difficulty, terrain, access"),
            ("Cascade effect", "impact on adjacent systems"),
            ("Subsidence risk", "land surface stability"),
            ("Population dependency", "people, agriculture, habitat"),
            ("Time to critical threshold", "years before irreversible damage")]
    H = 1.15 + len(dims) * 0.42 + 0.45
    fig, ax, W = canvas(H, "Seven ways to rate an aquifer",
                        "Proposed dimensions for a Planetary Aquifer Registry",
                        "The roadmap's proposal, not measured data")
    for i, (name, note) in enumerate(dims):
        y = H - 1.2 - 0.42 * i
        ax.add_patch(FancyBboxPatch((0.14, y - 0.15), 0.3, 0.3, boxstyle="round,pad=0,rounding_size=0.05",
                                    fc=WATER if i % 2 == 0 else TEAL, ec="none"))
        ax.text(0.29, y, str(i + 1), ha="center", va="center", fontsize=11, fontweight="bold", color=PAPER)
        ax.text(0.6, y, name, va="center", fontsize=12, fontweight="bold")
        ax.text(3.3, y, note, va="center", fontsize=11, color=GRANITE)
    save(fig, rel)


# ---- Water Part X: the Two-Corps Doctrine (section 5) ----
def two_corps():
    columns("generated/water-series/part-10/part10-diagram-twoCorps.png",
            "Doctrine and execution, held apart",
            "SIDC sets the standards; GER builds to them",
            "The article's plan, not measured data",
            [("SIDC: doctrine", ["Corridor design specifications", "Right-of-way templates",
                                 "Safety and environmental protocols", "Operator certification curricula",
                                 "Audits GER's work. Does not deploy"]),
             ("GER: execution", ["Builds in modular 100–200 km sections", "Installs pipe, pump stations, rail",
                                 "Commissions and trains local operators",
                                 "Hands off to national utilities after 2–3 years of support"])],
            3.4, 34, (GRANITE, WATER), arrows=True)


# ---- Already Doing It: the fifth file's adaptive re-survey ----
def adaptive_survey():
    columns("generated/standalone/already-doing-it/already-doing-it-diagram-adaptiveSurvey.png",
            "The machine knows when to stop",
            "The fifth file's micro-core protocol: survey, read, tighten",
            "A concept in the story, not a funded survey",
            [("First pass", ["Grid of one-inch cores at ten-meter spacing",
                             "Magnetic susceptibility, then eDNA, pollen, charcoal, isotopes, phosphate, radiocarbon"]),
             ("Read the gradients", ["Where does the signal flatten?",
                                     "eDNA drops, phosphate levels out below the action"]),
             ("Second pass", ["Tighter grid over the interesting areas",
                              "Stops at the depth the data specifies"])],
            3.4, 22, (WATER, TEAL, WATER), arrows=True)


three_year_cycle()
who_builds()
hillfort_top100()
cng_co2()
bespoke_vs_standard()
surge_sequence()
retention_options()
bookmarklet_flow()
registry_dimensions()
two_corps()
adaptive_survey()
