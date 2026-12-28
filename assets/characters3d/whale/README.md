# Whale ("Splash") · 3D

Gentle, huge-hearted, a slow mover. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![whale states](docs/states.png)

![whale signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
WHALE ("Splash") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: one big rounded body that is also the head, a pale striped belly, a blowhole on
          top, two flippers for arms, a tail with two flukes curling up behind. It rests on
          its belly; no legs.
  Palette (3 hues): blue #5FA8F5 / #3B82D6, belly #E6F3FF, spout #9BE3FF
          (+ blush, ink eyes)
  Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
  Personality: gentle, huge-hearted, a slow mover. Every move rolls through the body
          like a wave and the tail answers late.

Signature: blowhole spout. Takes a deep breath, then a fountain of water bursts from the
blowhole and rains down around it while it shimmies.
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
| `signature` | Signature move: blowhole spout. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2.200000047683716s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (blowhole spout), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import whale from "./assets/characters3d/whale/whale.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = whale.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Whale } from "./assets/characters3d/whale/Whale.jsx"; <Whale state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/whale.glb`, 601 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("whale.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.145/255, worst frame 0.266; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.064 ms per frame (animation + pose); render measured 9 fps on ANGLE (CPU-emulated WebGL, not a GPU).
