# Moon ("Luna")

Dreamy, soft-spoken, up all night. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![moon states](docs/states.png)

![moon signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
MOON ("Luna") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a plump crescent (one closed cubic path, rounded horns) with a few soft
          craters, face on the thick inner curve, a floppy nightcap with a pom-pom
          on its back, two little round hands. No legs: it floats.
  Palette (3 hues): moon #FFF7C7 / #FFE27A / #F2B84B, nightcap #9DB7FF / #5B7CFA / #3B4CC0,
          star #FFF3A0 / #FFC800 / #FF9600 (+ cuff white, blush, ink)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the crescent,
          soft ground shadow.
  Personality: dreamy, soft-spoken night owl. Drifts on a slow bob, hums to itself,
          and is happiest when everyone else is asleep.

Signature: star toss. Tosses a little star up, it twinkles and bursts into tiny stars,
the moon catches one and tucks it into its cap.
```

## Rig

41 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `moon.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `float`, `spin`, `head`, `body`, `cap`, `cap-tip`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `star`, `twinkles`, `twinkle-0`, `twinkle-1`, `twinkle-2`, `twinkle-3`, `twinkle-4`, `twinkle-5`, `catch`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`MOON_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -16..16 |
| `body` | scaleX 0.85..1.15, scaleY 0.85..1.15 |
| `cap` | rotation -20..20, scale 0.8..1.2 |
| `cap-tip` | rotation -30..30 |
| `left-arm` | rotation -40..140 |
| `right-arm` | rotation -150..40 |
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
| `signature` | 2.6s | Signature move: star toss. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (star toss), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import moon from "./assets/characters/moon/moon.js"; // needs gsap; copy src/rig/ too

const ch = moon.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Moon } from "./assets/characters/moon/Moon.jsx";
<Moon state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/moon.json` | 484 KB | All loops on one timeline, one marker per state |
| `exports/lottie/moon-<state>.json` | | One seamless loop per state |
| `exports/lottie/moon.lottie` | 74 KB | dotLottie, animation id `moon-<state>` |
| `exports/rive/moon.riv` | 143 KB | Artboard `Moon`, state machine `State Machine` |
| `exports/sprites/moon-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("moon-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh moon`.

## Verified

- Browser check (`node tools/check-character.mjs moon`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.11, dotlottie 0.22, rive 0.14, worst single frame 0.32.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
