# Lion ("Leo") · 3D

A big-hearted show-off with a softie roar. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![lion states](docs/states.png)

![lion signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
LION ("Leo") - rigged 3D character (Three.js + GSAP), vanilla JS.

Design spec
  Shapes: a big round head framed by a scalloped two-tone mane (a front ring and a back
          ring of puffs), small round ears poking out of the mane, a cream double-puff
          muzzle with whisker dots and a heart-shaped nose, a pear body with a cream
          belly, capsule arms with round paws, stubby legs, and a long tail that curls
          up beside the body with a mane-coloured tuft.
  Palette (3 hues): fur #F4B63F / #DE9726, mane #D7652A / #B04A1C, cream #FFE7BE
          (+ blush, ink eyes, nose is the deep mane shade)
  Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
  Personality: a big-hearted show-off who wants to be king but is a softie inside.
          The mane puffs when it is proud and droops when it is sad; the tail tuft
          flicks after every move.

Signature: the big roar. Takes a deep breath, then roars with its mane puffed out and a
shockwave ring, and finishes with a sheepish grin, scratching its mane.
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
| `signature` | Signature move: the big roar. Click, tap, Enter or `poke()` plays it once, then returns to the previous state (2.4000000953674316s) |
| `walk-left` | Mirror of walk, facing left (0.8999999761581421s) |

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move (the big roar), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import lion from "./assets/characters3d/lion/lion.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = lion.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", { direction: "left" });
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import { Lion } from "./assets/characters3d/lion/Lion.jsx"; <Lion state="happy" size={240} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/lion.glb`, 616 KB)

10 clips: `idle`, `happy`, `sad`, `celebrate`, `thinking`, `wave`, `walk`, `sleep`, `signature`, `walk-left`. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with 0 errors and 0 warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import { loadCharacterGlb } from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("lion.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check 34/34 checks passed; glb vs rig worst state mean 0.335/255, worst frame 0.581; 21 files and 32 runtime checks in the play-test, 0 quarantined. Frame budget: 0.066 ms per frame (animation + pose); render measured 4 fps on ANGLE (CPU-emulated WebGL, not a GPU).
