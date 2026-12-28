/**
 * ROCKET ("Zoom") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a tall rounded rocket body, red nose cone, a glossy porthole window above the
 *           face, two red fins that are its feet, two little side boosters for arms, a
 *           flickering exhaust flame that appears when it gets excited.
 *   Palette (4 hues): hull #FFFFFF / #EEF2F6 / #C3CED8, red #FF8A8A / #FF4B4B / #C93232,
 *           glass #9BE3FF / #1CB0F6 / #0A7FBF, flame #FFF3B0 / #FFC800 / #FF7A2E (+ ink, blush)
 *   Light: top-left. Radial clay gradients, 35% gloss on hull and glass, soft ground shadow.
 *   Personality: eager, impatient, always ready to go. It bounces on its fins, the flame
 *           sputters when it is happy, and it can never stand completely still.
 *
 * Signature: blast off. A countdown shake, the flame roars, it launches straight up out of
 * the frame with a wobble, then drops back in and lands on its fins in a puff of smoke.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs } from "../../../src/rig/kit.js";

export const ROCKET_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  hull: ["#FFFFFF", "#EEF2F6", "#C3CED8"],
  red: ["#FF8A8A", "#FF4B4B", "#C93232"],
  glass: ["#9BE3FF", "#1CB0F6", "#0A7FBF"],
  flame: ["#FFF3B0", "#FFC800", "#FF7A2E"],
  white: FX.white,
};
const EYE = { cx: [103, 137], cy: 136, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 160, s: 0.5 };
const FXPOS = {
  sparkles: [[44, 66, 10], [196, 58, 8]],
  tear: [92, 154],
  sweat: [172, 68],
  dots: [[164, 60, 4.5], [178, 44, 6.5], [194, 24, 9.5]],
  z: [166, 56],
  confetti: [120, 60],
};
const SMOKE = puffs("smoke", 6, 120, 206, 12, "#D7DEE5");

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-hull)`, rim: "#C8D2DC" });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-rocket">
  <defs>
    ${clay(`${u}-hull`, 120, 130, 60, C.hull)}
    ${clay(`${u}-red`, 120, 56, 30, C.red)}
    ${clay(`${u}-finL`, 82, 184, 22, C.red)}
    ${clay(`${u}-finR`, 158, 184, 22, C.red)}
    ${clay(`${u}-glass`, 120, 92, 16, C.glass)}
    ${radial(`${u}-booster`, 74, 142, 20, [[0, C.hull[1]], [1, C.hull[2]]])}
    ${radial(`${u}-flame`, 120, 206, 26, [[0, C.flame[0]], [0.45, C.flame[1]], [1, C.flame[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="flame"><path d="M104 196C104 212 112 226 120 238C128 226 136 212 136 196Z" fill="url(#${u}-flame)"/><path d="M112 196C112 206 116 214 120 222C124 214 128 206 128 196Z" fill="${C.flame[0]}"/></g>
    <g data-part="left-leg"><path d="M86 160C70 168 62 186 64 208C64 212 68 214 72 212L94 198Z" fill="url(#${u}-finL)"/></g>
    <g data-part="right-leg"><path d="M154 160C170 168 178 186 176 208C176 212 172 214 168 212L146 198Z" fill="url(#${u}-finR)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 34C146 46 160 76 160 116V182C160 194 152 200 140 200H100C88 200 80 194 80 182V116C80 76 94 46 120 34Z" fill="url(#${u}-hull)"/>
      <path d="M120 34C136 41 148 54 154 70C134 64 106 64 86 70C92 54 104 41 120 34Z" fill="url(#${u}-red)"/>
      <rect x="80" y="186" width="80" height="12" rx="6" fill="${C.red[1]}"/>
      <rect x="110" y="200" width="20" height="8" rx="3" fill="${C.hull[2]}"/>
      <circle cx="120" cy="94" r="19" fill="${C.hull[2]}"/>
      <circle cx="120" cy="94" r="15" fill="url(#${u}-glass)"/>
      <path d="M110 90C111 84 115 81 120 80" fill="none" stroke="${C.white}" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
      <path data-shape="gloss" d="M88 150C87 124 90 104 98 88C101 83 106 86 104 91C97 106 95 126 96 150C96 156 88 156 88 150Z" fill="${C.white}" opacity="0.7"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="91" cy="152" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="149" cy="152" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="left-arm"><rect x="66" y="128" width="16" height="36" rx="8" fill="url(#${u}-booster)"/><rect x="66" y="128" width="16" height="9" rx="4.5" fill="${C.red[1]}"/></g>
    <g data-part="right-arm"><rect x="158" y="128" width="16" height="36" rx="8" fill="url(#${u}-booster)"/><rect x="158" y="128" width="16" height="9" rx="4.5" fill="${C.red[1]}"/></g>
  </g>
  </g>
  <g data-part="smoke-fx">${SMOKE.markup}</g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 66).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 130],
  body: [120, 200],
  head: [120, 180],
  face: [120, 145],
  flame: [120, 196], // grows downward from the nozzle
  "left-cheek": [91, 152],
  "right-cheek": [149, 152],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [76, 134],
  "right-arm": [164, 134],
  "left-leg": [90, 170],
  "right-leg": [150, 170],
  "smoke-fx": [120, 206],
  ...SMOKE.origins,
  ...f0.origins,
};

export const ROCKET_LIMITS = {
  head: { rotation: [-12, 12] },
  "left-arm": { rotation: [-20, 150] },
  "right-arm": { rotation: [-150, 70] },
  "left-leg": { rotation: [-18, 18] },
  "right-leg": { rotation: [-18, 18] },
  flame: { scaleY: [0, 1.6] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    flame: { scaleX: 0.3, scaleY: 0.02, opacity: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 8 },
    "right-arm": { x: 0, y: 0, rotation: -8 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...SMOKE.rest,
    ...f0.rest,
  },
};
const FLAME_ON = { flame: { scaleX: 1, scaleY: 0.7, opacity: 1 } };
/** Flame flicker: seamless over dur. */
const flicker = (tl, P, dur, base = 0.7, n = 8) => {
  const b = dur / n;
  for (let i = 0; i < n; i++) tl.to(P.flame, { scaleY: base * (i % 2 ? 0.8 : 1.2), scaleX: i % 2 ? 1.08 : 0.92, duration: b, ease: "sine.inOut" }, i * b);
  tl.to(P.flame, { scaleY: base, scaleX: 1, duration: 0.001 }, dur - 0.001);
};
function smokeBurst(tl, P, t0, power = 1) {
  SMOKE.ids.forEach((i) => {
    const el = P[`smoke-${i}`];
    const side = i % 2 ? 1 : -1;
    const t = t0 + Math.floor(i / 2) * 0.05;
    tl.set(el, { x: 0, y: 0, scaleX: 0.5, scaleY: 0.5, opacity: 0.95 }, t);
    tl.to(el, { x: side * (26 + i * 9) * power, y: -6 - (i % 3) * 5, scaleX: 1.5, scaleY: 1.3, duration: 0.6, ease: "power2.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, t + 0.4);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t + 0.7);
  });
}

const states = {
  ...standardStates({
    armsRest: [8, -8],
    armsUp: [120, -120],
    chin: { part: "right-arm", rotation: 62, x: -20, y: 2 },
    wave: { part: "right-arm", rotation: -132, swing: 28, x: 2, y: -4 },
    hop: 24,
    jump: 40,
    spin: false, // a rocket corkscrews in the signature instead
    legs: false,
    pose: {
      happy: FLAME_ON,
      celebrate: { flame: { scaleX: 1.1, scaleY: 1, opacity: 1 } },
      sad: { "left-leg": { rotation: 8 }, "right-leg": { rotation: -8 } },
      sleep: { "left-arm": { rotation: 2 }, "right-arm": { rotation: -2 } },
    },
    extra: {
      idle: (tl, { P }) => {
        // impatient fin taps
        [0.6, 0.85, 2.6, 2.85].forEach((t, i) => tl.to(P[i % 2 ? "right-leg" : "left-leg"], { rotation: i % 2 ? -8 : 8, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.out" }, t));
      },
      happy: (tl, { P }) => flicker(tl, P, 1, 0.7, 6),
      celebrate: (tl, { P }) => {
        flicker(tl, P, 2.4, 1, 12);
        smokeBurst(tl, P, 0.9, 0.8);
      },
      walk: (tl, { P, dir }) => {
        // hops from fin to fin
        tl.to(P.spin, { keyframes: [{ rotation: 6 * dir, duration: 0.45, ease: "sine.inOut" }, { rotation: -6 * dir, duration: 0.45, ease: "sine.inOut" }] }, 0);
        tl.to(P["left-leg"], { rotation: -10, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P["right-leg"], { rotation: 10, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.45);
      },
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    pose: { look: [0, -0.6], morph: { mouth: "grin" }, parts: { "left-arm": { rotation: 20 }, "right-arm": { rotation: -20 } } },
    loop(tl, { P }) {
      // countdown: squat and shake, flame sputters on
      tl.to(P.rig, { ...sq(0.12), duration: 0.5, ease: "power2.in" }, 0);
      tl.to(P.spin, { keyframes: Array.from({ length: 10 }, (_, k) => ({ x: k % 2 ? -2.5 : 2.5, duration: 0.05, ease: "sine.inOut" })).concat([{ x: 0, duration: 0.05 }]) }, 0.05);
      tl.to(P.flame, { opacity: 1, scaleX: 0.7, scaleY: 0.4, duration: 0.15, ease: "power2.out" }, 0.1).to(P.flame, { scaleY: 0.9, scaleX: 1, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.25);
      // lift-off: stretch, roar, up and out of frame with a corkscrew
      tl.to(P.rig, { scaleX: 0.9, scaleY: 1.14, duration: 0.15, ease: "power3.out" }, 0.62);
      tl.to(P.flame, { scaleY: 1.6, scaleX: 1.15, duration: 0.15, ease: "power3.out" }, 0.62);
      tl.to(P.rig, { y: -300, duration: 0.55, ease: "power3.in" }, 0.62);
      tl.to(P.spin, { keyframes: [{ rotation: 5, duration: 0.14, ease: "sine.inOut" }, { rotation: -5, duration: 0.14, ease: "sine.inOut" }, { rotation: 3, duration: 0.14, ease: "sine.inOut" }, { rotation: 0, duration: 0.13, ease: "sine.out" }] }, 0.62);
      smokeBurst(tl, P, 0.66, 1.2);
      // falls back in nose-up, flame braking, lands on its fins
      tl.set(P.flame, { scaleY: 0.5 }, 1.4);
      tl.to(P.rig, { y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: "power2.out" }, 1.4);
      tl.to(P.flame, { scaleY: 1.1, duration: 0.1, yoyo: true, repeat: 4, ease: "sine.inOut" }, 1.5);
      tl.to(P.rig, { ...sq(0.18), duration: 0.07, ease: "power2.out" }, 2.0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 2.07);
      tl.to(P.flame, { opacity: 0, scaleY: 0.02, scaleX: 0.3, duration: 0.2, ease: "power2.in" }, 2.0);
      smokeBurst(tl, P, 2.0, 1);
      tl.to([P["left-leg"], P["right-leg"]], { rotation: (i) => (i ? -12 : 12), duration: 0.08, yoyo: true, repeat: 1, ease: "power2.out" }, 2.0);
      tl.to(P["left-arm"], { rotation: 120, duration: 0.25, ease: "back.out(2)" }, 2.1);
      tl.to(P["right-arm"], { rotation: -120, duration: 0.25, ease: "back.out(2)" }, 2.1);
    },
  },

  ...reactions({ armsUp: [140, -140], armsOut: [55, -55], extra: { scared: { flame: { opacity: 1, scaleX: 0.8, scaleY: 0.5 } } } }),
};

export const rocketDefinition = {
  name: "rocket",
  label: "Rocket character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.4,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, flame: ["power2.out", 0.6] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createRocket(container, options = {}) {
  const api = createCharacter(container, rocketDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "rocket",
  title: "Rocket",
  nickname: "Zoom",
  category: "characters",
  tagline: "Eager, impatient, always ready to go",
  create: createRocket,
  states: [...ROCKET_STATES, "signature"],
};
