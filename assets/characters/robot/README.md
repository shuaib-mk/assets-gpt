# Robot ("Bolt")

Precise, cheerful, a bit jittery. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![robot states](docs/states.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
ROBOT ("Bolt") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: rounded-box head with side bolts and a dark face screen, spring antenna
          with a light bulb, rounded-box torso with a chest panel, capsule arms with
          round hands, piston legs on wide feet.
  Palette (5 hues): blue #7FD7FF / #1CB0F6 / #0A7FBF, screen #23303B / #34495C,
          glow #B8F7FF / #8CF2FF, gold bulb #FFE066 / #FFC800 / #E0A000, red #FF4B4B (+ white)
  Light: top-left. Radial clay gradients, 35% gloss on head and torso, soft ground shadow.
  Personality: precise, cheerful, a bit jittery. Snappy back.out moves, the antenna
          boings after every stop, the bulb shows its mood.

Eyes and mouth glow on the screen (cyan sclera, cyan arcs, cyan mouth).
```

## Rig

36 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `robot.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `chest-light`, `chest-bars`, `head`, `antenna`, `bulb-glow`, `bulb`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`ROBOT_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15, celebrate spins the head a full turn on its neck |
| `antenna` | rotation -45..45 |
| `left-arm` | rotation -20..170 |
| `right-arm` | rotation -170..20 |
| `left-leg` | rotation -22..22 |
| `right-leg` | rotation -22..22 |
| `pupils` | x -4.2..4.2, y -4.7..4.7 |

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

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: squash-stretch poke, `happy` for 1.8s, then back to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import robot from "./assets/characters/robot/robot.js"; // needs gsap; copy src/rig/ too

const ch = robot.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Robot } from "./assets/characters/robot/Robot.jsx";
<Robot state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/robot.json` | 421 KB | All loops on one timeline, one marker per state |
| `exports/lottie/robot-<state>.json` | | One seamless loop per state |
| `exports/lottie/robot.lottie` | 59 KB | dotLottie, animation id `robot-<state>` |
| `exports/rive/robot.riv` | 111 KB | Artboard `Robot`, state machine `State Machine` |
| `exports/sprites/robot-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `state` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100). State changes are 380 ms eased mixes; clicking the body sets `state` to happy.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("robot-sleep");
// Rive
const state = useStateMachineInput(rive, "State Machine", "state"); state.value = 3;
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh robot`.

## Verified

- Browser check (`node tools/check-character.mjs robot`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.20, dotlottie 0.26, rive 0.19.
- Lottie linter (`--strict`): 10 files pass.
