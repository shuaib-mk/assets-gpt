# Ghost ("Boo")

Shy, sweet, easily spooked. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![ghost states](docs/states.png)

![ghost signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
GHOST ("Boo") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: one soft sheet - domed top, straight sides, four-scallop hem that ripples
          (a travelling wave on a morphing path); stubby nub arms; no legs. Floats.
  Palette (3 hues): sheet #FFFFFF / #E4DEFF / #A99BF0 (+ #8C7FE0 depth, eye rims), ink #23303B,
          blush #FF9DB8 (FX colors from the kit)
  Light: top-left. Radial clay gradient, 35% gloss on the dome, ground shadow that
         shrinks and fades with the float height.
  Personality: shy, sweet, easily spooked (by you). Always drifting, never still;
         the hem ripples faster when excited and almost stops when sad or asleep.

Walk: a ghost has no legs, so `walk` is a side-on glide: body leans into the
direction of travel, hem streams behind, arms swing in opposition, two bobs per cycle.

Signature: wobble and fade. A jelly wobble, a "boo!" with arms up, fades almost out
of sight, and pops back.
```

## Rig

29 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `ghost.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`GHOST_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-arm` | rotation -30..170 |
| `right-arm` | rotation -170..30 |
| `float` | y -60..0 |
| `pupils` | x -5.3..5.3, y -6.3..6.3 |

## States

| State | Loop | Motion |
|---|---|---|
| `idle` | 4s | Breathing, sway, look-around, random blinks |
| `happy` | 1.2s | Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles |
| `sad` | 3s | Droop, head down, slanted lids, slow blinks, a tear |
| `celebrate` | 2.4s | Crouch, big jump, waving arms, confetti burst on ballistic arcs, landing squash |
| `thinking` | 3s | Head tilt, hand to chin, eyes up, thought bubbles |
| `wave` | 1.2s | Arm waves from the shoulder, body tilts into the wave |
| `walk` | 0.9s | Side profile cycle, limbs in opposition, bob up on passing frames and down on contact; `direction: "left"` mirrors it |
| `sleep` | 3.6s | Closed eyes, slow breathing, mouth breathes, Zzz rise |
| `signature` | 1.8s | Signature move: wobble and fade. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (wobble and fade), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import ghost from "./assets/characters/ghost/ghost.js"; // needs gsap; copy src/rig/ too

const ch = ghost.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Ghost } from "./assets/characters/ghost/Ghost.jsx";
<Ghost state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/ghost.json` | 761 KB | All loops on one timeline, one marker per state |
| `exports/lottie/ghost-<state>.json` | | One seamless loop per state |
| `exports/lottie/ghost.lottie` | 75 KB | dotLottie, animation id `ghost-<state>` |
| `exports/rive/ghost.riv` | 129 KB | Artboard `Ghost`, state machine `State Machine` |
| `exports/sprites/ghost-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("ghost-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh ghost`.

## Verified

- Browser check (`node tools/check-character.mjs ghost`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.22, dotlottie 0.29, rive 0.18.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
