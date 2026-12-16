#!/usr/bin/env python3
"""Score Lottie player renders against the GSAP rig renders, frame by frame.

    tools/.venv/bin/python tools/compare_frames.py slime

Metric per frame: mean absolute RGBA difference (0-255) after compositing on white,
plus the share of pixels that differ by more than 48 levels (a visible mismatch).
Writes .checks/bake/<asset>/compare-<state>.png: rig | lottie-web | dotLottie rows.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
asset = sys.argv[1] if len(sys.argv) > 1 else "slime"
KINDS = ("lottieweb", "dotlottie") + (("rive",) if "--rive" in sys.argv else ())
bake = ROOT / ".checks/bake" / asset


def load(p):
    im = Image.open(p).convert("RGBA")
    if im.size != (480, 480):
        im = im.resize((480, 480))
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    return np.asarray(Image.alpha_composite(bg, im).convert("RGB"), dtype=np.int16)


report = []
for st_dir in sorted((bake / "frames").iterdir()):
    st = st_dir.name
    frames = sorted(st_dir.glob("*.png"))
    row = {"state": st}
    for kind in KINDS:
        maes, bad = [], []
        for f in frames:
            a, b = load(f), load(bake / kind / st / f.name)
            d = np.abs(a - b)
            maes.append(d.mean())
            bad.append((d.max(axis=2) > 48).mean() * 100)
        row[kind] = (np.mean(maes), np.max(maes), np.max(bad))
    report.append(row)
    picks = frames[:: max(1, len(frames) // 6)][:6]
    tiles = [[Image.open(p).convert("RGBA") for p in picks]]
    for kind in ("lottieweb", "dotlottie"):
        tiles.append([Image.open(bake / kind / st / p.name).convert("RGBA") for p in picks])
    s = 160
    sheet = Image.new("RGBA", (s * len(picks), s * 3), "white")
    for r, line in enumerate(tiles):
        for c, im in enumerate(line):
            sheet.alpha_composite(im.resize((s, s)), (c * s, r * s))
    sheet.convert("RGB").save(bake / f"compare-{st}.png")

print("state        " + "  ".join(f"{k:>10} mean/max" for k in KINDS))
for r in report:
    print(f"{r['state']:12} " + "  ".join(f"{r[k][0]:8.2f} / {r[k][1]:5.2f}" for k in KINDS))
worst = {k: max(r[k][0] for r in report) for k in KINDS}
worst_frame = max(r[k][1] for r in report for k in KINDS)
ok = max(worst.values()) < 1.0 and worst_frame < 3.0  # any single frame over 3/255 is a real mismatch
print("WORST MEAN MAE " + ", ".join(f"{k} {v:.2f}" for k, v in worst.items()) + f", worst single frame {worst_frame:.2f}" + ("  OK" if ok else "  CHECK"))
