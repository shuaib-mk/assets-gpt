# Sun ("Sol")

Warm, cheery, a bit of a show-off. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![sun states](docs/states.png)

![sun signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
SUN ("Sol") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a round golden ball ringed by twelve rounded rays (long and short in turn) on
          their own part so they can spin and pulse, two little round hands, a pair of
          sky-blue sunglasses kept as a prop. No legs: it hangs in the sky.
  Palette (3 hues): sun #FFF08A / #FFC21A / #FF9A1F, rays #FFD36B / #FF9A1F / #E8600F,
          shades frame #7FD8FF / #1CB0F6 (+ lens ink, blush, white)
  Light: top-left. Radial clay gradient on the ball, concentric radial on the ray ring
          (so the light stays put while it spins), 35% gloss, soft ground shadow.
  Personality: warm, cheery, a bit of a show-off. Always beaming; the rays turn
          lazily when it is calm and whirl when it is excited.

Signature: solar flare. The rays retract and the shades drop, it glows and swells,
then the rays burst out spinning with a heat shimmer.
```

## Rig

37 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `sun.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `float`, `spin`, `glow`, `rays`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `shades`, `left-arm`, `right-arm`, `heat`, `heat-0`, `heat-1`, `heat-2`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`SUN_LIMITS`):

| Part | Limits |
|---|---|
| `body` | scaleX 0.85..1.2, scaleY 0.85..1.2 |
| `rays` | rotation -360..360, scale 0.5..1.4 |
| `left-arm` | rotation -40..140 |
| `right-arm` | rotation -140..40 |
| `pupils` | x -4.6..4.6, y -5.4..5.4 |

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
| `signature` | 2.6s | Signature move: solar flare. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (solar flare), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import sun from "./assets/characters/sun/sun.js"; // needs gsap; copy src/rig/ too

const ch = sun.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Sun } from "./assets/characters/sun/Sun.jsx";
<Sun state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/sun.json` | 442 KB | All loops on one timeline, one marker per state |
| `exports/lottie/sun-<state>.json` | | One seamless loop per state |
| `exports/lottie/sun.lottie` | 66 KB | dotLottie, animation id `sun-<state>` |
| `exports/rive/sun.riv` | 127 KB | Artboard `Sun`, state machine `State Machine` |
| `exports/sprites/sun-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("sun-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh sun`.

## Verified

- Browser check (`node tools/check-character.mjs sun`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.50, dotlottie 0.60, rive 0.19, worst single frame 0.94.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
