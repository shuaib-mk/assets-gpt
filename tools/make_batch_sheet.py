#!/usr/bin/env python3
"""Batch overview image: the idle cell of each character's docs/states.png, labelled.

    tools/.venv/bin/python tools/make_batch_sheet.py docs/batch-2.png bear duck ...

Contact sheets are 5 columns of 240x240 cells with idle first (tools/shoot*.mjs).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
out, names = sys.argv[1], sys.argv[2:]
CELL, COLS, LABEL = 220, 5, 30
FONT = "/usr/share/fonts/google-noto-vf/NotoSans[wght].ttf"
try:
    font = ImageFont.truetype(FONT, 17)
    small = ImageFont.truetype(FONT, 13)
except OSError:
    font = small = ImageFont.load_default()

rows = (len(names) + COLS - 1) // COLS
sheet = Image.new("RGB", (COLS * CELL, rows * (CELL + LABEL)), "white")
draw = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    d3 = (ROOT / f"assets/characters3d/{n}").is_dir()
    base = ROOT / ("assets/characters3d" if d3 else "assets/characters") / n
    states = Image.open(base / "docs/states.png").convert("RGB")
    cell = states.crop((0, 16, 240, 240)).resize((CELL, int(CELL * 224 / 240)), Image.LANCZOS)
    x, y = (i % COLS) * CELL, (i // COLS) * (CELL + LABEL)
    sheet.paste(cell, (x, y + 4))
    title = n.capitalize()
    tag = "3D" if d3 else "2D"
    tw = draw.textlength(title, font=font)
    draw.text((x + (CELL - tw - 30) / 2, y + CELL - 6), title, fill="#23303B", font=font)
    draw.rounded_rectangle((x + (CELL + tw - 30) / 2 + 6, y + CELL - 3, x + (CELL + tw - 30) / 2 + 32, y + CELL + 15), 5, fill="#1CB0F6" if d3 else "#58CC02")
    draw.text((x + (CELL + tw - 30) / 2 + 10, y + CELL - 2), tag, fill="white", font=small)
sheet.save(ROOT / out, optimize=True)
print(out, sheet.size)
