# Astronaut ("Cosmo")

Curious, brave, a bit of a show-off. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![astronaut states](docs/states.png)

![astronaut signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
ASTRONAUT ("Cosmo") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big round white helmet with a light-blue glass visor (the face shows through
          it) and a little antenna, a chunky white suit with a chest control panel, a
          backpack peeking out at the sides, orange gloves and grey moon boots.
  Palette (3 hues): suit #FFFFFF / #EEF2F7 / #B8C4D2, visor #E8F7FF / #BDE6FF / #7CC4EE,
          accent #FFB547 / #FF9600 / #D97800 (+ panel lights, ink, blush)
  Light: top-left. Radial clay gradients, a bright glare streak on the visor, soft ground
          shadow.
  Personality: curious, brave, a bit of a show-off. Moves slowly, as if gravity is a
          suggestion; the antenna bulb bobs after every move.

Signature: moon landing. Jetpacks off the ground, does a slow zero-g somersault,
drifts down in moon gravity, lands in a puff of dust and plants a flag.
```

## Rig

42 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `astronaut.js`):

`shadow`, `shadow-shape`, `lean`, `flag`, `flag-cloth`, `rig`, `spin`, `jet`, `left-leg`, `right-leg`, `body`, `head`, `antenna`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `dust`, `dust-0`, `dust-1`, `dust-2`, `dust-3`, `dust-4`, `dust-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`ASTRONAUT_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `antenna` | rotation -35..35 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..20 |
| `pupils` | x -4.2..4.2, y -4.8..4.8 |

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
| `signature` | 3s | Signature move: moon landing. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (moon landing), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import astronaut from "./assets/characters/astronaut/astronaut.js"; // needs gsap; copy src/rig/ too

const ch = astronaut.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Astronaut } from "./assets/characters/astronaut/Astronaut.jsx";
<Astronaut state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/astronaut.json` | 462 KB | All loops on one timeline, one marker per state |
| `exports/lottie/astronaut-<state>.json` | | One seamless loop per state |
| `exports/lottie/astronaut.lottie` | 66 KB | dotLottie, animation id `astronaut-<state>` |
| `exports/rive/astronaut.riv` | 136 KB | Artboard `Astronaut`, state machine `State Machine` |
| `exports/sprites/astronaut-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("astronaut-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh astronaut`.

## Verified

- Browser check (`node tools/check-character.mjs astronaut`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.11, dotlottie 0.20, rive 0.14, worst single frame 0.28.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
