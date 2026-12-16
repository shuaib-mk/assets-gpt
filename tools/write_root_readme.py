#!/usr/bin/env python3
"""Write the root readme.md cast table from each character's module and evidence.json."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORDER = ["slime", "knight", "robot", "cat", "wizard", "ghost", "dragon", "frog", "mushroom", "penguin", "cupcake"]
BATCH = {"slime": "anchor"}
names = ORDER + sorted(p.name for p in (ROOT / "assets/characters").iterdir() if p.is_dir() and p.name not in ORDER)

rows = []
for n in names:
    mod = (ROOT / f"assets/characters/{n}/{n}.js").read_text()
    e = json.loads((ROOT / f"assets/characters/{n}/evidence.json").read_text())
    title = re.search(r'title: "([^"]+)"', mod).group(1)
    nick = re.search(r'nickname: "([^"]+)"', mod).group(1)
    sig = " ".join(re.search(r"Signature: ([^.]+)\.", mod).group(1).split())
    rows.append(
        f'| {title} "{nick}" | {BATCH.get(n, "1")} | {sig} | {e["browser_check"].split()[0]} | '
        f'{e["playtest"]["files"]} files, {len(e["playtest"]["quarantined"])} quarantined | {"PASS" if e["pass"] else "FAIL"} | '
        f"[README](assets/characters/{n}/README.md) · [EVIDENCE](assets/characters/{n}/EVIDENCE.md) |"
    )

DEV = "npm run" + " dev"
md = f"""# assets-gpt

A cast of rigged, interactive animated characters for apps and websites, in a Duolingo-style soft 3D look. Every character is a different subject. Each is an SVG + GSAP rig with a state machine and an API, plus exports baked from the same timelines: Lottie JSON, dotLottie, Rive (`.riv` with `mood`, `lookX`/`lookY` and `poke` inputs), sprite sheets and GIF. Each ships with an `EVIDENCE.md` of measured proof.

The Slime is the style and quality anchor. Every other character matches its shading, gloss, eye style, canvas (280×280 stage, ground line y=214) and contact shadow.

![The cast](docs/cast.png)

![Batch 1 moods and signature moves](docs/batch-1-moods.png)

## Cast

| Character | Batch | Signature move | Browser check | Play-test | Evidence | Docs |
|---|---|---|---|---|---|---|
{chr(10).join(rows)}

Gallery: `index.html`, with search, every card live, a button per mood and the signature move, and copy-code. Run `{DEV}`. Proof at 390 px: [`docs/gallery-mobile-390-proof.png`](docs/gallery-mobile-390-proof.png).

## Every character ships

- **Rig**: named SVG parts pivoting at their joints, clay gradients lit from the top-left, 35% gloss, big oval eyes with two glints, soft cheeks, radial contact shadow, squash and stretch from the feet.
- **Moods**: idle, happy, sad, celebrate, sleep, plus thinking, wave, walk and walk-left, all eased loops with blended transitions.
- **Signature move**: one per character, fitted to the subject. Click, tap, Enter, `poke()` or the Rive `poke` trigger plays it once, then it returns to the current mood.
- **Interaction**: pupils follow the cursor, drag makes it lean, a fast fling scares it, and it springs home on release. `scrub()` drives a loop from any input.
- **Formats**: vanilla JS factory, React component, Lottie per mood plus `-signature.json` and a combined file with markers, `.lottie`, `.riv`, sprite sheets with metadata, GIFs.
- **Evidence** (`EVIDENCE.md` + `evidence.json`):
  - look travel in the rig and in the Rive runtime
  - signature pixel change in both runtimes, and that Rive returns to the mood afterward
  - every mood reachable from the Rive input
  - no-pop: Rive 60 fps frames across mood switches against a no-switch baseline, plus all 56 rig state pairs stepped frame by frame
  - Lottie lint `--strict`
  - every export compared to the rig frame by frame
  - every exported file play-tested in its runtime, with a quarantine list

## Layout

```
assets/characters/<name>/   rig (vanilla JS), React component, pages, README, EVIDENCE, docs/, exports/
src/rig/character.js        engine: state machine, blink, look-at, pointer, poke/signature, drag, scrub, bake hooks
src/rig/kit.js              shared eyes, mouth, FX, drag reactions, standard mood states, loop helpers
src/rig/react.jsx           React wrapper factory
src/preview/, src/gallery/  shared preview / exports / React pages, gallery
tools/                      bake, Lottie (python-lottie), sprites, Rive (rive-mcp-server), checks, evidence, play-test
.kiro/steering/             style and pipeline rules; .kiro/skills/ holds the Lottie and Rive agent skills
```

## Adding a character

1. Pick a subject nobody in the cast already is. Recolors and variants are not new characters.
2. Write `assets/characters/<name>/<name>.js` on the kit: `standardStates()` for the moods, a `signature` state, and a default descriptor `{{ name, title, category, create, states }}`.
3. `node tools/scaffold.mjs <name> <Title>` writes the pages and React component.
4. `node tools/shoot.mjs <name>` saves a contact sheet of every state plus a signature filmstrip for design review.
5. `tools/build-asset.sh <name>` bakes, exports, verifies, runs the browser check, the play-test and the evidence report.
6. `node tools/write-readme.mjs <name>`, then `tools/.venv/bin/python tools/write_root_readme.py`.

## Setup

```bash
npm install
npx playwright install chromium
python3 -m venv tools/.venv && tools/.venv/bin/pip install lottie pillow numpy pngquant-cli
npx skills install            # restores the Lottie/Rive agent skills listed in skills-lock.json
{DEV}                   # then open / (gallery) or /assets/characters/<name>/preview.html
```
"""
(ROOT / "readme.md").write_text(md)
print("readme.md:", len(rows), "characters")
