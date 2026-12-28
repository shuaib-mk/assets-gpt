/**
 * TREE ("Oakley") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big fluffy round canopy of five leafy puffs that carries the face, a short
 *           sturdy trunk with a knot, two root feet, twig arms tipped with leaf tufts, and
 *           one shiny red apple hanging off the canopy.
 *   Palette (3 hues): leaves #A8E66A / #6CC24A / #3F8F2F, bark #C98A5A / #9C6440 / #6E4429,
 *           apple #FF8A80 / #FF4B4B / #C93232 (+ blush, ink, white)
 *   Light: top-left. Radial clay gradients shared across the canopy, soft ground shadow.
 *   Personality: calm, patient, a gentle giant. Sways in a breeze nobody else feels; the
 *           canopy rustles after every move.
 *
 * Signature: apple drop. Shakes its canopy so hard the leaves fly, the apple drops and
 * bounces, then a new one grows back on the branch.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON } from "../../../src/rig/kit.js";

export const TREE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  leaf: ["#A8E66A", "#6CC24A", "#3F8F2F"],
  bark: ["#C98A5A", "#9C6440", "#6E4429"],
  apple: ["#FF8A80", "#FF4B4B", "#C93232"],
  white: FX.white,
};
const EYE = { cx: [104, 136], cy: 92, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 120, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 50, 10], [210, 40, 8]],
  tear: [96, 110],
  sweat: [178, 52],
  dots: [[178, 34, 4.5], [192, 18, 6.5], [208, -2, 9.5]],
  z: [180, 36],
  confetti: [120, 30],
};
const CANOPY = [[120, 82, 56], [72, 106, 38], [168, 106, 38], [88, 56, 36], [152, 56, 36], [120, 124, 40]];
const LEAVES = puffs("leaf", 8, 120, 80, 7, C.leaf[1]);
const APPLE = [170, 132];
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const TWIG = "M102 170C90 166 78 160 68 148";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-leaf)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 64);
  const f = fx(FXPOS);
  const arm = (side) => {
    const d = side === "left" ? TWIG : mirror(TWIG);
    const [tx, ty] = side === "left" ? [64, 144] : [176, 144];
    return `<g data-part="${side}-arm">
      <path d="${d}" fill="none" stroke="${C.bark[2]}" stroke-width="9" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${C.bark[1]}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${tx}" cy="${ty}" r="11" fill="url(#${u}-tuft${side})"/>
      <circle cx="${tx + (side === "left" ? -8 : 8)}" cy="${ty + 6}" r="7" fill="url(#${u}-tuft${side})"/>
    </g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-tree">
  <defs>
    ${clay(`${u}-leaf`, 120, 86, 78, C.leaf)}
    ${clay(`${u}-tuftleft`, 62, 146, 14, C.leaf)}
    ${clay(`${u}-tuftright`, 178, 146, 14, C.leaf)}
    ${clay(`${u}-bark`, 120, 176, 34, C.bark)}
    ${clay(`${u}-apple`, APPLE[0], APPLE[1], 10, C.apple)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.bark[1]], [1, C.bark[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="100" cy="206" rx="15" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="140" cy="206" rx="15" ry="8" fill="url(#${u}-foot)"/></g>
    ${arm("left")}
    ${arm("right")}
    <g data-part="body">
      <path data-shape="body" d="M100 136H140C140 160 142 184 150 200C152 205 148 208 142 208H98C92 208 88 205 90 200C98 184 100 160 100 136Z" fill="url(#${u}-bark)"/>
      <path d="M112 150C110 166 110 182 112 198M128 156C130 170 130 184 128 196" fill="none" stroke="${C.bark[2]}" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
      <ellipse cx="124" cy="178" rx="5" ry="6.5" fill="${C.bark[2]}" opacity="0.6"/>
      <path data-shape="gloss" d="M104 150C104 164 102 178 98 190C97 194 101 195 102 192C107 180 109 164 109 150C109 146 104 146 104 150Z" fill="${C.white}" opacity="0.3"/>
    </g>
    <g data-part="head">
      <g data-part="canopy">
        ${CANOPY.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}-leaf)"/>`).join("")}
        <path d="M62 74C66 54 80 40 98 36C104 35 105 41 100 43C86 47 76 58 72 76C70 82 61 80 62 74Z" fill="${C.white}" opacity="0.35"/>
        <path d="M150 34C156 38 160 44 160 50M184 92C190 98 192 106 190 112M52 108C50 116 52 124 56 128" fill="none" stroke="${C.leaf[2]}" stroke-width="2.4" stroke-linecap="round" opacity="0.45"/>
      </g>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="86" cy="110" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="154" cy="110" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <g data-part="apple">
        <path d="M${APPLE[0]} ${APPLE[1] - 9}C${APPLE[0]} ${APPLE[1] - 13} ${APPLE[0] + 1} ${APPLE[1] - 16} ${APPLE[0] + 3} ${APPLE[1] - 18}" fill="none" stroke="${C.bark[2]}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M${APPLE[0] + 2} ${APPLE[1] - 14}C${APPLE[0] + 6} ${APPLE[1] - 20} ${APPLE[0] + 13} ${APPLE[1] - 20} ${APPLE[0] + 15} ${APPLE[1] - 17}C${APPLE[0] + 11} ${APPLE[1] - 12} ${APPLE[0] + 5} ${APPLE[1] - 11} ${APPLE[0] + 2} ${APPLE[1] - 14}Z" fill="${C.leaf[1]}"/>
        <path d="M${APPLE[0]} ${APPLE[1] - 8}C${APPLE[0] + 9} ${APPLE[1] - 12} ${APPLE[0] + 12} ${APPLE[1] - 2} ${APPLE[0] + 10} ${APPLE[1] + 4}C${APPLE[0] + 8} ${APPLE[1] + 10} ${APPLE[0] + 3} ${APPLE[1] + 11} ${APPLE[0]} ${APPLE[1] + 9}C${APPLE[0] - 3} ${APPLE[1] + 11} ${APPLE[0] - 8} ${APPLE[1] + 10} ${APPLE[0] - 10} ${APPLE[1] + 4}C${APPLE[0] - 12} ${APPLE[1] - 2} ${APPLE[0] - 9} ${APPLE[1] - 12} ${APPLE[0]} ${APPLE[1] - 8}Z" fill="url(#${u}-apple)"/>
        <ellipse cx="${APPLE[0] - 4}" cy="${APPLE[1] - 3}" rx="2.4" ry="3.2" fill="${C.white}" opacity="0.6"/>
      </g>
    </g>
  </g>
  </g>
  <g data-part="leaves">${LEAVES.markup}</g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 64).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 130],
  body: [120, 208],
  head: [120, 150], // the canopy sways from the top of the trunk
  canopy: [120, 120],
  face: [120, 104],
  apple: [APPLE[0], APPLE[1] - 16], // hangs from its stem
  "left-cheek": [86, 110],
  "right-cheek": [154, 110],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [102, 170],
  "right-arm": [138, 170],
  "left-leg": [100, 202],
  "right-leg": [140, 202],
  leaves: [120, 80],
  ...LEAVES.origins,
  ...f0.origins,
};
export const TREE_LIMITS = {
  head: { rotation: [-14, 14] },
  apple: { rotation: [-30, 30], y: [0, 80] },
  "left-arm": { rotation: [-40, 70] },
  "right-arm": { rotation: [-70, 40] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    canopy: { scaleX: 1, scaleY: 1, rotation: 0 },
    apple: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...LEAVES.rest,
    ...f0.rest,
  },
};
/** Canopy rustle: a quick squash-and-settle after an impact. */
const rustle = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.canopy, { keyframes: [{ scaleY: 1 - 0.08 * a, scaleX: 1 + 0.05 * a, duration: 0.08 * k, ease: "power2.out" }, { scaleY: 1 + 0.04 * a, scaleX: 0.98, duration: 0.12 * k, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);
const leafBurst = (tl, P, t0, power = 1) =>
  LEAVES.ids.forEach((i) => {
    const el = P[`leaf-${i}`];
    const side = i % 2 ? 1 : -1;
    const d = (60 + (i % 4) * 14) * power;
    const t = t0 + (i % 4) * 0.06;
    tl.set(el, { x: side * (20 + (i % 3) * 10), y: (i % 3) * 12, scaleX: 0.5, scaleY: 0.5, rotation: 0, opacity: 1 }, t);
    tl.to(el, { x: side * d, duration: 1, ease: "power2.out" }, t);
    tl.to(el, { y: -16 - (i % 3) * 8, duration: 0.3, ease: "power2.out" }, t);
    tl.to(el, { y: 70 + (i % 3) * 12, duration: 0.7, ease: "sine.in" }, t + 0.3);
    tl.to(el, { scaleX: 1, scaleY: 0.6, rotation: side * 200, duration: 1, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, t + 0.72);
    tl.set(el, { x: 0, y: 0, rotation: 0, scaleX: 0.3, scaleY: 0.3 }, t + 1.04);
  });

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [36, -36],
    chin: { part: "right-arm", rotation: 70, x: -24, y: -26 },
    wave: { part: "right-arm", rotation: -30, swing: 22, x: 0, y: -2 },
    flops: [{ part: "apple", amp: 12 }],
    hop: 20,
    jump: 38,
    pose: {
      sad: { head: { rotation: 4 }, canopy: { scaleY: 0.94 }, "left-arm": { rotation: -30 }, "right-arm": { rotation: 30 } },
      sleep: { canopy: { scaleY: 0.95 }, "left-arm": { rotation: -24 }, "right-arm": { rotation: 24 } },
      walk: (dir) => ({ apple: { rotation: -10 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.head, { rotation: 3, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => rustle(tl, P, 0.66, 1, 0.66),
      celebrate: (tl, { P }) => {
        rustle(tl, P, 0.92, 1.4);
        leafBurst(tl, P, 0.9, 0.8);
      },
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => rustle(tl, P, t, 0.4, 0.4)),
      sad: (tl, { P }) => tl.to(P.head, { rotation: 7, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // shake: the canopy thrashes side to side, twigs flail, leaves fly
      tl.to(P.head, { rotation: 8, duration: 0.06, ease: "sine.out" }, 0)
        .to(P.head, { rotation: -8, duration: 0.07, yoyo: true, repeat: 6, ease: "sine.inOut" }, 0.06)
        .to(P.head, { rotation: 0, duration: 0.2, ease: "elastic.out(1, 0.5)" }, 0.55);
      tl.to(P["left-arm"], { rotation: 30, duration: 0.07, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: -30, duration: 0.07, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      tl.to(P.rig, { ...sq(0.06), duration: 0.07, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.1, ease: "power2.out" }, 0);
      leafBurst(tl, P, 0.05);
      // drop: the apple falls to the ground and bounces; the eyes follow it down
      tl.to(P.apple, { y: 76, duration: 0.34, ease: "power2.in" }, 0.5)
        .to(P.apple, { y: 54, scaleX: 1, scaleY: 1, duration: 0.15, ease: "power2.out" }, 0.84)
        .to(P.apple, { y: 76, duration: 0.15, ease: "power2.in" }, 0.99)
        .to(P.apple, { y: 68, duration: 0.07, ease: "power2.out" }, 1.14)
        .to(P.apple, { y: 76, duration: 0.07, ease: "power2.in" }, 1.21);
      tl.to(P.apple, { x: 22, rotation: 120, duration: 0.6, ease: "power1.out" }, 0.84);
      tl.to(P.apple, { scaleY: 0.75, scaleX: 1.2, duration: 0.04, yoyo: true, repeat: 1, ease: "power2.out" }, 0.84);
      tl.to(look, { x: 0.9, y: 1, duration: 0.3, ease: "power2.inOut" }, 0.5).to(look, { x: 0, y: 0, duration: 0.3, ease: "power2.inOut" }, 1.55);
      tl.to(P.head, { rotation: -6, duration: 0.3, ease: "power2.inOut" }, 0.75).to(P.head, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 1.55);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.12, ease: "back.out(2)" }, 0.84);
      // ta-da: grin, happy eyes, the apple fades and a fresh one grows back on the canopy
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.4);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.12, ease: "power2.in" }, 1.4);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.22, ease: "back.out(2)" }, 1.44).to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.1);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, opacity: 1, duration: 0.18, ease: "back.out(2)" }, 2.14);
      tl.to(P.apple, { opacity: 0, duration: 0.2, ease: "power2.in" }, 1.6).set(P.apple, { x: 0, y: 0, rotation: 0, scaleX: 0.1, scaleY: 0.1 }, 1.82);
      tl.to(P.apple, { opacity: 1, duration: 0.08 }, 1.84).to(P.apple, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "back.out(2.5)" }, 1.84);
      rustle(tl, P, 1.84, 0.8, 0.8);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.86).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions({ armsUp: [56, -56], armsOut: [30, -30], extra: { dragged: { apple: { rotation: 20 } }, scared: { canopy: { scaleY: 1.06, scaleX: 0.96 } } } }),
};

export const treeDefinition = {
  name: "tree",
  label: "Tree character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.5,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, apple: ["elastic.out(1.2, 0.35)", 1.6], canopy: ["elastic.out(1, 0.5)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createTree(container, options = {}) {
  const api = createCharacter(container, treeDefinition, options);
  shadow("x", 64).flatten(api, 12);
  return api;
}

export default {
  name: "tree",
  title: "Tree",
  nickname: "Oakley",
  category: "characters",
  tagline: "Calm, patient, a gentle giant",
  create: createTree,
  states: [...TREE_STATES, "signature"],
};
