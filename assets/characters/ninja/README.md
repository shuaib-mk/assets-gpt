# Ninja ("Shadow Bean")

Earnest, polite, secretly a show-off. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![ninja states](docs/states.png)

![ninja signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
NINJA ("Shadow Bean") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: one big round dark-navy hood with only a peach eye band open, a red headband
          knotted on the right with two long trailing tails, a round navy body with a
          crossed wrap and a red sash belt, short arms with peach hands, navy tabi feet.
  Palette (3 hues): outfit #4A5A94 / #2E3A6B / #1A2245, skin #FFE6CF / #FFCFA6 / #E8A57A,
          red #FF7A7A / #E5383B / #A81E2A (+ gold star, ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the hood, soft
          ground shadow.
  Personality: earnest, polite, secretly a show-off. Moves in quick snappy bursts and
          always bows first; the headband tails whip and trail behind every move.

Signature: smoke vanish. Bows, throws down a smoke puff, vanishes, pops back on the other
side in a pose and flicks a twinkling star into the air, then flips home.
```

## Rig

43 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `ninja.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `tail-2`, `tail-1`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `star`, `smoke`, `smoke-0`, `smoke-1`, `smoke-2`, `smoke-3`, `smoke-4`, `smoke-5`, `smoke-6`, `smoke-7`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`NINJA_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `tail-1` | rotation -40..40 |
| `tail-2` | rotation -40..40 |
| `left-arm` | rotation -40..165 |
| `right-arm` | rotation -170..40 |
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
| `signature` | 3.4s | Signature move: smoke vanish. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (smoke vanish), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import ninja from "./assets/characters/ninja/ninja.js"; // needs gsap; copy src/rig/ too

const ch = ninja.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Ninja } from "./assets/characters/ninja/Ninja.jsx";
<Ninja state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/ninja.json` | 517 KB | All loops on one timeline, one marker per state |
| `exports/lottie/ninja-<state>.json` | | One seamless loop per state |
| `exports/lottie/ninja.lottie` | 70 KB | dotLottie, animation id `ninja-<state>` |
| `exports/rive/ninja.riv` | 147 KB | Artboard `Ninja`, state machine `State Machine` |
| `exports/sprites/ninja-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("ninja-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh ninja`.

## Verified

- Browser check (`node tools/check-character.mjs ninja`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.75, dotlottie 0.83, rive 0.30, worst single frame 1.62.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
