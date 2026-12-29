# Book ("Page")

A cosy know-it-all who loves a good story. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![book states](docs/states.png)

![book signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
BOOK ("Page") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a thick hardcover book standing upright, the front cover facing us with a
          rounded spine hinge on the left, cream page edges peeking out at the top and
          right, a gold title plate, a red ribbon bookmark curling out of the top and
          hanging down the side, stubby arms and two little feet.
  Palette (3 hues): cover #8ED6FF / #3FA4F0 / #1F6FC0, pages #FFFCEF / #F6E9C6 / #D9C28F,
          ribbon #FF9A92 / #F0504F / #B8323A (+ gold plate, ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the cover, soft
          ground shadow.
  Personality: a cosy know-it-all who loves a good story. Bookish and a little proud,
          the ribbon swishes after every move like a tail.

Signature: story time. Leans back, the cover swings open, the pages fan and flutter,
a paper star and heart pop out, then it snaps shut with a satisfied grin.
```

## Rig

41 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `book.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `head`, `body`, `ribbon`, `page`, `cover`, `cover-in`, `cover-out`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `leaf-1`, `leaf-2`, `leaf-3`, `left-arm`, `right-arm`, `story-star`, `story-heart`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`BOOK_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `ribbon` | rotation -30..30 |
| `cover` | scaleX -0.62..1 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..20 |
| `pupils` | x -4.6..4.6, y -5.3..5.3 |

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
| `signature` | 3s | Signature move: story time. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (story time), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import book from "./assets/characters/book/book.js"; // needs gsap; copy src/rig/ too

const ch = book.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Book } from "./assets/characters/book/Book.jsx";
<Book state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/book.json` | 497 KB | All loops on one timeline, one marker per state |
| `exports/lottie/book-<state>.json` | | One seamless loop per state |
| `exports/lottie/book.lottie` | 70 KB | dotLottie, animation id `book-<state>` |
| `exports/rive/book.riv` | 133 KB | Artboard `Book`, state machine `State Machine` |
| `exports/sprites/book-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("book-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh book`.

## Verified

- Browser check (`node tools/check-character.mjs book`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.37, dotlottie 0.33, rive 0.30, worst single frame 0.68.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
