# Rocket ("Zoom")

Eager, impatient, always ready to go. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![rocket states](docs/states.png)

![rocket signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
ROCKET ("Zoom") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a tall rounded rocket body, red nose cone, a glossy porthole window above the
          face, two red fins that are its feet, two little side boosters for arms, a
          flickering exhaust flame that appears when it gets excited.
  Palette (4 hues): hull #FFFFFF / #EEF2F6 / #C3CED8, red #FF8A8A / #FF4B4B / #C93232,
          glass #9BE3FF / #1CB0F6 / #0A7FBF, flame #FFF3B0 / #FFC800 / #FF7A2E (+ ink, blush)
  Light: top-left. Radial clay gradients, 35% gloss on hull and glass, soft ground shadow.
  Personality: eager, impatient, always ready to go. It bounces on its fins, the flame
          sputters when it is happy, and it can never stand completely still.

Signature: blast off. A countdown shake, the flame roars, it launches straight up out of
the frame with a wobble, then drops back in and lands on its fins in a puff of smoke.
```

## Rig

39 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `rocket.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `flame`, `left-leg`, `right-leg`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `smoke-fx`, `smoke-0`, `smoke-1`, `smoke-2`, `smoke-3`, `smoke-4`, `smoke-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`ROCKET_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -12..12 |
| `left-arm` | rotation -20..150 |
| `right-arm` | rotation -150..70 |
| `left-leg` | rotation -18..18 |
| `right-leg` | rotation -18..18 |
| `flame` | scaleY 0..1.6 |
| `pupils` | x -4.4..4.4, y -5..5 |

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
| `signature` | 2.8s | Signature move: blast off. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (blast off), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import rocket from "./assets/characters/rocket/rocket.js"; // needs gsap; copy src/rig/ too

const ch = rocket.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Rocket } from "./assets/characters/rocket/Rocket.jsx";
<Rocket state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/rocket.json` | 437 KB | All loops on one timeline, one marker per state |
| `exports/lottie/rocket-<state>.json` | | One seamless loop per state |
| `exports/lottie/rocket.lottie` | 61 KB | dotLottie, animation id `rocket-<state>` |
| `exports/rive/rocket.riv` | 122 KB | Artboard `Rocket`, state machine `State Machine` |
| `exports/sprites/rocket-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("rocket-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh rocket`.

## Verified

- Browser check (`node tools/check-character.mjs rocket`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.12, dotlottie 0.19, rive 0.14, worst single frame 0.32.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
