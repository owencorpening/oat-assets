# Neon brand set (draft)

Brighter, saturated versions of the OAT brand graphics, with a glow, for dark
backgrounds. Layouts and marks are unchanged; only colour and glow differ.

## Where the files are

Each kit keeps its originals exactly where they were. The neon version of a file
sits at the same path under that kit's `neon/` folder:

    brand/search-grid/banner/search-grid-readme-1280x320-dark.png        (original)
    brand/search-grid/neon/banner/search-grid-readme-1280x320-dark.png   (neon)

So adopting the neon set for a tool means copying from `neon/` instead of the
kit root. Nothing that links to the originals changes.

Old-versus-new sheets for every kit are in this folder (`<kit>.png`), plus
`search-grid-toolbar-icon.png` for the new Chrome toolbar icon.

## Neon palette

| Kit | Face | Deep | Light (glow) |
|---|---|---|---|
| search-grid | #00A8C8 | #006A85 | #3DF5FF |
| cheatsheets | #6A5CFF | #3A2F9E | #C3B8FF |
| citation-capture | #E8125F | #8A0A3B | #FF6FA5 |
| fallacy-detector | #1F6FFF | #12418F | #7FB2FF |
| image-attribution-logger | #12C45A | #0A7A37 | #5CFF9D |
| reaper-insert-lyrics, reaper-react-bridge | #F07A1A | #8F4410 | #FFB766 |
| riffkit | #F0282A | #941417 | #FF7A70 |
| cutrate | #7C9A00 | #485A00 | #CBEA3A |
| skillsinator | #CC1F8F | #7A1056 | #FF7FCB |

All kits: brass #D9A93A becomes neon gold #FFC21A, ink #1E2226 becomes
#0A0C0F, limestone stays #F4F1EA. Cheatsheets' granite is a grey, which can't
glow, so its neon colour is an ultraviolet blue; that is a judgment call.

oat-cornerstone is a photograph, so it gets a night treatment instead: the
stone goes dark and cool and the brass letters glow gold (#FFB21E).

## What is and isn't covered

- Covered: every PNG in banner/, exports/, icon/, icon-hero/, master/,
  wordmark/ and chrome-web-store/, and the .ico files (rebuilt frame by frame).
  For oat-cornerstone: cornerstoneWide, oatCornerstoneBuilding,
  oatLogoGraniteGold and exports/.
- Light README banners: the neon file is the dark one, because neon needs a
  dark ground. A README's light/dark `<picture>` then shows the same banner in
  both modes.
- Search Grid's Chrome extension icons (`neon/exports/chrome-extension-icon*.png`)
  are the redrawn toolbar icon, not a recolour, so they stay sharp at 16 px.
- Not covered: SVG sources, motion loops (mp4 and their posters), brand
  sheets, and cornerstone.png (etched stone with no brass to light). The PNGs
  were recoloured from the existing renders because no SVG renderer could be
  installed in the session that made them. Proper vector neon sources need the
  brand-kit generator (gen.py, heroes.py, assets.py) run with this palette.

## How it was made

`make/` holds the scripts, run from `brand/` (Python 3 with numpy and Pillow,
ImageMagick for the .ico files):

    bash neon-preview/make/run.sh neon-preview/make/neon.py   # neon/ PNGs
    bash neon-preview/make/ico.sh neon-preview/make/neon.py   # neon/ .ico
    python3 neon-preview/make/toolbar-icon.py <dir>           # Search Grid toolbar icon
    python3 neon-preview/make/preview.py neon-preview         # old-vs-new sheets

These are tools, so they belong in oat-tools long term; they're kept here for
provenance while the set is a draft. Made 2026-11-29.

Cutrate was added on 2026-12-27, for the product row, so only its icons have a
neon version so far (`cutrate/neon/icon/`). From `brand/`:

    for f in cutrate/icon/*.png; do
      python3 neon-preview/make/neon.py kit cutrate "$f" "cutrate/neon/icon/$(basename "$f")"
    done

Skillsinator was added the same way on 2027-01-01, icons only
(`skillsinator/neon/icon/`).
