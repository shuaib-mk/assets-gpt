# Dragon ("Ember")

Proud little hothead, all bluster. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![dragon states](docs/states.png)

![dragon signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
DRAGON ("Ember") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: big round head with a cream snout, two nostrils, gold horns and a little
          crest; pear body with a ridged cream belly; small bat wings; stubby legs;
          a curling tail with a spade tip.
  Palette (4 hues): coral #FF9C8A / #FF6B5B / #D9453A, cream #FFF6D6 / #FFE7A8 / #F2C36B,
          gold horn #FFE066 / #FFC800 / #E0A000, ink #23303B (+ white, smoke #C9D2DC)
  Light: top-left. Radial clay gradients, 35% gloss on head and belly, soft ground shadow.
  Personality: proud little hothead, all bluster. Wings flap when excited, the tail
          tip always lags; it tries to breathe fire and mostly makes smoke.

Signature: puffs smoke. Inhales (chest swells, cheeks puff), then blows a stream of
smoke rings with a flicker of flame, coughs, and grins.
```

## Rig

46 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `dragon.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `tail`, `tail-tip`, `left-wing`, `right-wing`, `left-leg`, `right-leg`, `body`, `head`, `left-horn`, `right-horn`, `face`, `left-cheek`, `right-cheek`, `snout`, `mouth`, `mouth-shape`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `left-arm`, `right-arm`, `breath`, `flame`, `smoke-0`, `smoke-1`, `smoke-2`, `smoke-3`, `smoke-4`, `smoke-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`DRAGON_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-wing` | rotation -40..25 |
| `right-wing` | rotation -25..40 |
| `tail` | rotation -45..40 |
| `tail-tip` | rotation -50..50 |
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
| `signature` | 1.9s | Signature move: puffs smoke. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (puffs smoke), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import dragon from "./assets/characters/dragon/dragon.js"; // needs gsap; copy src/rig/ too

const ch = dragon.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Dragon } from "./assets/characters/dragon/Dragon.jsx";
<Dragon state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/dragon.json` | 452 KB | All loops on one timeline, one marker per state |
| `exports/lottie/dragon-<state>.json` | | One seamless loop per state |
| `exports/lottie/dragon.lottie` | 71 KB | dotLottie, animation id `dragon-<state>` |
| `exports/rive/dragon.riv` | 135 KB | Artboard `Dragon`, state machine `State Machine` |
| `exports/sprites/dragon-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("dragon-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh dragon`.

## Verified

- Browser check (`node tools/check-character.mjs dragon`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.17, dotlottie 0.24, rive 0.20.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
