#!/usr/bin/env bash
# Full pipeline for one or more characters: bake -> Lottie -> sprites -> Rive -> verify -> browser check.
#   tools/build-asset.sh knight robot cat
# Writes a per-asset summary to .checks/report-<name>.txt
set -euo pipefail
cd "$(dirname "$0")/.."
PY=tools/.venv/bin/python
LINT=.kiro/skills/lottie-animator/scripts/lottie_lint.py
for a in "$@"; do
  r=".checks/report-$a.txt"
  mkdir -p .checks
  {
    echo "== $a"
    node tools/bake.mjs "$a" | tail -1
    $PY tools/build_lottie.py "$a" | tail -2
    $PY tools/build_sprites.py "$a" | awk '{print "sprite", $0}'
    node tools/build_rive.mjs "$a" | tail -3
    node tools/verify-lottie.mjs "$a" > /dev/null
    $PY tools/compare_frames.py "$a" --rive
    n=0; t=0
    for f in assets/characters/$a/exports/lottie/*.json; do
      t=$((t+1))
      if python3 $LINT "$f" --strict > /tmp/lint.txt 2>&1; then n=$((n+1)); else echo "LINT FAIL $f"; head -4 /tmp/lint.txt; fi
    done
    echo "lottie lint PASS files: $n/$t"
    node tools/check-character.mjs "$a" | tail -40 || true
  } 2>&1 | tee "$r"
  node tools/evidence.mjs "$a" > /dev/null
  node tools/playtest.mjs "$a" | tee -a "$r"
  $PY tools/evidence_report.py "$a" | tee -a "$r"
done
