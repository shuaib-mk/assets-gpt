/**
 * MOON ("Luna") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a plump crescent (one closed cubic path, rounded horns) with a few soft
 *           craters, face on the thick inner curve, a floppy nightcap with a pom-pom
 *           on its back, two little round hands. No legs: it floats.
 *   Palette (3 hues): moon #FFF7C7 / #FFE27A / #F2B84B, nightcap #9DB7FF / #5B7CFA / #3B4CC0,
 *           star #FFF3A0 / #FFC800 / #FF9600 (+ cuff white, blush, ink)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the crescent,
 *           soft ground shadow.
 *   Personality: dreamy, soft-spoken night owl. Drifts on a slow bob, hums to itself,
 *           and is happiest when everyone else is asleep.
 *
 * Signature: star toss. Tosses a little star up, it twinkles and bursts into tiny stars,
 * the moon catches one and tucks it into its cap.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, star, star5, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const MOON_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  moon: ["#FFF7C7", "#FFE27A", "#F2B84B"],
  cap: ["#9DB7FF", "#5B7CFA", "#3B4CC0"],
  cuff: ["#FFFFFF", "#EEF1FF", "#C5CDF0"],
  star: ["#FFF3A0", "#FFC800", "#FF9600"],
  white: FX.white,
};
const EYE = { cx: [80, 108], cy: 114, rx: 12, ry: 14.5 };
const MOUTH = { cx: 94, cy: 142, s: 0.45 };
const FXPOS = {
  sparkles: [[22, 64, 10], [214, 40, 8]],
  tear: [72, 132],
  sweat: [136, 74],
  dots: [[150, 70, 4.5], [166, 50, 6.5], [184, 26, 9.5]],
  z: [160, 62],
  confetti: [110, 30],
};

// ---------------------------------------------------------------- geometry (pre-computed, no SVG transforms or arcs)
const O = [120, 118, 80]; // outer circle of the crescent
const I = [186, 92, 60]; // the circle cut out of it
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const f = (n) => Number(n.toFixed(2));
const pt = ([cx, cy], r, a) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))];
const xy = (p) => `${f(p[0])} ${f(p[1])}`;
/** Circle arc as cubic segments (no leading M), from a0 to a1 degrees, any direction. */
function arc([cx, cy], r, a0, a1) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90));
  const s = (a1 - a0) / n, k = (4 / 3) * Math.tan(rad(s) / 4);
  let d = "";
  for (let i = 0; i < n; i++) {
    const b0 = rad(a0 + s * i), b1 = rad(a0 + s * (i + 1));
    const p0 = [cx + r * Math.cos(b0), cy + r * Math.sin(b0)], p3 = [cx + r * Math.cos(b1), cy + r * Math.sin(b1)];
    d += `C${xy([p0[0] - k * r * Math.sin(b0), p0[1] + k * r * Math.cos(b0)])} ${xy([p3[0] + k * r * Math.sin(b1), p3[1] - k * r * Math.cos(b1)])} ${xy(p3)}`;
  }
  return d;
}
/** Unit travel direction along a circle at angle a when the angle runs with sign s. */
const tan = (a, s) => [-Math.sin(rad(a)) * s, Math.cos(rad(a)) * s];
/** Rounded join from A (travelling dA) to B (arriving along dB). */
const join = (A, dA, B, dB, k) => {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]) * k;
  return `C${xy([A[0] + dA[0] * L, A[1] + dA[1] * L])} ${xy([B[0] - dB[0] * L, B[1] - dB[1] * L])} ${xy(B)}`;
};
/** Curved band between radii rO and rI from a0 to a1 with round ends (gloss, cuff). */
function band(c, rO, rI, a0, a1) {
  const s = Math.sign(a1 - a0);
  return `M${xy(pt(c, rO, a0))}${arc(c, rO, a0, a1)}${join(pt(c, rO, a1), tan(a1, s), pt(c, rI, a1), tan(a1, -s), 0.67)}${arc(c, rI, a1, a0)}${join(pt(c, rI, a0), tan(a0, -s), pt(c, rO, a0), tan(a0, s), 0.67)}Z`;
}
/** The crescent: outer arc round the back, rounded horn, inner arc, rounded horn. One closed cubic path. */
function crescent(trimO = 9, trimI = 13, k = 0.9) {
  const [x1, y1, R] = O, [x2, y2, r] = I;
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
  const a = (R * R - r * r + d * d) / (2 * d), h = Math.sqrt(R * R - a * a);
  const mx = x1 + (a * dx) / d, my = y1 + (a * dy) / d;
  const tipUp = [mx + (h * dy) / d, my - (h * dx) / d], tipLow = [mx - (h * dy) / d, my + (h * dx) / d];
  const ang = (c, p) => deg(Math.atan2(p[1] - c[1], p[0] - c[0]));
  const oU = ang(O, tipUp), oL = ang(O, tipLow) - 360; // outer runs backwards round the left
  let iL = ang(I, tipLow), iU = ang(I, tipUp);
  if (iU < iL) iU += 360; // inner runs forwards round the left
  const a0 = oU - trimO, a1 = oL + trimO, b0 = iL + trimI, b1 = iU - trimI;
  return `M${xy(pt(O, R, a0))}${arc(O, R, a0, a1)}${join(pt(O, R, a1), tan(a1, -1), pt(I, r, b0), tan(b0, 1), k)}${arc(I, r, b0, b1)}${join(pt(I, r, b1), tan(b1, 1), pt(O, R, a0), tan(a0, -1), k)}Z`;
}
const CRESCENT = crescent();
const GLOSS = band(O, 71, 63, 196, 158);
const CUFF = band(O, 91, 75, -150, -90);
const CAP_BL = pt(O, 84, -146), CAP_BR = pt(O, 84, -94);
const CAP = `M${xy(CAP_BL)}C38 48 40 18 52 4C58 -3 68 -2 72 5C86 22 104 26 ${xy(CAP_BR)}${arc(O, 84, -94, -146)}Z`;
const CAP_TIP = "M60 2C48 -8 30 2 25 20C24 27 31 29 34 24C38 14 46 10 58 14Z";
const POM = [28, 24, 9];
const CRATERS = [[58, 92, 6.5], [128, 176, 8], [98, 178, 5], [160, 160, 5.5], [44, 140, 4.5]];
const STAR = [154, 108]; // sits on the raised right hand
const APEX = [154, 8]; // top of the toss
const TWINKLES = [0, 1, 2, 3, 4, 5];
const TUCK = [80, 44]; // the cuff, where the caught star goes

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-moon)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 64);
  const fxm = fx(FXPOS);
  const crater = ([x, y, r], i) =>
    `${radial(`${u}-crater${i}`, x - r * 0.35, y - r * 0.4, r * 1.5, [[0, C.moon[2]], [0.55, C.moon[2]], [1, C.moon[1]]])}`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-moon">
  <defs>
    ${clay(`${u}-moon`, 100, 118, 84, C.moon)}
    ${clay(`${u}-cap`, 70, 34, 52, C.cap)}
    ${clay(`${u}-tip`, 40, 14, 22, C.cap)}
    ${clay(`${u}-cuff`, 84, 48, 46, C.cuff)}
    ${clay(`${u}-pom`, POM[0], POM[1], POM[2], C.cuff)}
    ${clay(`${u}-handL`, 42, 154, 13, C.moon)}
    ${clay(`${u}-handR`, 152, 140, 13, C.moon)}
    ${clay(`${u}-star`, STAR[0], STAR[1], 13, C.star)}
    ${clay(`${u}-catch`, APEX[0], APEX[1], 9, C.star)}
    ${CRATERS.map(crater).join("")}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="float">
  <g data-part="spin">
    <g data-part="head">
      <g data-part="body">
        <path data-shape="body" d="${CRESCENT}" fill="url(#${u}-moon)"/>
        ${CRATERS.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}-crater${i})"/><path d="M${f(x - r * 0.7)} ${f(y + r * 0.75)}C${f(x - r * 0.2)} ${f(y + r * 1.15)} ${f(x + r * 0.75)} ${f(y + r * 0.8)} ${f(x + r * 0.95)} ${f(y + r * 0.1)}" fill="none" stroke="${C.moon[0]}" stroke-width="1.8" stroke-linecap="round"/>`).join("")}
        <path data-shape="gloss" d="${GLOSS}" fill="${C.white}" opacity="0.35"/>
      </g>
      <g data-part="cap">
        <g data-part="cap-tip">
          <path d="${CAP_TIP}" fill="url(#${u}-tip)"/>
          <circle cx="${POM[0]}" cy="${POM[1]}" r="${POM[2]}" fill="url(#${u}-pom)"/>
        </g>
        <path d="${CAP}" fill="url(#${u}-cap)"/>
        <path d="M50 52C48 36 52 20 60 10" fill="none" stroke="${C.white}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
        <path d="${CUFF}" fill="url(#${u}-cuff)"/>
      </g>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="66" cy="134" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="121" cy="132" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <g data-part="left-arm"><circle cx="42" cy="154" r="13" fill="url(#${u}-handL)"/></g>
      <g data-part="right-arm"><circle cx="152" cy="140" r="13" fill="url(#${u}-handR)"/></g>
    </g>
  </g>
  </g>
  </g>
  <g data-part="star"><path d="${star5(STAR[0], STAR[1], 13, 6.6)}" fill="url(#${u}-star)" stroke="${C.star[2]}" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="${STAR[0] - 3}" cy="${STAR[1] - 3}" rx="2.6" ry="1.8" fill="${C.white}" opacity="0.8"/></g>
  <g data-part="twinkles">${TWINKLES.map((i) => `<g data-part="twinkle-${i}"><path d="${star(APEX[0], APEX[1], 10 - (i % 3) * 1.5)}" fill="${i % 2 ? C.star[0] : C.star[1]}"/></g>`).join("")}</g>
  <g data-part="catch"><path d="${star5(APEX[0], APEX[1], 9, 4.6)}" fill="url(#${u}-catch)" stroke="${C.star[2]}" stroke-width="1.2" stroke-linejoin="round"/></g>
  ${fxm.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 64).origins,
  lean: [120, 214],
  rig: [120, 198], // squash from the bottom of the curve
  float: [120, 118],
  spin: [112, 118],
  head: [108, 124], // the whole crescent rocks about its middle
  body: [112, 198],
  cap: [80, 46],
  "cap-tip": [58, 6],
  face: [94, 126],
  "left-cheek": [66, 134],
  "right-cheek": [121, 132],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [54, 146],
  "right-arm": [140, 132],
  star: STAR,
  twinkles: APEX,
  ...Object.fromEntries(TWINKLES.map((i) => [`twinkle-${i}`, APEX])),
  catch: APEX,
  ...f0.origins,
};
export const MOON_LIMITS = {
  head: { rotation: [-16, 16] },
  body: { scaleX: [0.85, 1.15], scaleY: [0.85, 1.15] },
  cap: { rotation: [-20, 20], scale: [0.8, 1.2] },
  "cap-tip": { rotation: [-30, 30] },
  "left-arm": { rotation: [-40, 140] },
  "right-arm": { rotation: [-150, 40] },
  pupils: { x: [-4.2, 4.2], y: [-5, 5] },
};
const HIDDEN = { ...T, opacity: 0, scaleX: 0.3, scaleY: 0.3 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    float: { y: 0 },
    body: { scaleX: 1, scaleY: 1 },
    cap: { rotation: 0, scaleX: 1, scaleY: 1 },
    "cap-tip": { rotation: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    star: { ...HIDDEN },
    ...Object.fromEntries(TWINKLES.map((i) => [`twinkle-${i}`, { ...HIDDEN }])),
    catch: { ...HIDDEN },
    ...f0.rest,
  },
};
const bob = (tl, P, dur, amp = 5) => tl.to(P.float, { y: -amp, duration: dur / 4, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
/** Tiny 4-point stars burst from the top of the toss and drift down as they fade. */
const twinkleBurst = (tl, P, t0) =>
  TWINKLES.forEach((i) => {
    const el = P[`twinkle-${i}`];
    const a = -Math.PI / 2 + ((i - 2.5) / 2.5) * 1.5;
    const dist = 46 + (i % 3) * 12;
    const t = t0 + (i % 2) * 0.03;
    tl.set(el, { x: 0, y: 0, scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 1 }, t);
    tl.to(el, { x: Math.cos(a) * dist, duration: 0.7, ease: "power2.out" }, t);
    tl.to(el, { y: Math.sin(a) * dist, duration: 0.3, ease: "power2.out" }, t).to(el, { y: Math.sin(a) * dist + 22, duration: 0.4, ease: "sine.in" }, t + 0.3);
    tl.to(el, { scaleX: 1.1, scaleY: 1.1, duration: 0.2, ease: "back.out(3)" }, t).to(el, { scaleX: 0.5, scaleY: 0.5, duration: 0.45, ease: "power1.in" }, t + 0.25);
    tl.to(el, { rotation: 90, duration: 0.7, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.25, ease: "power2.in" }, t + 0.45);
    tl.set(el, { ...HIDDEN }, t + 0.72);
  });

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [100, -100],
    chin: { part: "right-arm", rotation: 30, x: -28, y: 16 },
    wave: { part: "right-arm", rotation: -110, swing: 26, x: 0, y: -2 },
    flops: [{ part: "cap-tip", amp: 8 }],
    hop: 22,
    jump: 40,
    legs: false,
    headShift: 4,
    pose: {
      sad: { body: { scaleY: 0.96, scaleX: 1.03 }, "cap-tip": { rotation: -12 }, "left-arm": { rotation: -20 }, "right-arm": { rotation: 20 } },
      sleep: { body: { scaleY: 0.95, scaleX: 1.04 }, cap: { rotation: -6 }, "cap-tip": { rotation: -10 }, "left-arm": { rotation: -14 }, "right-arm": { rotation: 14 } },
      thinking: { "cap-tip": { rotation: 6 } },
    },
    extra: {
      idle: (tl, { P }) => bob(tl, P, 4, 6),
      sad: (tl, { P }) => bob(tl, P, 3, 3),
      sleep: (tl, { P }) => {
        bob(tl, P, 3.6, 4);
        tl.to(P.cap, { rotation: -9, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      },
      thinking: (tl, { P }) => bob(tl, P, 3, 4),
    },
  }),

  signature: {
    duration: 2.6,
    blink: false,
    pose: { look: [0.3, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const L = P["left-arm"], R = P["right-arm"];
      const eyesOpen = [P["left-eye-open"], P["right-eye-open"]], eyesHappy = [P["left-eye-happy"], P["right-eye-happy"]];
      const ck = [P["left-cheek"], P["right-cheek"]];
      // wind-up: a little star pops into the right hand, the moon dips and crouches
      tl.to(P.star, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2.5)" }, 0);
      tl.to(R, { rotation: -55, duration: 0.18, ease: "back.out(2)" }, 0).to(R, { rotation: -30, duration: 0.17, ease: "power2.in" }, 0.18);
      tl.to(P.star, { y: 10, duration: 0.17, ease: "power2.in" }, 0.18);
      tl.to(P.body, { ...sq(0.1), duration: 0.3, ease: "power2.in" }, 0.05);
      tl.to(P.rig, { y: 5, duration: 0.3, ease: "power2.in" }, 0.05);
      // toss: stretch up, the arm flings, the star spins up and the eyes follow it
      tl.to(P.body, { ...sq(-0.08), duration: 0.12, ease: "power2.out" }, 0.35).to(P.body, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 0.47);
      tl.to(P.rig, { y: -8, duration: 0.2, ease: "power2.out" }, 0.35).to(P.rig, { y: 0, duration: 0.4, ease: "sine.inOut" }, 0.6);
      tl.to(R, { rotation: -80, duration: 0.15, ease: "back.out(2)" }, 0.35);
      tl.to(P.star, { y: APEX[1] - STAR[1], duration: 0.5, ease: "power2.out" }, 0.35);
      tl.to(P.star, { rotation: 144, duration: 0.5, ease: "power1.out" }, 0.35);
      tl.to(P.head, { rotation: -6, duration: 0.35, ease: "power2.out" }, 0.35).to(P.head, { rotation: 0, duration: 0.5, ease: "power2.inOut" }, 1.15);
      tl.to(look, { x: 0.7, y: -1, duration: 0.3, ease: "power2.out" }, 0.35);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.2, ease: "back.out(2)" }, 0.4);
      // twinkle at the top, then burst into tiny stars
      tl.to(P.star, { keyframes: [{ scaleX: 1.35, scaleY: 1.35, duration: 0.08, ease: "power2.out" }, { scaleX: 0.9, scaleY: 0.9, duration: 0.07, ease: "sine.inOut" }, { scaleX: 1.45, scaleY: 1.45, duration: 0.07, ease: "power2.out" }] }, 0.85);
      tl.to(P.star, { scaleX: 1.9, scaleY: 1.9, opacity: 0, duration: 0.1, ease: "power2.out" }, 1.07).set(P.star, { ...HIDDEN }, 1.2);
      tl.to(eyesOpen, { scaleX: 1.15, scaleY: 1.15, duration: 0.15, ease: "back.out(2)" }, 1.05);
      twinkleBurst(tl, P, 1.07);
      // one star falls back: watch it, catch it with a squash
      tl.set(P.catch, { x: 0, y: 0, rotation: 0, opacity: 1, scaleX: 0.5, scaleY: 0.5 }, 1.1);
      tl.to(P.catch, { scaleX: 1, scaleY: 1, duration: 0.15, ease: "back.out(2)" }, 1.1);
      tl.to(P.catch, { y: STAR[1] - APEX[1], duration: 0.42, ease: "power2.in" }, 1.15);
      tl.to(P.catch, { rotation: -72, duration: 0.42, ease: "sine.inOut" }, 1.15);
      tl.to(look, { x: 0.6, y: 0.3, duration: 0.42, ease: "power2.in" }, 1.15);
      tl.to(R, { rotation: -60, duration: 0.08, ease: "power2.out" }, 1.57).to(R, { rotation: -75, duration: 0.25, ease: "back.out(2)" }, 1.65);
      tl.to(P.body, { ...sq(0.07), duration: 0.08, ease: "power2.out" }, 1.57).to(P.body, { scaleX: 1, scaleY: 1, duration: 0.35, ease: "elastic.out(1, 0.45)" }, 1.65);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.57);
      tl.to(eyesHappy, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 1.6);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 1.58);
      tl.to(ck, { scaleX: 1.3, scaleY: 1.3, duration: 0.2, ease: "back.out(2)" }, 1.6);
      // tuck it in: the star hops into the cuff of the cap, the cap gulps and the pom wiggles
      tl.to(P.catch, { x: TUCK[0] - APEX[0], duration: 0.42, ease: "power1.inOut" }, 1.72);
      tl.to(P.catch, { y: TUCK[1] - APEX[1] - 34, duration: 0.24, ease: "power2.out" }, 1.72).to(P.catch, { y: TUCK[1] - APEX[1], duration: 0.18, ease: "power2.in" }, 1.96);
      tl.to(P.catch, { rotation: -216, duration: 0.42, ease: "power1.inOut" }, 1.72);
      tl.to(P.catch, { scaleX: 0.2, scaleY: 0.2, opacity: 0, duration: 0.1, ease: "power2.in" }, 2.12).set(P.catch, { ...HIDDEN }, 2.24);
      tl.to(R, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 1.95);
      tl.to(look, { x: -0.5, y: -0.9, duration: 0.3, ease: "power2.inOut" }, 1.72).to(look, { x: 0.3, y: 0, duration: 0.3, ease: "power2.inOut" }, 2.25);
      tl.to(P.cap, { scaleX: 1.1, scaleY: 0.86, duration: 0.08, ease: "power2.out" }, 2.12).to(P.cap, { scaleX: 1, scaleY: 1, duration: 0.38, ease: "elastic.out(1.1, 0.4)" }, 2.2);
      tl.to(P["cap-tip"], { keyframes: [{ rotation: -18, duration: 0.12, ease: "power2.out" }, { rotation: 12, duration: 0.14, ease: "sine.inOut" }, { rotation: -5, duration: 0.1, ease: "sine.inOut" }, { rotation: 0, duration: 0.08, ease: "sine.out" }] }, 2.12);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.15, ease: "back.out(2)" }, 2.14).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.38);
      // settle back to a contented smile
      tl.to(eyesHappy, { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.3);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.16, ease: "back.out(2)" }, 2.36);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.22, ease: "power2.inOut" }, 2.3);
      tl.to(ck, { scaleX: 0.9, scaleY: 0.9, duration: 0.22, ease: "power2.inOut" }, 2.3);
    },
  },

  ...reactions({ armsUp: [110, -110], armsOut: [50, -50], legs: false, extra: { dragged: { body: { scaleX: 1.06, scaleY: 0.95 }, "cap-tip": { rotation: 16 } }, scared: { body: { scaleX: 0.95, scaleY: 1.05 }, "cap-tip": { rotation: -16 } } } }),
};

export const moonDefinition = {
  name: "moon",
  label: "Moon character",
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
  easing: { ...BASE_EASING, float: ["sine.inOut", 1.6], body: ["elastic.out(1, 0.5)", 1.2], "cap-tip": ["elastic.out(1.2, 0.4)", 1.4] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createMoon(container, options = {}) {
  const api = createCharacter(container, moonDefinition, options);
  shadow("x", 64).flatten(api, 12);
  return api;
}

export default {
  name: "moon",
  title: "Moon",
  nickname: "Luna",
  category: "characters",
  tagline: "Dreamy, soft-spoken, up all night",
  create: createMoon,
  states: [...MOON_STATES, "signature"],
};
