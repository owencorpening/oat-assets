#!/usr/bin/env bash
# Rebuild each kit .ico in neon from its own frames. Run from oat-assets/brand.
set -e
N="$1"; T=$(mktemp -d)
for f in oat-cornerstone/exports/favicon-32.ico oat-cornerstone/exports/favicon-16.ico riffkit/exports/favicon.ico riffkit/exports/windows-riffkit.ico reaper-react-bridge/exports/favicon.ico; do
  t="${f%%/*}"; n=$(identify "$f" | wc -l); frames=()
  for i in $(seq 0 $((n-1))); do
    convert "$f[$i]" "$T/in$i.png"
    if [ "$t" = oat-cornerstone ]; then python3 "$N" photo "$T/in$i.png" "$T/out$i.png"; else python3 "$N" kit "$t" "$T/in$i.png" "$T/out$i.png"; fi
    frames+=("$T/out$i.png")
  done
  out="$t/neon/${f#$t/}"; mkdir -p "$(dirname "$out")"; convert "${frames[@]}" "$out"; rm -f "$T"/*
done
rm -rf "$T"
