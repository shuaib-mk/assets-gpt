# Mermaid ("Pearl")

Bubbly show-off, a little splashy. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![mermaid states](docs/states.png)

![mermaid signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
MERMAID ("Pearl") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big round peach head under a swoopy coral fringe, long flowing locks that
          frame the face, a shell clip, a small torso with a seashell top, stubby arms,
          and a chunky emerald tail that sweeps along the ground and curls up into a
          two-lobed fin. No legs: the tail is the base.
  Palette (3 hues): hair #FF8A7A / #F2545B / #B8323F, tail #7BEDC0 / #2BC48A / #12866A,
          shell #EEDFFF / #B99CF5 / #7A58CC (+ skin #FFE6D6 / #FFC9AE / #E3967A, ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
          ground shadow; water FX in sky blue.
  Personality: bubbly show-off, a little splashy. Her hair never stops drifting as if
          she were still underwater, and the fin flicks whenever she is excited.

Signature: tail splash. Coils, leaps with the tail flipped up, slaps it down into a
puddle that throws a splash crown of drops, then comes back up with a wink and bubbles.
```

## Rig

46 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `mermaid.js`):

`shadow`, `shadow-shape`, `lean`, `puddle`, `rig`, `spin`, `body`, `tail`, `fin`, `head`, `left-lock`, `right-lock`, `clip`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `splash`, `spray-0`, `spray-1`, `spray-2`, `spray-3`, `spray-4`, `spray-5`, `bubble-0`, `bubble-1`, `bubble-2`, `bubble-3`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`MERMAID_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-arm` | rotation -30..150 |
| `right-arm` | rotation -150..30 |
| `left-lock` | rotation -25..25 |
| `right-lock` | rotation -25..25 |
| `tail` | rotation -36..12 |
| `fin` | rotation -35..35 |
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
| `signature` | 2.8s | Signature move: tail splash. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (tail splash), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import mermaid from "./assets/characters/mermaid/mermaid.js"; // needs gsap; copy src/rig/ too

const ch = mermaid.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Mermaid } from "./assets/characters/mermaid/Mermaid.jsx";
<Mermaid state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/mermaid.json` | 526 KB | All loops on one timeline, one marker per state |
| `exports/lottie/mermaid-<state>.json` | | One seamless loop per state |
| `exports/lottie/mermaid.lottie` | 81 KB | dotLottie, animation id `mermaid-<state>` |
| `exports/rive/mermaid.riv` | 158 KB | Artboard `Mermaid`, state machine `State Machine` |
| `exports/sprites/mermaid-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("mermaid-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh mermaid`.

## Verified

- Browser check (`node tools/check-character.mjs mermaid`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.17, dotlottie 0.31, rive 0.21, worst single frame 0.50.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
