/**
 * CRAB ("Pinch") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a wide round shell-body with a pale belly, eyes on two wobbly stalks, two big
 *           claws on bendy arms (the top pincer hinges open), three little legs a side.
 *   Palette (3 hues): shell #FF9A7A / #FF5A3C / #C9302A, belly #FFE0D2 / #FFC2AC,
 *           blush #FF9DB8 (+ ink, white; bubbles #BDEBFF)
 *   Light: top-left. Radial clay gradients, 35% gloss on the shell, soft ground shadow.
 *   Personality: cocky, snappy, secretly sweet. The pincers click whenever it talks and
 *           the eye stalks wobble after every move. It walks sideways, of course.
 *
 * Signature: claw clack. Throws both claws up and clacks the pincers in a rapid rhythm,
 * sparkling, then blows a stream of bubbles with a grin.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON, T } from "../../../src/rig/kit.js";

export const CRAB_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  shell: ["#FF9A7A", "#FF5A3C", "#C9302A"],
  belly: ["#FFF0E8", "#FFE0D2", "#FFC2AC"],
  bubble: "#BDEBFF",
  white: FX.white,
};
const EYE = { cx: [100, 140], cy: 98, rx: 13, ry: 15.5 };
const MOUTH = { cx: 120, cy: 164, s: 0.55 };
const FXPOS = {
  sparkles: [[34, 74, 10], [206, 66, 8]],
  tear: [90, 118],
  sweat: [178, 76],
  dots: [[170, 66, 4.5], [184, 50, 6.5], [200, 30, 9.5]],
  z: [172, 62],
  confetti: [120, 70],
};
const BUBBLES = Array.from({ length: 6 }, (_, i) => i);
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const ARM = "M76 160C66 154 58 146 54 136C52 130 58 126 62 130C66 138 72 144 82 150Z";
const CLAW_LOW = "M42 128C34 124 30 116 34 108C38 112 44 114 52 114C60 114 66 120 64 128C60 134 50 134 42 128Z";
const PINCER = "M36 108C32 98 38 88 50 88C60 88 66 96 64 104C58 100 50 100 44 104C42 106 40 108 36 108Z";
const LEGS = "M86 186C76 188 70 194 68 202M90 192C82 196 78 202 78 208M96 196C90 200 88 206 90 212";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-shell)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 80);
  const f = fx(FXPOS);
  const claw = (side) => {
    const M = side === "left" ? (d) => d : mirror;
    return `<g data-part="${side}-arm">
      <path d="${M(ARM)}" fill="url(#${u}-arm${side})"/>
      <path d="${M(CLAW_LOW)}" fill="url(#${u}-claw${side})"/>
      <g data-part="${side}-pincer"><path d="${M(PINCER)}" fill="url(#${u}-claw${side})"/></g>
      <ellipse cx="${side === "left" ? 44 : 196}" cy="118" rx="5" ry="3" fill="${C.white}" opacity="0.45"/>
    </g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-crab">
  <defs>
    ${clay(`${u}-shell`, 120, 160, 58, C.shell)}
    ${clay(`${u}-armleft`, 68, 142, 18, C.shell)}
    ${clay(`${u}-armright`, 172, 142, 18, C.shell)}
    ${clay(`${u}-clawleft`, 48, 110, 24, C.shell)}
    ${clay(`${u}-clawright`, 192, 110, 24, C.shell)}
    ${clay(`${u}-belly`, 120, 180, 34, C.belly)}
    ${clay(`${u}-stalk`, 120, 120, 20, C.shell)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><path d="${LEGS}" fill="none" stroke="${C.shell[2]}" stroke-width="7" stroke-linecap="round"/></g>
    <g data-part="right-leg"><path d="${mirror(LEGS)}" fill="none" stroke="${C.shell[2]}" stroke-width="7" stroke-linecap="round"/></g>
    <g data-part="head">
      <g data-part="left-stalk"><path d="M104 140C102 128 100 118 100 108" fill="none" stroke="${C.shell[1]}" stroke-width="8" stroke-linecap="round"/>${e.left}</g>
      <g data-part="right-stalk"><path d="M136 140C138 128 140 118 140 108" fill="none" stroke="${C.shell[1]}" stroke-width="8" stroke-linecap="round"/>${e.right}</g>
    </g>
    <g data-part="body">
      <path data-shape="body" d="M120 128C160 128 182 150 182 172C182 196 156 206 120 206C84 206 58 196 58 172C58 150 80 128 120 128Z" fill="url(#${u}-shell)"/>
      <path d="M120 168C142 168 156 178 156 190C156 200 140 204 120 204C100 204 84 200 84 190C84 178 98 168 120 168Z" fill="url(#${u}-belly)"/>
      <path data-shape="gloss" d="M70 162C72 150 82 140 96 136C101 135 103 140 99 142C88 146 80 154 78 164C77 170 69 168 70 162Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="88" cy="160" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="152" cy="160" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${m.markup}
      </g>
    </g>
    ${claw("left")}
    ${claw("right")}
  </g>
  </g>
  <g data-part="bubbles">${BUBBLES.map((i) => `<g data-part="bubble-${i}"><circle cx="120" cy="164" r="${4 + (i % 3) * 2}" fill="${C.bubble}" fill-opacity="0.75" stroke="#8FD8F5" stroke-width="1.2"/><circle cx="${118 - (i % 3)}" cy="${162 - (i % 3)}" r="1.4" fill="${C.white}"/></g>`).join("")}</g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 80).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 160],
  body: [120, 206],
  head: [120, 140],
  face: [120, 164],
  "left-stalk": [104, 140],
  "right-stalk": [136, 140],
  "left-cheek": [88, 160],
  "right-cheek": [152, 160],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [80, 156],
  "right-arm": [160, 156],
  "left-pincer": [62, 106], // hinge
  "right-pincer": [178, 106],
  "left-leg": [92, 186],
  "right-leg": [148, 186],
  bubbles: [120, 164],
  ...Object.fromEntries(BUBBLES.map((i) => [`bubble-${i}`, [120, 164]])),
  ...f0.origins,
};
export const CRAB_LIMITS = {
  "left-stalk": { rotation: [-30, 30] },
  "left-arm": { rotation: [-40, 70] },
  "right-arm": { rotation: [-70, 40] },
  "left-pincer": { rotation: [-40, 0] },
  "right-pincer": { rotation: [0, 40] },
  pupils: { x: [-4.6, 4.6], y: [-5.4, 5.4] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    "left-stalk": { rotation: 0, scaleY: 1 },
    "right-stalk": { rotation: 0, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    "left-pincer": { rotation: 0 },
    "right-pincer": { rotation: 0 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...Object.fromEntries(BUBBLES.map((i) => [`bubble-${i}`, { ...T, opacity: 0 }])),
    ...f0.rest,
  },
};
const clack = (tl, P, t, n, b = 0.1) => {
  for (let i = 0; i < n; i++) {
    tl.to(P["left-pincer"], { rotation: -34, duration: b / 2, ease: "power2.out" }, t + i * b).to(P["left-pincer"], { rotation: 0, duration: b / 2, ease: "power3.in" }, t + i * b + b / 2);
    tl.to(P["right-pincer"], { rotation: 34, duration: b / 2, ease: "power2.out" }, t + i * b).to(P["right-pincer"], { rotation: 0, duration: b / 2, ease: "power3.in" }, t + i * b + b / 2);
  }
};
function blow(tl, P, t0) {
  BUBBLES.forEach((i) => {
    const el = P[`bubble-${i}`], t = t0 + i * 0.12;
    tl.set(el, { x: 0, y: 0, opacity: 1, scaleX: 0.4, scaleY: 0.4 }, t);
    tl.to(el, { y: -70 - (i % 3) * 14, duration: 0.8, ease: "power1.out" }, t);
    tl.to(el, { x: (i % 2 ? 1 : -1) * (10 + i * 4), duration: 0.8, ease: "sine.inOut" }, t);
    tl.to(el, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(2)" }, t);
    tl.to(el, { opacity: 0, scaleX: 1.3, scaleY: 1.3, duration: 0.12, ease: "power2.out" }, t + 0.72);
    tl.set(el, { x: 0, y: 0 }, t + 0.85);
  });
}

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [22, -22],
    chin: { part: "right-arm", rotation: 40, x: -24, y: 8 },
    wave: { part: "right-arm", rotation: -40, swing: 24, x: 0, y: -2 },
    flops: [{ part: "left-stalk", amp: 6 }, { part: "right-stalk", amp: -6 }],
    hop: 24,
    jump: 40,
    legs: false,
    headShift: 6,
    pose: {
      sad: { "left-stalk": { rotation: -18, scaleY: 0.85 }, "right-stalk": { rotation: 18, scaleY: 0.85 }, "left-arm": { rotation: -24 }, "right-arm": { rotation: 24 } },
      sleep: { "left-stalk": { rotation: -24, scaleY: 0.8 }, "right-stalk": { rotation: 12, scaleY: 0.85 }, "left-arm": { rotation: -20 }, "right-arm": { rotation: 20 } },
      happy: { "left-pincer": { rotation: -20 }, "right-pincer": { rotation: 20 } },
    },
    extra: {
      idle: (tl, { P }) => clack(tl, P, 2.2, 2, 0.14),
      happy: (tl, { P }) => clack(tl, P, 0.1, 4, 0.2),
      celebrate: (tl, { P }) => clack(tl, P, 0.9, 6, 0.12),
      walk: (tl, { P }) => {
        // sideways scuttle: legs tick back and forth, body sways
        tl.to(P["left-leg"], { rotation: 14, duration: 0.1125, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
        tl.to(P["right-leg"], { rotation: -14, duration: 0.1125, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      },
      thinking: (tl, { P }) => tl.to(P["left-pincer"], { rotation: -16, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.6),
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    pose: { look: [0, -0.4], morph: { mouth: "grin" }, parts: { "left-arm": { rotation: 34 }, "right-arm": { rotation: -34 }, ...SPARKLES_ON } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { ...sq(0.12), duration: 0.12, ease: "power2.out" }, 0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(2)" }, 0.12);
      // the clack rhythm: tak-tak-tak, tak-tak, TAK
      clack(tl, P, 0.15, 3, 0.11);
      clack(tl, P, 0.6, 2, 0.11);
      clack(tl, P, 0.95, 1, 0.2);
      tl.to(P["left-arm"], { rotation: 50, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0.95);
      tl.to(P["right-arm"], { rotation: -50, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0.95);
      tl.to(P.spin, { rotation: 4, duration: 0.11, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.15);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { scaleX: 1.4, scaleY: 1.4, rotation: 90, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0.95);
      tl.set([P["sparkle-1"], P["sparkle-2"]], { rotation: 0 }, 1.35);
      // bubbles
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.2, ease: "back.out(2)" }, 1.25);
      blow(tl, P, 1.3);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 2.0);
      tl.to([P["left-stalk"], P["right-stalk"]], { rotation: (i) => (i ? 10 : -10), duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.3);
    },
  },

  ...reactions({ armsUp: [50, -50], armsOut: [24, -24], legs: false, extra: { scared: { "left-pincer": { rotation: -34 }, "right-pincer": { rotation: 34 }, "left-stalk": { scaleY: 1.15 }, "right-stalk": { scaleY: 1.15 } } } }),
};

export const crabDefinition = {
  name: "crab",
  label: "Crab character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.4,
  lookAnchor: "head",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 3, y: 2 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, "left-stalk": ["elastic.out(1, 0.4)", 1.4], "right-stalk": ["elastic.out(1, 0.4)", 1.5], "left-pincer": ["back.out(2)", 0.7], "right-pincer": ["back.out(2)", 0.7] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createCrab(container, options = {}) {
  const api = createCharacter(container, crabDefinition, options);
  shadow("x", 80).flatten(api, 12);
  return api;
}

export default {
  name: "crab",
  title: "Crab",
  nickname: "Pinch",
  category: "characters",
  tagline: "Cocky, snappy, secretly sweet",
  create: createCrab,
  states: [...CRAB_STATES, "signature"],
};
