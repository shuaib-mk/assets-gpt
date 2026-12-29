# Teapot ("Chamomile") · 3D

Cosy and welcoming, a little hot-headed at the boil. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![teapot states](docs/states.png)

![teapot signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
TEAPOT ("Chamomile") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: a round coral pot on a little foot ring with a cream band, a domed lid with a
          gold rim and gold knob, a curved spout (right arm) and a loop handle (left arm),
          the face on the front of the belly.
  Palette (3 hues): pot #FF9B85 / #E8735F, cream #FFF1DC, gold #FFC94D / #E8A93A
          (+ blush, ink eyes; tea #C27A3A and steam FX)
  Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
  Personality: cosy and hospitable, a little hot-headed when it boils. The lid clinks
          and steam puffs from the spout when it gets excited.

Signature: the little teapot. Boils with a rattling lid and puffs of steam, tips over
to pour a stream of tea from its spout, then rocks back upright with a clink.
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
| `signature` | Signature move: the little teapot. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2.799999952316284s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (the little teapot), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import teapot from "./assets/characters3d/teapot/teapot.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = teapot.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Teapot } from "./assets/characters3d/teapot/Teapot.jsx"; <Teapot state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/teapot.glb`, 660 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("teapot.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.127/255, worst frame 0.348; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.071 ms per frame (animation + pose); render measured 7 fps on ANGLE (CPU-emulated WebGL, not a GPU).
