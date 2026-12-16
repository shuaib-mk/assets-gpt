# Cat ("Mochi")

Curious, smug, easily delighted. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![cat states](docs/states.png)

![cat signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
CAT ("Mochi") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: wide round head with pointed ears, cream muzzle, pink nose, whiskers,
          tabby forehead stripes; pear body with cream belly, capsule arms with
          cream paws, paw feet, two-segment tail with a dark tip.
  Palette (4 hues): orange #FFC266 / #FF9600 / #D96E00, cream #FFFFFF / #FFF3E0 / #F5DCC0,
          pink #FF9DB8 / #FF7A9C, ink #23303B (+ white)
  Light: top-left. Radial clay gradients, 35% gloss on head, soft ground shadow.
  Personality: curious, smug, easily delighted. Ears and tail tip always react a
          beat after the head; the tail tip lags the tail base (follow-through).

Signature: the big stretch. Rises tall with paws overhead, a huge yawn with eyes
shut, then a full-body shake with ear flicks.
```

## Rig

37 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `cat.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `tail`, `tail-tip`, `left-leg`, `right-leg`, `body`, `head`, `left-ear`, `right-ear`, `face`, `left-cheek`, `right-cheek`, `mouth`, `mouth-shape`, `left-whiskers`, `right-whiskers`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`CAT_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-ear` | rotation -45..15 |
| `right-ear` | rotation -15..45 |
| `tail` | rotation -60..70 |
| `tail-tip` | rotation -60..60 |
| `left-arm` | rotation -20..170 |
| `right-arm` | rotation -170..75 |
| `pupils` | x -4.9..4.9, y -5.7..5.7 |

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
| `signature` | 2s | Signature move: the big stretch. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (the big stretch), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import cat from "./assets/characters/cat/cat.js"; // needs gsap; copy src/rig/ too

const ch = cat.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Cat } from "./assets/characters/cat/Cat.jsx";
<Cat state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/cat.json` | 451 KB | All loops on one timeline, one marker per state |
| `exports/lottie/cat-<state>.json` | | One seamless loop per state |
| `exports/lottie/cat.lottie` | 68 KB | dotLottie, animation id `cat-<state>` |
| `exports/rive/cat.riv` | 122 KB | Artboard `Cat`, state machine `State Machine` |
| `exports/sprites/cat-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("cat-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh cat`.

## Verified

- Browser check (`node tools/check-character.mjs cat`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.18, dotlottie 0.25, rive 0.20.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
