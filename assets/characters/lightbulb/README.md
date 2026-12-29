# Lightbulb ("Edison")

An eager ideas person who beams when it clicks. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![lightbulb states](docs/states.png)

![lightbulb signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
LIGHTBULB ("Edison") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big round pale-yellow glass bulb that narrows into a neck, a curly orange
          filament on two wires inside, a grey screw base with three threads and a dark
          contact tip, stubby grey arms on the glass and two little feet under the base.
  Palette (3 hues): glass #FFFDF0 / #FFF1A6 / #EBC54C, metal #EEF2F6 / #B4BEC8 / #7D8894,
          filament / glow #FFD88A / #FF9F1C / #D9730D (+ gold FX, ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the glass, soft
          ground shadow. The glow is a radial gradient halo with fading stop-opacity.
  Personality: an eager ideas person. Fidgety while thinking, then beams; the filament
          buzzes and the bulb wobbles in its socket after every move.

Signature: bright idea. Thinks hard with a hand on the chin, flickers, then lights up
with a glowing halo and radiating light lines and jumps with a grin.
```

## Rig

37 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `lightbulb.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `glow`, `halo`, `rays`, `body`, `head`, `lit`, `filament`, `filament-hot`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`LIGHTBULB_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `filament` | rotation -8..8 |
| `lit` | opacity 0..1 |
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
| `signature` | 3s | Signature move: bright idea. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (bright idea), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import lightbulb from "./assets/characters/lightbulb/lightbulb.js"; // needs gsap; copy src/rig/ too

const ch = lightbulb.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Lightbulb } from "./assets/characters/lightbulb/Lightbulb.jsx";
<Lightbulb state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/lightbulb.json` | 448 KB | All loops on one timeline, one marker per state |
| `exports/lottie/lightbulb-<state>.json` | | One seamless loop per state |
| `exports/lottie/lightbulb.lottie` | 65 KB | dotLottie, animation id `lightbulb-<state>` |
| `exports/rive/lightbulb.riv` | 129 KB | Artboard `Lightbulb`, state machine `State Machine` |
| `exports/sprites/lightbulb-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("lightbulb-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh lightbulb`.

## Verified

- Browser check (`node tools/check-character.mjs lightbulb`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.11, dotlottie 0.26, rive 0.15, worst single frame 0.42.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
