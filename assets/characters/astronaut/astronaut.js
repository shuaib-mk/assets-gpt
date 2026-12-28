/**
 * ASTRONAUT ("Cosmo") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round white helmet with a light-blue glass visor (the face shows through
 *           it) and a little antenna, a chunky white suit with a chest control panel, a
 *           backpack peeking out at the sides, orange gloves and grey moon boots.
 *   Palette (3 hues): suit #FFFFFF / #EEF2F7 / #B8C4D2, visor #E8F7FF / #BDE6FF / #7CC4EE,
 *           accent #FFB547 / #FF9600 / #D97800 (+ panel lights, ink, blush)
 *   Light: top-left. Radial clay gradients, a bright glare streak on the visor, soft ground
 *           shadow.
 *   Personality: curious, brave, a bit of a show-off. Moves slowly, as if gravity is a
 *           suggestion; the antenna bulb bobs after every move.
 *
 * Signature: moon landing. Jetpacks off the ground, does a slow zero-g somersault,
 * drifts down in moon gravity, lands in a puff of dust and plants a flag.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON } from "../../../src/rig/kit.js";

export const ASTRONAUT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  suit: ["#FFFFFF", "#EEF2F7", "#B8C4D2"],
  visor: ["#E8F7FF", "#BDE6FF", "#7CC4EE"],
  accent: ["#FFB547", "#FF9600", "#D97800"],
  boot: ["#C9D2DD", "#9AA7B6", "#6D7A8A"],
  white: FX.white,
};
const EYE = { cx: [104, 136], cy: 92, rx: 12, ry: 14.5 };
const MOUTH = { cx: 120, cy: 116, s: 0.48 };
const FXPOS = {
  sparkles: [[30, 52, 10], [210, 44, 8]],
  tear: [96, 110],
  sweat: [176, 50],
  dots: [[176, 40, 4.5], [190, 24, 6.5], [206, 4, 9.5]],
  z: [178, 40],
  confetti: [120, 30],
};
const DUST = puffs("dust", 6, 120, 208, 8, "#E3DCD0");
const FLAME = "M104 206C100 214 102 222 106 228C110 222 112 214 108 206Z";
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const STAR = (cx, cy, R, r) =>
  "M" + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r : R; return `${(cx + Math.cos(a) * k).toFixed(2)} ${(cy + Math.sin(a) * k).toFixed(2)}`; }).join("L") + "Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-visor)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  const arm = (side) => {
    const x = side === "left" ? 70 : 154;
    const gx = side === "left" ? 78 : 162;
    return `<g data-part="${side}-arm"><rect x="${x}" y="144" width="16" height="32" rx="8" fill="url(#${u}-arm${side})"/><circle cx="${gx}" cy="178" r="8.5" fill="url(#${u}-glove${side})"/></g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-astronaut">
  <defs>
    ${clay(`${u}-suit`, 120, 120, 76, C.suit)}
    ${clay(`${u}-armleft`, 78, 158, 16, C.suit)}
    ${clay(`${u}-armright`, 162, 158, 16, C.suit)}
    ${clay(`${u}-gloveleft`, 78, 178, 9, C.accent)}
    ${clay(`${u}-gloveright`, 162, 178, 9, C.accent)}
    ${clay(`${u}-visor`, 120, 94, 44, C.visor)}
    ${clay(`${u}-boot`, 120, 200, 26, C.boot)}
    ${clay(`${u}-pack`, 120, 160, 50, C.boot)}
    ${radial(`${u}-flame`, 106, 210, 16, [[0, "#FFF3B0"], [0.5, FX.gold], [1, FX.orange]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="flag">
    <rect x="194" y="128" width="4" height="84" rx="2" fill="${C.boot[2]}"/>
    <g data-part="flag-cloth">
      <path d="M198 130H230C228 138 228 146 230 154H198Z" fill="${FX.sky}"/>
      <path d="${STAR(213, 142, 7, 3.2)}" fill="${FX.gold}"/>
    </g>
  </g>
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="jet">
      <path d="${FLAME}" fill="url(#${u}-flame)"/>
      <path d="${mirror(FLAME)}" fill="url(#${u}-flame)"/>
    </g>
    <g data-part="left-leg"><rect x="96" y="190" width="20" height="18" rx="7" fill="url(#${u}-boot)"/></g>
    <g data-part="right-leg"><rect x="124" y="190" width="20" height="18" rx="7" fill="url(#${u}-boot)"/></g>
    <g data-part="body">
      <rect x="74" y="144" width="92" height="40" rx="12" fill="url(#${u}-pack)"/>
      <path data-shape="body" d="M96 136H144C156 136 160 146 160 160V184C160 194 154 198 144 198H96C86 198 80 194 80 184V160C80 146 84 136 96 136Z" fill="url(#${u}-suit)"/>
      <rect x="104" y="152" width="32" height="20" rx="5" fill="${C.boot[1]}"/>
      <circle cx="112" cy="162" r="3.4" fill="${FX.blush}"/><circle cx="120" cy="162" r="3.4" fill="${FX.gold}"/><circle cx="128" cy="162" r="3.4" fill="${FX.sky}"/>
      <path d="M82 182H158" stroke="${C.accent[1]}" stroke-width="5" stroke-linecap="round"/>
      <path data-shape="gloss" d="M86 168C86 156 88 148 94 142C97 140 100 143 98 146C94 152 92 158 92 168C92 172 86 172 86 168Z" fill="${C.white}" opacity="0.7"/>
    </g>
    <g data-part="head">
      <g data-part="antenna">
        <path d="M120 34V18" stroke="${C.boot[2]}" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="120" cy="15" r="6" fill="${FX.blush}"/><circle cx="118" cy="13" r="2" fill="${C.white}" opacity="0.8"/>
      </g>
      <path data-shape="head" d="M120 32C152 32 176 56 176 88C176 120 152 142 120 142C88 142 64 120 64 88C64 56 88 32 120 32Z" fill="url(#${u}-suit)"/>
      <rect x="58" y="78" width="10" height="24" rx="5" fill="${C.accent[1]}"/>
      <rect x="172" y="78" width="10" height="24" rx="5" fill="${C.accent[1]}"/>
      <path d="M120 58C148 58 162 72 162 94C162 116 146 130 120 130C94 130 78 116 78 94C78 72 92 58 120 58Z" fill="url(#${u}-visor)"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="90" cy="108" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="150" cy="108" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <path data-shape="gloss" d="M88 82C90 72 98 66 108 64C112 64 113 69 109 70C101 72 96 77 94 84C93 88 87 87 88 82Z" fill="${C.white}" opacity="0.8"/>
      <path data-shape="gloss" d="M72 70C78 56 90 46 104 42C108 41 109 46 105 47C94 51 84 60 79 72C77 76 70 75 72 70Z" fill="${C.white}" opacity="0.9"/>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="dust">${DUST.markup}</g>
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
  body: [120, 198],
  head: [120, 138],
  face: [120, 100],
  antenna: [120, 34],
  "left-cheek": [90, 108],
  "right-cheek": [150, 108],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [80, 148],
  "right-arm": [160, 148],
  "left-leg": [106, 192],
  "right-leg": [134, 192],
  jet: [120, 206],
  flag: [196, 212],
  "flag-cloth": [198, 142],
  dust: [120, 208],
  ...DUST.origins,
  ...f0.origins,
};
export const ASTRONAUT_LIMITS = {
  head: { rotation: [-14, 14] },
  antenna: { rotation: [-35, 35] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-4.2, 4.2], y: [-4.8, 4.8] },
};
const HIDDEN = { ...T, scaleX: 0.3, scaleY: 0.3, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    antenna: { rotation: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    jet: HIDDEN,
    flag: { ...T, y: -150, opacity: 0 },
    "flag-cloth": { scaleX: 1, rotation: 0 },
    ...DUST.rest,
    ...f0.rest,
  },
};
const dustPuff = (tl, P, t0, power = 1) =>
  DUST.ids.forEach((i) => {
    const el = P[`dust-${i}`];
    const side = i % 2 ? 1 : -1;
    tl.set(el, { x: side * 10, y: 0, scaleX: 0.5, scaleY: 0.5, opacity: 0.95 }, t0);
    tl.to(el, { x: side * (34 + (i % 3) * 16) * power, y: -8 - (i % 3) * 5, scaleX: 1.5, scaleY: 1.2, duration: 0.5, ease: "power2.out" }, t0);
    tl.to(el, { opacity: 0, duration: 0.25, ease: "power2.in" }, t0 + 0.3);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.56);
  });

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 70, x: -14, y: -14 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "antenna", amp: 10 }],
    hop: 30,
    jump: 52,
    pose: {
      sad: { antenna: { rotation: 26 } },
      sleep: { antenna: { rotation: -24 } },
      thinking: { antenna: { rotation: 12 } },
      walk: (dir) => ({ antenna: { rotation: -10 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.rig, { y: -4, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0), // a little low-gravity drift
    },
  }),

  signature: {
    duration: 3.0,
    blink: false,
    pose: { look: [0, -0.2], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // crouch, then the jetpack fires
      tl.to(P.rig, { ...sq(0.14), duration: 0.22, ease: "power2.in" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.15, ease: "power2.out" }, 0);
      tl.to(P.jet, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.12, ease: "back.out(2)" }, 0.22);
      tl.to(P.jet, { scaleY: 0.75, duration: 0.05, yoyo: true, repeat: 9, ease: "sine.inOut" }, 0.34);
      tl.to(P.jet, { scaleX: 0.3, scaleY: 0.3, opacity: 0, duration: 0.14, ease: "power2.in" }, 0.86);
      tl.to(P.rig, { ...sq(-0.1), duration: 0.2, ease: "power2.out" }, 0.22).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "sine.inOut" }, 0.42);
      tl.to(P.rig, { y: -64, duration: 0.7, ease: "power2.out" }, 0.22);
      dustPuff(tl, P, 0.24, 0.8);
      // zero-g somersault, arms out
      tl.to(P.spin, { rotation: 360, duration: 0.9, ease: "power1.inOut" }, 0.55).set(P.spin, { rotation: 0 }, 1.45);
      tl.to(P["left-arm"], { rotation: 100, duration: 0.3, ease: "back.out(2)" }, 0.5).to(P["left-arm"], { rotation: 10, duration: 0.4, ease: "power2.inOut" }, 1.5);
      tl.to(P["right-arm"], { rotation: -100, duration: 0.3, ease: "back.out(2)" }, 0.5).to(P["right-arm"], { rotation: -10, duration: 0.4, ease: "power2.inOut" }, 1.5);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 0.6);
      // moon gravity: a slow drift down, then a soft dusty landing
      tl.to(P.rig, { y: 0, duration: 0.6, ease: "sine.in" }, 1.4);
      tl.to(P.rig, { ...sq(0.14), duration: 0.08, ease: "power2.out" }, 2.0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" }, 2.08);
      dustPuff(tl, P, 2.0);
      // plant the flag and salute
      tl.set(P.flag, { opacity: 1 }, 2.0);
      tl.to(P.flag, { y: 0, duration: 0.18, ease: "power3.in" }, 2.0).to(P.flag, { scaleY: 0.92, duration: 0.05, yoyo: true, repeat: 1, ease: "power2.out" }, 2.18);
      tl.to(P["flag-cloth"], { scaleX: 0.85, rotation: 4, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.2);
      tl.to(P.flag, { opacity: 0, duration: 0.15, ease: "power2.in" }, 2.8).set(P.flag, { y: -150 }, 2.96);
      tl.to(P["right-arm"], { rotation: -150, duration: 0.2, ease: "back.out(2)" }, 2.18).to(P["right-arm"], { rotation: -10, duration: 0.3, ease: "power2.inOut" }, 2.62);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.18);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 2.22).to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.72);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 2.76);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 2.2).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.72);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { scared: { antenna: { rotation: 0 } } } }),
};

export const astronautDefinition = {
  name: "astronaut",
  label: "Astronaut character",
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
  easing: { ...BASE_EASING, antenna: ["elastic.out(1.2, 0.35)", 1.6] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createAstronaut(container, options = {}) {
  const api = createCharacter(container, astronautDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "astronaut",
  title: "Astronaut",
  nickname: "Cosmo",
  category: "characters",
  tagline: "Curious, brave, a bit of a show-off",
  create: createAstronaut,
  states: [...ASTRONAUT_STATES, "signature"],
};
