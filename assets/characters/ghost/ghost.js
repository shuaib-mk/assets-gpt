/**
 * GHOST ("Boo") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: one soft sheet - domed top, straight sides, four-scallop hem that ripples
 *           (a travelling wave on a morphing path); stubby nub arms; no legs. Floats.
 *   Palette (3 hues): sheet #FFFFFF / #E4DEFF / #A99BF0 (+ #8C7FE0 depth, eye rims), ink #23303B,
 *           blush #FF9DB8 (FX colors from the kit)
 *   Light: top-left. Radial clay gradient, 35% gloss on the dome, ground shadow that
 *          shrinks and fades with the float height.
 *   Personality: shy, sweet, easily spooked (by you). Always drifting, never still;
 *          the hem ripples faster when excited and almost stops when sad or asleep.
 *
 * Walk: a ghost has no legs, so `walk` is a side-on glide: body leans into the
 * direction of travel, hem streams behind, arms swing in opposition, two bobs per cycle.
 *
 * Signature: wobble and fade. A jelly wobble, a "boo!" with arms up, fades almost out
 * of sight, and pops back.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, eyes, EYES, mouth, fx, SPARKLES_ON, loops, shadow, shadowFollows, reactions, BASE_EASING } from "../../../src/rig/kit.js";

export const GHOST_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  sheet: ["#FFFFFF", "#E4DEFF", "#A99BF0"],
  depth: "#8C7FE0",
  ink: FX.ink,
  white: FX.white,
};

const FLOAT = -10; // resting float height (rig y)
const EYE = { cx: [102, 138], cy: 104, rx: 15, ry: 19 };
const MOUTH = { cx: 120, cy: 136, s: 0.6 };
const FXPOS = {
  sparkles: [[44, 60, 10], [196, 52, 8]],
  tear: [92, 128],
  sweat: [180, 60],
  dots: [[170, 52, 4.5], [184, 36, 6.5], [200, 16, 9.5]],
  z: [170, 46],
  confetti: [120, 56],
};

// ---- hem: a travelling wave along nine hem points (phase p in 0..1, amplitude a) ----
const r2 = (n) => Math.round(n * 100) / 100;
const HEM_X = [174, 160.5, 147, 133.5, 120, 106.5, 93, 79.5, 66];
function hemShape(p = 0, a = 1) {
  const pts = HEM_X.map((x, i) => {
    const tip = i % 2 === 1;
    const edge = i === 0 || i === 8;
    const base = edge ? 184 : tip ? 197 : 185;
    const amp = (edge ? 2.5 : tip ? 5 : 3) * a;
    return [x, base + amp * Math.sin(2 * Math.PI * (i / 8 - p))];
  });
  // flat number list: [top, right shoulder, right side, hem..., left side, left shoulder]
  return [120, 48, 174, 104, ...pts.flat()];
}
function hemPath(v) {
  const n = v.map(r2);
  const top = [n[0], n[1]], sh = [n[2], n[3]];
  const hem = [];
  for (let i = 4; i < n.length; i += 2) hem.push([n[i], n[i + 1]]);
  let d = `M${top[0]} ${top[1]}C150 48 174 72 ${sh[0]} ${sh[1]}`;
  const [ex, ey] = hem[0];
  d += `C174 130 ${ex} ${r2(ey - 30)} ${ex} ${ey}`;
  for (let i = 1; i < hem.length; i++) {
    const [ax, ay] = hem[i - 1], [bx, by] = hem[i];
    const h = (ax - bx) / 2;
    d += `C${r2(ax - h)} ${ay} ${r2(bx + h)} ${by} ${bx} ${by}`;
  }
  const [lx, ly] = hem[hem.length - 1];
  d += `C${lx} ${r2(ly - 30)} 66 130 66 104C66 72 90 48 ${top[0]} ${top[1]}Z`;
  return d;
}

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-sheet)`, lidLine: C.depth, rim: "#C4B9F6", scleraEdge: "#DCD6FB" });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-ghost">
  <defs>
    ${clay(`${u}-sheet`, 120, 116, 70, C.sheet)}
    ${clay(`${u}-armL`, 62, 128, 22, C.sheet)}
    ${clay(`${u}-armR`, 182, 128, 22, C.sheet)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">

    <g data-part="body">
      <path data-shape="body" data-morph="hem" d="${hemPath(hemShape(0, 0))}" fill="url(#${u}-sheet)"/>
      <path data-shape="gloss" d="M76 98C77 78 88 62 106 54C112 52 115 58 110 61C96 68 87 81 86 98C85 104 76 104 76 98Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="117" cy="53" rx="4" ry="2.4" fill="${C.white}" opacity="0.6"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="81" cy="128" rx="10" ry="6" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="159" cy="128" rx="10" ry="6" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    <g data-part="left-arm"><rect x="50" y="116" width="20" height="32" rx="10" fill="url(#${u}-armL)" stroke="${C.sheet[2]}" stroke-width="1.5"/></g>
    <g data-part="right-arm"><rect x="170" y="116" width="20" height="32" rx="10" fill="url(#${u}-armR)" stroke="${C.sheet[2]}" stroke-width="1.5"/></g>
  </g>
  </g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 66).origins,
  lean: [120, 196],
  rig: [120, 196], // squash from the hem
  spin: [120, 124],
  body: [120, 196],
  head: [120, 150],
  face: [120, 116],
  "left-cheek": [81, 128],
  "right-cheek": [159, 128],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [66, 122], // shoulder
  "right-arm": [174, 122],
  ...f0.origins,
};

export const GHOST_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-30, 170] },
  "right-arm": { rotation: [-170, 30] },
  float: { y: [-60, 0] },
  pupils: { x: [-5.3, 5.3], y: [-6.3, 6.3] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile", hem: "rest" },
  parts: {
    lean: { opacity: 1 },
    rig: { ...T, y: FLOAT },
    spin: { rotation: 0 },
    head: { x: 0, y: 0, rotation: 0 },
    body: { scaleX: 1, scaleY: 1, opacity: 1 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 22 },
    "right-arm": { x: 0, y: 0, rotation: -22 },
    ...f0.rest,
  },
};

/** Hem ripple: phase driver writes the morph channel every frame. `cycles` full waves per loop. */
function ripple(tl, { morph, shapeToObj }, dur, cycles, amp = 1) {
  const ph = { p: 0 };
  const env = gsap.parseEase("sine.inOut");
  tl.to(ph, {
    p: 1,
    duration: dur,
    ease: "none", // phase driver only: the hem shape itself is a sine wave
    onUpdate: () => {
      // amplitude fades in and out at the loop seam so transitions blend from the rest hem
      const k = Math.min(1, env(Math.min(ph.p, 1 - ph.p) * 8));
      Object.assign(morph.hem, shapeToObj(hemShape(ph.p * cycles, amp * k)));
    },
  }, 0);
}
/** Float bob around FLOAT, seamless over dur. */
const bob = (tl, P, dur, times, amp = 5, base = FLOAT) =>
  tl.to(P.rig, { keyframes: Array.from({ length: times }, () => [{ y: base - amp, duration: dur / times / 2, ease: "sine.inOut" }, { y: base, duration: dur / times / 2, ease: "sine.inOut" }]).flat() }, 0);

