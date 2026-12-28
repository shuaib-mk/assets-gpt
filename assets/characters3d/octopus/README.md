# Octopus ("Inky") · 3D

Shy, clever, easily flustered. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![octopus states](docs/states.png)

![octopus signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
OCTOPUS ("Inky") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: a big soft dome head with pale spots, the face low on the dome, six tentacles
          in two segments each (base + curling tip) with pale suckers; the two front
          tentacles are the arms. No legs: it floats and paddles.
  Palette (3 hues): teal #5ED6CB / #2FAFA6, sucker cream #FFE9D6, ink #3B3458
          (+ blush, white eyes)
  Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
  Personality: shy, clever, easily flustered. Tentacle tips curl and uncurl on a
          delay, so it never looks still; it hides behind ink when embarrassed.

Signature: ink cloud. The dome swells, it squirts a cloud of ink, vanishes in the
puffs and pops back out blushing.
```

## States

| State | Motion |
|---|---|
| `idle` | Breathing, arm sway, a look-around with real head turns, random blinks (4s) |
| `happy` | Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles (1s) |
| `sad` | Droop, head nods down, lids slant, slow blinks, a tear (3s) |
| `celebrate` | Crouch, big jump with a full 360° turn, waving arms, 3D confetti burst, landing squash (2.4000000953674316s) |
| `thinking` | Head tilt, hand to chin, eyes up, thought bubbles (3s) |
| `wave` | Arm waves from the shoulder, body turns into the wave (1.2000000476837158s) |
| `walk` | Turns to a true side profile; legs and arms swing in opposition with a bob; `direction: "left"` faces the other way (0.8999999761581421s) |
| `sleep` | Closed eyes, slow breathing, head droops, Zzz rise (3.5999999046325684s) |
| `signature` | Signature move: ink cloud. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2.200000047683716s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (ink cloud), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import octopus from "./assets/characters3d/octopus/octopus.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = octopus.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Octopus } from "./assets/characters3d/octopus/Octopus.jsx"; <Octopus state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/octopus.glb`, 748 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("octopus.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.241/255, worst frame 0.383; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.069 ms per frame (animation + pose); render measured 10 fps on ANGLE (CPU-emulated WebGL, not a GPU).
