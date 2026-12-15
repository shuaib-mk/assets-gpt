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
bake = ROOT / ".checks/bake" / asset


def load(p):
    im = Image.open(p).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
    return np.asarray(Image.alpha_composite(bg, im).convert("RGB"), dtype=np.int16)


report = []
for st_dir in sorted((bake / "frames").iterdir()):
    st = st_dir.name
    frames = sorted(st_dir.glob("*.png"))
    row = {"state": st}
    for kind in ("lottieweb", "dotlottie"):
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

print(f"{'state':12} {'lottie-web mean/max MAE  worst%px':34} {'dotLottie mean/max MAE  worst%px'}")
for r in report:
    lw, dl = r["lottieweb"], r["dotlottie"]
    print(f"{r['state']:12} {lw[0]:6.2f} / {lw[1]:6.2f}   {lw[2]:6.2f}%            {dl[0]:6.2f} / {dl[1]:6.2f}   {dl[2]:6.2f}%")
