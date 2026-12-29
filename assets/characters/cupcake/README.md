# Cupcake ("Sprinkle")

Sweet, bubbly, a show-off. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![cupcake states](docs/states.png)

![cupcake signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
CUPCAKE ("Sprinkle") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a pleated paper wrapper that is the body, a golden cake top where the face
          lives, a three-tier swirl of frosting as a soft hat, rainbow sprinkles, a
          cherry on a curly stem, stubby arms from the wrapper sides, nub feet.
  Palette (5 hues): wrapper teal #7EE0D6 / #2EC4B6 / #1A9488, cake #FFE2A8 / #F6C26B / #D9963A,
          frosting #FFF0F6 / #FFC2DA / #F08BB4, cherry #FF7A7A / #E83A3A / #A81F2A,
          sprinkles from the FX palette (+ ink, white)
  Light: top-left. Radial clay gradients, 35% gloss on the frosting and wrapper, soft
         ground shadow.
  Personality: sweet, bubbly, a show-off. The frosting jiggles like jelly; the cherry
         is its pride and it checks it is still there.

Signature: cherry pop. The cupcake squashes, the cherry launches, flips, and lands
back on top; the frosting wobbles and the sprinkles hop.
```

## Rig

37 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `cupcake.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `frosting`, `frost-1`, `frost-2`, `frost-3`, `sprinkles`, `cherry`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`CUPCAKE_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `frosting` | rotation -12..12, scaleY 0.8..1.15 |
| `cherry` | y -90..0, rotation -360..360 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..70 |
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
| `signature` | 2s | Signature move: cherry pop. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (cherry pop), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import cupcake from "./assets/characters/cupcake/cupcake.js"; // needs gsap; copy src/rig/ too

const ch = cupcake.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Cupcake } from "./assets/characters/cupcake/Cupcake.jsx";
<Cupcake state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/cupcake.json` | 445 KB | All loops on one timeline, one marker per state |
| `exports/lottie/cupcake-<state>.json` | | One seamless loop per state |
| `exports/lottie/cupcake.lottie` | 70 KB | dotLottie, animation id `cupcake-<state>` |
| `exports/rive/cupcake.riv` | 120 KB | Artboard `Cupcake`, state machine `State Machine` |
| `exports/sprites/cupcake-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("cupcake-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh cupcake`.

## Verified

- Browser check (`node tools/check-character.mjs cupcake`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.28, dotlottie 0.36, rive 0.31.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
