/**
 * TACO ("Salsa") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a golden half-moon corn shell standing on its curve, freckled with toasted
 *           spots, stuffed with a ruffle of lettuce, tomato chunks and cheese shreds.
 *           Stubby shell-coloured arms and two little feet.
 *   Palette (3 hues): shell #FFE08A / #FFC23D / #D9902A, lettuce #B5F07A / #7ED957 / #4CA83A,
 *           tomato #FF8A80 / #FF4B4B / #C93232 (+ cheese #FFB52E, ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the shell, soft ground shadow.
 *   Personality: loud, upbeat, a little extra. Always bouncing; the lettuce ruffles with
 *           every move and it can never handle its own spice.
 *
 * Signature: filling flip. Tosses its filling up in a full spin, catches it with a
 * squash, then has a spicy fit with steam puffing out of the top.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs } from "../../../src/rig/kit.js";

export const TACO_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  shell: ["#FFE08A", "#FFC23D", "#D9902A"],
  lettuce: ["#B5F07A", "#7ED957", "#4CA83A"],
  tomato: ["#FF8A80", "#FF4B4B", "#C93232"],
  cheese: "#FFB52E",
  white: FX.white,
};
const EYE = { cx: [102, 138], cy: 146, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 175, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 90, 10], [210, 80, 8]],
  tear: [94, 164],
  sweat: [178, 110],
  dots: [[172, 82, 4.5], [186, 64, 6.5], [202, 42, 9.5]],
  z: [176, 84],
  confetti: [120, 70],
};
const STEAM = puffs("steam", 6, 120, 100, 7, "#F2F6FA", 0.95);
const SPOTS = [[76, 136], [160, 132], [70, 162], [168, 158], [96, 190], [146, 188], [120, 128]];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-shell)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 74);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-taco">
  <defs>
    ${clay(`${u}-shell`, 120, 150, 70, C.shell)}
    ${clay(`${u}-armL`, 46, 154, 14, C.shell)}
    ${clay(`${u}-armR`, 194, 154, 14, C.shell)}
    ${clay(`${u}-lettuce`, 120, 104, 60, C.lettuce)}
    ${clay(`${u}-tomato`, 120, 100, 12, C.tomato)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.shell[1]], [1, C.shell[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="102" cy="205" rx="13" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="138" cy="205" rx="13" ry="8" fill="url(#${u}-foot)"/></g>

    <g data-part="filling">
      <path d="M50 122C46 112 54 104 62 108C62 96 76 92 82 100C86 88 102 88 106 98C112 86 128 86 134 98C140 88 156 90 158 102C166 94 180 100 178 110C188 108 194 118 190 124Z" fill="url(#${u}-lettuce)"/>
      <path d="M62 112C70 106 78 106 84 112M106 102C112 98 120 98 126 102M150 106C158 102 166 104 172 112" fill="none" stroke="${C.lettuce[2]}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      <circle cx="90" cy="106" r="10" fill="url(#${u}-tomato)"/><circle cx="87" cy="103" r="2.5" fill="${C.white}" opacity="0.5"/>
      <circle cx="146" cy="104" r="11" fill="url(#${u}-tomato)"/><circle cx="143" cy="100" r="2.5" fill="${C.white}" opacity="0.5"/>
      <circle cx="118" cy="98" r="8" fill="url(#${u}-tomato)"/>
      <path d="M70 116L78 104M102 112L108 96M128 112L134 98M160 116L166 104" stroke="${C.cheese}" stroke-width="4.5" stroke-linecap="round"/>
    </g>

    <g data-part="body">
      <path data-shape="body" d="M44 120H196C196 162 162 196 120 196C78 196 44 162 44 120Z" fill="url(#${u}-shell)"/>
      <path d="M44 120H196" stroke="${C.shell[0]}" stroke-width="5" stroke-linecap="round"/>
      ${SPOTS.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${3 + (i % 2)}" ry="2.4" fill="${C.shell[2]}" opacity="0.4"/>`).join("")}
      <path data-shape="gloss" d="M56 134C58 152 68 168 82 178C86 181 82 186 78 183C62 173 52 156 50 136C50 130 56 129 56 134Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="84" cy="164" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="156" cy="164" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="left-arm"><rect x="36" y="142" width="15" height="27" rx="7.5" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="189" y="142" width="15" height="27" rx="7.5" fill="url(#${u}-armR)"/></g>
  </g>
  </g>
  <g data-part="steam">${STEAM.markup}</g>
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
  spin: [120, 150],
  body: [120, 196],
  head: [120, 160],
  face: [120, 160],
  filling: [120, 118],
  "left-cheek": [84, 164],
  "right-cheek": [156, 164],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [46, 146],
  "right-arm": [194, 146],
  "left-leg": [102, 202],
  "right-leg": [138, 202],
  steam: [120, 100],
  ...STEAM.origins,
  ...f0.origins,
};
export const TACO_LIMITS = {
  filling: { rotation: [-15, 360], y: [-90, 6] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    filling: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...STEAM.rest,
    ...f0.rest,
  },
};
/** Lettuce ruffle: the filling jiggles after an impact. */
const ruffle = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.filling, { keyframes: [{ scaleY: 1 - 0.12 * a, scaleX: 1 + 0.05 * a, y: 3 * a, duration: 0.08 * k, ease: "power2.out" }, { scaleY: 1 + 0.06 * a, scaleX: 0.98, y: -3 * a, duration: 0.12 * k, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, y: 0, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);
const steamPuff = (tl, P, t0) =>
  STEAM.ids.forEach((i) => {
    const el = P[`steam-${i}`], t = t0 + i * 0.08;
    const side = i % 2 ? 1 : -1;
    tl.set(el, { x: side * (18 + (i % 3) * 16), y: 0, scaleX: 0.4, scaleY: 0.4, opacity: 0.95 }, t);
    tl.to(el, { y: -54 - (i % 3) * 10, x: side * (26 + (i % 3) * 20), duration: 0.6, ease: "power1.out" }, t);
    tl.to(el, { scaleX: 1.4, scaleY: 1.4, duration: 0.6, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.25, ease: "power2.in" }, t + 0.38);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t + 0.62);
  });

const states = {
  ...standardStates({
    armsRest: [14, -14],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 66, x: -18, y: 6 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -4 },
    flops: [],
    hop: 28,
    jump: 46,
    pose: {
      sad: { filling: { y: 5, scaleY: 0.92 } },
      sleep: { filling: { rotation: -4, y: 4 } },
      thinking: { filling: { rotation: 4 } },
      walk: (dir) => ({ filling: { rotation: -3 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => {
        ruffle(tl, P, 0.9, 0.35);
        ruffle(tl, P, 2.9, 0.35);
      },
      happy: (tl, { P }) => ruffle(tl, P, 0.66, 0.8, 0.66),
      celebrate: (tl, { P }) => ruffle(tl, P, 0.96, 1.2),
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => ruffle(tl, P, t, 0.4, 0.4)),
      sad: (tl, { P }) => tl.to(P.filling, { rotation: 3, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    pose: { look: [0, 0], morph: { mouth: "grin" }, parts: { "left-arm": { rotation: 40 }, "right-arm": { rotation: -40 } } },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // wind up
      tl.to(P.rig, { ...sq(0.14), duration: 0.22, ease: "power2.in" }, 0);
      tl.to(P.filling, { y: 4, duration: 0.22, ease: "power2.in" }, 0);
      // flip: the filling launches and turns a full circle; eyes follow it up and down
      tl.to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "back.out(2)" }, 0.22);
      tl.to(P["left-arm"], { rotation: 150, duration: 0.18, ease: "back.out(2)" }, 0.22).to(P["left-arm"], { rotation: 90, duration: 0.4, ease: "power2.inOut" }, 0.5);
      tl.to(P["right-arm"], { rotation: -150, duration: 0.18, ease: "back.out(2)" }, 0.22).to(P["right-arm"], { rotation: -90, duration: 0.4, ease: "power2.inOut" }, 0.5);
      tl.to(P.filling, { y: -92, duration: 0.36, ease: "power2.out" }, 0.24).to(P.filling, { y: 0, duration: 0.34, ease: "power2.in" }, 0.6);
      tl.to(P.filling, { rotation: 360, duration: 0.7, ease: "power1.inOut" }, 0.24).set(P.filling, { rotation: 0 }, 0.94);
      tl.to(look, { y: -1, duration: 0.3, ease: "power2.out" }, 0.24).to(look, { y: 0.2, duration: 0.34, ease: "power2.in" }, 0.6).to(look, { y: 0, duration: 0.3, ease: "power2.inOut" }, 1.0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.15, ease: "power2.out" }, 0.26);
      // catch
      tl.to(P.rig, { ...sq(0.16), duration: 0.07, ease: "power2.out" }, 0.94).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 1.01);
      ruffle(tl, P, 0.94, 1.4);
      tl.to(P["left-arm"], { rotation: 40, duration: 0.3, ease: "back.out(2)" }, 1.0);
      tl.to(P["right-arm"], { rotation: -40, duration: 0.3, ease: "back.out(2)" }, 1.0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 1.0);
      // spicy! cheeks flare, a sweat drop, steam out of the top, a hot little shiver
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.15, ease: "power2.out" }, 1.3).to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 2.0);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.6, scaleY: 1.6, duration: 0.18, ease: "back.out(2)" }, 1.3).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.inOut" }, 2.0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1.15, scaleX: 1.1, duration: 0.15, ease: "back.out(2)" }, 1.3).to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, scaleX: 1, duration: 0.25, ease: "power2.inOut" }, 2.0);
      tl.to(P.sweat, { opacity: 1, duration: 0.15, ease: "power2.out" }, 1.32).to(P.sweat, { y: 18, duration: 0.5, ease: "power1.in" }, 1.5).to(P.sweat, { opacity: 0, duration: 0.12 }, 1.9).set(P.sweat, { y: 0 }, 2.05);
      tl.to(P.spin, { rotation: 3, duration: 0.05, yoyo: true, repeat: 11, ease: "sine.inOut" }, 1.32);
      steamPuff(tl, P, 1.32);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { dragged: { filling: { rotation: 6, y: -4 } }, scared: { filling: { y: -10 } } } }),
};

export const tacoDefinition = {
  name: "taco",
  label: "Taco character",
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
  easing: { ...BASE_EASING, filling: ["elastic.out(1, 0.5)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createTaco(container, options = {}) {
  const api = createCharacter(container, tacoDefinition, options);
  shadow("x", 74).flatten(api, 12);
  return api;
}

export default {
  name: "taco",
  title: "Taco",
  nickname: "Salsa",
  category: "characters",
  tagline: "Loud, upbeat, a little extra",
  create: createTaco,
  states: [...TACO_STATES, "signature"],
};
