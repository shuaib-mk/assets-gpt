# Frog ("Hopps")

Bouncy, eager, a little goofy. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![frog states](docs/states.png)

![frog signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
FROG ("Hopps") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: wide squat head with the eyes sitting up in two bumps, extra-wide mouth line,
          pale throat sac that puffs, round body with a pale belly, short arms with
          round finger pads, bent back legs with big flat feet.
  Palette (3 hues): mint #8FF0C4 / #2EC48A / #178A5E, belly #F2FFE9 / #D8F7C8 / #B4E6A2,
          tongue #FF7A9C, ink #23303B (+ white; fly #3C4A57 with #DDF3FF wings)
  Light: top-left. Radial clay gradients, 35% gloss on head, soft ground shadow.
  Personality: bouncy, eager, a little goofy. Everything is a hop; the throat sac
          puffs when it is pleased.

Signature: hop and catch. Crouches low, springs up, shoots its tongue out to snap a fly,
lands, gulps (throat sac bulges) and grins.
```

## Rig

35 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `frog.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `face`, `sac`, `left-cheek`, `right-cheek`, `mouth`, `mouth-shape`, `tongue`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `left-arm`, `right-arm`, `fly`, `fly-wings`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`FROG_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..75 |
| `left-leg` | rotation -25..25 |
| `right-leg` | rotation -25..25 |
| `tongue` | scaleX 0..1 |
| `sac` | scale 1..1.7 |
| `pupils` | x -5.3..5.3, y -5.7..5.7 |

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
| `signature` | 2s | Signature move: hop and catch. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (hop and catch), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import frog from "./assets/characters/frog/frog.js"; // needs gsap; copy src/rig/ too

const ch = frog.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Frog } from "./assets/characters/frog/Frog.jsx";
<Frog state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/frog.json` | 471 KB | All loops on one timeline, one marker per state |
| `exports/lottie/frog-<state>.json` | | One seamless loop per state |
| `exports/lottie/frog.lottie` | 67 KB | dotLottie, animation id `frog-<state>` |
| `exports/rive/frog.riv` | 131 KB | Artboard `Frog`, state machine `State Machine` |
| `exports/sprites/frog-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("frog-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh frog`.

## Verified

- Browser check (`node tools/check-character.mjs frog`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.24, dotlottie 0.29, rive 0.25.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
