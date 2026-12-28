# Crab ("Pinch")

Cocky, snappy, secretly sweet. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![crab states](docs/states.png)

![crab signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
CRAB ("Pinch") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a wide round shell-body with a pale belly, eyes on two wobbly stalks, two big
          claws on bendy arms (the top pincer hinges open), three little legs a side.
  Palette (3 hues): shell #FF9A7A / #FF5A3C / #C9302A, belly #FFE0D2 / #FFC2AC,
          blush #FF9DB8 (+ ink, white; bubbles #BDEBFF)
  Light: top-left. Radial clay gradients, 35% gloss on the shell, soft ground shadow.
  Personality: cocky, snappy, secretly sweet. The pincers click whenever it talks and
          the eye stalks wobble after every move. It walks sideways, of course.

Signature: claw clack. Throws both claws up and clacks the pincers in a rapid rhythm,
sparkling, then blows a stream of bubbles with a grin.
```

## Rig

42 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `crab.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `head`, `left-stalk`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-stalk`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `body`, `face`, `left-cheek`, `right-cheek`, `mouth`, `mouth-shape`, `left-arm`, `left-pincer`, `right-arm`, `right-pincer`, `bubbles`, `bubble-0`, `bubble-1`, `bubble-2`, `bubble-3`, `bubble-4`, `bubble-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`CRAB_LIMITS`):

| Part | Limits |
|---|---|
| `left-stalk` | rotation -30..30 |
| `left-arm` | rotation -40..70 |
| `right-arm` | rotation -70..40 |
| `left-pincer` | rotation -40..0 |
| `right-pincer` | rotation 0..40 |
| `pupils` | x -4.6..4.6, y -5.4..5.4 |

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
| `signature` | 2.8s | Signature move: claw clack. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (claw clack), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import crab from "./assets/characters/crab/crab.js"; // needs gsap; copy src/rig/ too

const ch = crab.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Crab } from "./assets/characters/crab/Crab.jsx";
<Crab state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/crab.json` | 460 KB | All loops on one timeline, one marker per state |
| `exports/lottie/crab-<state>.json` | | One seamless loop per state |
| `exports/lottie/crab.lottie` | 66 KB | dotLottie, animation id `crab-<state>` |
| `exports/rive/crab.riv` | 130 KB | Artboard `Crab`, state machine `State Machine` |
| `exports/sprites/crab-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("crab-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh crab`.

## Verified

- Browser check (`node tools/check-character.mjs crab`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.13, dotlottie 0.20, rive 0.16, worst single frame 0.37.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
