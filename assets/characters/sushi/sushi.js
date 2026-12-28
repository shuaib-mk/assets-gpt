/**
 * SUSHI ("Maki") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a plump rounded block of rice (the body, with grain texture), a draped salmon
 *           slice on top with white fat stripes, a dab of wasabi, a nori belt, nub arms
 *           and feet. The face sits on the rice under the salmon.
 *   Palette (4 hues): rice #FFFFFF / #F4F1E8 / #D8D1BF, salmon #FFB38A / #FF7B54 / #E0553A,
 *           nori #3E5B48 / #23382B, wasabi #B5E36B / #7DBA2E (+ ink, blush)
 *   Light: top-left. Radial clay gradients, 35% gloss on salmon and rice, soft ground shadow.
 *   Personality: polite, fussy, ticklish. The salmon slice is its pride: it lags behind
 *           every move and flops back into place.
 *
 * Signature: wasabi sneeze. The wasabi tickles, the face scrunches, the body rears back,
 * then ACHOO: a forward squash, rice grains spray out, the salmon flips up and lands.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, T } from "../../../src/rig/kit.js";

export const SUSHI_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  rice: ["#FFFFFF", "#F4F1E8", "#D8D1BF"],
  salmon: ["#FFB38A", "#FF7B54", "#E0553A"],
  nori: ["#4E6F58", "#3E5B48", "#23382B"],
  wasabi: ["#D2F29A", "#B5E36B", "#7DBA2E"],
  white: FX.white,
};
const EYE = { cx: [102, 138], cy: 151, rx: 13, ry: 15.5 };
const MOUTH = { cx: 120, cy: 172, s: 0.5 };
const FXPOS = {
  sparkles: [[40, 78, 10], [200, 70, 8]],
  tear: [92, 168],
  sweat: [182, 84],
  dots: [[176, 72, 4.5], [190, 56, 6.5], [206, 36, 9.5]],
  z: [176, 70],
  confetti: [120, 80],
};
const GRAINS = Array.from({ length: 9 }, (_, i) => i);
// deterministic grain texture on the rice block
const TEXTURE = Array.from({ length: 26 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  return [74 + (a - Math.floor(a)) * 92, 126 + (b - Math.floor(b)) * 74, (i * 37) % 180];
}).filter(([x, y]) => !(y > 136 && y < 182 && x > 90 && x < 150)); // keep the face area clean

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-rice)`, rim: "#CFC6AE", scleraEdge: "#E8E4DA" });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 72);
  const f = fx(FXPOS);
  const grain = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.3" transform="rotate(${r} ${x} ${y})" fill="${C.rice[0]}" stroke="${C.rice[2]}" stroke-width="1.2"/>`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-sushi">
  <defs>
    ${clay(`${u}-rice`, 120, 166, 56, C.rice)}
    ${clay(`${u}-salmon`, 120, 108, 66, C.salmon)}
    ${clay(`${u}-wasabi`, 134, 92, 12, C.wasabi)}
    ${radial(`${u}-nori`, 110, 188, 60, [[0, C.nori[0]], [0.6, C.nori[1]], [1, C.nori[2]]])}
    ${clay(`${u}-armL`, 70, 168, 14, C.rice)}
    ${clay(`${u}-armR`, 170, 168, 14, C.rice)}
    ${radial(`${u}-foot`, 110, 206, 30, [[0, C.rice[1]], [1, C.rice[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="100" cy="207" rx="14" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="140" cy="207" rx="14" ry="7" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <rect data-shape="body" x="66" y="116" width="108" height="92" rx="34" fill="url(#${u}-rice)"/>
      ${TEXTURE.map(([x, y, r]) => grain(x.toFixed(1), y.toFixed(1), r)).join("")}
      <rect x="68" y="184" width="104" height="14" rx="5" fill="url(#${u}-nori)"/>
      <path d="M72 188H168" stroke="${C.nori[0]}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <path data-shape="gloss" d="M74 160C74 142 80 130 90 124C94 122 97 126 94 129C86 135 82 146 82 160C82 166 74 166 74 160Z" fill="${C.white}" opacity="0.6"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="86" cy="166" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="154" cy="166" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="salmon">
      <path d="M60 118C58 104 70 94 92 92C110 90 132 88 152 90C172 92 184 102 182 116C181 124 176 128 168 126C150 122 134 124 120 126C104 128 88 128 72 130C64 131 61 126 60 118Z" fill="url(#${u}-salmon)"/>
      <path d="M78 98C82 110 84 120 84 128M104 92C108 104 110 116 110 126M130 90C134 102 136 114 136 124M156 92C160 102 162 112 162 122" fill="none" stroke="#FFE2D2" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
      <path data-shape="gloss" d="M70 108C74 100 82 96 92 95C96 95 96 99 93 100C85 102 80 105 77 111C75 115 68 113 70 108Z" fill="${C.white}" opacity="0.45"/>
      <g data-part="wasabi"><path d="M124 92C122 84 128 78 135 80C142 78 148 84 145 91C142 96 128 97 124 92Z" fill="url(#${u}-wasabi)"/><ellipse cx="131" cy="84" rx="3" ry="1.8" fill="${C.white}" opacity="0.6"/></g>
    </g>

    <g data-part="left-arm"><rect x="60" y="154" width="16" height="26" rx="8" fill="url(#${u}-armL)" stroke="${C.rice[2]}" stroke-width="1"/></g>
    <g data-part="right-arm"><rect x="164" y="154" width="16" height="26" rx="8" fill="url(#${u}-armR)" stroke="${C.rice[2]}" stroke-width="1"/></g>
  </g>
  </g>
  <g data-part="spray">${GRAINS.map((i) => `<g data-part="grain-${i}">${grain(120, 176, (i * 41) % 180)}</g>`).join("")}</g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 72).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 160],
  body: [120, 208],
  head: [120, 190],
  face: [120, 158],
  salmon: [120, 124], // drapes from the top of the rice
  wasabi: [134, 92],
  "left-cheek": [86, 166],
  "right-cheek": [154, 166],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [68, 158],
  "right-arm": [172, 158],
  "left-leg": [100, 204],
  "right-leg": [140, 204],
  spray: [120, 176],
  ...Object.fromEntries(GRAINS.map((i) => [`grain-${i}`, [120, 176]])),
  ...f0.origins,
};

export const SUSHI_LIMITS = {
  head: { rotation: [-15, 15] },
  salmon: { rotation: [-25, 25], y: [-40, 0] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 70] },
  pupils: { x: [-4.2, 4.2], y: [-4.8, 4.8] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    salmon: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    wasabi: { rotation: 0, scaleX: 1, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...Object.fromEntries(GRAINS.map((i) => [`grain-${i}`, { ...T, opacity: 0 }])),
    ...f0.rest,
  },
};

/** Salmon lag: it trails an impact and flops back. */
const flop = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.salmon, { keyframes: [{ y: -6 * a, scaleY: 1.04, duration: 0.12 * k, ease: "power2.out" }, { y: 2 * a, scaleY: 0.92, scaleX: 1.04, duration: 0.12 * k, ease: "power2.in" }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);

const states = {
  ...standardStates({
    armsRest: [14, -14],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 66, x: -18, y: -2 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -4 },
    flops: [{ part: "salmon", amp: 3 }],
    hop: 26,
    jump: 46,
    pose: {
      sad: { salmon: { rotation: 6, y: 4 }, wasabi: { rotation: 20 } },
      sleep: { salmon: { y: 6, rotation: -3 } }, // salmon slides down like a blanket
    },
    extra: {
      happy: (tl, { P }) => flop(tl, P, 0.42, 0.8),
      celebrate: (tl, { P }) => flop(tl, P, 0.62, 1.4),
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => flop(tl, P, t, 0.35, 0.4)),
      idle: (tl, { P }) => tl.to(P.wasabi, { keyframes: [{ scaleY: 1.15, scaleX: 0.9, duration: 0.15, ease: "power2.out" }, { scaleY: 1, scaleX: 1, duration: 0.4, ease: "elastic.out(1.2, 0.4)" }] }, 2.2),
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    pose: { look: [0, -0.6], parts: {} },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // tickle: wasabi wiggles, face scrunches, mouth builds an "ah… ah…"
      tl.to(P.wasabi, { rotation: 14, duration: 0.08, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.2, ease: "power2.in" }, 0.2);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 0.25);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.2, ease: "power2.out" }, 0.25).to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 0.25, ease: "power2.inOut" }, 0.5);
      tl.to(P.spin, { rotation: -9, duration: 0.5, ease: "power2.in" }, 0.25);
      tl.to(P.rig, { scaleY: 1.08, scaleX: 0.95, duration: 0.5, ease: "power2.in" }, 0.25);
      tl.to(P["left-arm"], { rotation: 40, duration: 0.5, ease: "power2.in" }, 0.25);
      tl.to(P["right-arm"], { rotation: -40, duration: 0.5, ease: "power2.in" }, 0.25);
      // ACHOO
      tl.to(P.spin, { rotation: 10, duration: 0.1, ease: "power4.out" }, 0.78).to(P.spin, { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.88);
      tl.to(P.rig, { ...sq(0.22), duration: 0.08, ease: "power4.out" }, 0.78).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.1, 0.4)" }, 0.86);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.06, ease: "power3.out" }, 0.78);
      tl.to(P["left-arm"], { rotation: 150, duration: 0.12, ease: "power3.out" }, 0.78).to(P["left-arm"], { rotation: 14, duration: 0.5, ease: "back.out(1.6)" }, 1.1);
      tl.to(P["right-arm"], { rotation: -150, duration: 0.12, ease: "power3.out" }, 0.78).to(P["right-arm"], { rotation: -14, duration: 0.5, ease: "back.out(1.6)" }, 1.1);
      // the salmon pops up, flips, lands
      tl.to(P.salmon, { y: -38, duration: 0.26, ease: "power2.out" }, 0.8).to(P.salmon, { y: 0, duration: 0.24, ease: "power2.in" }, 1.06);
      tl.to(P.salmon, { rotation: -22, duration: 0.18, ease: "power2.out" }, 0.8).to(P.salmon, { rotation: 8, duration: 0.2, ease: "sine.inOut" }, 0.98).to(P.salmon, { rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, 1.18);
      tl.to(P.salmon, { scaleY: 0.85, scaleX: 1.06, duration: 0.06, ease: "power2.out" }, 1.3).to(P.salmon, { scaleY: 1, scaleX: 1, duration: 0.35, ease: "elastic.out(1, 0.45)" }, 1.36);
      // rice grains spray forward and fall
      GRAINS.forEach((i) => {
        const el = P[`grain-${i}`];
        const a = (-0.8 + (i / (GRAINS.length - 1)) * 1.6) * 0.9; // a fan
        const t = 0.8 + (i % 3) * 0.02;
        tl.set(el, { x: 0, y: 0, rotation: 0, opacity: 1, scaleX: 0.8, scaleY: 0.8 }, t);
        tl.to(el, { x: Math.sin(a) * (70 + (i % 3) * 18), duration: 0.8, ease: "power2.out" }, t);
        tl.to(el, { y: -26 - (i % 4) * 6, duration: 0.26, ease: "power2.out" }, t).to(el, { y: 40, duration: 0.5, ease: "power2.in" }, t + 0.26);
        tl.to(el, { rotation: 200 * (i % 2 ? 1 : -1), scaleX: 1, scaleY: 1, duration: 0.76, ease: "power1.out" }, t);
        tl.to(el, { opacity: 0, duration: 0.2, ease: "power2.in" }, t + 0.6);
        tl.set(el, { x: 0, y: 0 }, t + 0.9);
      });
      // sniff, eyes back open, little embarrassed smile
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { scaleX: 0.7, scaleY: 0.7, opacity: 0, duration: 0.15, ease: "power2.in" }, 1.25);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 1.3);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.25, ease: "back.out(2)" }, 1.3).to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.25, ease: "back.out(2)" }, 1.7);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.25, ease: "back.out(2)" }, 1.3).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.inOut" }, 1.7);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [60, -60], extra: { dragged: { salmon: { rotation: 6 } }, scared: { salmon: { y: -8 }, wasabi: { scaleY: 1.2 } } } }),
};

export const sushiDefinition = {
  name: "sushi",
  label: "Sushi character",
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
  easing: { ...BASE_EASING, salmon: ["elastic.out(1, 0.5)", 1.4], wasabi: ["elastic.out(1.2, 0.4)", 1.3] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createSushi(container, options = {}) {
  const api = createCharacter(container, sushiDefinition, options);
  shadow("x", 72).flatten(api, 12);
  return api;
}

export default {
  name: "sushi",
  title: "Sushi",
  nickname: "Maki",
  category: "characters",
  tagline: "Polite, fussy, ticklish",
  create: createSushi,
  states: [...SUSHI_STATES, "signature"],
};
