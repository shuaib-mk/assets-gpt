# assets-gpt

A cast of rigged, interactive animated characters for apps and websites, in a Duolingo-style soft 3D clay look. Every character is a different subject. 51 characters: 31 in 2D and 20 in 3D.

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
| Slime "Bloop" | 2D | anchor | the jelly boing | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/slime/README.md) · [EVIDENCE](assets/characters/slime/EVIDENCE.md) |
| Knight "Sir Clank" | 2D | 1 | sword flourish | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/knight/README.md) · [EVIDENCE](assets/characters/knight/EVIDENCE.md) |
| Robot "Bolt" | 2D | 1 | antenna sparks | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/robot/README.md) · [EVIDENCE](assets/characters/robot/EVIDENCE.md) |
| Cat "Mochi" | 2D | 1 | the big stretch | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/cat/README.md) · [EVIDENCE](assets/characters/cat/EVIDENCE.md) |
| Wizard "Merlo" | 2D | 1 | cast a spell | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/wizard/README.md) · [EVIDENCE](assets/characters/wizard/EVIDENCE.md) |
| Ghost "Boo" | 2D | 1 | wobble and fade | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/ghost/README.md) · [EVIDENCE](assets/characters/ghost/EVIDENCE.md) |
| Dragon "Ember" | 2D | 1 | puffs smoke | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/dragon/README.md) · [EVIDENCE](assets/characters/dragon/EVIDENCE.md) |
| Frog "Hopps" | 2D | 1 | hop and catch | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/frog/README.md) · [EVIDENCE](assets/characters/frog/EVIDENCE.md) |
| Mushroom "Morel" | 2D | 1 | spore puff | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/mushroom/README.md) · [EVIDENCE](assets/characters/mushroom/EVIDENCE.md) |
| Penguin "Pip" | 2D | 1 | belly slide | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/penguin/README.md) · [EVIDENCE](assets/characters/penguin/EVIDENCE.md) |
| Cupcake "Sprinkle" | 2D | 1 | cherry pop | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/cupcake/README.md) · [EVIDENCE](assets/characters/cupcake/EVIDENCE.md) |
| Bear "Honey" | 3D | 2 | tummy drum | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/bear/README.md) · [EVIDENCE](assets/characters3d/bear/EVIDENCE.md) |
| Duck "Puddles" | 3D | 2 | quack flap | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/duck/README.md) · [EVIDENCE](assets/characters3d/duck/EVIDENCE.md) |
| Snail "Shelly" | 3D | 2 | shell hide | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/snail/README.md) · [EVIDENCE](assets/characters3d/snail/EVIDENCE.md) |
| Sushi "Maki" | 2D | 2 | wasabi sneeze | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/sushi/README.md) · [EVIDENCE](assets/characters/sushi/EVIDENCE.md) |
| Pig "Truffle" | 3D | 2 | roly-poly | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/pig/README.md) · [EVIDENCE](assets/characters3d/pig/EVIDENCE.md) |
| Octopus "Inky" | 3D | 2 | ink cloud | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/octopus/README.md) · [EVIDENCE](assets/characters3d/octopus/EVIDENCE.md) |
| Rocket "Zoom" | 2D | 2 | blast off | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/rocket/README.md) · [EVIDENCE](assets/characters/rocket/EVIDENCE.md) |
| Bee "Buzz" | 3D | 2 | loop-de-loop | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/bee/README.md) · [EVIDENCE](assets/characters3d/bee/EVIDENCE.md) |
| Whale "Splash" | 3D | 2 | blowhole spout | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/whale/README.md) · [EVIDENCE](assets/characters3d/whale/EVIDENCE.md) |
| Crab "Pinch" | 2D | 2 | claw clack | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/crab/README.md) · [EVIDENCE](assets/characters/crab/EVIDENCE.md) |
| Owl "Hoot" | 3D | 2 | head swivel | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/owl/README.md) · [EVIDENCE](assets/characters3d/owl/EVIDENCE.md) |
| Snowman "Frost" | 3D | 2 | head pop | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/snowman/README.md) · [EVIDENCE](assets/characters3d/snowman/EVIDENCE.md) |
| Hedgehog "Bristle" | 3D | 2 | curl and roll | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/hedgehog/README.md) · [EVIDENCE](assets/characters3d/hedgehog/EVIDENCE.md) |
| Cactus "Prickles" | 2D | 2 | bloom | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/cactus/README.md) · [EVIDENCE](assets/characters/cactus/EVIDENCE.md) |
| Taco "Salsa" | 2D | 2 | filling flip | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/taco/README.md) · [EVIDENCE](assets/characters/taco/EVIDENCE.md) |
| Cloud "Nimbus" | 2D | 2 | rain and rainbow | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/cloud/README.md) · [EVIDENCE](assets/characters/cloud/EVIDENCE.md) |
| Tree "Oakley" | 2D | 2 | apple drop | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/tree/README.md) · [EVIDENCE](assets/characters/tree/EVIDENCE.md) |
| Vampire "Count Nibbles" | 2D | 2 | bat transform | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/vampire/README.md) · [EVIDENCE](assets/characters/vampire/EVIDENCE.md) |
| Astronaut "Cosmo" | 2D | 2 | moon landing | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/astronaut/README.md) · [EVIDENCE](assets/characters/astronaut/EVIDENCE.md) |
| Alien "Zib" | 2D | 2 | beam-up | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/alien/README.md) · [EVIDENCE](assets/characters/alien/EVIDENCE.md) |
| Fox "Ember" | 3D | 3 | snow pounce | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/fox/README.md) · [EVIDENCE](assets/characters3d/fox/EVIDENCE.md) |
| Pizza "Pepper" | 2D | 3 | cheese stretch | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/pizza/README.md) · [EVIDENCE](assets/characters/pizza/EVIDENCE.md) |
| Turtle "Pebble" | 3D | 3 | shell spin | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/turtle/README.md) · [EVIDENCE](assets/characters3d/turtle/EVIDENCE.md) |
| Donut "Glaze" | 2D | 3 | donut roll | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/donut/README.md) · [EVIDENCE](assets/characters/donut/EVIDENCE.md) |
| Lion "Leo" | 3D | 3 | the big roar | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/lion/README.md) · [EVIDENCE](assets/characters3d/lion/EVIDENCE.md) |
| Moon "Luna" | 2D | 3 | star toss | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/moon/README.md) · [EVIDENCE](assets/characters/moon/EVIDENCE.md) |
| Sheep "Woolly" | 3D | 3 | the fence hop | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/sheep/README.md) · [EVIDENCE](assets/characters3d/sheep/EVIDENCE.md) |
| Sun "Sol" | 2D | 3 | solar flare | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/sun/README.md) · [EVIDENCE](assets/characters/sun/EVIDENCE.md) |
| Koala "Gumleaf" | 3D | 3 | eucalyptus munch | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/koala/README.md) · [EVIDENCE](assets/characters3d/koala/EVIDENCE.md) |
| Pirate "Captain Pip" | 2D | 3 | treasure find | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/pirate/README.md) · [EVIDENCE](assets/characters/pirate/EVIDENCE.md) |
| Flamingo "Rosie" | 3D | 3 | one-leg pirouette | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/flamingo/README.md) · [EVIDENCE](assets/characters3d/flamingo/EVIDENCE.md) |
| Ninja "Shadow Bean" | 2D | 3 | smoke vanish | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/ninja/README.md) · [EVIDENCE](assets/characters/ninja/EVIDENCE.md) |
| Toaster "Crumbs" | 3D | 3 | toast pop | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/toaster/README.md) · [EVIDENCE](assets/characters3d/toaster/EVIDENCE.md) |
| Mermaid "Pearl" | 2D | 3 | tail splash | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/mermaid/README.md) · [EVIDENCE](assets/characters/mermaid/EVIDENCE.md) |
| Teapot "Chamomile" | 3D | 3 | the little teapot | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/teapot/README.md) · [EVIDENCE](assets/characters3d/teapot/EVIDENCE.md) |
| Unicorn "Sprinkles" | 2D | 3 | rainbow gallop | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/unicorn/README.md) · [EVIDENCE](assets/characters/unicorn/EVIDENCE.md) |
| Lighthouse "Beacon" | 3D | 3 | beacon sweep | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/lighthouse/README.md) · [EVIDENCE](assets/characters3d/lighthouse/EVIDENCE.md) |
| Book "Page" | 2D | 3 | story time | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/book/README.md) · [EVIDENCE](assets/characters/book/EVIDENCE.md) |
| Dinosaur "Stomp" | 3D | 3 | the stomp | 34/34 | 21 files, 0 quarantined | PASS | [README](assets/characters3d/dinosaur/README.md) · [EVIDENCE](assets/characters3d/dinosaur/EVIDENCE.md) |
| Lightbulb "Edison" | 2D | 3 | bright idea | 33/33 | 33 files, 0 quarantined | PASS | [README](assets/characters/lightbulb/README.md) · [EVIDENCE](assets/characters/lightbulb/EVIDENCE.md) |

Gallery: `index.html`, with search, 2D / 3D tabs, every card live, a button per mood and the signature move, and copy-code. Run `npm run dev`. Proof at 390 px: [`docs/gallery-mobile-390-proof.png`](docs/gallery-mobile-390-proof.png).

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
2. Write `assets/characters/<name>/<name>.js` on the kit: `standardStates()` for the moods, a `signature` state, and a default descriptor `{ name, title, category, create, states }`.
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
npm run dev                   # then open / (gallery) or /assets/characters/<name>/preview.html
```