const states = {
  idle: {
    duration: 4,
    pose: { parts: {} },
    loop(tl, ctx) {
      const { P, look, blinkAt } = ctx;
      ripple(tl, ctx, 4, 2, 1);
      bob(tl, P, 4, 2, 7);
      tl.to(P.rig, { scaleY: 1.02, scaleX: 0.99, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["left-arm"], { rotation: 30, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: -30, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 2, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(look, { x: -0.75, y: -0.15, duration: 0.4, ease: "power2.inOut" }, 1.1);
      tl.to(P.head, { rotation: -6, duration: 0.6, ease: "back.out(1.8)" }, 1.1);
      tl.to(look, { x: 0.7, y: 0.25, duration: 0.45, ease: "power2.inOut" }, 1.9);
      tl.to(P.head, { rotation: 5, duration: 0.6, ease: "back.out(1.8)" }, 1.9);
      tl.to(look, { x: 0, y: 0, duration: 0.4, ease: "power2.inOut" }, 2.8);
      tl.to(P.head, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, 2.8);
      blinkAt(tl, 0.6);
      blinkAt(tl, 3.3);
    },
  },

  happy: {
    duration: 1.2,
    blink: false,
    pose: {
      morph: { mouth: "grin" },
      parts: { ...EYES.happy, ...cheeks({ scaleX: 1.15, scaleY: 1.15 }), "left-arm": { rotation: 150 }, "right-arm": { rotation: -150 }, ...SPARKLES_ON },
    },
    loop(tl, ctx) {
      const { P } = ctx;
      ripple(tl, ctx, 1.2, 2, 1.6);
      // swoop up into a little loop-de-loop, then settle back to the float
      tl.to(P.rig, { y: FLOAT + 6, ...sq(0.1), duration: 0.16, ease: "power2.out" }, 0)
        .to(P.rig, { y: FLOAT - 30, ...sq(-0.08), duration: 0.34, ease: "power2.out" }, 0.16)
        .to(P.rig, { y: FLOAT, scaleX: 1, scaleY: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.5)
        .to(P.rig, { y: FLOAT, duration: 0.2 }, 1.0);
      tl.to(P.spin, { rotation: 360, duration: 0.6, ease: "power2.inOut" }, 0.2).set(P.spin, { rotation: 0 }, 0.8);
      tl.to(P["left-arm"], { rotation: 125, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: -125, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sparkles(tl, P, 1.2);
    },
  },

  sad: {
    duration: 3,
    blink: "slow",
    pose: {
      look: [0, 0.6],
      morph: { mouth: "frown" },
      parts: {
        rig: { y: -2, ...sq(0.08) }, // sinks toward the floor
        head: { y: 6 },
        body: { opacity: 0.82 }, // fades a little
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        ...EYES.sad,
        "left-arm": { rotation: 2, y: 4 },
        "right-arm": { rotation: -2, y: 4 },
      },
    },
    loop(tl, ctx) {
      const { P, blinkAt } = ctx;
      ripple(tl, ctx, 3, 1, 0.45);
      tl.to(P.rig, { y: -4, scaleY: 0.9, scaleX: 1.06, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -3, y: 8, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.tear(tl, P, 0.4, 22);
      blinkAt(tl, 1.2, 2.6);
    },
  },

  celebrate: {
    duration: 2.4,
    blink: false,
    refresh: true,
    pose: {
      look: [0, -0.3],
      morph: { mouth: "open" },
      parts: { ...EYES.happy, ...cheeks({ scaleX: 1.15, scaleY: 1.15 }), "left-arm": { rotation: 155 }, "right-arm": { rotation: -155 } },
    },
    loop(tl, ctx) {
      const { P, rand } = ctx;
      ripple(tl, ctx, 2.4, 4, 1.8);
      // dip, then whoosh up with two spins, drift back down
      tl.to(P.rig, { y: FLOAT + 6, ...sq(0.16), duration: 0.22, ease: "power2.out" }, 0)
        .to(P.rig, { y: FLOAT - 46, ...sq(-0.14), duration: 0.42, ease: "power3.out" }, 0.22)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "sine.inOut" }, 0.64)
        .to(P.rig, { y: FLOAT, duration: 0.9, ease: "back.out(1.4)" }, 1.1)
        .to(P.rig, { y: FLOAT, duration: 0.4 }, 2.0);
      tl.to(P.spin, { rotation: 720, duration: 0.9, ease: "power2.inOut" }, 0.24).set(P.spin, { rotation: 0 }, 1.14);
      tl.to(P["left-arm"], { rotation: 130, duration: 0.15, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.24);
      tl.to(P["right-arm"], { rotation: -130, duration: 0.15, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.24);
      loops.confetti(tl, P, rand, 0.42);
    },
  },

  thinking: {
    duration: 3,
    pose: {
      look: [0.55, -0.75],
      morph: { mouth: "hmm" },
      parts: {
        head: { rotation: 10 },
        spin: { rotation: 4 },
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        ...EYES.squint,
        "right-arm": { rotation: 58, x: -40, y: 22 }, // nub to the chin
        "left-arm": { rotation: 16 },
        mouth: { x: -6 },
      },
    },
    loop(tl, ctx) {
      const { P, look, morph, shapes, shapeToObj, blinkAt } = ctx;
      ripple(tl, ctx, 3, 1, 0.8);
      bob(tl, P, 3, 1, 5);
      loops.thought(tl, P);
      tl.to(P.head, { rotation: 13, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { y: 25, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
      tl.to(look, { x: -0.4, y: -0.8, duration: 0.4, ease: "power2.inOut" }, 1.4).to(look, { x: 0.55, y: -0.75, duration: 0.4, ease: "power2.inOut" }, 2.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm2), duration: 0.35, ease: "back.out(2)" }, 1.4).to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.35, ease: "back.out(2)" }, 2.4);
      blinkAt(tl, 2.0);
    },
  },

  wave: {
    duration: 1.2,
    pose: {
      look: [0.15, 0],
      morph: { mouth: "wave" },
      parts: { spin: { rotation: 6 }, head: { rotation: -4 }, ...cheeks({ scaleX: 1, scaleY: 1 }), "right-arm": { rotation: -155, x: 2, y: -4 }, "left-arm": { rotation: 20 } },
    },
    loop(tl, ctx) {
      const { P, blinkAt } = ctx;
      ripple(tl, ctx, 1.2, 1, 1);
      bob(tl, P, 1.2, 1, 4);
      tl.to(P["right-arm"], { rotation: -118, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 2.5, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 0.9,
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        spin: { rotation: 9 * dir }, // lean into the glide
        head: { x: 16 * dir, y: -2 },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.72, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96, x: 2 * dir },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -10 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 4 * dir, scaleX: 0.8 },
        "left-arm": { rotation: 22 + 26 * dir },
        "right-arm": { rotation: -22 - 26 * dir },
      },
    }),
    loop(tl, ctx) {
      const { P, dir, blinkAt } = ctx;
      ripple(tl, ctx, 0.9, dir === 1 ? 1 : -1, 1.7); // hem streams opposite to travel
      const h = 0.225;
      const swing = (el, from, to) => tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "sine.inOut" }, { rotation: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      swing(P["left-arm"], 22 + 26 * dir, 22 - 26 * dir);
      swing(P["right-arm"], -22 - 26 * dir, -22 + 26 * dir);
      bob(tl, P, 0.9, 2, 5);
      tl.to(P.spin, { rotation: 6 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.3);
    },
  },

  sleep: {
    duration: 3.6,
    blink: false,
    track: false,
    pose: {
      look: [0, 0.3],
      morph: { mouth: "o" },
      parts: {
        rig: { y: -3, scaleY: 0.95, scaleX: 1.04 },
        head: { rotation: -8, y: 5 },
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        ...EYES.closed,
        "left-arm": { rotation: 8 },
        "right-arm": { rotation: -8 },
      },
    },
    loop(tl, ctx) {
      const { P, morph, shapes, shapeToObj } = ctx;
      ripple(tl, ctx, 3.6, 1, 0.4);
      tl.to(P.rig, { y: -7, scaleY: 0.985, scaleX: 1.02, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -10, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.zzz(tl, P, 3.6);
    },
  },

  // signature: wobble and fade. A jelly wobble, a "boo!" with arms up, fades almost out, pops back.
  signature: {
    duration: 1.8,
    blink: false,
    pose: { morph: { mouth: "open" }, parts: { ...cheeks({ scaleX: 1.1, scaleY: 1.1 }), "left-arm": { rotation: 150 }, "right-arm": { rotation: -150 } } },
    loop(tl, ctx) {
      const { P } = ctx;
      ripple(tl, ctx, 1.8, 3, 2);
      tl.to(P.rig, { keyframes: [
        { ...sq(0.14), y: FLOAT + 4, duration: 0.14, ease: "power2.out" },
        { ...sq(-0.16), y: FLOAT - 16, duration: 0.18, ease: "power2.out" },
        { ...sq(0.1), y: FLOAT - 12, duration: 0.14, ease: "sine.inOut" },
        { ...sq(-0.06), y: FLOAT - 12, duration: 0.14, ease: "sine.inOut" },
        { scaleX: 1, scaleY: 1, y: FLOAT, duration: 0.3, ease: "sine.inOut" },
      ] }, 0);
      tl.to(P.spin, { keyframes: [{ rotation: -7, duration: 0.15, ease: "sine.inOut" }, { rotation: 7, duration: 0.15, ease: "sine.inOut" }, { rotation: -4, duration: 0.15, ease: "sine.inOut" }, { rotation: 0, duration: 0.2, ease: "sine.out" }] }, 0.14);
      tl.to(P["left-arm"], { rotation: 125, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.14);
      tl.to(P["right-arm"], { rotation: -125, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.14);
      // fade out, hold faint, pop back in
      tl.to(P.lean, { opacity: 0.18, duration: 0.4, ease: "power2.in" }, 0.75);
      tl.to(P.lean, { opacity: 1, duration: 0.35, ease: "back.out(2)" }, 1.35);
      tl.to(P.rig, { ...sq(-0.1), duration: 0.12, ease: "power2.out" }, 1.35).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.33, ease: "elastic.out(1, 0.5)" }, 1.47);
    },
  },

  ...(() => {
    const r = reactions({ armsUp: [165, -165], armsOut: [70, -70], legs: false });
    // scared ghosts shiver: the hem jitters and the sheet flickers
    const scaredLoop = r.scared.loop;
    r.scared.loop = (tl, ctx) => {
      scaredLoop(tl, ctx);
      ripple(tl, ctx, 0.4, 2, 2.2);
      tl.to(ctx.P.body, { opacity: 0.75, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
    };
    const draggedLoop = r.dragged.loop;
    r.dragged.loop = (tl, ctx) => {
      draggedLoop(tl, ctx);
      ripple(tl, ctx, 0.8, 2, 1.4);
    };
    return r;
  })(),
};

// float-aware poke / land intros (the kit versions squash against the ground)
const pokeIntro = ({ P }) =>
  gsap.timeline()
    .to(P.rig, { ...sq(0.24), y: FLOAT + 6, duration: 0.09, ease: "power2.out" })
    .to(P.rig, { ...sq(-0.14), y: FLOAT - 22, duration: 0.2, ease: "power2.out" })
    .to(P.rig, { scaleX: 1, scaleY: 1, y: FLOAT, duration: 0.6, ease: "elastic.out(1, 0.45)" });
const landIntro = ({ P }) => gsap.timeline().to(P.rig, { ...sq(0.14), duration: 0.1, ease: "power2.out" }).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });

export const ghostDefinition = {
  name: "ghost",
  label: "Ghost character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.5,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 5, y: 4 },
  ],
  morphs: {
    mouth: m0.morph,
    hem: { shapes: { rest: hemShape(0, 0) }, build: hemPath, targets: ['[data-morph="hem"]'] },
  },
  easing: { ...BASE_EASING, rig: ["back.out(1.4)", 1.3], spin: ["back.out(1.5)", 1.1] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  scaredSpeed: 1000, // easily spooked
  onRender: shadowFollows("rig"),
};

export function createGhost(container, options = {}) {
  const api = createCharacter(container, ghostDefinition, options);
  shadow("x", 66).flatten(api, 11);
  return api;
}

export default {
  name: "ghost",
  title: "Ghost",
  nickname: "Boo",
  category: "characters",
  tagline: "Shy, sweet, easily spooked",
  create: createGhost,
  states: [...GHOST_STATES, "signature"],
};
