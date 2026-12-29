/**
 * CACTUS ("Prickles") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a tall rounded green column with soft ribs and little white spine ticks,
 *           two L-shaped branch arms, a pink flower on top, sitting in a terracotta pot
 *           with two stubby pot feet.
 *   Palette (3 hues): cactus #B5E878 / #6CC24A / #3E8E2E, pot #FFB08A / #E8784E / #B5532F,
 *           flower #FFC2DA / #FF7BAC / #E0457F (+ gold centre, ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the column, soft ground shadow.
 *   Personality: prickly outside, soft inside. Acts tough and gruff, then blushes. The
 *           flower nods along with every move and droops when it is sad.
 *
 * Signature: bloom. Squats down with the flower shut tight, springs up and the flower
 * bursts open in a puff of petals.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON } from "../../../src/rig/kit.js";

export const CACTUS_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  cactus: ["#B5E878", "#6CC24A", "#3E8E2E"],
  pot: ["#FFB08A", "#E8784E", "#B5532F"],
  flower: ["#FFC2DA", "#FF7BAC", "#E0457F"],
  white: FX.white,
};
const EYE = { cx: [104, 136], cy: 96, rx: 12, ry: 15 };
const MOUTH = { cx: 120, cy: 126, s: 0.5 };
const FXPOS = {
  sparkles: [[34, 60, 10], [206, 52, 8]],
  tear: [96, 114],
  sweat: [170, 60],
  dots: [[166, 46, 4.5], [180, 30, 6.5], [196, 10, 9.5]],
  z: [168, 40],
  confetti: [120, 30],
};
const PETALS = puffs("petal", 8, 120, 24, 6, C.flower[1]);
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const ARM = "M86 132H62C55 132 52 128 52 121V98";
/** One petal: an ellipse (rx 7.5, ry 11) centred 11 above the flower centre, turned by deg (exporters do not read SVG transforms). */
function petal(deg, cx = 120, cy = 24, rx = 7.5, ry = 11, off = 11) {
  const a = (deg * Math.PI) / 180, k = 0.5523;
  const P = (x, y) => { const X = x, Y = y - off; return `${(cx + X * Math.cos(a) - Y * Math.sin(a)).toFixed(2)} ${(cy + X * Math.sin(a) + Y * Math.cos(a)).toFixed(2)}`; };
  return `M${P(0, -ry)}C${P(rx * k, -ry)} ${P(rx, -ry * k)} ${P(rx, 0)}C${P(rx, ry * k)} ${P(rx * k, ry)} ${P(0, ry)}C${P(-rx * k, ry)} ${P(-rx, ry * k)} ${P(-rx, 0)}C${P(-rx, -ry * k)} ${P(-rx * k, -ry)} ${P(0, -ry)}Z`;
}
const SPINES = [[92, 60], [146, 66], [88, 150], [152, 146], [112, 150], [136, 40], [100, 38]];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-cactus)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  const tick = ([x, y]) => `<path d="M${x - 3.2} ${y + 2.6}L${x} ${y - 3}L${x + 3.2} ${y + 2.6}C${x + 1.6} ${y + 1.4} ${x - 1.6} ${y + 1.4} ${x - 3.2} ${y + 2.6}Z" fill="${C.white}" fill-opacity="0.9"/>`;
  const arm = (side) => {
    const d = side === "left" ? ARM : mirror(ARM);
    const tip = side === "left" ? [52, 98] : [188, 98];
    return `<g data-part="${side}-arm">
      <path d="${d}" fill="none" stroke="${C.cactus[2]}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="${C.cactus[1]}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${side === "left" ? "M80 128H63C59 128 57 125 57 121V100" : "M160 128H177C181 128 183 125 183 121V100"}" fill="none" stroke="${C.cactus[0]}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7"/>
      ${tick([tip[0], tip[1] + 6])}${tick([side === "left" ? 64 : 176, 132])}
    </g>`;
  };
  const petals = [0, 72, 144, 216, 288].map((a) => `<path d="${petal(a)}" fill="url(#${u}-petal)"/>`).join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-cactus">
  <defs>
    ${clay(`${u}-cactus`, 120, 100, 50, C.cactus)}
    ${clay(`${u}-pot`, 120, 180, 60, C.pot)}
    ${clay(`${u}-petal`, 120, 14, 14, C.flower)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.pot[1]], [1, C.pot[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="98" cy="207" rx="14" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="142" cy="207" rx="14" ry="8" fill="url(#${u}-foot)"/></g>

    <g data-part="head">
      ${arm("left")}
      ${arm("right")}
      <path data-shape="head" d="M120 26C150 26 160 48 160 78V168H80V78C80 48 90 26 120 26Z" fill="url(#${u}-cactus)"/>
      <path d="M100 36C96 70 96 130 98 166M140 36C144 70 144 130 142 166" fill="none" stroke="${C.cactus[2]}" stroke-width="2.2" stroke-linecap="round" opacity="0.3"/>
      <path data-shape="gloss" d="M88 80C88 60 94 44 106 36C111 33 114 38 110 41C100 48 96 62 96 80C96 86 88 86 88 80Z" fill="${C.white}" opacity="0.35"/>
      ${SPINES.map(tick).join("")}
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="91" cy="114" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="149" cy="114" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <g data-part="flower">${petals}<circle cx="120" cy="24" r="6" fill="${FX.gold}"/></g>
    </g>

    <g data-part="body">
      <path data-shape="body" d="M66 170H174L164 208C163 211 160 212 157 212H83C80 212 77 211 76 208Z" fill="url(#${u}-pot)"/>
      <rect x="58" y="158" width="124" height="20" rx="9" fill="url(#${u}-pot)"/>
      <path d="M66 162H170" stroke="${C.white}" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
      <path d="M86 192H154" stroke="${C.pot[2]}" stroke-width="2.5" stroke-linecap="round" opacity="0.35"/>
    </g>
  </g>
  </g>
  <g data-part="petals">${PETALS.markup}</g>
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
  body: [120, 212],
  head: [120, 166], // the column bends from the pot rim
  face: [120, 110],
  flower: [120, 30],
  "left-cheek": [91, 114],
  "right-cheek": [149, 114],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [86, 132],
  "right-arm": [154, 132],
  "left-leg": [98, 204],
  "right-leg": [142, 204],
  petals: [120, 24],
  ...PETALS.origins,
  ...f0.origins,
};
export const CACTUS_LIMITS = {
  head: { rotation: [-14, 14] },
  flower: { rotation: [-45, 45], scale: [0.4, 1.5] },
  "left-arm": { rotation: [-30, 60] },
  "right-arm": { rotation: [-60, 30] },
  pupils: { x: [-4.2, 4.2], y: [-5, 5] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    flower: { rotation: 0, scaleX: 1, scaleY: 1, y: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...PETALS.rest,
    ...f0.rest,
  },
};
const petalBurst = (tl, P, t0, power = 1) =>
  PETALS.ids.forEach((i) => {
    const el = P[`petal-${i}`];
    const a = (i / PETALS.ids.length) * Math.PI * 2 + 0.3;
    const d = (44 + (i % 3) * 12) * power;
    const t = t0 + (i % 3) * 0.03;
    tl.set(el, { x: 0, y: 0, scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 1 }, t);
    tl.to(el, { x: Math.cos(a) * d, duration: 0.9, ease: "power2.out" }, t);
    tl.to(el, { y: Math.sin(a) * d * 0.6 - 10, duration: 0.35, ease: "power2.out" }, t);
    tl.to(el, { y: Math.sin(a) * d * 0.6 + 26, duration: 0.6, ease: "sine.in" }, t + 0.35);
    tl.to(el, { scaleX: 1, scaleY: 0.7, rotation: (i % 2 ? 1 : -1) * 160, duration: 0.9, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, t + 0.65);
    tl.set(el, { x: 0, y: 0, rotation: 0, scaleX: 0.3, scaleY: 0.3 }, t + 0.98);
  });

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [34, -34],
    chin: { part: "right-arm", rotation: 50, x: -22, y: -6 },
    wave: { part: "right-arm", rotation: -26, swing: 22, x: 0, y: -2 },
    flops: [{ part: "flower", amp: 10 }],
    hop: 24,
    jump: 42,
    pose: {
      sad: { flower: { rotation: 38, y: 6, scaleX: 0.85, scaleY: 0.85 }, "left-arm": { rotation: -22 }, "right-arm": { rotation: 22 } },
      sleep: { flower: { rotation: -30, y: 4, scaleX: 0.8, scaleY: 0.8 }, "left-arm": { rotation: -16 }, "right-arm": { rotation: 16 } },
      thinking: { flower: { rotation: 14 } },
      happy: { flower: { scaleX: 1.12, scaleY: 1.12 } },
      walk: (dir) => ({ flower: { rotation: -8 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.head, { rotation: 2, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => tl.to(P.flower, { rotation: 72, duration: 0.5, ease: "back.out(1.6)" }, 0.3).set(P.flower, { rotation: 0 }, 0.8),
      celebrate: (tl, { P }) => petalBurst(tl, P, 0.9, 0.9),
      sad: (tl, { P }) => tl.to(P.flower, { rotation: 44, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0, -0.3], morph: { mouth: "hmm" }, parts: { "left-arm": { rotation: -10 }, "right-arm": { rotation: 10 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // gather: squat into the pot, the flower clenches shut, eyes squeeze
      tl.to(P.head, { scaleY: 0.86, scaleX: 1.08, duration: 0.34, ease: "power2.in" }, 0);
      tl.to(P.flower, { scaleX: 0.45, scaleY: 0.45, y: 10, duration: 0.34, ease: "power2.in" }, 0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.55, duration: 0.3, ease: "power2.in" }, 0);
      tl.to(P["left-arm"], { rotation: -22, duration: 0.3, ease: "power2.in" }, 0);
      tl.to(P["right-arm"], { rotation: 22, duration: 0.3, ease: "power2.in" }, 0);
      // bloom: the column springs tall, arms fling up, the flower bursts open and twirls
      tl.to(P.head, { scaleY: 1.12, scaleX: 0.94, duration: 0.14, ease: "power3.out" }, 0.36).to(P.head, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1.1, 0.4)" }, 0.5);
      tl.to(P.flower, { scaleX: 1.5, scaleY: 1.5, y: -6, duration: 0.18, ease: "back.out(3)" }, 0.36).to(P.flower, { scaleX: 1, scaleY: 1, y: 0, duration: 0.6, ease: "elastic.out(1.1, 0.4)" }, 0.9);
      tl.to(P.flower, { rotation: 144, duration: 0.7, ease: "power2.out" }, 0.36).set(P.flower, { rotation: 0 }, 1.06);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, duration: 0.25, ease: "back.out(2)" }, 0.36);
      tl.to(P["left-arm"], { rotation: 44, duration: 0.2, ease: "back.out(2)" }, 0.36).to(P["left-arm"], { rotation: -10, duration: 0.5, ease: "power2.inOut" }, 1.3);
      tl.to(P["right-arm"], { rotation: -44, duration: 0.2, ease: "back.out(2)" }, 0.36).to(P["right-arm"], { rotation: 10, duration: 0.5, ease: "power2.inOut" }, 1.3);
      tl.to(P.rig, { y: -16, duration: 0.18, ease: "power2.out" }, 0.36).to(P.rig, { y: 0, duration: 0.18, ease: "power2.in" }, 0.54);
      tl.to(P.rig, { ...sq(0.1), duration: 0.07, ease: "power2.out" }, 0.72).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 0.79);
      petalBurst(tl, P, 0.4);
      // proud little blush and grin
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 0.5);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.15, ease: "power2.in" }, 0.9);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 0.95);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.25, ease: "back.out(2)" }, 0.95);
      tl.to(P.head, { rotation: 5, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.1);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 0.95).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 1.85);
    },
  },

  ...reactions({ armsUp: [50, -50], armsOut: [24, -24], extra: { dragged: { flower: { rotation: 20 } }, scared: { flower: { scaleX: 0.6, scaleY: 0.6 }, head: { scaleY: 1.06 } } } }),
};

export const cactusDefinition = {
  name: "cactus",
  label: "Cactus character",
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
  easing: { ...BASE_EASING, flower: ["elastic.out(1.2, 0.4)", 1.5] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createCactus(container, options = {}) {
  const api = createCharacter(container, cactusDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "cactus",
  title: "Cactus",
  nickname: "Prickles",
  category: "characters",
  tagline: "Prickly outside, soft inside",
  create: createCactus,
  states: [...CACTUS_STATES, "signature"],
};
