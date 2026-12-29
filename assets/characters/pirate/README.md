# Pirate ("Captain Pip")

Bold, cheerful, a born treasure hunter. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![pirate states](docs/states.png)

![pirate signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
PIRATE ("Captain Pip") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big round peach head under a chunky brown tricorn with gold trim and a gold
          coin emblem, an eye patch on a strap over the left eye (it flips up onto the
          hat when excited), a gold hoop earring, a red-and-cream striped shirt, a brown
          belt with a gold buckle, short brown pants and boots.
  Palette (3 hues): skin #FFE6CF / #FFCFA6 / #E8A57A, shirt #FF8A80 / #F0504A / #B8302C,
          leather #8A5F45 / #5E3E2C / #3A2519 (+ cream stripes, gold trim, ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
          ground shadow.
  Personality: bold, cheerful, a born treasure hunter. Struts about; the hat wobbles and
          the earring swings after every move, and the patch pops up when he gets excited.

Signature: treasure find. Pulls out a spyglass, scans the horizon, spots an X, digs in a
spray of dirt and pops up a chest that bursts open with gold coins.
```

## Rig

52 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `pirate.js`):

`shadow`, `shadow-shape`, `lean`, `xmark`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `earring`, `hat`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `patch`, `spyglass`, `left-arm`, `right-arm`, `dirt`, `dirt-0`, `dirt-1`, `dirt-2`, `dirt-3`, `dirt-4`, `dirt-5`, `chest`, `chest-lid`, `coins`, `coin-0`, `coin-1`, `coin-2`, `coin-3`, `coin-4`, `coin-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`PIRATE_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -14..14 |
| `hat` | rotation -12..12 |
| `earring` | rotation -40..40 |
| `patch` | rotation 0..180 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..20 |
| `pupils` | x -4.4..4.4, y -5..5 |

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
| `signature` | 3.6s | Signature move: treasure find. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (treasure find), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import pirate from "./assets/characters/pirate/pirate.js"; // needs gsap; copy src/rig/ too

const ch = pirate.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Pirate } from "./assets/characters/pirate/Pirate.jsx";
<Pirate state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/pirate.json` | 570 KB | All loops on one timeline, one marker per state |
| `exports/lottie/pirate-<state>.json` | | One seamless loop per state |
| `exports/lottie/pirate.lottie` | 82 KB | dotLottie, animation id `pirate-<state>` |
| `exports/rive/pirate.riv` | 170 KB | Artboard `Pirate`, state machine `State Machine` |
| `exports/sprites/pirate-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("pirate-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh pirate`.

## Verified

- Browser check (`node tools/check-character.mjs pirate`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.22, dotlottie 0.36, rive 0.32, worst single frame 0.80.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
