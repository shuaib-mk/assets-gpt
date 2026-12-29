# Tree ("Oakley")

Calm, patient, a gentle giant. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![tree states](docs/states.png)

![tree signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
TREE ("Oakley") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big fluffy round canopy of five leafy puffs that carries the face, a short
          sturdy trunk with a knot, two root feet, twig arms tipped with leaf tufts, and
          one shiny red apple hanging off the canopy.
  Palette (3 hues): leaves #A8E66A / #6CC24A / #3F8F2F, bark #C98A5A / #9C6440 / #6E4429,
          apple #FF8A80 / #FF4B4B / #C93232 (+ blush, ink, white)
  Light: top-left. Radial clay gradients shared across the canopy, soft ground shadow.
  Personality: calm, patient, a gentle giant. Sways in a breeze nobody else feels; the
          canopy rustles after every move.

Signature: apple drop. Shakes its canopy so hard the leaves fly, the apple drops and
bounces, then a new one grows back on the branch.
```

## Rig

42 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `tree.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `left-arm`, `right-arm`, `body`, `head`, `canopy`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `apple`, `leaves`, `leaf-0`, `leaf-1`, `leaf-2`, `leaf-3`, `leaf-4`, `leaf-5`, `leaf-6`, `leaf-7`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`TREE_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `apple` | rotation -30..30, y 0..80 |
| `left-arm` | rotation -40..70 |
| `right-arm` | rotation -70..40 |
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
| `signature` | 2.4s | Signature move: apple drop. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (apple drop), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import tree from "./assets/characters/tree/tree.js"; // needs gsap; copy src/rig/ too

const ch = tree.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Tree } from "./assets/characters/tree/Tree.jsx";
<Tree state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/tree.json` | 591 KB | All loops on one timeline, one marker per state |
| `exports/lottie/tree-<state>.json` | | One seamless loop per state |
| `exports/lottie/tree.lottie` | 84 KB | dotLottie, animation id `tree-<state>` |
| `exports/rive/tree.riv` | 151 KB | Artboard `Tree`, state machine `State Machine` |
| `exports/sprites/tree-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("tree-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh tree`.

## Verified

- Browser check (`node tools/check-character.mjs tree`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.18, dotlottie 0.29, rive 0.24, worst single frame 0.54.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
