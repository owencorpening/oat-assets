"""Neon versions of the OAT brand kit PNGs.

Kit mode: every colour of the product's palette is moved to a saturated neon
counterpart (smooth palette transfer, so shading and anti-aliasing survive),
dark ink backgrounds go darker, then a two-scale glow (bloom) is added around
the saturated colours. Layout and marks are untouched.
Photo mode (oat-cornerstone): the stone is taken to night and the brass letters
are lifted to bright neon gold with a glow.

usage: neon.py kit <product> <in.png> <out.png>
       neon.py photo <in.png> <out.png>
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

def hx(h):
    h = h.lstrip('#'); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]

INK, INK_N = '#1E2226', '#0A0C0F'
LIME = '#F4F1EA'
BRASS, BRASS_N = '#D9A93A', '#FFC21A'
# product: (face, deep, light) old -> neon
KITS = {
    'search-grid':              (('#005F73', '#00404D', '#94D2BD'), ('#00A8C8', '#006A85', '#3DF5FF')),
    'cheatsheets':              (('#4A5056', '#33383D', '#D9D6CF'), ('#6A5CFF', '#3A2F9E', '#C3B8FF')),
    'citation-capture':         (('#6E2A35', '#511E27', '#E0A9B2'), ('#E8125F', '#8A0A3B', '#FF6FA5')),
    'fallacy-detector':         (('#3B5B8C', '#2B4367', '#A9BEE0'), ('#1F6FFF', '#12418F', '#7FB2FF')),
    'image-attribution-logger': (('#3F6B4A', '#2D4E36', '#A9CDB2'), ('#12C45A', '#0A7A37', '#5CFF9D')),
    'reaper-insert-lyrics':     (('#6B4A2E', '#4D3520', '#D8B994'), ('#F07A1A', '#8F4410', '#FFB766')),
    'reaper-react-bridge':      (('#6B4A2E', '#4D3520', '#D8B994'), ('#F07A1A', '#8F4410', '#FFB766')),
    'riffkit':                  (('#8B2E2A', '#64201D', '#E8A39A'), ('#F0282A', '#941417', '#FF7A70')),
    'cutrate':                  (('#5B6120', '#3F4416', '#CDD48E'), ('#7C9A00', '#485A00', '#CBEA3A')),
    'skillsinator':             (('#7A2F5B', '#57213F', '#E3A6C8'), ('#CC1F8F', '#7A1056', '#FF7FCB')),
}

def load(p):
    im = Image.open(p).convert('RGBA')
    a = np.asarray(im).astype(np.float32) / 255.0
    return a[..., :3], a[..., 3:4]

def save(rgb, al, p):
    out = np.concatenate([np.clip(rgb, 0, 1), np.clip(al, 0, 1)], axis=2)
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(p, optimize=True)

def _box(a, k, axis):
    """Box blur of width 2k+1 along one axis, edges clamped."""
    if k < 1:
        return a
    pad = [(0, 0)] * a.ndim; pad[axis] = (k + 1, k)
    c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
    n = a.shape[axis]
    hi = np.take(c, np.arange(2 * k + 1, 2 * k + 1 + n), axis=axis)
    lo = np.take(c, np.arange(0, n), axis=axis)
    return ((hi - lo) / (2 * k + 1)).astype(np.float32)

def blur(arr, r):
    """Gaussian-like blur (three box passes per axis) of a float HxWxC array."""
    k = max(1, int(round(np.sqrt(12 * r * r / 3 + 1) - 1) // 2))
    for _ in range(3):
        arr = _box(_box(arr, k, 0), k, 1)
    return arr

def transfer(rgb, product):
    old, new = KITS[product]
    src = [old[0], old[1], old[2], BRASS, INK, LIME]
    dst = [new[0], new[1], new[2], BRASS_N, INK_N, LIME]
    S = np.array([hx(c) for c in src], np.float32)
    D = np.array([hx(c) for c in dst], np.float32)
    # neutral anchors that stay where they are (pure black, greys, white)
    for g in (0, 90, 140, 190, 255):
        S = np.vstack([S, [g, g, g]]); D = np.vstack([D, [g, g, g]])
    delta = D - S
    px = rgb.reshape(-1, 3) * 255.0
    out = np.empty_like(px)
    for i in range(0, len(px), 400000):
        p = px[i:i + 400000]
        d2 = ((p[:, None, :] - S[None]) ** 2).sum(-1)
        w = 1.0 / (d2 + 1.0) ** 2
        w /= w.sum(1, keepdims=True)
        out[i:i + 400000] = p + w @ delta
    return (out / 255.0).reshape(rgb.shape)

def neon_mask(rgb):
    mx = rgb.max(2); mn = rgb.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return np.clip((sat * mx - 0.45) / 0.35, 0, 1)[..., None]

def bloom(rgb, al, mask, short, strength=1.0):
    if short < 40:   # 16 and 32 px icons: glow would only smear them
        return rgb, al
    src = rgb * al * mask  # premultiplied glow source
    sa = al * mask
    out_p = rgb * al
    out_a = al
    for frac, k in ((0.012, 0.55), (0.045, 0.45)):
        r = max(1.0, short * frac)
        g = blur(src, r) * k * strength
        ga = blur(sa, r) * k * strength
        out_p = 1 - (1 - out_p) * (1 - g)           # screen, premultiplied
        out_a = 1 - (1 - out_a) * (1 - ga)
    rgb_o = np.where(out_a > 1e-4, out_p / np.maximum(out_a, 1e-4), 0)
    return rgb_o, out_a

def kit(product, inp, outp):
    rgb, al = load(inp)
    rgb = transfer(rgb, product)
    rgb, al = bloom(rgb, al, neon_mask(rgb), min(rgb.shape[:2]))
    save(rgb, al, outp)

def photo(inp, outp):
    rgb, al = load(inp)
    mx = rgb.max(2); mn = rgb.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # brass: warm (r > g > b), saturated
    gold = np.clip((sat - 0.30) / 0.25, 0, 1) * ((r > g) & (g > b)) * np.clip((mx - 0.25) / 0.2, 0, 1)
    gold = Image.fromarray((gold * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    gold = (np.asarray(gold, np.float32) / 255.0)[..., None]
    lum = (0.3 * r + 0.59 * g + 0.11 * b)[..., None]
    night = lum * np.array([0.26, 0.30, 0.40], np.float32)       # cool, dark stone
    hot = np.array(hx('#FFB21E'), np.float32) / 255.0
    neon = np.clip(hot * (0.85 + 0.7 * lum), 0, 1)
    neon = neon + np.clip(lum - 0.75, 0, 1)[..., :1] * 1.5            # white-hot highlights
    out = night * (1 - gold) + neon * gold
    out, al = bloom(out, al, gold, min(rgb.shape[:2]), strength=1.6)
    save(out, al, outp)

if __name__ == '__main__':
    if sys.argv[1] == 'kit':
        kit(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        photo(sys.argv[2], sys.argv[3])
