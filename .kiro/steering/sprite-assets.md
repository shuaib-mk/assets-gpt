# Animated asset style and pipeline (mandatory)

## Cast rules
- The Slime is the style and quality anchor. Match its shading, gloss, eyes, cheeks, contact shadow and proportions. Never make slime clones or variants.
- One subject, one character. Recolors, reskins and minor variants do not count as new characters.
- Characters only: no UI elements, icons, buttons or onboarding art as assets.
- If a rig cannot meet the slime standard, skip the subject and say why. Never ship a weaker rig to pad the count.
- Work in batches; commit after every batch with a clear message; stop for review where asked.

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

## Interaction per character
- Rive state machine: `mood` (number), `lookX` / `lookY` (-100..100), `poke` (trigger). A click on the body fires `poke`.
- A `signature` state that fits the subject (a dragon puffs smoke, a frog hops and catches a fly). `poke()` plays it once and returns to the current mood.
- States containing a full 360° turn change mood at loop end in Rive (Rive blends angles linearly).

## Delivery per asset
- `<asset>.js` vanilla factory on `src/rig/character.js`, `<Asset>.jsx` via `src/rig/react.jsx`.
- `preview.html` with every state button, `exports.html` playing every export format, `README.md` with API.
- Exports from one bake: Lottie JSON + markers, per-state JSON, `.lottie`, `.riv` with state machine, sprite sheets + meta + GIF.
- Verify with `tools/build-asset.sh <name>`: browser check, export-vs-rig comparison, Lottie lint, play-test of every file with a quarantine list, EVIDENCE.md. Zero quarantined files and evidence PASS are required.
