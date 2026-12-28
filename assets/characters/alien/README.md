# Alien ("Zib")

Curious, friendly, a little lost. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

![alien states](docs/states.png)

![alien signature move](docs/signature.png)

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run `npm run dev` first.

## Design spec

```
ALIEN ("Zib") - rigged SVG + GSAP character, vanilla JS.

Design spec
  Shapes: a wide egg-shaped mint head with huge wide-set eyes, two springy antennae
          tipped with glowing pink bulbs, a small round body in a silver suit with a
          collar and a gem belt, skinny arms and little feet. Its UFO waits off-stage.
  Palette (3 hues): skin #B5FFE9 / #5EE0C0 / #22A58A, suit #F4F7FB / #CBD5E1 / #8D9AAE,
          glow #FFC2F0 / #FF7AD9 / #D63FB0 (+ beam #FFF3A6, ink, white)
  Light: top-left. Radial clay gradients, 35% gloss on the head, soft ground shadow.
  Personality: curious, friendly, a little lost. Studies everything with its head
          tilted; the antennae twitch toward anything new.

Signature: beam-up. Its UFO swoops in and lifts it up in a tractor beam, it wiggles
happily in the light, then drops back down and the saucer zips away.
```

## Rig

35 named body parts, each a `<g data-part>` pivoting at its joint (see `origins` in `alien.js`):

`shadow`, `shadow-shape`, `lean`, `beam`, `rig`, `spin`, `left-leg`, `right-leg`, `body`, `head`, `left-antenna`, `right-antenna`, `face`, `left-cheek`, `right-cheek`, `left-eye`, `left-eye-open`, `left-pupil`, `left-eyelid`, `left-blink`, `left-eye-happy`, `left-eye-closed`, `right-eye`, `right-eye-open`, `right-pupil`, `right-eyelid`, `right-blink`, `right-eye-happy`, `right-eye-closed`, `mouth`, `mouth-shape`, `left-arm`, `right-arm`, `ufo`, `fx`

FX parts from the shared kit: `sparkle-1..2`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`ALIEN_LIMITS`):

| Part | Limits |
|---|---|
| `head` | rotation -16..16 |
| `left-antenna` | rotation -40..40 |
| `right-antenna` | rotation -40..40 |
| `left-arm` | rotation -20..165 |
| `right-arm` | rotation -165..20 |
| `pupils` | x -5.4..5.4, y -6.2..6.2 |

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
| `signature` | 2.8s | Signature move: beam-up. Click, tap or `poke()` plays it once, then returns to the previous state |

Drag reactions (internal states): `dragged` while held, `scared` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (beam-up), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.
- `prefers-reduced-motion` holds the pose (override with `reducedMotion: false`).

## Vanilla JS

```js
import alien from "./assets/characters/alien/alien.js"; // needs gsap; copy src/rig/ too

const ch = alien.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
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
import { Alien } from "./assets/characters/alien/Alien.jsx";
<Alien state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
```

Props: `state`, `direction`, `paused`, `lookAt`, `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. The ref exposes `setState`, `lookAt`, `play`, `pause`, `scrub`, `poke`.

## Exports

| File | Size | Use |
|---|---|---|
| `exports/lottie/alien.json` | 432 KB | All loops on one timeline, one marker per state |
| `exports/lottie/alien-<state>.json` | | One seamless loop per state |
| `exports/lottie/alien.lottie` | 63 KB | dotLottie, animation id `alien-<state>` |
| `exports/rive/alien.riv` | 123 KB | Artboard `Alien`, state machine `State Machine` |
| `exports/sprites/alien-<state>.png` + `.meta.json` + `.gif` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: `mood` (number: idle 0, happy 1, sad 2, celebrate 3, thinking 4, wave 5, walk 6, sleep 7, walk-left 8), `lookX` and `lookY` (-100..100), `poke` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires `poke`.

```js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("alien-sleep");
// Rive
const mood = useStateMachineInput(rive, "State Machine", "mood"); mood.value = 3;
const poke = useStateMachineInput(rive, "State Machine", "poke"); poke.fire();
```

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The `.riv` blends states and takes `lookX/lookY` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: `tools/build-asset.sh alien`.

## Verified

- Browser check (`node tools/check-character.mjs alien`): **33/33** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: lottieweb 0.14, dotlottie 0.23, rive 0.20, worst single frame 0.48.
- Lottie linter (`--strict`): 11/11 files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
