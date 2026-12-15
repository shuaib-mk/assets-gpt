# Slime ("Bloop")

A rigged, interactive slime character: inline SVG with separated named parts, a GSAP state machine, and exports to Lottie, dotLottie, Rive, sprite sheets and GIF. All exports are baked from the same GSAP timelines, so they match the live rig frame for frame.

## Design spec

| | |
|---|---|
| Shapes | Gumdrop body (wide base, domed top), soft-serve flick on top, two big oval eyes, capsule arms, nub feet, translucent belly glow |
| Palette (7) | base `#58CC02`, light `#9DEB4F`, deep `#3A8F00`, belly `#D7FFB8`, white `#FFFFFF`, ink `#23303B`, blush `#FF9DB8` |
| FX colors | gold `#FFC800`, sky `#1CB0F6`, orange `#FF9600` (confetti, sparkles, tear, sweat) |
| Light | Top-left. Radial body gradient, 35% white gloss, radial-gradient ground shadow |
| Personality | Eager, wobbly, a little clumsy. Every landing ends in a jelly overshoot |

## Rig

Every part is a `<g data-part="…">` with its pivot set in `origins` (`slime.js`):

`shadow`, `lean` (drag lean), `rig` (squash/stretch, origin at the feet), `spin`, `left-leg`/`right-leg` (hip), `tuft`, `body`, `belly`, `head` (neck), `face` (gaze shift), `left-cheek`/`right-cheek`, `left-eye`/`right-eye`, `*-eye-open`, `*-pupil`, `*-eyelid` (pose lids), `*-blink` (blink lids), `*-eye-happy` (arcs), `*-eye-closed`, `mouth` + `mouth-shape` (morph), `left-arm`/`right-arm` (shoulder), FX: `sparkle-*`, `tear`, `sweat`, `dot-1..3`, `z-1..3`, `confetti-0..13`.

Joint limits (`SLIME_LIMITS`): head -15..15°, arms -20..170° / -170..20°, legs ±30°, pupils ±6 x / ±7 y.

## States

| State | Loop | What happens |
|---|---|---|
| `idle` | 4.0s | Breathing squash, arm sway, tuft sway, looks left then right, random blinks |
| `happy` | 1.0s | Anticipation squash, hop with stretch, land squash, elastic settle; arms up waving, arc eyes, sparkles |
| `sad` | 3.0s | Melted posture, head down, slanted lids, slow blinks, a tear slides down |
| `celebrate` | 2.4s | Deep anticipation, 64px jump with a 360° spin, confetti burst on ballistic arcs, waving arms, land squash, follow-up hop |
| `thinking` | 3.0s | Head tilted, hand on chin with taps, eyes up, one lid lowered, thought bubbles pop in |
| `wave` | 1.2s | Arm overhead waving from the shoulder, body tilts into the wave |
| `walk` | 0.9s | Side profile (face shifted, far eye foreshortened), legs and arms swing in opposition, high on passing frames, squashed on contact frames. `direction: "left"` mirrors the motion without flipping the lighting |
| `sleep` | 3.6s | Closed-eye arcs, slow deep breathing, mouth breathes, Zzz rises on a seamless phase |

Internal reaction states (used by drag): `dragged`, `scared`.

Transitions tween every posed part from wherever it is to the new pose (back.out on limbs, elastic on the body), then start the new loop. Long limb swings get proportionally more time. The browser check measures every one of the 56 state pairs frame by frame; the largest step is under 20° per frame, with no opacity or scale jumps.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page, then ease back to the state's own gaze after 1.6s without movement (4s while hovering the character).
- **Click / tap / Enter**: squash-stretch poke, then `happy` for 1.8s, then back to the previous state.
- **Drag**: the slime leans toward the drag direction. Above 1100 px/s it switches to a scared face (wide eyes, small pupils, sweat, flailing arms). On release it springs home with an elastic ease and lands with a squash.
- **Scrub**: `scrub(progress)` drives the current loop from any input (slider, scroll position).
- `prefers-reduced-motion`: the rig holds the pose and stops pointer chasing (override with `reducedMotion: false`).

## Vanilla JS

```js
import { createSlime } from "./assets/characters/slime/slime.js"; // needs gsap

const slime = createSlime(document.querySelector("#host"), {
  state: "idle",       // initial state
  trackPointer: true,  // pupils follow the cursor
  draggable: true,     // drag to lean / scare
  interactive: true,   // click / tap / Enter pokes
});

slime.setState("celebrate");
slime.setState("walk", { direction: "left" });
slime.setState("happy", { hold: 2, then: "idle" }); // one-shot, then return
slime.lookAt(event.clientX, event.clientY);          // hold gaze on a point
slime.lookAt(null);                                  // release
slime.pause(); slime.play();
slime.scrub(0.4);                                    // 0..1 through the current loop
slime.poke();
const off = slime.on("statechange", ({ state, previous }) => {}); // also "poke", "dragstart", "dragend"
slime.destroy();
```

