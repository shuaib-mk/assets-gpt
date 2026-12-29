# Unicorn ("Sprinkles")

Sweet, dreamy, a little vain about its mane. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![unicorn states](docs/states.png)

![unicorn signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
UNICORN ("Sprinkles") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a big round white pony head with a soft muzzle, pointy ears and a gold spiral
          horn, a pastel rainbow forelock and a mane flowing down one side, a chunky
          barrel body on four stubby legs with gold hooves, and a rainbow tail. The front
          legs are the arms (it rears up to raise them).
  Palette (3 hues): coat #FFFFFF / #F6F2FF / #CBBEEC, gold #FFE7A0 / #FFC800 / #D08E00,
          pastel rainbow mane pink #FFD1E8 / #FF9FCF / #E06AA6, lilac #E4D4FF / #B98CFF /
          #8A5ED9, sky #CDEBFF / #7CC8FF / #3C94E0, mint #D2FBE4 / #7FE3AE / #3BB27A
          (+ ink, blush)
  Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
          ground shadow.
  Personality: sweet, dreamy, a little vain about its mane. Prances instead of walking
          and tosses its mane whenever it is pleased with itself.

Signature: rainbow gallop. Crouches, rears up with its hooves paddling while the horn
pops a burst of sparkles, then gallops on the spot trailing a short rainbow ribbon.
```

## Rig

45 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `unicorn.js`):

`shadow`, `shadow-shape`, `lean`, `rig`, `trail`, `spin`, `tail`, `left-leg`, `right-leg`, `body`, `head`, `mane`, `left-ear`, `right-ear`, `horn`, `forelock`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `glint`, `burst-0`, `burst-1`, `burst-2`, `burst-3`, `burst-4`, `burst-5`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`UNICORN_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -15..15 |
| `left-arm` | rotation -30..150 |
| `right-arm` | rotation -150..30 |
| `mane` | rotation -20..20 |
| `tail` | rotation -30..30 |
| `trail` | scale 0.05..1 |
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
| `signature` | 2.8s | Signature move: rainbow gallop. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (rainbow gallop), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import unicorn from "./assets/characters/unicorn/unicorn.js"; // needs gsap; copy src/rig/ too

const ch = unicorn.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Unicorn } from "./assets/characters/unicorn/Unicorn.jsx";
<Unicorn state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/unicorn.json` | 505 KB | All loops on one timeline, one marker per state |
| `exports/lottie/unicorn-<state>.json` | | One seamless loop per state |
| `exports/lottie/unicorn.lottie` | 78 KB | dotLottie, animation id `unicorn-<state>` |
| `exports/rive/unicorn.riv` | 162 KB | Artboard `Unicorn`, state machine `State Machine` |
| `exports/sprites/unicorn-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("unicorn-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh unicorn`.

## Verified

- Browser check (`node tools/check-character.mjs unicorn`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.13, dotlottie 0.24, rive 0.16, worst single frame 0.77.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
