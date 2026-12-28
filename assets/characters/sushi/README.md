# Sushi ("Maki")

Polite, fussy, ticklish. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![sushi states](docs/states.png)

![sushi signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
SUSHI ("Maki") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a plump rounded block of rice (the body, with grain texture), a draped salmon
          slice on top with white fat stripes, a dab of wasabi, a nori belt, nub arms
          and feet. The face sits on the rice under the salmon.
  Palette (4 hues): rice #FFFFFF / #F4F1E8 / #D8D1BF, salmon #FFB38A / #FF7B54 / #E0553A,
          nori #3E5B48 / #23382B, wasabi #B5E36B / #7DBA2E (+ ink, blush)
  Light: top-left. Radial clay gradients, 35% gloss on salmon and rice, soft ground shadow.
  Personality: polite, fussy, ticklish. The salmon slice is its pride: it lags behind
          every move and flops back into place.

Signature: wasabi sneeze. The wasabi tickles, the face scrunches, the body rears back,
then ACHOO: a forward squash, rice grains spray out, the salmon flips up and lands.
```

## Rig

43 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `sushi.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `salmon`, `wasabi`, `left-arm`, `right-arm`, `spray`, `grain-0`, `grain-1`, `grain-2`, `grain-3`, `grain-4`, `grain-5`, `grain-6`, `grain-7`, `grain-8`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`SUSHI_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `salmon` | rotation -25..25, y -40..0 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..70 |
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
| `signature` | 2s | Signature move: wasabi sneeze. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (wasabi sneeze), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import sushi from "./assets/characters/sushi/sushi.js"; // needs gsap; copy src/rig/ too

const ch = sushi.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Sushi } from "./assets/characters/sushi/Sushi.jsx";
<Sushi state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/sushi.json` | 509 KB | All loops on one timeline, one marker per state |
| `exports/lottie/sushi-<state>.json` | | One seamless loop per state |
| `exports/lottie/sushi.lottie` | 73 KB | dotLottie, animation id `sushi-<state>` |
| `exports/rive/sushi.riv` | 146 KB | Artboard `Sushi`, state machine `State Machine` |
| `exports/sprites/sushi-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("sushi-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh sushi`.

## Verified

- Browser check (`node tools/check-character.mjs sushi`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.24, dotlottie 0.32, rive 0.20, worst single frame 0.45.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
