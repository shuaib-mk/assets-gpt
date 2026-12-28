#!/usr/bin/env bash
# Full pipeline for 3D characters: bake (.glb + frames) -> sprites/GIF -> browser check ->
# glb verification in three.js + Khronos validator -> evidence + play-test report.
#   tools/build3d-asset.sh bear duck
set -uo pipefail
cd "$(dirname "$0")/.."
PY=tools/.venv/bin/python
for a in "$@"; do
  r=".checks/report-$a.txt"
  {
    echo "== $a (3D)"
    node tools/bake3d.mjs "$a" | tail -1
    $PY tools/build_sprites.py "$a" | awk '{print "sprite", $0}'
    node tools/check-character.mjs "$a" | tail -40
  } > "$r" 2>&1
  node tools/verify3d.mjs "$a" >> "$r" 2>&1
  $PY tools/evidence3d_report.py "$a" >> "$r" 2>&1
  grep -E "^== |\.glb |checks passed|FAIL|rror|glb validator|evidence " "$r"
done
