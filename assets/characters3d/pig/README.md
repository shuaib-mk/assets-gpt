# Pig ("Truffle") · 3D

Jolly, greedy, proud of being round. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![pig states](docs/states.png)

![pig signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
PIG ("Truffle") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: round pink body, round head with a big button snout (two nostrils), floppy
          folded ears, a corkscrew tail, short legs with darker hooves, stubby arms.
  Palette (3 hues): pink #FFB3C7 / #F48FB1, deep pink #E5739A, hoof #B85C7A
          (+ ink eyes, white FX)
  Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
  Personality: jolly, greedy, proud of being round. The snout wiggles when it is pleased
          and the ears flop a beat behind every move; the corkscrew tail springs.

Signature: roly-poly. Tucks into a ball, does a full forward somersault, pops up with a
snort and a snout wiggle.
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
| `signature` | Signature move: roly-poly. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (roly-poly), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import pig from "./assets/characters3d/pig/pig.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = pig.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Pig } from "./assets/characters3d/pig/Pig.jsx"; <Pig state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/pig.glb`, 591 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("pig.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.161/255, worst frame 0.299; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.043 ms per frame (animation + pose); render measured 15 fps on ANGLE (CPU-emulated WebGL, not a GPU).
