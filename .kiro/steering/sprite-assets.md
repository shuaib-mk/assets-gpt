# Animated asset style and pipeline (mandatory)

Applies to every character, object and scene in `assets/`.

## Visual style: Duolingo-like 3D clay
- Chunky rounded shapes, instantly readable silhouette, 5-7 character colors max (FX colors extra).
- Vibrant flat colors with soft shading: radial gradient on every mass, light top-left to deep bottom-right.
- Glossy white highlight at 35% opacity on the main mass.
- Big expressive eyes (oval sclera, dark pupil, two white glints).
- Light always from the top-left. Soft ellipse ground shadow (radial-gradient falloff, no blur filter, so it exports).
- Never a flat icon look. Partial-opacity pink over green turns muddy: keep blush at full opacity, vary its scale.

## Build rules
- Inline SVG, every movable part a `<g data-part="name">` with its pivot in `origins` (shoulder, neck, hip, eye top for lids).
- Never transform a shape element directly; wrap it in a `<g data-part>` (the bake refuses otherwise).
- Mouths and other shape changes are `data-morph` paths with matching command structure across shapes.
- All motion in GSAP with eased curves (elastic, back.out, power2, sine for loops). No linear motion except phase drivers.
- Anticipation before jumps, squash on landing, jelly settle after.
- Every state loop must close: the last baked frame equals the first (`tools/bake.mjs` + seam check).
- Skew only on interactive-only groups (`lean`); exports reject skew.

## Delivery per asset
- `<asset>.js` vanilla factory on `src/rig/character.js`, `<Asset>.jsx` via `src/rig/react.jsx`.
- `preview.html` with every state button, `exports.html` playing every export format, `README.md` with API.
- Exports from one bake: Lottie JSON + markers, per-state JSON, `.lottie`, `.riv` with state machine, sprite sheets + meta + GIF.
- Verify in a browser: `node tools/check-<asset>.mjs` (states, hover, click, drag, scrub, transitions, 60fps, 390px, React, exports).
