#!/usr/bin/env python3
"""Sprite sheets + GIFs + engine metadata from the baked rig renders.

    tools/.venv/bin/python tools/build_sprites.py slime [--size 256]

Input : .checks/bake/<asset>/frames/<state>/NNNN.png (transparent, from tools/bake.mjs)
Output: assets/characters/<asset>/exports/sprites/
          <asset>-<state>.png        transparent sheet, row-major grid
          <asset>-<state>.meta.json  frame rects, per-frame durationMs, pivot, loop QC
          <asset>-<state>.gif        on white (GIF has 1-bit alpha; edges would fringe)

QC recorded in each meta file (technique borrowed from pixel-studio / nb3 sheet QC):
  seamRatio - pixel change from the last frame back to the first, divided by the
              largest frame-to-frame change inside the loop. <= 1.0 means the wrap
              is no bigger a jump than a normal step (no visible pop).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
args = sys.argv[1:]
asset = args[0] if args else "slime"
SIZE = int(args[args.index("--size") + 1]) if "--size" in args else 256
bake = ROOT / ".checks/bake" / asset
rig = json.loads((bake / "rig.json").read_text())
fps = rig["spriteFps"]
vb = rig["viewBox"]
out = ROOT / rig.get("assetDir", f"assets/characters/{asset}") / "exports/sprites"
out.mkdir(parents=True, exist_ok=True)
PIVOT = (rig["pivot"]["x"], rig["pivot"]["y"]) if "pivot" in rig else ((120 - vb[0]) / vb[2], (214 - vb[1]) / vb[3])  # feet on the ground line, normalized

summary = []
for seg in rig["segments"]:
    st = seg["name"]
    files = sorted((bake / "frames" / st).glob("*.png"))
    frames = [Image.open(f).convert("RGBA").resize((SIZE, SIZE), Image.LANCZOS) for f in files]
    n = len(frames)
    cols = min(n, 10)
    rows = (n + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * SIZE, rows * SIZE), (0, 0, 0, 0))
    rects = []
    ms = round(1000 / fps)
    for i, fr in enumerate(frames):
        x, y = (i % cols) * SIZE, (i // cols) * SIZE
        sheet.alpha_composite(fr, (x, y))
        rects.append({"x": x, "y": y, "w": SIZE, "h": SIZE, "durationMs": ms})
    sheet_path = out / f"{asset}-{st}.png"
    sheet.save(sheet_path, optimize=True)
    # libimagequant (pngquant) palette with dithering: no gradient banding, ~3x smaller.
    # Falls back to the truecolour sheet if pngquant is missing or misses quality 80.
    pq = shutil.which("pngquant") or str(Path(sys.executable).parent / "pngquant")
    if Path(pq).exists():
        subprocess.run([pq, "--quality=80-100", "--speed=1", "--force", "--skip-if-larger", "--ext", ".png", str(sheet_path)], check=False)

    arr = [np.asarray(f, dtype=np.int16) for f in frames]
    steps = [np.abs(arr[i + 1] - arr[i]).mean() for i in range(n - 1)]
    seam = np.abs(arr[0] - arr[-1]).mean()
    big = float(max(steps)) or 1e-6
    meta = {
        "asset": asset,
        "state": st,
        "image": f"{asset}-{st}.png",
        "size": {"w": sheet.width, "h": sheet.height},
        "frameSize": {"w": SIZE, "h": SIZE},
        "grid": {"cols": cols, "rows": rows},
        "fps": fps,
        "loop": True,
        "playback": "loop",
        "pivot": {"x": PIVOT[0], "y": round(PIVOT[1], 4)},
        "frames": rects,
        "qc": {"seamRatio": round(seam / big, 2), "maxStep": round(big, 3)},
        "source": "baked from the GSAP rig; identical timelines to the Lottie / glTF export",
    }
    (out / f"{asset}-{st}.meta.json").write_text(json.dumps(meta, indent=2))

    gif = []
    for fr in frames:
        bg = Image.new("RGBA", fr.size, (255, 255, 255, 255))
        gif.append(Image.alpha_composite(bg, fr).convert("RGB").quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
    gif[0].save(out / f"{asset}-{st}.gif", save_all=True, append_images=gif[1:], duration=ms, loop=0, optimize=True, disposal=1)
    summary.append((st, n, sheet.size, meta["qc"]["seamRatio"]))

for st, n, size, seam in summary:
    print(f"{st:10} {n:3} frames  sheet {size[0]}x{size[1]}  seam ratio {seam}")
