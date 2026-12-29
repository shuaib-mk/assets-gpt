# Knight ("Sir Clank")

Brave, earnest, a little top-heavy. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![knight states](docs/states.png)

![knight signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
KNIGHT ("Sir Clank") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: oversized round helmet with an open face window, red plume, stubby
          breastplate torso with a gold belt, round pauldrons, capsule arms with
          gauntlets, boot nubs. Props: heater shield (left hand), short sword (right hand).
  Palette (5 hues): steel #EEF3F8 / #B8C6D3 / #7A8B9C, red #FF8A8A / #FF4B4B / #D33131,
          skin #FFE3CC / #FFD0AA / #F2AE84, gold #FFC800 / #E0A000, ink #23303B (+ white)
  Light: top-left. Radial clay gradients on every mass, 35% white gloss on helmet,
         soft radial-gradient ground shadow.
  Personality: brave, earnest, a little top-heavy. Big swings, proud chest-out poses,
         the plume always lags behind the head.

Rig notes: the shield and sword are their own parts pivoting at the hands, so the
arms can swing freely while poses keep the props upright.

Signature: sword flourish. Raises the sword, twirls it a full turn, plants it with a
shield bash and a gleam of sparkles.
```

## Rig

34 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `knight.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `plume`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `shield`, `right-arm`, `sword`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`KNIGHT_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..75 |
| `sword` | rotation -80..175 |
| `left-leg` | rotation -28..28 |
| `right-leg` | rotation -28..28 |
| `pupils` | x -4.4..4.4, y -5.2..5.2 |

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
| `signature` | 1.7s | Signature move: sword flourish. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (sword flourish), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import knight from "./assets/characters/knight/knight.js"; // needs gsap; copy src/rig/ too

const ch = knight.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Knight } from "./assets/characters/knight/Knight.jsx";
<Knight state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/knight.json` | 415 KB | All loops on one timeline, one marker per state |
| `exports/lottie/knight-<state>.json` | | One seamless loop per state |
| `exports/lottie/knight.lottie` | 68 KB | dotLottie, animation id `knight-<state>` |
| `exports/rive/knight.riv` | 106 KB | Artboard `Knight`, state machine `State Machine` |
| `exports/sprites/knight-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("knight-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh knight`.

## Verified

- Browser check (`node tools/check-character.mjs knight`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.39, dotlottie 0.47, rive 0.23.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
