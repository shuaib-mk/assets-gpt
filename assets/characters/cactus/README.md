# Cactus ("Prickles")

Prickly outside, soft inside. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![cactus states](docs/states.png)

![cactus signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
CACTUS ("Prickles") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a tall rounded green column with soft ribs and little white spine ticks,
          two L-shaped branch arms, a pink flower on top, sitting in a terracotta pot
          with two stubby pot feet.
  Palette (3 hues): cactus #B5E878 / #6CC24A / #3E8E2E, pot #FFB08A / #E8784E / #B5532F,
          flower #FFC2DA / #FF7BAC / #E0457F (+ gold centre, ink, white)
  Light: top-left. Radial clay gradients, 35% gloss on the column, soft ground shadow.
  Personality: prickly outside, soft inside. Acts tough and gruff, then blushes. The
          flower nods along with every move and droops when it is sad.

Signature: bloom. Squats down with the flower shut tight, springs up and the flower
bursts open in a puff of petals.
```

## Rig

41 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `cactus.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `head`, `left-arm`, `right-arm`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `flower`, `body`, `petals`, `petal-0`, `petal-1`, `petal-2`, `petal-3`, `petal-4`, `petal-5`, `petal-6`, `petal-7`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`CACTUS_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `flower` | rotation -45..45, scale 0.4..1.5 |
| `left-arm` | rotation -30..60 |
| `right-arm` | rotation -60..30 |
| `pupils` | x -4.2..4.2, y -5..5 |

## States

| State | Loop | Motion |
|---|---|---|
| `idle` | 4s | Breathing, sway, look-around, random blinks |
| `happy` | 1s | Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles |
| `sad` | 3s | Droop, head down, slanted lids, slow blinks, a tear |
| `celebrate` | 2.4s | Crouch, big jump, waving arms, confetti burst on ballistic arcs, landing squash |
| `thinking` | 3s | Head tilt, hand to chin, eyes up, thought bubbles |
| `wave` | 1.2s | Arm waves from the shoulder, body tilts into the wave |
| `walk` | 0.9s | Side profile cycle, limbs in opposition, bob up on passing frames and down on contact; `direction: "left"` mirrors it |
| `sleep` | 3.6s | Closed eyes, slow breathing, mouth breathes, Zzz rise |
| `signature` | 2.2s | Signature move: bloom. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (bloom), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import cactus from "./assets/characters/cactus/cactus.js"; // needs gsap; copy src/rig/ too

const ch = cactus.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
ch.setState("celebrate");
ch.setState("walk", { direction: "left" });
ch.setState("happy", { hold: 2, then: "idle" });
ch.lookAt(x, y); ch.lookAt(null);
ch.pause(); ch.play(); ch.scrub(0.4); ch.poke();
ch.on("statechange", ({ state, previous }) => {}); // also "poke", "dragstart", "dragend"
ch.destroy();
```

## React

```jsx
import { Cactus } from "./assets/characters/cactus/Cactus.jsx";
<Cactus state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/cactus.json` | 548 KB | All loops on one timeline, one marker per state |
| `exports/lottie/cactus-<state>.json` | | One seamless loop per state |
| `exports/lottie/cactus.lottie` | 82 KB | dotLottie, animation id `cactus-<state>` |
| `exports/rive/cactus.riv` | 135 KB | Artboard `Cactus`, state machine `State Machine` |
| `exports/sprites/cactus-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("cactus-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh cactus`.

## Verified

- Browser check (`node tools/check-character.mjs cactus`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.21, dotlottie 0.29, rive 0.26, worst single frame 0.62.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
