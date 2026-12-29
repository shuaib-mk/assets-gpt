/**
 * SUN ("Sol") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a round golden ball ringed by twelve rounded rays (long and short in turn) on
 *           their own part so they can spin and pulse, two little round hands, a pair of
 *           sky-blue sunglasses kept as a prop. No legs: it hangs in the sky.
 *   Palette (3 hues): sun #FFF08A / #FFC21A / #FF9A1F, rays #FFD36B / #FF9A1F / #E8600F,
 *           shades frame #7FD8FF / #1CB0F6 (+ lens ink, blush, white)
 *   Light: top-left. Radial clay gradient on the ball, concentric radial on the ray ring
 *           (so the light stays put while it spins), 35% gloss, soft ground shadow.
 *   Personality: warm, cheery, a bit of a show-off. Always beaming; the rays turn
 *           lazily when it is calm and whirl when it is excited.
 *
 * Signature: solar flare. The rays retract and the shades drop, it glows and swells,
 * then the rays burst out spinning with a heat shimmer.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const SUN_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  sun: ["#FFF08A", "#FFC21A", "#FF9A1F"],
  rays: ["#FFD36B", "#FF9A1F", "#E8600F"],
  frame: ["#7FD8FF", "#1CB0F6"],
  lens: ["#5B6B7A", "#2E3B47", "#1A232B"],
  white: FX.white,
};
const CX = 120, CY = 110, R = 58;
const EYE = { cx: [100, 140], cy: 106, rx: 13, ry: 16 };
const MOUTH = { cx: 120, cy: 138, s: 0.55 };
const FXPOS = {
  sparkles: [[14, 44, 10], [226, 30, 8]],
  tear: [94, 126],
  sweat: [166, 66],
  dots: [[174, 36, 4.5], [190, 18, 6.5], [208, -4, 9.5]],
  z: [176, 40],
  confetti: [120, 20],
};

// ---------------------------------------------------------------- geometry (pre-rotated path data, no SVG transforms or arcs)
const rad = (d) => (d * Math.PI) / 180;
const f = (n) => Number(n.toFixed(2));
const xy = (p) => `${f(p[0])} ${f(p[1])}`;
const RAYS = Array.from({ length: 12 }, (_, i) => i);
const RAY_PERIOD = 60; // long + short pair: the ring looks the same every 60 degrees
/** One rounded ray pointing out at deg (clockwise from up), base hidden under the ball. */
function ray(deg, tip, w = 12, tw = 7, base = 44) {
  const a = rad(deg), tg = [Math.cos(a), Math.sin(a)], out = [Math.sin(a), -Math.cos(a)];
  const P = (u, v) => xy([CX + u * tg[0] + v * out[0], CY + u * tg[1] + v * out[1]]);
  const k = 0.5523 * tw, s = tip - tw;
  return `M${P(-w, base)}L${P(-tw, s)}C${P(-tw, s + k)} ${P(-k, tip)} ${P(0, tip)}C${P(k, tip)} ${P(tw, s + k)} ${P(tw, s)}L${P(w, base)}Z`;
}
/** Circle arc as cubic segments (no leading M), from a0 to a1 degrees (0 = right, y down). */
function arc(r, a0, a1) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90));
  const st = (a1 - a0) / n, k = (4 / 3) * Math.tan(rad(st) / 4);
  let d = "";
  for (let i = 0; i < n; i++) {
    const b0 = rad(a0 + st * i), b1 = rad(a0 + st * (i + 1));
    const p0 = [CX + r * Math.cos(b0), CY + r * Math.sin(b0)], p3 = [CX + r * Math.cos(b1), CY + r * Math.sin(b1)];
    d += `C${xy([p0[0] - k * r * Math.sin(b0), p0[1] + k * r * Math.cos(b0)])} ${xy([p3[0] + k * r * Math.sin(b1), p3[1] - k * r * Math.cos(b1)])} ${xy(p3)}`;
  }
  return d;
}
const pt = (r, a) => [CX + r * Math.cos(rad(a)), CY + r * Math.sin(rad(a))];
/** Curved gloss band between radii rO and rI with round ends. */
function band(rO, rI, a0, a1) {
  const s = Math.sign(a1 - a0), w = (rO - rI) * 0.67;
  const t = (a, sg) => [-Math.sin(rad(a)) * sg, Math.cos(rad(a)) * sg];
  const cap = (A, dA, B) => `C${xy([A[0] + dA[0] * w, A[1] + dA[1] * w])} ${xy([B[0] + dA[0] * w, B[1] + dA[1] * w])} ${xy(B)}`;
  return `M${xy(pt(rO, a0))}${arc(rO, a0, a1)}${cap(pt(rO, a1), t(a1, s), pt(rI, a1))}${arc(rI, a1, a0)}${cap(pt(rI, a0), t(a0, -s), pt(rO, a0))}Z`;
}
/** Rounded-rect lens centred on (x, y), cubic corners. */
function lens(x, y, hw = 18, hh = 15, r = 9) {
  const k = 0.5523 * r, L = x - hw, Rr = x + hw, Tp = y - hh, B = y + hh;
  return `M${L + r} ${Tp}H${Rr - r}C${Rr - r + k} ${Tp} ${Rr} ${Tp + r - k} ${Rr} ${Tp + r}V${B - r - 2}C${Rr} ${B - r - 2 + k} ${Rr - r + k + 2} ${B} ${Rr - r} ${B}H${L + r}C${L + r - k - 2} ${B} ${L} ${B - r - 2 + k} ${L} ${B - r - 2}V${Tp + r}C${L} ${Tp + r - k} ${L + r - k} ${Tp} ${L + r} ${Tp}Z`;
}
const HEAT = [[120, 2], [86, 14], [154, 14]];
const wave = ([x, y]) => `M${x - 14} ${y}C${x - 9} ${y - 5} ${x - 5} ${y - 5} ${x} ${y}C${x + 5} ${y + 5} ${x + 9} ${y + 5} ${x + 14} ${y}`;

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-sun)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 62);
  const fxm = fx(FXPOS);
  const rays = RAYS.map((i) => `<path d="${ray(i * 30, i % 2 ? 81 : 92, i % 2 ? 13 : 15.5, i % 2 ? 7.5 : 9.5)}" fill="url(#${u}-rays)"/>`).join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-sun">
  <defs>
    ${clay(`${u}-sun`, CX, CY, R, C.sun)}
    ${radial(`${u}-rays`, CX, CY, 96, [[0.5, C.rays[0]], [0.72, C.rays[1]], [1, C.rays[2]]])}
    ${radial(`${u}-glow`, CX, CY, 104, [[0, "#FFF6B0", 1], [0.6, "#FFE066", 0.75], [1, "#FFC800", 0]])}
    ${clay(`${u}-handL`, 50, 148, 12, C.sun)}
    ${clay(`${u}-handR`, 190, 148, 12, C.sun)}
    ${EYE.cx.map((x, i) => radial(`${u}-lens${i}`, x - 6, EYE.cy - 7, 26, [[0, C.lens[0]], [0.5, C.lens[1]], [1, C.lens[2]]])).join("")}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="float">
  <g data-part="spin">
    <g data-part="glow"><circle cx="${CX}" cy="${CY}" r="104" fill="url(#${u}-glow)"/></g>
    <g data-part="rays">${rays}</g>
    <g data-part="body">
      <circle data-shape="body" cx="${CX}" cy="${CY}" r="${R}" fill="url(#${u}-sun)"/>
      <path data-shape="gloss" d="${band(51, 42, 196, 250)}" fill="${C.white}" opacity="0.35"/>
      <circle cx="86" cy="66" r="3.5" fill="${C.white}" opacity="0.35"/>
    </g>
    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="84" cy="128" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="156" cy="128" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
        <g data-part="shades">
          <path d="M82 100L64 94M158 100L176 94" fill="none" stroke="${C.frame[1]}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M116 102C118 98 122 98 124 102" fill="none" stroke="${C.frame[1]}" stroke-width="4" stroke-linecap="round"/>
          ${EYE.cx.map((x, i) => `<path d="${lens(x, EYE.cy)}" fill="url(#${u}-lens${i})" stroke="${C.frame[1]}" stroke-width="3.5" stroke-linejoin="round"/>`).join("")}
          ${EYE.cx.map((x) => `<path d="M${x - 11} ${EYE.cy + 4}L${x - 2} ${EYE.cy - 8}" fill="none" stroke="${C.white}" stroke-width="3.5" stroke-linecap="round" opacity="0.35"/>`).join("")}
          <path d="M84 93H96" fill="none" stroke="${C.frame[0]}" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>
    </g>
    <g data-part="left-arm"><circle cx="50" cy="148" r="12" fill="url(#${u}-handL)"/></g>
    <g data-part="right-arm"><circle cx="190" cy="148" r="12" fill="url(#${u}-handR)"/></g>
  </g>
  </g>
  </g>
  <g data-part="heat">${HEAT.map((p, i) => `<g data-part="heat-${i}"><path d="${wave(p)}" fill="none" stroke="${C.rays[1]}" stroke-width="3.5" stroke-linecap="round"/></g>`).join("")}</g>
  ${fxm.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 62).origins,
  lean: [120, 214],
  rig: [120, 168], // squash from the bottom of the ball
  float: [CX, CY],
  spin: [CX, CY],
  glow: [CX, CY],
  rays: [CX, CY],
  body: [CX, 124],
  head: [CX, 116],
  face: [CX, 116],
  shades: [CX, EYE.cy],
  "left-cheek": [84, 128],
  "right-cheek": [156, 128],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [64, 142],
  "right-arm": [176, 142],
  heat: [CX, 10],
  ...Object.fromEntries(HEAT.map((p, i) => [`heat-${i}`, p])),
  ...f0.origins,
};
export const SUN_LIMITS = {
  body: { scaleX: [0.85, 1.2], scaleY: [0.85, 1.2] },
  rays: { rotation: [-360, 360], scale: [0.5, 1.4] },
  "left-arm": { rotation: [-40, 140] },
  "right-arm": { rotation: [-140, 40] },
  pupils: { x: [-4.6, 4.6], y: [-5.4, 5.4] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    float: { y: 0 },
    glow: { scaleX: 0.7, scaleY: 0.7, opacity: 0 },
    rays: { rotation: 0, scaleX: 1, scaleY: 1 },
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    shades: { x: 0, y: -60, rotation: 0, scaleX: 1, scaleY: 1, opacity: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    ...Object.fromEntries(HEAT.map((p, i) => [`heat-${i}`, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 0 }])),
    ...f0.rest,
  },
};
const bob = (tl, P, dur, amp = 5) => tl.to(P.float, { y: -amp, duration: dur / 4, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
/** Turn the ray ring by whole periods inside [t0, t0 + dur], then snap back to 0 (looks identical). */
const turn = (tl, P, t0, dur, periods = 1, ease = "sine.inOut") =>
  tl.to(P.rays, { rotation: RAY_PERIOD * periods, duration: dur, ease }, t0).set(P.rays, { rotation: 0 }, t0 + dur + 0.01);
const pulse = (tl, P, dur, amt = 0.05, times = 4) => tl.to(P.rays, { scaleX: 1 + amt, scaleY: 1 + amt, duration: dur / times, yoyo: true, repeat: times - 1, ease: "sine.inOut" }, 0);

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [100, -100],
    chin: { part: "right-arm", rotation: 30, x: -48, y: 8 },
    wave: { part: "right-arm", rotation: -110, swing: 26, x: 0, y: -2 },
    flops: [],
    hop: 22,
    jump: 40,
    legs: false,
    headShift: 10,
    pose: {
      sad: { rays: { scaleX: 0.86, scaleY: 0.86 }, body: { scaleY: 0.96, scaleX: 1.03 }, "left-arm": { rotation: -20 }, "right-arm": { rotation: 20 } },
      sleep: { rays: { scaleX: 0.88, scaleY: 0.88 }, body: { scaleY: 0.96, scaleX: 1.03 }, "left-arm": { rotation: -14 }, "right-arm": { rotation: 14 } },
      happy: { rays: { scaleX: 1.08, scaleY: 1.08 } },
    },
    extra: {
      idle: (tl, { P }) => {
        bob(tl, P, 4, 5);
        turn(tl, P, 0, 3.9, 1);
        pulse(tl, P, 4, 0.05, 4);
      },
      happy: (tl, { P }) => turn(tl, P, 0.1, 0.8, 1, "back.out(1.4)"),
      celebrate: (tl, { P }) => {
        turn(tl, P, 0.22, 1.2, 2, "power2.out");
        tl.to(P.rays, { scaleX: 1.22, scaleY: 1.22, duration: 0.2, ease: "back.out(2)" }, 0.22).to(P.rays, { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1, 0.4)" }, 1.1);
      },
      sad: (tl, { P }) => {
        bob(tl, P, 3, 3);
        tl.to(P.rays, { rotation: -6, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      },
      thinking: (tl, { P }) => {
        bob(tl, P, 3, 4);
        turn(tl, P, 0, 2.9, 1);
      },
      wave: (tl, { P }) => pulse(tl, P, 1.2, 0.06, 4),
      walk: (tl, { P, dir }) => tl.to(P.rays, { rotation: RAY_PERIOD * dir, duration: 0.86, ease: "sine.inOut" }, 0).set(P.rays, { rotation: 0 }, 0.87),
      sleep: (tl, { P }) => {
        bob(tl, P, 3.6, 4);
        tl.to(P.rays, { scaleX: 0.84, scaleY: 0.84, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      },
    },
  }),

  signature: {
    duration: 2.6,
    blink: false,
    pose: { look: [0, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      const L = P["left-arm"], Rt = P["right-arm"];
      const eyesOpen = [P["left-eye-open"], P["right-eye-open"]], eyesHappy = [P["left-eye-happy"], P["right-eye-happy"]];
      const ck = [P["left-cheek"], P["right-cheek"]];
      // gather: rays pull in and wind back, the ball crouches, the shades drop on
      tl.to(P.rays, { scaleX: 0.6, scaleY: 0.6, rotation: -15, duration: 0.45, ease: "power2.in" }, 0);
      tl.to(P.body, { scaleX: 0.92, scaleY: 0.9, duration: 0.45, ease: "power2.in" }, 0);
      tl.to(P.rig, { y: 5, duration: 0.45, ease: "power2.in" }, 0);
      tl.to(L, { rotation: -12, x: 9, duration: 0.4, ease: "power2.in" }, 0);
      tl.to(Rt, { rotation: 12, x: -9, duration: 0.4, ease: "power2.in" }, 0);
      tl.to(eyesOpen, { scaleY: 0.6, duration: 0.3, ease: "power2.in" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.25, ease: "back.out(2)" }, 0.05);
      tl.set(P.shades, { opacity: 1 }, 0.12);
      tl.to(P.shades, { y: 0, duration: 0.24, ease: "power2.in" }, 0.12)
        .to(P.shades, { scaleY: 0.85, scaleX: 1.08, duration: 0.06, ease: "power2.out" }, 0.36)
        .to(P.shades, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "back.out(3)" }, 0.42);
      // glow and swell, trembling with heat
      tl.to(P.body, { scaleX: 1.14, scaleY: 1.14, duration: 0.6, ease: "power1.in" }, 0.45);
      tl.to(P.glow, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.6, ease: "power2.in" }, 0.45);
      tl.to(P.spin, { rotation: 2.5, duration: 0.05, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.75);
      tl.to(P.rig, { y: -6, duration: 0.6, ease: "sine.inOut" }, 0.45);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.3, ease: "back.out(2)" }, 0.5);
      tl.to(ck, { scaleX: 1.25, scaleY: 1.25, duration: 0.5, ease: "power2.in" }, 0.5);
      // flare: rays burst out and whirl, the ball pops, arms fling, heat shimmers off the top
      tl.to(P.rays, { scaleX: 1.38, scaleY: 1.38, duration: 0.14, ease: "power3.out" }, 1.05).to(P.rays, { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1.1, 0.35)" }, 1.19);
      tl.to(P.rays, { rotation: RAY_PERIOD * 2, duration: 0.85, ease: "power3.out" }, 1.05).set(P.rays, { rotation: 0 }, 1.92);
      tl.to(P.body, { scaleX: 0.95, scaleY: 0.95, duration: 0.08, ease: "power2.out" }, 1.05).to(P.body, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.1, 0.4)" }, 1.13);
      tl.to(P.glow, { scaleX: 1.4, scaleY: 1.4, opacity: 0, duration: 0.5, ease: "power2.out" }, 1.05).set(P.glow, { scaleX: 0.7, scaleY: 0.7 }, 1.6);
      tl.to(P.rig, { y: -18, duration: 0.15, ease: "power2.out" }, 1.05).to(P.rig, { y: 0, duration: 0.5, ease: "sine.inOut" }, 1.3);
      tl.to(L, { rotation: 100, x: 0, duration: 0.2, ease: "back.out(2)" }, 1.05).to(L, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 1.9);
      tl.to(Rt, { rotation: -100, x: 0, duration: 0.2, ease: "back.out(2)" }, 1.05).to(Rt, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 1.9);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.05);
      tl.to(eyesHappy, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 1.08);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 1.05);
      HEAT.forEach((p, i) => {
        const el = P[`heat-${i}`], t = 1.1 + i * 0.08;
        tl.to(el, { opacity: 0.9, duration: 0.15, ease: "power2.out" }, t);
        tl.to(el, { y: -28, duration: 0.8, ease: "sine.out" }, t);
        tl.to(el, { keyframes: [{ scaleX: 1.25, duration: 0.2, ease: "sine.inOut" }, { scaleX: 0.85, duration: 0.2, ease: "sine.inOut" }, { scaleX: 1.15, duration: 0.2, ease: "sine.inOut" }, { scaleX: 1, duration: 0.2, ease: "sine.inOut" }] }, t);
        tl.to(el, { opacity: 0, duration: 0.25, ease: "power2.in" }, t + 0.55);
        tl.set(el, { y: 0 }, t + 0.82);
      });
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.15).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.1);
      // cool again: the shades flip up and away, back to a sunny smile
      tl.to(P.shades, { y: -60, rotation: -12, opacity: 0, duration: 0.3, ease: "power2.in" }, 1.95).set(P.shades, { rotation: 0 }, 2.27);
      tl.to(eyesHappy, { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.25);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.18, ease: "back.out(2)" }, 2.3);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.25, ease: "power2.inOut" }, 2.25);
      tl.to(ck, { scaleX: 0.9, scaleY: 0.9, duration: 0.25, ease: "power2.inOut" }, 2.25);
    },
  },

  ...reactions({ armsUp: [110, -110], armsOut: [50, -50], legs: false, extra: { dragged: { body: { scaleX: 1.06, scaleY: 0.95 }, rays: { scaleX: 0.9, scaleY: 0.9 } }, scared: { rays: { scaleX: 1.15, scaleY: 1.15 } } } }),
};

export const sunDefinition = {
  name: "sun",
  label: "Sun character",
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
  easing: { ...BASE_EASING, float: ["sine.inOut", 1.6], body: ["elastic.out(1, 0.5)", 1.2], rays: ["elastic.out(1, 0.45)", 1.3] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createSun(container, options = {}) {
  const api = createCharacter(container, sunDefinition, options);
  shadow("x", 62).flatten(api, 12);
  return api;
}

export default {
  name: "sun",
  title: "Sun",
  nickname: "Sol",
  category: "characters",
  tagline: "Warm, cheery, a bit of a show-off",
  create: createSun,
  states: [...SUN_STATES, "signature"],
};
