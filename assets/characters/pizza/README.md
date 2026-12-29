# Pizza ("Pepper")

Cheesy, warm, a crowd-pleaser. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![pizza states](docs/states.png)

![pizza signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
PIZZA ("Pepper") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a chunky pizza slice standing on its point, a puffy toasted crust along the
          top, a thin rim of tomato sauce, melty cheese that drips over the edges, three
          pepperoni discs and a loose cheese drip on the right edge. Stubby crust arms
          and two little feet beside the tip. The face sits on the cheese.
  Palette (3 hues): crust #FFDDA1 / #F2AE57 / #C77A2E, cheese #FFF3A6 / #FFD43B / #E9A514,
          pepperoni #FF8C7A / #E5483A / #A62B22 (sauce shares the pepperoni hue) (+ ink, white)
  Light: top-left. Radial clay gradients, 35% gloss on the cheese and crust, soft ground shadow.
  Personality: cheesy, warm, a crowd-pleaser. Loves to share; the loose cheese drip
          dangles with every move and the crust puffs up when it is proud.

Signature: cheese stretch. Grabs the loose cheese drip off its own edge, pulls it out
into a long wobbling string, then lets go: it snaps back, slaps into place and the
whole slice jiggles.
```

## Rig

34 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `pizza.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `crust`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `string`, `glob`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`PIZZA_LIMITS`):

| Part | Limits |
|---|---|
| `glob` | rotation -20..20, x 0..56, y -9..1 |
| `string` | scaleX 0.5..6.1, rotation -6..2 |
| `crust` | rotation -6..6, scale 0.9..1.1 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..60 |
| `pupils` | x -4.2..4.2, y -5..5 |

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
| `signature` | 2.4s | Signature move: cheese stretch. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (cheese stretch), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import pizza from "./assets/characters/pizza/pizza.js"; // needs gsap; copy src/rig/ too

const ch = pizza.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Pizza } from "./assets/characters/pizza/Pizza.jsx";
<Pizza state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/pizza.json` | 451 KB | All loops on one timeline, one marker per state |
| `exports/lottie/pizza-<state>.json` | | One seamless loop per state |
| `exports/lottie/pizza.lottie` | 69 KB | dotLottie, animation id `pizza-<state>` |
| `exports/rive/pizza.riv` | 132 KB | Artboard `Pizza`, state machine `State Machine` |
| `exports/sprites/pizza-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("pizza-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh pizza`.

## Verified

- Browser check (`node tools/check-character.mjs pizza`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.17, dotlottie 0.21, rive 0.22, worst single frame 0.48.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
