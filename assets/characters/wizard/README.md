# Wizard ("Merlo")

Wise, theatrical, slightly forgetful. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![wizard states](docs/states.png)

![wizard signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
WIZARD ("Merlo") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: tall pointed hat with a floppy tip, gold band and stars; round face with
          bushy white brows, round nose and mustache; big cloud beard; bell robe with
          wide sleeves; shoe nubs. Prop: wooden staff with a glowing orb (right hand).
  Palette (7 hues): purple #C9A3FF / #A560E8 / #6B35B5, beard #FFFFFF / #F4F4F8 / #D5D8E6,
          skin #FFE3CC / #FFD0AA / #F2AE84, gold #FFC800, wood #A9714B / #7A4E33,
          orb #E6FDFF / #8CF2FF / #1CB0F6, ink #23303B
  Light: top-left. Radial clay gradients, 35% gloss on hat and robe, soft ground shadow.
  Personality: wise, theatrical, slightly forgetful. Slow grand gestures, the hat tip
          and beard swing after every move, the brows do most of the acting.

Signature: cast a spell. The orb charges, flares and throws a ring of stars; the hat
hops and the beard bounces.
```

## Rig

46 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `wizard.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `beard`, `hat`, `hat-tip`, `face`, `left-cheek`, `right-cheek`, `mouth`, `mouth-shape`, `mustache`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `left-brow`, `right-brow`, `left-arm`, `right-arm`, `staff`, `orb-glow`, `spell-0`, `spell-1`, `spell-2`, `spell-3`, `spell-4`, `spell-5`, `orb`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`WIZARD_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `hat-tip` | rotation -40..60 |
| `beard` | rotation -10..10 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..75 |
| `staff` | rotation -30..175 |
| `brows` | rotation -20..20, y -6..4 |
| `pupils` | x -4.1..4.1, y -4.5..4.5 |

## States

| State | Loop | Motion |
|---|---|---|
| `idle` | 4s | Breathing, sway, look-around, random blinks |
| `happy` | 1s | Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles |
| `sad` | 3s | Droop, head down, slanted lids, slow blinks, a tear |
| `celebrate` | 2.4s | Crouch, big jump, waving arms, confetti burst on ballistic arcs, landing squash |
| `thinking` | 3s | Head tilt, hand to chin, eyes up, thought bubbles |
| `wave` | 1.2s | Arm waves from the shoulder, body tilts into the wave |
| `walk` | 1s | Side profile cycle, limbs in opposition, bob up on passing frames and down on contact; `direction: "left"` mirrors it |
| `sleep` | 3.6s | Closed eyes, slow breathing, mouth breathes, Zzz rise |
| `signature` | 1.8s | Signature move: cast a spell. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (cast a spell), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import wizard from "./assets/characters/wizard/wizard.js"; // needs gsap; copy src/rig/ too

const ch = wizard.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Wizard } from "./assets/characters/wizard/Wizard.jsx";
<Wizard state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/wizard.json` | 457 KB | All loops on one timeline, one marker per state |
| `exports/lottie/wizard-<state>.json` | | One seamless loop per state |
| `exports/lottie/wizard.lottie` | 74 KB | dotLottie, animation id `wizard-<state>` |
| `exports/rive/wizard.riv` | 132 KB | Artboard `Wizard`, state machine `State Machine` |
| `exports/sprites/wizard-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("wizard-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh wizard`.

## Verified

- Browser check (`node tools/check-character.mjs wizard`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.19, dotlottie 0.28, rive 0.25.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
