# Lighthouse ("Beacon") · 3D

Steady and proud, always keeps the light on. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![lighthouse states](docs/states.png)

![lighthouse signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
LIGHTHOUSE ("Beacon") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: a chunky tapered tower of stacked red and white stripe bands with a little
          arched door, the face on the wide white top band, a balcony deck with a
          railing, a glowing lamp room with window frames, a red dome roof with a gold
          finial, stubby white arms, and a slate rock base whose two front rocks are feet.
  Palette (3 hues): stripes #FF5A4E / #D93A35 and #FFF6EA / #E9DCCB, lamp #FFD84A
          (+ slate rock #7F93A8 / #64788E, blush, ink eyes)
  Light: the shared 3D stage; clay material with clearcoat gloss; the lamp and its beam
          are emissive; radial contact shadow.
  Personality: steady, proud and watchful, the friend who keeps the light on for you.
          The lamp breathes softly in idle; the roof wobbles late like a hat.

Signature: beacon sweep. Crouches and dims, then stretches up tall and proud as the
lamp flares and a beam of light sweeps a full circle around the tower.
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
| `signature` | Signature move: beacon sweep. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2.4000000953674316s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (beacon sweep), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import lighthouse from "./assets/characters3d/lighthouse/lighthouse.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = lighthouse.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Lighthouse } from "./assets/characters3d/lighthouse/Lighthouse.jsx"; <Lighthouse state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/lighthouse.glb`, 683 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("lighthouse.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.242/255, worst frame 0.469; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.062 ms per frame (animation + pose); render measured 7 fps on ANGLE (CPU-emulated WebGL, not a GPU).
