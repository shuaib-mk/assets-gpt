#!/usr/bin/env bash
# Run several asset pipelines in parallel and wait for all of them.
#   tools/run-group.sh fox turtle lion pizza
# 3D names (folders under assets/characters3d) use build3d-asset.sh, the rest build-asset.sh.
# Logs: .checks/run-<name>.log. Prints the result lines of each log at the end.
set -u
cd "$(dirname "$0")/.."
mkdir -p .checks
pids=()
for n in "$@"; do
  if [ -d "assets/characters3d/$n" ]; then s=tools/build3d-asset.sh; else s=tools/build-asset.sh; fi
  "$s" "$n" > ".checks/run-$n.log" 2>&1 &
  pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
for n in "$@"; do
  echo "== $n"
  grep -E "^FAIL|WORST|checks passed|quarantined|evidence |Traceback|Error:" ".checks/run-$n.log" | tail -n 8
done
