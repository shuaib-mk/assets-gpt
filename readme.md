# assets-gpt

Rigged, interactive, code-driven animated assets for apps and websites, in a Duolingo-style 3D clay look. Each asset is an SVG + GSAP rig with a state machine and an API, plus exports baked from the same timelines: Lottie JSON, dotLottie, Rive (`.riv` with a state machine), sprite sheets and GIF.

## Status

Gallery: `index.html` (search, category tabs, live cards with state buttons and copy-code). Run `npm run dev`.

![Batch 1](docs/batch-1.png)

| Asset | Batch | Folder | Browser check |
|---|---|---|---|
| Slime "Bloop" | pilot | [`assets/characters/slime`](assets/characters/slime/README.md) | 33/33 |
| Knight "Sir Clank" | 1 | [`assets/characters/knight`](assets/characters/knight/README.md) | 33/33 |
| Robot "Bolt" | 1 | [`assets/characters/robot`](assets/characters/robot/README.md) | 33/33 |
| Cat "Mochi" | 1 | [`assets/characters/cat`](assets/characters/cat/README.md) | 33/33 |
| Wizard "Merlo" | 1 | [`assets/characters/wizard`](assets/characters/wizard/README.md) | 33/33 |
| Ghost "Boo" | 1 | [`assets/characters/ghost`](assets/characters/ghost/README.md) | 33/33 |

Plan: the 20 named characters in batches of 5 (next: Frog, Mushroom, Owl, Penguin, Panda), then objects and scenes. After that, a variant generator builds on these rigs (palettes, proportions, face sets, add-ons) to reach about 1000 characters.

## Adding a character

1. Write `assets/characters/<name>/<name>.js` on the shared kit (`src/rig/kit.js`: eyes, mouth, FX, drag reactions, hop/sway/Zzz/confetti loops). Export a default descriptor `{ name, title, category, create, states }`.
2. `node tools/scaffold.mjs <name> <Title>` writes the preview, exports and React pages.
3. `node tools/shoot.mjs <name>` saves a contact sheet of every state for design review.
4. `tools/build-asset.sh <name>` bakes and exports everything, verifies each export against the rig, and runs the browser check.
5. `node tools/write-readme.mjs <name>` writes the README from the module and the check report.

## Layout

```
assets/characters/<name>/   rig (vanilla JS), React component, preview.html, exports.html, README, exports/
src/rig/character.js        shared engine: state machine, blink, look-at, pointer, poke, drag, scrub, bake hooks
src/rig/react.jsx           React wrapper factory
src/rig/kit.js              shared eyes, mouth, FX, reactions, loop helpers
src/preview/, src/gallery/  shared preview/exports/React pages, gallery
tools/                      bake (Playwright), Lottie (python-lottie), sprites (Pillow), Rive (rive-mcp-server), checks
.kiro/steering/             style + pipeline rules
```

## Setup

```bash
npm install
npx playwright install chromium
python3 -m venv tools/.venv && tools/.venv/bin/pip install lottie pillow numpy pngquant-cli
npx skills install            # restores the Lottie/Rive agent skills listed in skills-lock.json
npm run dev                   # then open / (gallery) or /assets/characters/<name>/preview.html
```
