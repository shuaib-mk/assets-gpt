# assets-gpt

Rigged, interactive, code-driven animated assets for apps and websites, in a Duolingo-style 3D clay look. Each asset is an SVG + GSAP rig with a state machine and an API, plus exports baked from the same timelines: Lottie JSON, dotLottie, Rive (`.riv` with a state machine), sprite sheets and GIF.

## Status

| Asset | Type | Folder |
|---|---|---|
| Slime | Character, 8 states | [`assets/characters/slime`](assets/characters/slime/README.md) |

The rest of the list (characters, objects, scenes, gallery site) follows in batches once the Slime is approved.

## Layout

```
assets/characters/<name>/   rig (vanilla JS), React component, preview.html, exports.html, README, exports/
src/rig/character.js        shared engine: state machine, blink, look-at, pointer, poke, drag, scrub, bake hooks
src/rig/react.jsx           React wrapper factory
tools/                      bake (Playwright), Lottie (python-lottie), sprites (Pillow), Rive (rive-mcp-server), checks
.kiro/steering/             style + pipeline rules
```

## Setup

```bash
npm install
npx playwright install chromium
python3 -m venv tools/.venv && tools/.venv/bin/pip install lottie pillow numpy pngquant-cli
npx skills install            # restores the Lottie/Rive agent skills listed in skills-lock.json
npm run dev                   # then open /assets/characters/slime/preview.html
```
