# Writing a character module: pitfalls the pipeline will reject

Read with `sprite-assets.md`. These are the failures seen while building batches 1 and 2.

## Both tracks
- The module header must contain a line `Signature: <move>.` (READMEs and the root table parse it), plus the design spec block (shapes, 3-hue palette, light, personality).
- Default export: `{ name, title, nickname, category, tagline, create, states: [...STATES, "signature"] }`. `category` is `"characters"` for 2D and `"3d"` for 3D.
- Required named parts: rig, spin, body, head, face, left/right-eye, left/right-pupil, left/right-eyelid, left/right-blink, mouth, left/right-arm. The kit's `eyes()` and `mouth()` make the eye and mouth parts; you must add `face` yourself.
- Every loop must end inside its declared duration. Shared durations: idle 4, happy 1, sad 3, celebrate 2.4, thinking 3, wave 1.2, walk 0.9, sleep 3.6 (seconds). Anything you add in `extra.<state>` must finish by then; the bake prints `loop runs Xs, longer than its declared Ys` and the evidence fails. Scale keyframe helpers with a time factor for the short loops (happy, walk).
- Every tween that changes a part must return it to its rest value before the loop ends (seam check), or `set` it back.
- Subjects must not repeat anything already in `assets/characters*/`.

## 2D (SVG + GSAP, `src/rig/kit.js`)
- No `transform=` attributes on shapes: the bake ignores them, so exports differ from the rig. Pre-compute rotated geometry as path data.
- No `url(#gradient)` on strokes: only flat colour strokes export. Gradients are for fills.
- No SVG arc commands (`A`/`a`) in paths: the Lottie converter cannot parse them. Use cubic `C` (k = 0.5523 for quarter circles).
- Elements allowed: path, ellipse, circle, rect, inside `<g data-part>` groups.
- Template literals: inside `${...}` write plain JS (`clay(id, APPLE[0], ...)`), never nested `${}`.
- fx parts (`tear`, `sweat`) rest at `{ y: 0, opacity: 0 }`; animate opacity and y only. Sparkles: tween to `SPARKLES_ON["sparkle-1"]` and back to `f0.rest["sparkle-1"]`.
- `standardStates({ armsRest, armsUp, chin, wave, flops, hop, jump, legs, headShift, pose, extra })`; `reactions({ armsUp, armsOut, legs, extra })`.
- Review with `node tools/shoot.mjs <name> 900` and read `.checks/shots/<name>.png` and `<name>-signature.png`.

## 3D (Three.js + GSAP, `src/rig3d/kit3d.js`)
- Show and hide with scale (`s: 0.001` / `s: 1`), never opacity: only transforms export to glTF.
- A `face` joint under `head` must exist; parent eyes, mouth and cheeks to it.
- `B.mesh` positions are in character space; `tube`/`taper` geometry is built in character space, so mesh it with `p: [0, 0, 0]`.
- Left arm raises with negative `rz`, right arm with positive.
- `lookTargets` must include both pupils and the head; `lookAnchor` sits at eye height in front of the face.
- Pattern: `const probe = build(createBuilder("<name>-probe"))`; `rest.parts` spreads `probe.rest` plus a rest value for every channel you animate on every joint you animate.
- Review with `node tools/shoot3d.mjs <name>` (no ticker, a few minutes on the CPU renderer) and read the two PNGs in `.checks/shots/`.
