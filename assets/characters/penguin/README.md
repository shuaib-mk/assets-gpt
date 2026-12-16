# Penguin ("Pip")

Earnest, wobbly, delighted by small things. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![penguin states](docs/states.png)

![penguin signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
PENGUIN ("Pip") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: one egg-shaped body that is also the head, navy back, a white heart-shaped
          face mask that runs down into the belly, a short orange beak over the mouth,
          flipper wings, wide orange feet, a little tuft on top, a woolly scarf.
  Palette (4 hues): navy #5A7BA8 / #2F4B78 / #1C2F52, belly #FFFFFF / #F2F6FB / #D7E2F0,
          beak #FFC266 / #FF9600 / #D96E00, scarf #2EC4E8 / #1CB0F6 / #0F86C2 (+ ink)
  Light: top-left. Radial clay gradients, 35% gloss on the head, soft ground shadow.
  Personality: earnest, wobbly, delighted by small things. Waddles side to side,
          flaps both flippers when excited; the scarf tail lags.

Signature: belly slide. Leans forward onto its tummy, whooshes forward across the
floor with flippers back, pops upright, and shakes off with a flap.

Walk is a waddle: no knees, so the whole body rocks side to side over each foot.
```

## Rig

41 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `penguin.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `tuft`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `beak`, `scarf`, `scarf-tail`, `left-arm`, `right-arm`, `dust-fx`, `dust-0`, `dust-1`, `dust-2`, `dust-3`, `dust-4`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`PENGUIN_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `spin` | rotation -75..75, belly slide tips the whole body forward |
| `left-arm` | rotation -30..120 |
| `right-arm` | rotation -120..30 |
| `scarf-tail` | rotation -30..40 |
| `pupils` | x -4.6..4.6, y -5.3..5.3 |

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
| `signature` | 2.2s | Signature move: belly slide. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (belly slide), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import penguin from "./assets/characters/penguin/penguin.js"; // needs gsap; copy src/rig/ too

const ch = penguin.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Penguin } from "./assets/characters/penguin/Penguin.jsx";
<Penguin state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/penguin.json` | 422 KB | All loops on one timeline, one marker per state |
| `exports/lottie/penguin-<state>.json` | | One seamless loop per state |
| `exports/lottie/penguin.lottie` | 64 KB | dotLottie, animation id `penguin-<state>` |
| `exports/rive/penguin.riv` | 116 KB | Artboard `Penguin`, state machine `State Machine` |
| `exports/sprites/penguin-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("penguin-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh penguin`.

## Verified

- Browser check (`node tools/check-character.mjs penguin`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.30, dotlottie 0.45, rive 0.37.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
