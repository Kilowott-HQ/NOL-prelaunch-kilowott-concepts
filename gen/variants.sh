#!/bin/bash
# usage: variants.sh <prefix> <base.jpg>
P=$1; B=$2
declare -A N=([g]="matte anthracite grey" [w]="matte white")
for c in ggg gww ggw www wwg wgg wgw; do
  f=${c:0:1}; d=${c:1:1}; t=${c:2:1}
  [ -f "$P-$c.png" ] && continue
  out=$(higgsfield generate create nano_banana_pro --aspect_ratio 16:9 --resolution 2k --image "$B" --prompt "Recolour this exact product photo. Change only the finishes: the outer frame, side panels, back panel and lifted roof become ${N[$f]}; all cabinet doors and drawer fronts become ${N[$d]}; the countertop becomes ${N[$t]}. Keep everything else pixel-identical: same camera, framing, scale, lighting, shadows, backdrop, grill, hood, fridge, handles, tap and every other detail. Photorealistic. No text." --wait --wait-timeout 10m 2>&1 | tail -n 1)
  case "$out" in https*) curl -sSo "$P-$c.png" "$out"; echo "$P $c ok"; echo "8 $P colour $c,nano_banana_pro 2k,2" >> ledger.csv;; *) echo "$P $c FAIL $out";; esac
done
