#!/usr/bin/env python3
"""Animated CNG chart for LinkedIn: CO2 per unit of energy by fuel.

Usage: python3 make_cng_co2_video.py <output dir>
Writes cng-co2-1920x1080.mp4 and cng-co2-1080x1080.mp4 (20 s, 30 fps, no audio).
Needs Pillow, the Inter font and ffmpeg (libx264).

Data: U.S. EPA, GHG Emission Factors Hub (2024), Table 1: kg CO2 per million Btu,
natural gas 53.06, motor gasoline 70.22, distillate fuel oil No. 2 (diesel) 73.96.
The same figures as part-03/part03-chart-co2PerEnergy.png. Captions use the
wording of CNG Part 3 ("The Year America Breathed Again").
"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(OUT, exist_ok=True)
FPS, SECONDS = 30, 20

# OAT design system palette, as in part-03/make_part03_figures.py
INK, GRANITE, STONE, PAPER = "#1E2226", "#4A5056", "#D9D6CF", "#FFFFFF"
WATER, TEAL, BRASS_DEEP = "#005F73", "#0A9396", "#7A5A07"
FONT_DIR = "/usr/share/fonts/opentype/inter"
FONTS = {w: os.path.join(FONT_DIR, f"Inter-{w}.otf") for w in ("Regular", "SemiBold", "Bold")}

FUELS = [("Diesel (distillate No. 2)", 73.96, GRANITE), ("Motor gasoline", 70.22, GRANITE),
         ("Natural gas", 53.06, WATER)]
GAS, GASOLINE, DIESEL = 53.06, 70.22, 73.96
LESS_GASOLINE = round(100 * (GASOLINE - GAS) / GASOLINE)   # 24
LESS_DIESEL = round(100 * (DIESEL - GAS) / DIESEL)         # 28
SOURCE = "Source: U.S. EPA, GHG Emission Factors Hub (2024), Table 1"
SITE = "owensappliedthinking.com"

# (start, end, text) in seconds; text from CNG Part 3's narrowed wording
CAPTIONS = [
    (1.6, 7.0, "How much CO₂ each fuel releases for the same energy burned"),
    (7.4, 12.4, f"Natural gas releases about {LESS_GASOLINE}% less CO₂ than gasoline, "
                f"and {LESS_DIESEL}% less than diesel"),
    (12.8, 17.0, "For converted vehicles, tailpipe CO₂ is roughly a fifth to a quarter lower, "
                 "and the gain holds only if methane leaks are kept low"),
    (17.4, 20.0, f"The CNG series · {SITE}"),
]

def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mix(c, a):   # colour c faded toward the white paper by 1 - a
    c, p = hexrgb(c), hexrgb(PAPER)
    return tuple(round(p[i] + (c[i] - p[i]) * a) for i in range(3))
def ease(t): t = max(0.0, min(1.0, t)); return 1 - (1 - t) ** 3
def ramp(t, a, b): return ease((t - a) / (b - a)) if b > a else float(t >= a)
def fade(t, a, b, d=0.4): return min(ramp(t, a, a + d), 1 - ramp(t, b - d, b))

def wrap(draw, text, font, width):
    lines, cur = [], ""
    for w in text.split():
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=font) <= width or not cur: cur = trial
        else: lines.append(cur); cur = w
    return lines + [cur]

def frame(t, W, H):
    s = min(W, H) / 1080                      # type scale
    square = W == H
    im = Image.new("RGB", (W, H), PAPER); d = ImageDraw.Draw(im)
    F = lambda w, px: ImageFont.truetype(FONTS[w], round(px * s))
    mx = round((90 if not square else 70) * s * (W / min(W, H)) ** 0.25)

    # header
    a = ramp(t, 0.0, 0.8)
    d.text((mx, round(70 * s)), "OWEN'S APPLIED THINKING · THE CNG SERIES", font=F("SemiBold", 24), fill=mix(GRANITE, a))
    d.text((mx, round(110 * s)), "Same energy, less carbon", font=F("Bold", 64), fill=mix(INK, a))
    d.text((mx, round(192 * s)), "kg of CO₂ per million Btu burned", font=F("Regular", 32), fill=mix(GRANITE, ramp(t, 0.4, 1.2)))

    # bars
    top = round((300 if not square else 290) * s)
    label_w = round((470 if not square else 430) * s)
    x0 = mx + label_w
    xmax = W - mx - round(170 * s)
    scale = (xmax - x0) / 80.0
    bh, gap = round((92 if not square else 84) * s), round(34 * s)
    starts = [1.6, 2.8, 4.2]
    ends_x = []
    for i, (name, v, col) in enumerate(FUELS):
        y = top + i * (bh + gap)
        p = ramp(t, starts[i], starts[i] + 1.8)
        la = ramp(t, starts[i] - 0.3, starts[i] + 0.3)
        lab = "Diesel" if square and name.startswith("Diesel") else name
        lf = F("SemiBold" if col == WATER else "Regular", 34)
        tw = d.textlength(lab, font=lf)
        d.text((x0 - round(20 * s) - tw, y + bh / 2), lab, font=lf, fill=mix(INK if col == WATER else GRANITE, la), anchor="lm")
        if p > 0:
            x1 = x0 + v * scale * p
            d.rounded_rectangle([x0, y, max(x0 + 2, x1), y + bh], radius=round(6 * s), fill=mix(col, 1))
            va = ramp(t, starts[i] + 1.5, starts[i] + 2.0)   # value shown only once the bar is full: no in-between numbers
            if va > 0:
                d.text((x0 + v * scale + round(16 * s), y + bh / 2), f"{v:.2f}", font=F("Bold" if col == WATER else "Regular", 36),
                       fill=mix(col, va), anchor="lm")
        ends_x.append((x0 + v * scale, y))
    # baseline and gap marker (gasoline end down to natural gas end)
    d.line([x0, top - round(10 * s), x0, top + 3 * bh + 2 * gap + round(10 * s)], fill=mix(STONE, ramp(t, 1.2, 1.8)), width=max(2, round(2 * s)))
    g = ramp(t, 7.0, 8.0)
    if g > 0:
        (xg, yg), (xn, yn) = ends_x[1], ends_x[2]
        c = mix(BRASS_DEEP, g); w = max(3, round(3 * s))
        yb = yn + bh + round(14 * s)
        d.line([xn, yb, xg, yb], fill=c, width=w)
        for xx in (xn, xg): d.line([xx, yb - round(10 * s), xx, yb + round(10 * s)], fill=c, width=w)
        d.text(((xn + xg) / 2, yb + round(14 * s)), f"−{LESS_GASOLINE}% vs gasoline", font=F("SemiBold", 30), fill=c, anchor="mt")

    # caption band
    cy = top + 3 * bh + 2 * gap + round((120 if not square else 110) * s)
    cf = F("SemiBold", 44 if not square else 42)
    for a0, a1, text in CAPTIONS:
        a = fade(t, a0, a1)
        if a <= 0: continue
        lines = wrap(d, text, cf, (W - 2 * mx) if square else round(W * 0.72))
        for k, line in enumerate(lines):
            d.text((mx, cy + k * round(58 * s)), line, font=cf, fill=mix(WATER if "series" in text else INK, a))

    # footer: source always on screen, site address right
    fa = ramp(t, 0.6, 1.4)
    fy = H - round(60 * s)
    d.text((mx, fy), SOURCE, font=F("Regular", 24 if not square else 22), fill=mix(GRANITE, fa), anchor="ls")
    if not square:
        d.text((W - mx, fy), SITE, font=F("SemiBold", 24), fill=mix(WATER, fa), anchor="rs")
    else:
        d.text((mx, fy - round(36 * s)), SITE, font=F("SemiBold", 24), fill=mix(WATER, fa), anchor="ls")
    return im

def render(W, H, name):
    path = os.path.join(OUT, name)
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264",
                           "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path],
                          stdin=subprocess.PIPE)
    for n in range(FPS * SECONDS):
        ff.stdin.write(frame(n / FPS, W, H).tobytes())
    ff.stdin.close(); ff.wait()
    if ff.returncode: raise SystemExit(f"ffmpeg failed for {name}")
    print(path)

if __name__ == "__main__":
    if len(sys.argv) > 2:   # stills for checking: make_cng_co2_video.py <dir> 3.5 9 15 19
        for t in map(float, sys.argv[2:]):
            for W, H in ((1920, 1080), (1080, 1080)):
                frame(t, W, H).save(os.path.join(OUT, f"still-{W}x{H}-{t:04.1f}s.png"))
    else:
        render(1920, 1080, "cng-co2-1920x1080.mp4")
        render(1080, 1080, "cng-co2-1080x1080.mp4")
