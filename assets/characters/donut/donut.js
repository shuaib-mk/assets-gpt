/**
 * DONUT ("Glaze") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a fat ring donut seen from slightly above, with a real see-through hole, a
 *           thick layer of drippy strawberry icing with an inner lip of dough around the
 *           hole, scattered rainbow sprinkles, stubby dough arms and two nub feet. The face
 *           sits on the front of the ring below the hole.
 *   Palette (3 hues): dough #FFE1B0 / #F0B46A / #C27C3A, icing #FFB3D6 / #FF6FAE / #D9478A,
 *           sprinkles from the FX palette (sky, gold, green, white) (+ ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the icing and dough, soft ground shadow.
 *   Personality: sunny, easy-going, always on a roll. The icing wobbles like jelly after
 *           every bounce and it shrugs off trouble with a grin.
 *
 * Signature: donut roll. Leans back, hops onto its edge and rolls away like a wheel with
 * sprinkles flying, skids, then rolls back home and lands with a jelly wobble.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, T, SPARKLES_ON } from "../../../src/rig/kit.js";

export const DONUT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  dough: ["#FFE1B0", "#F0B46A", "#C27C3A"],
  icing: ["#FFB3D6", "#FF6FAE", "#D9478A"],
  sprinkles: [FX.sky, FX.gold, FX.green, FX.white, FX.orange],
  cheek: "#D93A7E",
  white: FX.white,
};
const EYE = { cx: [101, 139], cy: 152, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 177, s: 0.5 };
const FXPOS = {
  sparkles: [[22, 72, 10], [218, 62, 8]],
  tear: [92, 170],
  sweat: [190, 90],
  dots: [[180, 74, 4.5], [194, 56, 6.5], [210, 34, 9.5]],
  z: [180, 80],
  confetti: [120, 70],
};
const r1 = (n) => Math.round(n * 10) / 10;

// dough ring: top face ellipse (120,130) rx 84 ry 54, side wall 20 deep; hole wound the other way
const HOLE = "M96 118C96 124.6 106.7 130 120 130C133.3 130 144 124.6 144 118C144 111.4 133.3 106 120 106C106.7 106 96 111.4 96 118Z";
const DOUGH = "M36 130C36 100.2 73.6 76 120 76C166.4 76 204 100.2 204 130V150C204 179.8 166.4 204 120 204C73.6 204 36 179.8 36 150Z" + HOLE;
const WALL = "M96 118C96 111.4 106.7 106 120 106C133.3 106 144 111.4 144 118C139 113.5 130.5 111.5 120 111.5C109.5 111.5 101 113.5 96 118Z";
// icing: top ellipse (120,130) rx 78 ry 48, drippy front edge on a lower ellipse ry 50
const yb = (x) => 130 + 50 * Math.sqrt(Math.max(0, 1 - ((x - 120) / 78) ** 2));
const NODES = [198, 186, 172, 158, 146, 132, 118, 104, 90, 76, 62, 50, 42];
const DRIPS = [14, 3, 18, 3, 9, 4, 6, 3, 15, 3, 20, 4];
const EDGE = NODES.slice(1).map((x, i) => {
  const x0 = NODES[i], y0 = yb(x0), y1 = yb(x), L = DRIPS[i] * 1.33;
  return "C" + r1(x0) + " " + r1(y0 + L) + " " + r1(x) + " " + r1(y1 + L) + " " + r1(x) + " " + r1(y1);
}).join("");
const ICING_HOLE = "M92 118C92 126.3 104.5 133 120 133C135.5 133 148 126.3 148 118C148 109.7 135.5 103 120 103C104.5 103 92 109.7 92 118Z";
const ICING = "M42 130C42 103.5 76.9 82 120 82C163.1 82 198 103.5 198 130" + EDGE + "Z" + ICING_HOLE;
const ICING_GLOSS = "M52 114C56 99 70 89 88 85C93 84 95 89 90 91C76 95 65 104 61 116C59 121 51 120 52 114Z";
const DOUGH_GLOSS = "M46 166C52 176 62 184 74 189C78 191 76 195 72 193C59 188 49 180 43 170C41 166 44 163 46 166Z";
const SPRINKLES = [[66, 108, 30], [82, 94, -40], [104, 89, 70], [138, 89, -20], [160, 95, 45], [178, 108, -60], [60, 128, 80], [184, 128, 10], [72, 146, -30], [170, 146, 60], [158, 110, -10], [80, 120, 15], [120, 95, 0], [58, 150, 50], [182, 152, -40]];
const seg = (x, y, deg, h = 4.5) => {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a) * h, dy = Math.sin(a) * h;
  return "M" + r1(x - dx) + " " + r1(y - dy) + "L" + r1(x + dx) + " " + r1(y + dy);
};
const FLY = Array.from({ length: 10 }, (_, i) => i);
const FLYPOS = [120, 96];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-icing)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 74);
  const f = fx(FXPOS);
  const sprinkles = SPRINKLES.map(([x, y, a], i) => '<path d="' + seg(x, y, a) + '" stroke="' + C.sprinkles[i % 5] + '" stroke-width="4.5" stroke-linecap="round"/>').join("");
  const fly = FLY.map((i) => '<g data-part="fly-' + i + '"><path d="' + seg(FLYPOS[0], FLYPOS[1], 0) + '" stroke="' + C.sprinkles[i % 5] + '" stroke-width="4.5" stroke-linecap="round"/></g>').join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-donut">
  <defs>
    ${clay(`${u}-dough`, 120, 140, 84, C.dough)}
    ${clay(`${u}-icing`, 120, 128, 78, C.icing)}
    ${clay(`${u}-armL`, 34, 146, 14, C.dough)}
    ${clay(`${u}-armR`, 206, 146, 14, C.dough)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.dough[1]], [1, C.dough[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="98" cy="206" rx="13" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="142" cy="206" rx="13" ry="8" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="${DOUGH}" fill="url(#${u}-dough)"/>
      <path d="${WALL}" fill="${C.dough[2]}"/>
      <path data-shape="gloss" d="${DOUGH_GLOSS}" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="icing">
      <path data-shape="icing" d="${ICING}" fill="url(#${u}-icing)"/>
      ${sprinkles}
      <path data-shape="icing-gloss" d="${ICING_GLOSS}" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="84" cy="173" rx="9" ry="5.5" fill="${C.cheek}"/></g>
        <g data-part="right-cheek"><ellipse cx="156" cy="173" rx="9" ry="5.5" fill="${C.cheek}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="left-arm"><rect x="27" y="134" width="15" height="27" rx="7.5" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="198" y="134" width="15" height="27" rx="7.5" fill="url(#${u}-armR)"/></g>
  </g>
  </g>
  <g data-part="fly">${fly}</g>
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
  body: [120, 204],
  icing: [120, 140],
  head: [120, 170],
  face: [120, 160],
  "left-cheek": [84, 173],
  "right-cheek": [156, 173],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [34.5, 138],
  "right-arm": [205.5, 138],
  "left-leg": [98, 203],
  "right-leg": [142, 203],
  fly: FLYPOS,
  ...Object.fromEntries(FLY.map((i) => [`fly-${i}`, FLYPOS])),
  ...f0.origins,
};
export const DONUT_LIMITS = {
  spin: { rotation: [-360, 360] },
  icing: { scale: [0.9, 1.1], rotation: [-6, 6] },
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
    icing: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...Object.fromEntries(FLY.map((i) => [`fly-${i}`, { ...T, scaleX: 0.3, scaleY: 0.3, opacity: 0 }])),
    ...f0.rest,
  },
};
/** Icing jelly: the icing squashes and wobbles after an impact. */
const jelly = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.icing, { keyframes: [{ scaleY: 1 - 0.08 * a, scaleX: 1 + 0.04 * a, y: 3 * a, duration: 0.08 * k, ease: "power2.out" }, { scaleY: 1 + 0.04 * a, scaleX: 0.985, y: -2 * a, duration: 0.12 * k, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, y: 0, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);
/** Sprinkles fly off the top on ballistic arcs (half of them per burst), finishing within 0.62s. */
const sprinkleBurst = (tl, P, t0, ox, dir, ids) =>
  ids.forEach((i, n) => {
    const el = P[`fly-${i}`], t = t0 + (n % 3) * 0.03;
    const dx = -dir * (24 + n * 13), up = -(30 + (n % 3) * 14);
    tl.set(el, { x: ox, y: 0, rotation: n * 40, scaleX: 1, scaleY: 1, opacity: 1 }, t);
    tl.to(el, { x: ox + dx, duration: 0.55, ease: "power1.out" }, t);
    tl.to(el, { y: up, duration: 0.24, ease: "power2.out" }, t).to(el, { y: up + 70, duration: 0.31, ease: "power2.in" }, t + 0.24);
    tl.to(el, { rotation: n * 40 + (n % 2 ? 1 : -1) * 300, duration: 0.55, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.15, ease: "power2.in" }, t + 0.4);
    tl.set(el, { ...T, scaleX: 0.3, scaleY: 0.3 }, t + 0.56);
  });

const states = {
  ...standardStates({
    armsRest: [14, -14],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 50, x: -40, y: 18 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -4 },
    flops: [],
    hop: 28,
    jump: 46,
    pose: {
      sad: { icing: { y: 3, scaleY: 0.96 } },
      sleep: { icing: { rotation: -3, y: 2 } },
      thinking: { icing: { rotation: 3 } },
      walk: (dir) => ({ icing: { rotation: -2 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => {
        jelly(tl, P, 0.9, 0.35);
        jelly(tl, P, 2.9, 0.35);
      },
      happy: (tl, { P }) => jelly(tl, P, 0.66, 0.9, 0.66),
      celebrate: (tl, { P }) => jelly(tl, P, 0.96, 1.3),
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => jelly(tl, P, t, 0.45, 0.4)),
      sad: (tl, { P }) => tl.to(P.icing, { rotation: -3, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    pose: { look: [0, 0], morph: { mouth: "grin" }, parts: { "left-arm": { rotation: 14 }, "right-arm": { rotation: -14 } } },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const arms = [P["left-arm"], P["right-arm"]], legs = [P["left-leg"], P["right-leg"]];
      const OUT = 36;
      // wind up: squash and rock back, arms tuck
      tl.to(P.rig, { ...sq(0.14), duration: 0.24, ease: "power2.in" }, 0);
      tl.to(P.spin, { rotation: -12, duration: 0.24, ease: "power2.out" }, 0);
      tl.to(P["left-arm"], { rotation: -10, duration: 0.2, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: 10, duration: 0.2, ease: "power2.out" }, 0);
      tl.to(look, { x: 0.9, y: 0, duration: 0.2, ease: "power2.out" }, 0);
      // roll away: hop onto the edge and turn a full wheel to the right
      tl.to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.16, ease: "back.out(2)" }, 0.24);
      tl.to(P.rig, { y: -18, duration: 0.16, ease: "power2.out" }, 0.24).to(P.rig, { y: -12, duration: 0.3, ease: "sine.inOut" }, 0.4).to(P.rig, { y: 0, duration: 0.16, ease: "power2.in" }, 0.7);
      tl.to(P.rig, { x: OUT, duration: 0.62, ease: "power2.inOut" }, 0.24);
      tl.to(P.spin, { rotation: 360, duration: 0.62, ease: "power2.inOut" }, 0.24).set(P.spin, { rotation: 0 }, 0.86);
      tl.to(legs, { y: -16, duration: 0.14, ease: "power2.out" }, 0.24).to(legs, { y: 0, duration: 0.16, ease: "back.out(2)" }, 0.78);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.15, ease: "power2.out" }, 0.26);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleX: 1.1, scaleY: 1.12, duration: 0.15, ease: "back.out(2)" }, 0.26);
      // skid: land squash, icing wobbles, sprinkles fly off
      tl.to(P.rig, { ...sq(0.12), duration: 0.07, ease: "power2.out" }, 0.86).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.26, ease: "back.out(3)" }, 0.93);
      jelly(tl, P, 0.86, 1.2, 0.8);
      sprinkleBurst(tl, P, 0.84, OUT, 1, [0, 1, 2, 3, 4]);
      tl.to(look, { x: -0.9, duration: 0.2, ease: "power2.inOut" }, 0.95);
      tl.to(P.spin, { rotation: 8, duration: 0.12, ease: "power2.out" }, 0.86).to(P.spin, { rotation: 0, duration: 0.14, ease: "power2.inOut" }, 0.98);
      // roll back home the other way
      tl.to(P.rig, { y: -16, duration: 0.14, ease: "power2.out" }, 1.12).to(P.rig, { y: -11, duration: 0.28, ease: "sine.inOut" }, 1.26).to(P.rig, { y: 0, duration: 0.16, ease: "power2.in" }, 1.54);
      tl.to(P.rig, { x: 0, duration: 0.58, ease: "power2.inOut" }, 1.12);
      tl.to(P.spin, { rotation: -360, duration: 0.58, ease: "power2.inOut" }, 1.12).set(P.spin, { rotation: 0 }, 1.7);
      tl.to(legs, { y: -16, duration: 0.12, ease: "power2.out" }, 1.12).to(legs, { y: 0, duration: 0.16, ease: "back.out(2)" }, 1.58);
      // land: squash, jelly settle, sprinkles again, happy grin
      tl.to(P.rig, { ...sq(0.16), duration: 0.07, ease: "power2.out" }, 1.7).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.77);
      jelly(tl, P, 1.7, 1.4, 0.9);
      sprinkleBurst(tl, P, 1.68, 0, -1, [5, 6, 7, 8, 9]);
      tl.to(arms[0], { rotation: 14, duration: 0.35, ease: "back.out(2)" }, 1.72);
      tl.to(arms[1], { rotation: -14, duration: 0.35, ease: "back.out(2)" }, 1.72);
      tl.to(look, { x: 0, y: 0, duration: 0.25, ease: "power2.inOut" }, 1.72);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 1.72);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleX: 1, scaleY: 1, duration: 0.25, ease: "power2.inOut" }, 1.72);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.2, ease: "back.out(2)" }, 1.75).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.25, ease: "power2.inOut" }, 2.1);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.75).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.15);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { dragged: { icing: { rotation: 4, y: -2 } }, scared: { icing: { y: -5 } } } }),
};

export const donutDefinition = {
  name: "donut",
  label: "Donut character",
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
  easing: { ...BASE_EASING, icing: ["elastic.out(1, 0.5)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createDonut(container, options = {}) {
  const api = createCharacter(container, donutDefinition, options);
  shadow("x", 74).flatten(api, 12);
  return api;
}

export default {
  name: "donut",
  title: "Donut",
  nickname: "Glaze",
  category: "characters",
  tagline: "Sunny, easy-going, always on a roll",
  create: createDonut,
  states: [...DONUT_STATES, "signature"],
};
