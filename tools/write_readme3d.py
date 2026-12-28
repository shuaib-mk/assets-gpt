#!/usr/bin/env python3
"""Write assets/characters3d/<name>/README.md from the module header and evidence.json.
    tools/.venv/bin/python tools/write_readme3d.py bear duck
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOTES = {
    "idle": "Breathing, arm sway, a look-around with real head turns, random blinks",
    "happy": "Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles",
    "sad": "Droop, head nods down, lids slant, slow blinks, a tear",
    "celebrate": "Crouch, big jump with a full 360° turn, waving arms, 3D confetti burst, landing squash",
    "thinking": "Head tilt, hand to chin, eyes up, thought bubbles",
    "wave": "Arm waves from the shoulder, body turns into the wave",
    "walk": "Turns to a true side profile; legs and arms swing in opposition with a bob; `direction: \"left\"` faces the other way",
    "sleep": "Closed eyes, slow breathing, head droops, Zzz rise",
}
for name in sys.argv[1:]:
    d = ROOT / "assets/characters3d" / name
    src = (d / f"{name}.js").read_text()
    header = "\n".join(re.sub(r"^ \* ?", "", l) for l in re.search(r"/\*\*([\s\S]*?)\*/", src).group(1).split("\n")).strip()
    title = re.search(r'title: "([^"]+)"', src).group(1)
    nick = re.search(r'nickname: "([^"]+)"', src).group(1)
    tag = re.search(r'tagline: "([^"]+)"', src).group(1)
    sig = " ".join(re.search(r"Signature: ([^.]+)\.", src).group(1).split())
    ev = json.loads((d / "evidence.json").read_text())
    comp = title.replace(" ", "")
    clips = ev["glb"]["clips"]
    kb = ev["glb"]["bytes"] // 1024
    md = f"""# {title} ("{nick}") · 3D

{tag}. A rigged 3D character: Three.js joints with clay materials, a GSAP state machine, and a `.glb` export with one animation clip per mood plus the signature move, baked from the same timelines.

![{name} states](docs/states.png)

![{name} signature move](docs/signature.png)

Pages: [preview](./preview.html) · [exports](./exports.html) (rig and .glb side by side) · [React](./react-preview.html). Run the Vite dev server first.

## Design spec

```
{header}
```

## States

| State | Motion |
|---|---|
""" + "\n".join(f"| `{c['name']}` | {NOTES.get(c['name'], 'Signature move: ' + sig + '. Click, tap, Enter or `poke()` plays it once, then returns to the previous state' if c['name'] == 'signature' else 'Mirror of walk, facing left')} ({c['duration']}s) |" for c in clips) + f"""

## Interaction

- **Hover**: pupils follow the cursor and the head turns toward it.
- **Click / tap / Enter**: the signature move ({sig}), then back to the previous state.
- **Drag**: spins the character on a turntable and tilts it into the drag; a fast fling scares it; on release it springs back to face front.
- **Scrub**: `scrub(progress)` drives the current loop from a slider or scroll value.

## Live rig (Three.js + GSAP)

```js
import {name} from "./assets/characters3d/{name}/{name}.js"; // needs three + gsap; copy src/rig3d/ and src/rig/
const ch = {name}.create(document.querySelector("#host"));
ch.setState("celebrate"); ch.setState("walk", {{ direction: "left" }});
ch.lookAt(x, y); ch.poke(); ch.pause(); ch.play(); ch.scrub(0.4);
```

React: `import {{ {comp} }} from "./assets/characters3d/{name}/{comp}.jsx"; <{comp} state="happy" size={{240}} />`. One shared WebGL renderer draws every 3D character on a page, so a page can hold many.

## glTF (`exports/glb/{name}.glb`, {kb} KB)

{len(clips)} clips: {", ".join(f"`{c['name']}`" for c in clips)}. Plain glTF 2.0 (no compression extensions), valid in the Khronos glTF-Validator with {ev['glb']['validator_errors']} errors and {ev['glb']['validator_warnings']} warnings. It loads in three.js, Babylon.js, `<model-viewer>`, Blender, Unity and Godot glTF importers.

`src/rig3d/glb-player.js` plays it with the same controls as the Rive state machine on the 2D cast:

```js
import {{ loadCharacterGlb }} from "./src/rig3d/glb-player.js";
const p = await loadCharacterGlb("{name}.glb", document.querySelector("#host"));
p.setMood("happy");   // 0.38 s cross-fade
p.poke();             // signature once, then back to the mood
p.lookAt(0.8, -0.2);  // pupils, -1..1
```

Sprite sheets and GIFs of every clip are in `exports/sprites/` (256 px frames, 20 fps, frame metadata).

## Verified

[EVIDENCE.md](./EVIDENCE.md): browser check {ev['browser_check']}; glb vs rig worst state mean {ev['export_vs_rig']['worst_mean']}/255, worst frame {ev['export_vs_rig']['worst_frame']}; {ev['playtest']['files']} files and {ev['playtest']['runtime_checks']} runtime checks in the play-test, {len(ev['playtest']['quarantined'])} quarantined. Frame budget: {ev['frame_budget']}.
"""
    (d / "README.md").write_text(md)
    print(f"wrote {d.relative_to(ROOT)}/README.md")
