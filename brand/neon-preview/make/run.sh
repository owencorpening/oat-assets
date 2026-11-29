#!/usr/bin/env bash
# Build brand/<tool>/neon/ from each kit's PNGs. Run from oat-assets/brand.
set -e
N="$1"
for t in cheatsheets citation-capture fallacy-detector image-attribution-logger reaper-insert-lyrics reaper-react-bridge riffkit search-grid; do
  find "$t" -name '*.png' -not -path '*/motion/*' -not -path '*/neon/*' -not -name '*-brand-sheet.png' | sort | while read -r f; do
    rel="${f#$t/}"; out="$t/neon/$rel"; mkdir -p "$(dirname "$out")"
    src="$f"
    # light README banners: the neon version is the dark one (neon needs a dark ground)
    case "$rel" in banner/*readme*.png) d="${f%.png}"; d="${d%-dark}-dark.png"; [ -f "${d/-dark-dark/-dark}" ] && src="$d";; esac
    case "$src" in *-dark-dark.png) src="${src/-dark-dark/-dark}";; esac
    python3 "$N" kit "$t" "$src" "$out"
  done
done
t=oat-cornerstone
for f in cornerstoneWide.png oatCornerstoneBuilding.png oatLogoGraniteGold.png $(cd "$t" && ls exports/*.png); do
  out="$t/neon/$f"; mkdir -p "$(dirname "$out")"; python3 "$N" photo "$t/$f" "$out"
done
