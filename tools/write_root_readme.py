#!/usr/bin/env python3
"""Write the root readme.md cast table from each character's module and evidence.json."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BATCH1 = ["slime", "knight", "robot", "cat", "wizard", "ghost", "dragon", "frog", "mushroom", "penguin", "cupcake"]
BATCH2 = ["bear", "duck", "snail", "sushi", "pig", "octopus", "rocket", "bee", "whale", "crab",
          "owl", "snowman", "hedgehog", "cactus", "taco", "cloud", "tree", "vampire", "astronaut", "alien"]
BATCH3 = ["fox", "pizza", "turtle", "donut", "lion", "moon", "sheep", "sun", "koala", "pirate", "flamingo", "ninja", "toaster", "mermaid", "teapot", "unicorn", "lighthouse", "book", "dinosaur", "lightbulb"]
ORDER = BATCH1 + BATCH2 + BATCH3
BATCH = {"slime": "anchor", **{n: "1" for n in BATCH1[1:]}, **{n: "2" for n in BATCH2}, **{n: "3" for n in BATCH3}}


def home(n):
    return "characters3d" if (ROOT / f"assets/characters3d/{n}").is_dir() else "characters"


found = sorted(p.name for d in ("characters", "characters3d") for p in (ROOT / f"assets/{d}").iterdir() if p.is_dir())
names = ORDER + [n for n in found if n not in ORDER]

rows = []
for n in names:
    d = home(n)
    mod = (ROOT / f"assets/{d}/{n}/{n}.js").read_text()
    e = json.loads((ROOT / f"assets/{d}/{n}/evidence.json").read_text())
    title = re.search(r'title: "([^"]+)"', mod).group(1)
    nick = re.search(r'nickname: "([^"]+)"', mod).group(1)
    sig = " ".join(re.search(r"Signature: ([^.]+)\.", mod).group(1).split())
    kind = "3D" if d == "characters3d" else "2D"
    rows.append(
        f'| {title} "{nick}" | {kind} | {BATCH.get(n, "-")} | {sig} | {e["browser_check"].split()[0]} | '
        f'{e["playtest"]["files"]} files, {len(e["playtest"]["quarantined"])} quarantined | {"PASS" if e["pass"] else "FAIL"} | '
        f"[README](assets/{d}/{n}/README.md) · [EVIDENCE](assets/{d}/{n}/EVIDENCE.md) |"
    )
n2d = sum(1 for n in names if home(n) == "characters")
n3d = len(names) - n2d

DEV = "npm run" + " dev"
md = f"""# assets-gpt

A cast of rigged, interactive animated characters for apps and websites, in a Duolingo-style soft 3D clay look. Every character is a different subject. {len(names)} characters: {n2d} in 2D and {n3d} in 3D.

- **2D** characters are SVG + GSAP rigs with a state machine and an API, plus exports baked from the same timelines: Lottie JSON, dotLottie, Rive (`.riv` with `mood`, `lookX`/`lookY` and `poke` inputs), sprite sheets and GIF.
- **3D** characters are Three.js + GSAP rigs with the same moods, signature move and API, plus a `.glb` (glTF 2.0, one animation clip per mood, validator-clean) with a small player (`src/rig3d/glb-player.js`: `setMood`, `poke`, `lookAt`), sprite sheets and GIF.

Each ships with an `EVIDENCE.md` of measured proof.

The Slime is the style and quality anchor. Every other character matches its shading, gloss, eye style, canvas (280×280 stage, ground line y=214) and contact shadow.

![Batch 1](docs/cast.png)

![Batch 2: 10 in 3D, 10 in 2D](docs/batch-2.png)

![Batch 3: 10 in 3D, 10 in 2D](docs/batch-3.png)

## Cast

| Character | Kind | Batch | Signature move | Browser check | Play-test | Evidence | Docs |
|---|---|---|---|---|---|---|---|
{chr(10).join(rows)}

Gallery: `index.html`, with search, 2D / 3D tabs, every card live, a button per mood and the signature move, and copy-code. Run `{DEV}`. Proof at 390 px: [`docs/gallery-mobile-390-proof.png`](docs/gallery-mobile-390-proof.png).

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
assets/characters/<name>/   2D rig (vanilla JS), React component, pages, README, EVIDENCE, docs/, exports/
assets/characters3d/<name>/ 3D rig (Three.js), React component, pages, README, EVIDENCE, docs/, exports/ (glb, sprites, gif)
src/rig3d/                  3D engine, kit (clay materials, eyes, mouth, FX, standard moods), glb player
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
   For 3D: `node tools/scaffold.mjs <name> <Title> characters3d`, `node tools/shoot3d.mjs <name>`, `tools/build3d-asset.sh <name>`, `tools/.venv/bin/python tools/write_readme3d.py <name>`.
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
