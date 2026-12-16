/**
 * CAT ("Mochi") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: wide round head with pointed ears, cream muzzle, pink nose, whiskers,
 *           tabby forehead stripes; pear body with cream belly, capsule arms with
 *           cream paws, paw feet, two-segment tail with a dark tip.
 *   Palette (4 hues): orange #FFC266 / #FF9600 / #D96E00, cream #FFFFFF / #FFF3E0 / #F5DCC0,
 *           pink #FF9DB8 / #FF7A9C, ink #23303B (+ white)
 *   Light: top-left. Radial clay gradients, 35% gloss on head, soft ground shadow.
 *   Personality: curious, smug, easily delighted. Ears and tail tip always react a
 *           beat after the head; the tail tip lags the tail base (follow-through).
 *
 * Signature: the big stretch. Rises tall with paws overhead, a huge yawn with eyes
 * shut, then a full-body shake with ear flicks.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, pair, cheeks, radial, clay, eyes, EYES, mouth, fx, SPARKLES_ON, loops, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST } from "../../../src/rig/kit.js";

export const CAT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  orange: ["#FFC266", "#FF9600", "#D96E00"],
  cream: ["#FFFFFF", "#FFF3E0", "#F5DCC0"],
  pink: ["#FF9DB8", "#FF7A9C"],
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [100, 140], cy: 102, rx: 14, ry: 17 };
const MOUTH = { cx: 120, cy: 134, s: 0.5 };
const FXPOS = {
  sparkles: [[44, 64, 10], [198, 54, 8]],
  tear: [88, 124],
  sweat: [184, 66],
  dots: [[168, 56, 4.5], [182, 40, 6.5], [198, 20, 9.5]],
  z: [170, 50],
  confetti: [120, 64],
};

// right-side shapes are the left ones mirrored about x = 120
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const EAR = "M64 88C61 66 65 45 73 34C76 30 81 29 84 33C92 43 101 53 108 62Z";
const EAR_IN = "M73 76C72 62 75 50 79 43C81 41 83 41 85 44C89 51 94 56 98 62Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-head)` });
  const m = mouth(u, { ...MOUTH, tongue: C.pink[0] });
  const sh = shadow(u, 74);
  const f = fx(FXPOS);
  const whiskers = (side) => {
    const sx = side === "left" ? 1 : -1, x0 = side === "left" ? 92 : 148;
    return [[-2, -6], [0, 0], [2, 6]]
      .map(([dy0, dy1]) => `<path d="M${x0} ${126 + dy0}C${x0 - 12 * sx} ${124 + dy0} ${x0 - 22 * sx} ${123 + dy1} ${x0 - 32 * sx} ${123 + dy1 * 1.6}" fill="none" stroke="${C.ink}" stroke-width="2.2" stroke-linecap="round" opacity="0.55"/>`)
      .join("");
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-cat">
  <defs>
    ${clay(`${u}-head`, 120, 106, 62, C.orange)}
    ${clay(`${u}-body`, 120, 176, 46, C.orange)}
    ${clay(`${u}-earL`, 86, 60, 26, C.orange)}
    ${clay(`${u}-earR`, 154, 60, 26, C.orange)}
    ${clay(`${u}-armL`, 89, 172, 20, C.orange)}
    ${clay(`${u}-armR`, 151, 172, 20, C.orange)}
    ${radial(`${u}-leg`, 110, 196, 44, [[0, C.orange[1]], [1, C.orange[2]]])}
    ${clay(`${u}-cream`, 120, 128, 30, C.cream)}
    ${radial(`${u}-belly`, 112, 176, 34, [[0, C.cream[0]], [0.6, C.cream[1]], [1, C.cream[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="tail">
      <path d="M150 198C174 204 192 192 191 168" fill="none" stroke="${C.orange[1]}" stroke-width="15" stroke-linecap="round"/>
      <path d="M170 199C176 197 181 194 184 190" fill="none" stroke="${C.orange[2]}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
      <g data-part="tail-tip">
        <path d="M191 168C190 154 183 145 172 143" fill="none" stroke="${C.orange[1]}" stroke-width="15" stroke-linecap="round"/>
        <path d="M181 147C178 145 175 144 172 143" fill="none" stroke="${C.orange[2]}" stroke-width="15" stroke-linecap="round"/>
      </g>
    </g>
    <g data-part="left-leg"><rect x="89" y="190" width="26" height="24" rx="12" fill="url(#${u}-leg)"/><ellipse cx="102" cy="209" rx="8" ry="3.6" fill="${C.cream[1]}"/></g>
    <g data-part="right-leg"><rect x="125" y="190" width="26" height="24" rx="12" fill="url(#${u}-leg)"/><ellipse cx="138" cy="209" rx="8" ry="3.6" fill="${C.cream[1]}"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 142C150 142 166 168 166 190C166 204 154 208 140 208H100C86 208 74 204 74 190C74 168 90 142 120 142Z" fill="url(#${u}-body)"/>
      <ellipse cx="120" cy="184" rx="27" ry="21" fill="url(#${u}-belly)"/>
    </g>

    <g data-part="head">
      <g data-part="left-ear"><path d="${EAR}" fill="url(#${u}-earL)"/><path d="${EAR_IN}" fill="${C.pink[0]}"/></g>
      <g data-part="right-ear"><path d="${mirror(EAR)}" fill="url(#${u}-earR)"/><path d="${mirror(EAR_IN)}" fill="${C.pink[0]}"/></g>
      <ellipse cx="120" cy="108" rx="63" ry="53" fill="url(#${u}-head)"/>
      <path d="M106 58C107 63 107 67 106 71M120 56C121 63 121 69 120 75M134 58C133 63 133 67 134 71" fill="none" stroke="${C.orange[2]}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
      <path d="M58 104C60 96 63 92 66 91M182 104C180 96 177 92 174 91" fill="none" stroke="${C.orange[2]}" stroke-width="4.5" stroke-linecap="round" opacity="0.6"/>
      <path data-shape="gloss" d="M66 92C70 76 82 64 98 59C104 57 106 63 101 65C88 70 79 80 76 93C75 99 65 98 66 92Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="78" cy="122" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="162" cy="122" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        <ellipse cx="107" cy="129" rx="17" ry="13" fill="url(#${u}-cream)"/>
        <ellipse cx="133" cy="129" rx="17" ry="13" fill="url(#${u}-cream)"/>
        ${m.markup}
        <path d="M112 117C112 113 128 113 128 117C128 120 124 124 120 125C116 124 112 120 112 117Z" fill="${C.pink[1]}"/>
        <ellipse cx="116.5" cy="116.5" rx="2.4" ry="1.4" fill="${C.white}" opacity="0.7"/>
        <g data-part="left-whiskers">${whiskers("left")}</g>
        <g data-part="right-whiskers">${whiskers("right")}</g>
        ${e.left}
        ${e.right}
      </g>
    </g>

    <g data-part="left-arm"><rect x="80" y="155" width="18" height="34" rx="9" fill="url(#${u}-armL)"/><circle cx="89" cy="190" r="9.5" fill="url(#${u}-cream)"/></g>
    <g data-part="right-arm"><rect x="142" y="155" width="18" height="34" rx="9" fill="url(#${u}-armR)"/><circle cx="151" cy="190" r="9.5" fill="url(#${u}-cream)"/></g>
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
  ...shadow("x", 74).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 208],
  head: [120, 152], // neck
  face: [120, 112],
  "left-ear": [90, 70],
  "right-ear": [150, 70],
  "left-whiskers": [94, 126],
  "right-whiskers": [146, 126],
  tail: [154, 198], // tail root
  "tail-tip": [191, 168],
  "left-cheek": [78, 122],
  "right-cheek": [162, 122],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [89, 160], // shoulder
  "right-arm": [151, 160],
  "left-leg": [102, 196], // hip
  "right-leg": [138, 196],
  ...f0.origins,
};

export const CAT_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-ear": { rotation: [-45, 15] },
  "right-ear": { rotation: [-15, 45] },
  tail: { rotation: [-60, 70] },
  "tail-tip": { rotation: [-60, 60] },
  "left-arm": { rotation: [-20, 170] },
  "right-arm": { rotation: [-170, 75] },
  pupils: { x: [-4.9, 4.9], y: [-5.7, 5.7] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    "left-ear": { rotation: 0, scaleY: 1 },
    "right-ear": { rotation: 0, scaleY: 1 },
    "left-whiskers": { rotation: 0 },
    "right-whiskers": { rotation: 0 },
    tail: { rotation: 0, scaleX: 1, scaleY: 1 },
    "tail-tip": { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 12 },
    "right-arm": { x: 0, y: 0, rotation: -12 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};

/** Tail wave with follow-through: tip trails the base by a quarter cycle. Seamless over dur. */
function tailWave(tl, P, base, amp, tipBase, tipAmp, dur, cycles = 1) {
  const q = dur / cycles;
  for (let c = 0; c < cycles; c++) {
    const t = c * q;
    tl.to(P.tail, { keyframes: [{ rotation: base - amp, duration: q / 4, ease: "sine.inOut" }, { rotation: base + amp, duration: q / 2, ease: "sine.inOut" }, { rotation: base, duration: q / 4, ease: "sine.inOut" }] }, t);
    tl.to(P["tail-tip"], { keyframes: [{ rotation: tipBase + tipAmp, duration: q / 4, ease: "sine.inOut" }, { rotation: tipBase - tipAmp, duration: q / 2, ease: "sine.inOut" }, { rotation: tipBase, duration: q / 4, ease: "sine.inOut" }] }, t);
  }
}
const earFlick = (tl, el, t, amt) => tl.to(el, { keyframes: [{ rotation: amt, duration: 0.07, ease: "power2.out" }, { rotation: 0, duration: 0.35, ease: "elastic.out(1.2, 0.4)" }] }, t);

