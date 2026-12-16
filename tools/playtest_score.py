#!/usr/bin/env python3
"""Score play-test frames: non-blank (alpha coverage) and animating (frames differ).
Also validates sprite sheets and GIFs. Writes .checks/playtest/<name>/report.json."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
name = sys.argv[1]
out = ROOT / ".checks/playtest" / name
data = json.loads((out / "jobs.json").read_text())
STATIC_OK = {"look-x-left", "look-x-center", "look-x-right", "look-y-up", "look-y-center", "look-y-down"}


def arr(p):
    im = Image.open(p).convert("RGBA")
    return np.asarray(im.resize((240, 240)), dtype=np.int16)


results = []
for j in data["jobs"]:
    r = {k: j[k] for k in ("file", "runtime", "item")}
    if not j["frames"]:
        r.update(ok=True, note=j.get("note", ""))
        results.append(r)
        continue
    fr = [arr(p) for p in j["frames"]]
    cov = [float((f[..., 3] > 16).mean()) for f in fr]
    motion = max(float(np.abs(fr[i] - fr[k]).mean()) for i in range(len(fr)) for k in range(i + 1, len(fr)))
    r.update(coverageMin=round(min(cov), 3), motion=round(motion, 2))
    r["ok"] = min(cov) > 0.04 and (motion > 0.15 or j["item"] in STATIC_OK)
    if not r["ok"]:
        r["why"] = "blank frame" if min(cov) <= 0.04 else "does not animate"
    results.append(r)

# sprites + gifs
sp = ROOT / "assets/characters" / name / "exports/sprites"
for meta_p in sorted(sp.glob("*.meta.json")):
    meta = json.loads(meta_p.read_text())
    png = sp / meta["image"]
    gif = sp / meta["image"].replace(".png", ".gif")
    r = {"file": f"sprites/{png.name}", "runtime": "png+meta", "item": meta["state"]}
    try:
        im = Image.open(png)
        ok = im.size == (meta["size"]["w"], meta["size"]["h"]) and len(meta["frames"]) <= meta["grid"]["cols"] * meta["grid"]["rows"]
        r.update(ok=ok, frames=len(meta["frames"]))
        if not ok:
            r["why"] = "sheet size does not match meta"
    except Exception as e:  # noqa: BLE001
        r.update(ok=False, why=str(e))
    results.append(r)
    g = {"file": f"sprites/{gif.name}", "runtime": "gif", "item": meta["state"]}
    try:
        gi = Image.open(gif)
        n = getattr(gi, "n_frames", 1)
        total = 0
        for k in range(n):
            gi.seek(k)
            total += gi.info.get("duration", 0)
        want = sum(f["durationMs"] for f in meta["frames"])
        # Pillow merges identical consecutive frames into one longer frame, so compare
        # total play time rather than frame count
        g.update(ok=abs(total - want) <= 10 * n and n > 1, frames=n, durationMs=total, expectedMs=want)
        if not g["ok"]:
            g["why"] = f"gif plays {total} ms in {n} frames, meta says {want} ms"
    except Exception as e:  # noqa: BLE001
        g.update(ok=False, why=str(e))
    results.append(g)

for e in data["errors"]:
    results.append({**e, "ok": False, "why": e["error"]})

quarantined = [r for r in results if not r["ok"]]
files = sorted({r["file"] for r in results})
bad_files = sorted({r["file"] for r in quarantined})
report = {"name": name, "files": len(files), "checks": len(results), "quarantined": bad_files, "failures": quarantined, "results": results}
(out / "report.json").write_text(json.dumps(report, indent=1))
print(f"playtest {name}: {len(files)} files, {len(results)} runtime checks, quarantined {len(bad_files)}" + (f": {bad_files}" if bad_files else ""))
for q in quarantined[:10]:
    print("  FAIL", q["file"], q["runtime"], q["item"], q.get("why"))