The host element sets the size; the SVG fills it (`width: 100%; height: 100%`). Copy `src/rig/` together with this folder.

## React

```jsx
import { Slime } from "./assets/characters/slime/Slime.jsx";

const ref = useRef();
<Slime state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
ref.current.setState("wave");
ref.current.lookAt(x, y);
```

Props: `state`, `direction`, `paused`, `lookAt` (`[x, y]` or `null`), `trackPointer`, `draggable`, `interactive`, `reducedMotion`, `size`, `onStateChange`, `onPoke`. Works under `StrictMode` (mount/unmount/mount is clean).

## Lottie (`exports/lottie/`)

| File | Use |
|---|---|
| `slime.json` | All 9 loops on one timeline, one marker per state (`idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `walk-left`) |
| `slime-<state>.json` | One seamless loop per state |
| `slime.lottie` | dotLottie archive, one animation per state (id `slime-<state>`), 51 KB |

```js
import lottie from "lottie-web";
const anim = lottie.loadAnimation({ container, renderer: "svg", loop: true, autoplay: false, path: "slime.json" });
anim.addEventListener("DOMLoaded", () => {
  const m = anim.markers.find((m) => m.payload.name === "celebrate");
  anim.playSegments([m.time, m.time + m.duration], true);
});
```

```js
import { DotLottie } from "@lottiefiles/dotlottie-web";
const dot = new DotLottie({ canvas, src: "slime.lottie", autoplay: true, loop: true });
dot.addEventListener("load", () => dot.loadAnimation("slime-sleep"));
```

Limits: Lottie has no runtime blending, so switching segments cuts instead of tweening, and there is no pointer tracking or drag. Use the GSAP rig or the `.riv` file when you need those.

## Rive (`exports/rive/`)

`slime.riv` (92 KB) contains artboard `Slime`, 9 looping state animations, and state machine `State Machine` with these inputs:

| Input | Type | Values |
|---|---|---|
| `state` | number | `idle` 0, `happy` 1, `sad` 2, `celebrate` 3, `thinking` 4, `wave` 5, `walk` 6, `sleep` 7, `walk-left` 8 (also in `slime.rive-inputs.json`) |
| `lookX` | number | -100 (left) .. 100 (right), blended on its own layer |
| `lookY` | number | -100 (up) .. 100 (down) |

Every state-to-state transition is a 380 ms eased mix, so Rive blends between states. Clicking the body sets `state` to happy.

```jsx
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
const { rive, RiveComponent } = useRive({ src: "slime.riv", stateMachines: "State Machine", autoplay: true });
const state = useStateMachineInput(rive, "State Machine", "state");
const lookX = useStateMachineInput(rive, "State Machine", "lookX");
// state.value = 3 (celebrate); lookX.value = 60
```

The `.riv` is written by `rive-mcp-server`'s `.riv` writer (npm package, used unmodified) and checked in the official Rive WASM runtime. It was not authored in the Rive editor, so the editor's nested artboards, data binding and scripting are not used. Return-to-previous after a click is not wired in the `.riv`; set `state` from your app.

## Sprite sheets and GIF (`exports/sprites/`)

For each state: `slime-<state>.png` (transparent, 256 px frames, 10 columns, 20 fps), `slime-<state>.meta.json` (frame rects, `durationMs`, ground pivot, loop QC) and `slime-<state>.gif` (on white, because GIF transparency is 1-bit and fringes soft edges).

## Regenerate exports

```bash
node tools/bake.mjs slime                          # sample the GSAP timelines (60 fps data + 20 fps frames)
tools/.venv/bin/python tools/build_lottie.py slime # Lottie JSON / .lottie via python-lottie
tools/.venv/bin/python tools/build_sprites.py slime
node tools/build_rive.mjs slime                    # .riv + runtime check
node tools/verify-lottie.mjs slime && tools/.venv/bin/python tools/compare_frames.py slime
node tools/check-slime.mjs                         # full browser check
```

## Verified

Rendered every export in its own player and compared it to the GSAP rig frame by frame (mean absolute difference per pixel, 0-255 scale, white background):

| Player | Worst state mean | Worst single frame |
|---|---|---|
| lottie-web 5.13 (SVG) | 0.18 | 0.32 |
| dotLottie web 0.83 (ThorVG) | 0.37 | 0.51 |
| Rive WASM runtime | 0.22 | 0.40 |

Browser check (`tools/check-slime.mjs`, Chromium): all 8 state buttons, pupil tracking in 4 directions, click squash and return, slow and fast drag, spring home, scrub, 56 transition pairs, 60 fps through 3s of `celebrate`, 390 px mobile layout with tap, React under StrictMode, and all export players on one page.
