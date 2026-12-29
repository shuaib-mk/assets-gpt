/**
 * CLOUD ("Nimbus") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a fat cumulus of five overlapping puffs with a soft flat underside, floating
 *           above its shadow, two little puff hands. No legs: it drifts.
 *   Palette (3 hues): cloud #FFFFFF / #EAF4FF / #B9D3EE, rain #5CC8FF / #1CB0F6,
 *           rainbow #FF6B6B / #FFC800 / #58CC02 / #1CB0F6 (+ blush, ink)
 *   Light: top-left. Radial clay gradients shared across every puff, soft ground shadow.
 *   Personality: dreamy, moody, easily moved. Bobs on the breeze; when it is sad a
 *           little drizzle falls out of it.
 *
 * Signature: rain and rainbow. Wrings itself out into a quick shower, then puffs up
 * big while a rainbow arcs out behind it.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const CLOUD_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  cloud: ["#FFFFFF", "#EAF4FF", "#B9D3EE"],
  rain: ["#5CC8FF", "#1CB0F6"],
  rainbow: ["#FF6B6B", "#FFC800", "#58CC02", "#1CB0F6"],
  white: FX.white,
};
const EYE = { cx: [104, 136], cy: 124, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 152, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 70, 10], [210, 60, 8]],
  tear: [96, 142],
  sweat: [176, 86],
  dots: [[172, 68, 4.5], [186, 50, 6.5], [202, 28, 9.5]],
  z: [176, 70],
  confetti: [120, 60],
};
const PUFFS = [[120, 112, 50], [74, 140, 34], [166, 140, 34], [90, 100, 32], [152, 102, 30]];
const DROPS = [[84, 178], [104, 182], [124, 178], [144, 182], [164, 178], [114, 186]];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-cloud)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  const drop = ([x, y], i) => `<g data-part="drop-${i}"><path d="M${x} ${y - 7}C${x + 3} ${y - 2} ${x + 5} ${y + 1} ${x + 5} ${y + 3}C${x + 5} ${y + 6} ${x + 2.5} ${y + 8} ${x} ${y + 8}C${x - 2.5} ${y + 8} ${x - 5} ${y + 6} ${x - 5} ${y + 3}C${x - 5} ${y + 1} ${x - 3} ${y - 2} ${x} ${y - 7}Z" fill="url(#${u}-rain)"/></g>`;
  const arcs = C.rainbow.map((c, i) => { const r = 132 - i * 11, k = (0.5523 * r).toFixed(2); return `<path d="M${120 - r} 214C${120 - r} ${214 - k} ${120 - k} ${214 - r} 120 ${214 - r}C${120 + Number(k)} ${214 - r} ${120 + r} ${214 - k} ${120 + r} 214" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`; }).join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-cloud">
  <defs>
    ${clay(`${u}-cloud`, 120, 120, 72, C.cloud)}
    ${clay(`${u}-handL`, 36, 150, 14, C.cloud)}
    ${clay(`${u}-handR`, 204, 150, 14, C.cloud)}
    ${clay(`${u}-rain`, 120, 180, 40, [C.rain[0], C.rain[0], C.rain[1]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rainbow">${arcs}</g>
  <g data-part="rain">${DROPS.map(drop).join("")}</g>
  <g data-part="rig">
  <g data-part="float">
  <g data-part="spin">
    <g data-part="body">
      ${PUFFS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}-cloud)"/>`).join("")}
      <path data-shape="body" d="M74 174C50 174 40 160 40 146H200C200 160 190 174 166 174Z" fill="url(#${u}-cloud)"/>
      <path data-shape="gloss" d="M72 92C78 76 92 68 106 70C111 71 111 77 106 77C94 78 84 86 80 96C78 101 70 98 72 92Z" fill="${C.white}" opacity="0.9"/>
    </g>
    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="87" cy="144" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="153" cy="144" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    <g data-part="left-arm"><circle cx="36" cy="152" r="14" fill="url(#${u}-handL)"/></g>
    <g data-part="right-arm"><circle cx="204" cy="152" r="14" fill="url(#${u}-handR)"/></g>
  </g>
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
  ...shadow("x", 70).origins,
  lean: [120, 214],
  rig: [120, 176], // squash from the flat underside
  float: [120, 140],
  spin: [120, 130],
  body: [120, 174],
  head: [120, 140],
  face: [120, 136],
  "left-cheek": [87, 144],
  "right-cheek": [153, 144],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [50, 146],
  "right-arm": [190, 146],
  rainbow: [120, 214],
  rain: [120, 180],
  ...Object.fromEntries(DROPS.map((d, i) => [`drop-${i}`, d])),
  ...f0.origins,
};
export const CLOUD_LIMITS = {
  body: { scaleX: [0.85, 1.15], scaleY: [0.85, 1.15] },
  "left-arm": { rotation: [-40, 140] },
  "right-arm": { rotation: [-140, 40] },
  rainbow: { scale: [0.3, 1] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const DROP_REST = Object.fromEntries(DROPS.map((d, i) => [`drop-${i}`, { ...T, opacity: 0 }]));
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    float: { y: 0 },
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    rainbow: { scaleX: 0.3, scaleY: 0.3, opacity: 0 },
    ...DROP_REST,
    ...f0.rest,
  },
};
/** Drops fall from the underside to the ground and splash out. */
const rain = (tl, P, t0, dur, gap = 0.12, ids = DROPS.map((d, i) => i)) => {
  const fall = 0.32;
  for (let t = 0, k = 0; t + fall <= dur + 1e-6; t += gap, k++) {
    const el = P[`drop-${ids[k % ids.length]}`], tt = t0 + t;
    tl.set(el, { y: 0, opacity: 1, scaleX: 0.8, scaleY: 0.8 }, tt);
    tl.to(el, { y: 30, scaleX: 1, scaleY: 1.15, duration: fall * 0.8, ease: "power1.in" }, tt);
    tl.to(el, { scaleX: 1.6, scaleY: 0.3, opacity: 0, duration: fall * 0.2, ease: "power2.out" }, tt + fall * 0.8);
    tl.set(el, { y: 0, scaleX: 1, scaleY: 1 }, tt + fall + 0.001);
  }
};
const bob = (tl, P, dur, amp = 5) => tl.to(P.float, { y: -amp, duration: dur / 4, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [100, -100],
    chin: { part: "right-arm", rotation: 40, x: -42, y: 4 },
    wave: { part: "right-arm", rotation: -110, swing: 26, x: 0, y: -2 },
    flops: [],
    hop: 22,
    jump: 40,
    legs: false,
    headShift: 8,
    pose: {
      sad: { body: { scaleY: 0.95, scaleX: 1.03 }, "left-arm": { rotation: -24 }, "right-arm": { rotation: 24 } },
      sleep: { body: { scaleY: 0.93, scaleX: 1.05 }, "left-arm": { rotation: -16 }, "right-arm": { rotation: 16 } },
    },
    extra: {
      idle: (tl, { P }) => bob(tl, P, 4, 6),
      sad: (tl, { P }) => {
        bob(tl, P, 3, 3);
        rain(tl, P, 0.1, 2.8, 0.3, [1, 4, 2, 0, 3, 5]); // a sulky drizzle
      },
      sleep: (tl, { P }) => bob(tl, P, 3.6, 4),
      thinking: (tl, { P }) => bob(tl, P, 2.4, 4),
    },
  }),

  signature: {
    duration: 2.6,
    blink: false,
    pose: { look: [0, 0.2], morph: { mouth: "hmm" }, parts: { "left-arm": { rotation: -20 }, "right-arm": { rotation: 20 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // wring: the cloud twists and squeezes, eyes scrunch
      tl.to(P.body, { scaleX: 0.88, scaleY: 1.08, duration: 0.3, ease: "power2.in" }, 0);
      tl.to(P.spin, { rotation: -5, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.5, duration: 0.25, ease: "power2.in" }, 0);
      // shower
      rain(tl, P, 0.28, 0.9, 0.07);
      tl.to(P.body, { scaleX: 1.04, scaleY: 0.96, duration: 0.1, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.3);
      // puff up: rainbow arcs out behind, grin, sparkles
      tl.to(P.body, { scaleX: 1.12, scaleY: 1.12, duration: 0.16, ease: "back.out(2)" }, 1.22).to(P.body, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.1, 0.4)" }, 1.4);
      tl.to(P.rig, { y: -12, duration: 0.2, ease: "power2.out" }, 1.22).to(P.rig, { y: 0, duration: 0.5, ease: "sine.inOut" }, 1.6);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.12, ease: "power2.in" }, 1.22);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.22, ease: "back.out(2)" }, 1.26);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.24);
      tl.to(P["left-arm"], { rotation: 100, duration: 0.25, ease: "back.out(2)" }, 1.22).to(P["left-arm"], { rotation: -20, duration: 0.5, ease: "power2.inOut" }, 2.0);
      tl.to(P["right-arm"], { rotation: -100, duration: 0.25, ease: "back.out(2)" }, 1.22).to(P["right-arm"], { rotation: 20, duration: 0.5, ease: "power2.inOut" }, 2.0);
      tl.to(P.rainbow, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, 1.24).to(P.rainbow, { opacity: 0, scaleX: 1.04, scaleY: 1.04, duration: 0.35, ease: "power2.in" }, 2.1).set(P.rainbow, { scaleX: 0.3, scaleY: 0.3 }, 2.46);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.4).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.2);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.25, scaleY: 1.25, duration: 0.25, ease: "back.out(2)" }, 1.3).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.inOut" }, 2.1);
    },
  },

  ...reactions({ armsUp: [120, -120], armsOut: [50, -50], legs: false, extra: { dragged: { body: { scaleX: 1.08, scaleY: 0.94 } }, scared: { body: { scaleX: 0.94, scaleY: 1.06 } } } }),
};

export const cloudDefinition = {
  name: "cloud",
  label: "Cloud character",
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
  easing: { ...BASE_EASING, float: ["sine.inOut", 1.6], body: ["elastic.out(1, 0.5)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createCloud(container, options = {}) {
  const api = createCharacter(container, cloudDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "cloud",
  title: "Cloud",
  nickname: "Nimbus",
  category: "characters",
  tagline: "Dreamy, moody, easily moved",
  create: createCloud,
  states: [...CLOUD_STATES, "signature"],
};
