# Cloud ("Nimbus")

Dreamy, moody, easily moved. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![cloud states](docs/states.png)

![cloud signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
CLOUD ("Nimbus") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a fat cumulus of five overlapping puffs with a soft flat underside, floating
          above its shadow, two little puff hands. No legs: it drifts.
  Palette (3 hues): cloud #FFFFFF / #EAF4FF / #B9D3EE, rain #5CC8FF / #1CB0F6,
          rainbow #FF6B6B / #FFC800 / #58CC02 / #1CB0F6 (+ blush, ink)
  Light: top-left. Radial clay gradients shared across every puff, soft ground shadow.
  Personality: dreamy, moody, easily moved. Bobs on the breeze; when it is sad a
          little drizzle falls out of it.

Signature: rain and rainbow. Wrings itself out into a quick shower, then puffs up
big while a rainbow arcs out behind it.
```

## Rig

38 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `cloud.js`):

`shadow`, `shadow-shape`, `lean`, `rainbow`, `rain`, `drop-0`, `drop-1`, `drop-2`, `drop-3`, `drop-4`, `drop-5`, `rig`, `float`, `spin`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`CLOUD_LIMITS`):

| Part | Limits |
|---|---|
| `body` | scaleX 0.85..1.15, scaleY 0.85..1.15 |
| `left-arm` | rotation -40..140 |
| `right-arm` | rotation -140..40 |
| `rainbow` | scale 0.3..1 |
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
| `signature` | 2.6s | Signature move: rain and rainbow. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (rain and rainbow), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import cloud from "./assets/characters/cloud/cloud.js"; // needs gsap; copy src/rig/ too

const ch = cloud.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Cloud } from "./assets/characters/cloud/Cloud.jsx";
<Cloud state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/cloud.json` | 469 KB | All loops on one timeline, one marker per state |
| `exports/lottie/cloud-<state>.json` | | One seamless loop per state |
| `exports/lottie/cloud.lottie` | 59 KB | dotLottie, animation id `cloud-<state>` |
| `exports/rive/cloud.riv` | 126 KB | Artboard `Cloud`, state machine `State Machine` |
| `exports/sprites/cloud-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("cloud-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh cloud`.

## Verified

- Browser check (`node tools/check-character.mjs cloud`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.07, dotlottie 0.18, rive 0.07, worst single frame 0.37.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