const states = {
  idle: {
    duration: 4,
    pose: { parts: {} },
    loop(tl, { P, look, blinkAt }) {
      loops.breathe(tl, P.rig, 1, 4, 0.03);
      tl.to(P["left-arm"], { rotation: "+=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tailWave(tl, P, 0, 9, 0, 16, 4, 2);
      earFlick(tl, P["left-ear"], 0.5, -16);
      earFlick(tl, P["right-ear"], 2.5, 18);
      tl.to([P["left-whiskers"], P["right-whiskers"]], { rotation: (i) => (i ? -5 : 5), duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 3.2);
      tl.to(look, { x: -0.75, y: -0.15, duration: 0.35, ease: "power2.inOut" }, 1.1);
      tl.to(P.head, { rotation: -6, duration: 0.55, ease: "back.out(2)" }, 1.1);
      tl.to(look, { x: 0.7, y: 0.25, duration: 0.4, ease: "power2.inOut" }, 1.9);
      tl.to(P.head, { rotation: 5, duration: 0.55, ease: "back.out(2)" }, 1.9);
      tl.to(look, { x: 0, y: 0, duration: 0.35, ease: "power2.inOut" }, 2.8);
      tl.to(P.head, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, 2.8);
      blinkAt(tl, 0.9);
      blinkAt(tl, 3.5);
    },
  },

  happy: {
    duration: 1,
    blink: false,
    pose: {
      morph: { mouth: "grin" },
      parts: {
        ...EYES.happy,
        ...cheeks({ scaleX: 1.15, scaleY: 1.15 }),
        "left-ear": { rotation: 6, scaleY: 1.08 },
        "right-ear": { rotation: -6, scaleY: 1.08 },
        "left-arm": { rotation: 140 },
        "right-arm": { rotation: -140 },
        tail: { rotation: -38 },
        "tail-tip": { rotation: -18 },
        ...SPARKLES_ON,
      },
    },
    loop(tl, { P }) {
      loops.hop(tl, P.rig, 0, 30);
      tl.to(P["left-arm"], { rotation: "+=16", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=16", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tailWave(tl, P, -38, 6, -18, 22, 1, 2); // tail straight up, tip wiggling
      earFlick(tl, P["left-ear"], 0.5, -12);
      earFlick(tl, P["right-ear"], 0.54, 12);
      loops.sparkles(tl, P, 1);
    },
  },

  sad: {
    duration: 3,
    blink: "slow",
    pose: {
      look: [0, 0.6],
      morph: { mouth: "frown" },
      parts: {
        rig: { ...sq(0.07) },
        head: { y: 7 },
        "left-ear": { rotation: -38 }, // ears flatten out to the sides
        "right-ear": { rotation: 38 },
        tail: { rotation: 58 },
        "tail-tip": { rotation: 30 },
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        ...EYES.sad,
        "left-whiskers": { rotation: -10 },
        "right-whiskers": { rotation: 10 },
        "left-arm": { rotation: 4, y: 3 },
        "right-arm": { rotation: -4, y: 3 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P.rig, { scaleY: 0.92, scaleX: 1.05, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -3, y: 9, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["tail-tip"], { rotation: 36, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-ear"], { rotation: -42, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-ear"], { rotation: 42, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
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
      parts: {
        ...EYES.happy,
        ...cheeks({ scaleX: 1.15, scaleY: 1.15 }),
        "left-arm": { rotation: 150 },
        "right-arm": { rotation: -150 },
        tail: { rotation: -40 },
        "tail-tip": { rotation: -10 },
      },
    },
    loop(tl, { P, rand }) {
      tl.to(P.rig, { ...sq(0.22), duration: 0.22, ease: "power2.out" }, 0);
      tl.to([P["left-ear"], P["right-ear"]], { rotation: (i) => (i ? 14 : -14), duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["left-arm"], { rotation: 115, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: -115, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P.rig, { y: -56, duration: 0.4, ease: "power3.out" }, 0.22).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.62);
      tl.to(P.rig, { ...sq(-0.16), duration: 0.18, ease: "power2.out" }, 0.22)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.22, ease: "sine.inOut" }, 0.4)
        .to(P.rig, { ...sq(-0.07), duration: 0.17, ease: "power2.in" }, 0.75)
        .to(P.rig, { ...sq(0.2), duration: 0.12, ease: "power2.out" }, 0.92)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.04);
      tl.to(P.spin, { rotation: 360, duration: 0.65, ease: "power2.inOut" }, 0.3).set(P.spin, { rotation: 0 }, 0.96);
      tl.to([P["left-ear"], P["right-ear"]], { rotation: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 0.96);
      tl.to(P["left-arm"], { rotation: 165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["left-arm"], { rotation: 140, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["left-arm"], { rotation: 150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P["right-arm"], { rotation: -165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["right-arm"], { rotation: -140, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["right-arm"], { rotation: -150, duration: 0.25, ease: "power2.out" }, 1.45);
      tailWave(tl, P, -40, 10, -10, 30, 2.4, 3);
      tl.to(P.rig, { y: -14, duration: 0.16, ease: "power2.out" }, 1.7).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.86);
      tl.to(P.rig, { ...sq(0.08), duration: 0.08, ease: "power2.out" }, 2.0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(3)" }, 2.08);
      loops.confetti(tl, P, rand, 0.4);
    },
  },

  thinking: {
    duration: 3,
    pose: {
      look: [0.55, -0.75],
      morph: { mouth: "hmm" },
      parts: {
        head: { rotation: 11 },
        "left-ear": { rotation: -12 },
        "right-ear": { rotation: 6 },
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        ...EYES.squint,
        "right-arm": { rotation: 70, x: -14, y: -16 }, // paw to chin
        "left-arm": { rotation: 10 },
        tail: { rotation: -10 },
        "tail-tip": { rotation: 0 },
        mouth: { x: -4 },
      },
    },
    loop(tl, { P, look, morph, shapes, shapeToObj, blinkAt }) {
      loops.thought(tl, P);
      tl.to(P.head, { rotation: 14, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { y: -13, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
      // impatient tail-tip taps
      [0.3, 0.9, 1.5, 2.1].forEach((t) => tl.to(P["tail-tip"], { keyframes: [{ rotation: -28, duration: 0.12, ease: "power2.out" }, { rotation: 0, duration: 0.3, ease: "back.out(2)" }] }, t));
      earFlick(tl, P["right-ear"], 1.6, 18);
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
      parts: {
        spin: { rotation: 5 },
        head: { rotation: -5 },
        ...cheeks({ scaleX: 1, scaleY: 1 }),
        "right-arm": { rotation: -152, x: 3, y: -6 },
        "left-arm": { rotation: 12 },
        tail: { rotation: -20 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P["right-arm"], { rotation: -120, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tailWave(tl, P, -20, 10, 0, 20, 1.2, 1);
      tl.to(P.rig, { scaleY: 1.025, scaleX: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 0.9,
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        rig: { ...sq(0.04) },
        head: { x: 12 * dir, y: -2 },
        "left-ear": { rotation: 6 * dir },
        "right-ear": { rotation: 6 * dir },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.72, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96, x: 2 * dir },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -8 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 4 * dir, scaleX: 0.8 },
        [dir === 1 ? "left-whiskers" : "right-whiskers"]: { scaleX: 0.7 },
        "left-leg": { x: 10, rotation: -24 * dir },
        "right-leg": { x: -10, rotation: 24 * dir },
        "left-arm": { rotation: 10 + 24 * dir },
        "right-arm": { rotation: -10 - 24 * dir },
        tail: { rotation: -30 },
        "tail-tip": { rotation: -10 },
      },
    }),
    loop(tl, { P, dir, blinkAt }) {
      const h = 0.225;
      const swing = (el, from, to) => tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "sine.inOut" }, { rotation: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      swing(P["left-leg"], -24 * dir, 24 * dir);
      swing(P["right-leg"], 24 * dir, -24 * dir);
      swing(P["left-arm"], 10 + 24 * dir, 10 - 24 * dir);
      swing(P["right-arm"], -10 - 24 * dir, -10 + 24 * dir);
      tl.to(P["right-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
      [0, 2 * h].forEach((t) => {
        tl.to(P.rig, { y: -5, scaleY: 1.02, scaleX: 0.97, duration: h, ease: "power2.out" }, t).to(P.rig, { y: 0, ...sq(0.04), duration: h, ease: "power2.in" }, t + h);
      });
      tailWave(tl, P, -30, 6, -10, 18, 0.9, 1);
      tl.to(P.head, { rotation: 2 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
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
        rig: { scaleY: 0.94, scaleX: 1.05 },
        head: { rotation: -8, y: 6 },
        "left-ear": { rotation: -14 },
        "right-ear": { rotation: 10 },
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        ...EYES.closed,
        "left-arm": { rotation: 6 },
        "right-arm": { rotation: -6 },
        tail: { rotation: 62 }, // tail lies on the ground, tip curled up
        "tail-tip": { rotation: -50 },
      },
    },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 0.98, scaleX: 1.03, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -10, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["tail-tip"], { rotation: -40, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      earFlick(tl, P["right-ear"], 2.4, 22); // twitches in its sleep
      loops.zzz(tl, P, 3.6);
    },
  },

  // signature: the big stretch. Rises on tiptoe, arms up, huge yawn with eyes shut, then a full-body shake.
  signature: {
    duration: 2.0,
    blink: false,
    pose: { look: [0, -0.5], parts: { "left-ear": { rotation: -8 }, "right-ear": { rotation: 8 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 1.14, scaleX: 0.92, y: -4, duration: 0.55, ease: "power2.inOut" }, 0).to(P.rig, { scaleY: 1, scaleX: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, 0.95);
      tl.to(P["left-arm"], { rotation: 170, duration: 0.5, ease: "power2.inOut" }, 0).to(P["left-arm"], { rotation: 12, duration: 0.4, ease: "back.out(1.6)" }, 0.95);
      tl.to(P["right-arm"], { rotation: -170, duration: 0.5, ease: "power2.inOut" }, 0).to(P["right-arm"], { rotation: -12, duration: 0.4, ease: "back.out(1.6)" }, 0.95);
      tl.to(P.head, { rotation: -6, y: -3, duration: 0.5, ease: "power2.inOut" }, 0).to(P.head, { rotation: 0, y: 0, duration: 0.3, ease: "power2.out" }, 0.95);
      // yawn: eyes squeeze shut, mouth opens wide
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.2, ease: "power2.in" }, 0.25);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 0.3);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.35, ease: "power2.out" }, 0.3).to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.3, ease: "back.out(2)" }, 0.95);
      tl.to(P.mouth, { scaleY: 1.3, scaleX: 1.1, duration: 0.35, ease: "power2.out" }, 0.3).to(P.mouth, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "back.out(2)" }, 0.95);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { scaleX: 0.7, scaleY: 0.7, opacity: 0, duration: 0.15, ease: "power2.in" }, 0.95);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 1.0);
      tl.to(P.tail, { rotation: -50, duration: 0.5, ease: "power2.inOut" }, 0).to(P.tail, { rotation: 0, duration: 0.5, ease: "back.out(1.6)" }, 1.0);
      tl.to(P["tail-tip"], { rotation: 30, duration: 0.5, ease: "power2.inOut" }, 0).to(P["tail-tip"], { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 1.0);
      // full-body shake
      tl.to(P.spin, { keyframes: [{ rotation: 6, duration: 0.07, ease: "sine.inOut" }, { rotation: -6, duration: 0.07, ease: "sine.inOut" }, { rotation: 5, duration: 0.07, ease: "sine.inOut" }, { rotation: -4, duration: 0.07, ease: "sine.inOut" }, { rotation: 2, duration: 0.07, ease: "sine.inOut" }, { rotation: 0, duration: 0.1, ease: "sine.out" }] }, 1.3);
      tl.to(P["left-ear"], { keyframes: [{ rotation: -22, duration: 0.07 }, { rotation: 10, duration: 0.07 }, { rotation: -14, duration: 0.07 }, { rotation: -8, duration: 0.2, ease: "elastic.out(1, 0.4)" }] }, 1.3);
      tl.to(P["right-ear"], { keyframes: [{ rotation: 22, duration: 0.07 }, { rotation: -10, duration: 0.07 }, { rotation: 14, duration: 0.07 }, { rotation: 8, duration: 0.2, ease: "elastic.out(1, 0.4)" }] }, 1.3);
      tl.to([P["left-whiskers"], P["right-whiskers"]], { rotation: (i) => (i ? -8 : 8), duration: 0.07, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.3);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [62, -62],
    extra: {
      dragged: { tail: { rotation: 30 }, "tail-tip": { rotation: 20 } },
      scared: { "left-ear": { rotation: -40 }, "right-ear": { rotation: 40 }, tail: { rotation: -50, scaleX: 1.25, scaleY: 1.25 }, "tail-tip": { rotation: 10 } },
    },
  }),
};

export const catDefinition = {
  name: "cat",
  label: "Cat character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.45,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: {
    ...BASE_EASING,
    "left-ear": ["elastic.out(1.1, 0.45)", 1.3],
    "right-ear": ["elastic.out(1.1, 0.45)", 1.3],
    tail: ["back.out(1.4)", 1.3],
    "tail-tip": ["elastic.out(1, 0.45)", 1.6],
  },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createCat(container, options = {}) {
  const api = createCharacter(container, catDefinition, options);
  shadow("x", 74).flatten(api, 12);
  return api;
}

export default {
  name: "cat",
  title: "Cat",
  nickname: "Mochi",
  category: "characters",
  tagline: "Curious, smug, easily delighted",
  create: createCat,
  states: [...CAT_STATES, "signature"],
};
