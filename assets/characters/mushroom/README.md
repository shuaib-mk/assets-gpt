# Mushroom ("Morel")

Gentle, sleepy, quietly pleased. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![mushroom states](docs/states.png)

![mushroom signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
MUSHROOM ("Morel") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: wide domed red cap with white spots and a cream gill rim, a plump cream
          stem that is the body, the face on the upper stem under the cap, tiny
          stub arms, two round root feet, a little leaf sprout on top of the cap.
  Palette (4 hues): cap red #FF8C8C / #FF4B4B / #C93232, stem #FFFBF2 / #FFEBD0 / #E8C9A0,
          gill #FFE2C4, leaf #9DEB4F / #58CC02, spores #FFD45C (+ ink, white)
  Light: top-left. Radial clay gradients, 35% gloss on cap and stem, soft ground shadow.
  Personality: gentle, sleepy, quietly pleased. The cap is heavy: it lags, wobbles and
          bounces after every move; the sprout flicks.

Signature: spore puff. The cap squashes down hard, springs up, and a cloud of glowing
spores bursts from under the rim and drifts away.
```

## Rig

43 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `mushroom.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `cap`, `sprout`, `left-arm`, `right-arm`, `spores`, `spore-glow`, `spore-0`, `spore-1`, `spore-2`, `spore-3`, `spore-4`, `spore-5`, `spore-6`, `spore-7`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`MUSHROOM_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `cap` | rotation -20..20, scaleY 0.75..1.15 |
| `sprout` | rotation -40..40 |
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
| `signature` | 1.8s | Signature move: spore puff. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (spore puff), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import mushroom from "./assets/characters/mushroom/mushroom.js"; // needs gsap; copy src/rig/ too

const ch = mushroom.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Mushroom } from "./assets/characters/mushroom/Mushroom.jsx";
<Mushroom state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/mushroom.json` | 549 KB | All loops on one timeline, one marker per state |
| `exports/lottie/mushroom-<state>.json` | | One seamless loop per state |
| `exports/lottie/mushroom.lottie` | 76 KB | dotLottie, animation id `mushroom-<state>` |
| `exports/rive/mushroom.riv` | 138 KB | Artboard `Mushroom`, state machine `State Machine` |
| `exports/sprites/mushroom-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("mushroom-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh mushroom`.

## Verified

- Browser check (`node tools/check-character.mjs mushroom`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.16, dotlottie 0.27, rive 0.24.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
