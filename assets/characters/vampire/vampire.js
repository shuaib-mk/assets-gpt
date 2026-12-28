/**
 * VAMPIRE ("Count Nibbles") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round pale-lavender head with slicked hair and a widow's peak, pointy
 *           ears, two tiny fangs, a tall red-lined collar, a small vest body and a long
 *           cape whose two halves are the arms (raise them and the cape spreads like wings).
 *   Palette (3 hues): skin #F6EEFF / #E2D2FA / #B9A2E0, cape #5B4A7A / #3B2D57 / #221A36,
 *           lining #FF7A8A / #E23B54 / #A8203A (+ hair #2B2340, ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the head, soft ground shadow.
 *   Personality: theatrical, a bit of a ham, scared of the dark (really). Every move is a
 *           dramatic cape swish; it bares its tiny fangs when it grins.
 *
 * Signature: bat transform. Swirls its cape shut, vanishes in a puff of smoke, flies a
 * loop as a little bat, then poofs back with a dramatic cape spread.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON } from "../../../src/rig/kit.js";

export const VAMPIRE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  skin: ["#F6EEFF", "#E2D2FA", "#B9A2E0"],
  cape: ["#5B4A7A", "#3B2D57", "#221A36"],
  lining: ["#FF7A8A", "#E23B54", "#A8203A"],
  hair: "#2B2340",
  white: FX.white,
};
const EYE = { cx: [102, 138], cy: 100, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 126, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 56, 10], [210, 48, 8]],
  tear: [94, 118],
  sweat: [174, 58],
  dots: [[172, 44, 4.5], [186, 28, 6.5], [202, 8, 9.5]],
  z: [174, 44],
  confetti: [120, 40],
};
const SMOKE = puffs("smoke", 8, 120, 130, 11, "#DCD3EC");
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const WING = "M92 140C78 150 64 172 56 200C66 194 72 198 78 192C82 198 90 196 96 190Z";
const LINING = "M90 146C80 156 70 174 64 194C70 190 74 192 78 188C82 192 88 190 92 186Z";
const BAT_WING = "M112 100C102 88 88 86 76 92C82 96 82 102 80 106C88 104 92 108 94 112C100 106 106 106 112 108Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  const arm = (side) => {
    const M = side === "left" ? (d) => d : mirror;
    return `<g data-part="${side}-arm"><path d="${M(WING)}" fill="url(#${u}-cape)"/><path d="${M(LINING)}" fill="url(#${u}-lining)"/></g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-vampire">
  <defs>
    ${clay(`${u}-skin`, 120, 96, 56, C.skin)}
    ${clay(`${u}-cape`, 120, 160, 64, C.cape)}
    ${clay(`${u}-lining`, 120, 150, 56, C.lining)}
    ${clay(`${u}-bat`, 120, 100, 30, C.cape)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.cape[1]], [1, C.cape[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="106" cy="206" rx="12" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="134" cy="206" rx="12" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="body">
      <path d="M84 138C76 160 74 186 80 204H160C166 186 164 160 156 138Z" fill="url(#${u}-cape)"/>
      <path data-shape="body" d="M98 140H142C148 156 150 180 146 202H94C90 180 92 156 98 140Z" fill="${C.cape[2]}"/>
      <path d="M108 140H132L120 170Z" fill="${C.white}"/>
      <circle cx="120" cy="150" r="5" fill="url(#${u}-lining)"/>
      <path d="M78 140C66 128 60 112 62 96C72 108 86 118 100 130Z" fill="url(#${u}-lining)"/>
      <path d="M162 140C174 128 180 112 178 96C168 108 154 118 140 130Z" fill="url(#${u}-lining)"/>
    </g>
    <g data-part="head">
      <path d="M70 92C62 86 58 76 60 66C68 72 74 80 76 88Z" fill="url(#${u}-skin)"/>
      <path d="M170 92C178 86 182 76 180 66C172 72 166 80 164 88Z" fill="url(#${u}-skin)"/>
      <path data-shape="head" d="M120 42C152 42 174 64 174 96C174 124 152 142 120 142C88 142 66 124 66 96C66 64 88 42 120 42Z" fill="url(#${u}-skin)"/>
      <path d="M68 86C68 58 90 38 120 38C150 38 172 58 172 86C164 72 150 64 136 64L120 82L104 64C90 64 76 72 68 86Z" fill="${C.hair}"/>
      <path d="M86 56C94 48 104 44 114 44" fill="none" stroke="${C.cape[0]}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <path data-shape="gloss" d="M76 104C76 92 80 82 86 76C89 74 92 77 90 80C86 86 83 94 83 104C83 109 76 109 76 104Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="86" cy="118" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="154" cy="118" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
        <g data-part="fangs"><path d="M113 123L116 130L119 123Z" fill="${C.white}"/><path d="M121 123L124 130L127 123Z" fill="${C.white}"/></g>
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="bat">
    <g data-part="bat-left"><path d="${BAT_WING}" fill="url(#${u}-bat)"/></g>
    <g data-part="bat-right"><path d="${mirror(BAT_WING)}" fill="url(#${u}-bat)"/></g>
    <path d="M112 92L114 84L118 90H122L126 84L128 92Z" fill="${C.cape[1]}"/>
    <ellipse cx="120" cy="102" rx="11" ry="12" fill="url(#${u}-bat)"/>
    <circle cx="116" cy="99" r="2.6" fill="${C.white}"/><circle cx="124" cy="99" r="2.6" fill="${C.white}"/>
    <path d="M117 106L118.5 109L120 106ZM120 106L121.5 109L123 106Z" fill="${C.white}"/>
  </g>
  <g data-part="smoke">${SMOKE.markup}</g>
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
  rig: [120, 214],
  spin: [120, 130],
  body: [120, 204],
  head: [120, 140],
  face: [120, 112],
  fangs: [120, 124],
  "left-cheek": [86, 118],
  "right-cheek": [154, 118],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [92, 140],
  "right-arm": [148, 140],
  "left-leg": [106, 202],
  "right-leg": [134, 202],
  bat: [120, 100],
  "bat-left": [112, 104],
  "bat-right": [128, 104],
  smoke: [120, 130],
  ...SMOKE.origins,
  ...f0.origins,
};
export const VAMPIRE_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-30, 120] },
  "right-arm": { rotation: [-120, 30] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const BAT_HIDDEN = { ...T, scaleX: 0.2, scaleY: 0.2, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    rig: { ...T, opacity: 1 },
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    fangs: { scaleX: 1, scaleY: 1, y: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    bat: BAT_HIDDEN,
    "bat-left": { scaleY: 1, rotation: 0 },
    "bat-right": { scaleY: 1, rotation: 0 },
    ...SMOKE.rest,
    ...f0.rest,
  },
};
/** Smoke poof: puffs bloom out in a ring and fade. */
const poof = (tl, P, t0, cy = 0) =>
  SMOKE.ids.forEach((i) => {
    const el = P[`smoke-${i}`];
    const a = (i / SMOKE.ids.length) * Math.PI * 2;
    tl.set(el, { x: 0, y: cy, scaleX: 0.5, scaleY: 0.5, opacity: 1 }, t0);
    tl.to(el, { x: Math.cos(a) * 40, y: cy + Math.sin(a) * 30 - 8, scaleX: 1.6, scaleY: 1.6, duration: 0.4, ease: "power2.out" }, t0);
    tl.to(el, { opacity: 0, duration: 0.22, ease: "power2.in" }, t0 + 0.22);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.46);
  });
const swish = (tl, P, t, amp = 18, k = 1) => {
  tl.to(P["left-arm"], { rotation: amp, duration: 0.14 * k, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
  tl.to(P["right-arm"], { rotation: -amp, duration: 0.14 * k, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
};

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [96, -96],
    chin: { part: "right-arm", rotation: 40, x: -14, y: -8 },
    wave: { part: "right-arm", rotation: -100, swing: 26, x: 0, y: -2 },
    flops: [],
    hop: 24,
    jump: 44,
    pose: {
      sad: { "left-arm": { rotation: -8 }, "right-arm": { rotation: 8 }, fangs: { scaleY: 0.6 } },
      sleep: { "left-arm": { rotation: -14 }, "right-arm": { rotation: 14 } },
      thinking: { "left-arm": { rotation: 20 } },
    },
    extra: {
      idle: (tl, { P }) => swish(tl, P, 2.2, 14),
      happy: (tl, { P }) => tl.to(P.fangs, { scaleY: 1.3, duration: 0.15, yoyo: true, repeat: 1, ease: "back.out(2)" }, 0.3),
      walk: (tl, { P }) => {
        tl.to(P["left-arm"], { rotation: 12, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P["right-arm"], { rotation: -12, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // swirl: the cape spreads wide, then wraps shut
      tl.to(P["left-arm"], { rotation: 100, duration: 0.24, ease: "back.out(2)" }, 0).to(P["left-arm"], { rotation: -26, duration: 0.14, ease: "power3.in" }, 0.26);
      tl.to(P["right-arm"], { rotation: -100, duration: 0.24, ease: "back.out(2)" }, 0).to(P["right-arm"], { rotation: 26, duration: 0.14, ease: "power3.in" }, 0.26);
      tl.to(P.rig, { ...sq(-0.08), duration: 0.24, ease: "power2.out" }, 0).to(P.rig, { ...sq(0.1), duration: 0.14, ease: "power2.in" }, 0.26);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.15, ease: "back.out(2)" }, 0);
      // poof into a bat
      poof(tl, P, 0.4);
      tl.to(P.rig, { scaleX: 0.1, scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 0.4);
      tl.set(P.bat, { x: 0, y: 30, scaleX: 0.2, scaleY: 0.2, opacity: 1 }, 0.44);
      tl.to(P.bat, { scaleX: 1.3, scaleY: 1.3, duration: 0.25, ease: "back.out(2)" }, 0.44);
      tl.to([P["bat-left"], P["bat-right"]], { scaleY: 0.25, duration: 0.07, yoyo: true, repeat: 17, ease: "sine.inOut" }, 0.44);
      tl.to(P.bat, { keyframes: [{ x: -62, y: -10, duration: 0.36, ease: "sine.inOut" }, { x: 0, y: -50, duration: 0.3, ease: "sine.inOut" }, { x: 62, y: -10, duration: 0.3, ease: "sine.inOut" }, { x: 0, y: 30, duration: 0.3, ease: "sine.inOut" }] }, 0.5);
      tl.to(P.bat, { rotation: -14, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.5);
      // poof back with a dramatic spread and a fanged grin
      poof(tl, P, 1.76);
      tl.to(P.bat, { scaleX: 0.2, scaleY: 0.2, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.76).set(P.bat, BAT_HIDDEN, 1.88);
      tl.set(P["left-arm"], { rotation: 60 }, 1.78);
      tl.set(P["right-arm"], { rotation: -60 }, 1.78);
      tl.set(morph.mouth, { ...shapeToObj(shapes.mouth.grin) }, 1.78);
      tl.to(P.rig, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.4, ease: "back.out(2.2)" }, 1.8);
      tl.to(P["left-arm"], { rotation: 0, duration: 0.5, ease: "power2.inOut" }, 2.25);
      tl.to(P["right-arm"], { rotation: 0, duration: 0.5, ease: "power2.inOut" }, 2.25);
      tl.to(P.fangs, { scaleY: 1.35, duration: 0.15, yoyo: true, repeat: 1, ease: "back.out(2)" }, 2.0);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.95).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.5);
      tl.to(look, { x: 0, y: 0, duration: 0.1 }, 1.8);
    },
  },

  ...reactions({ armsUp: [110, -110], armsOut: [50, -50], extra: { scared: { fangs: { scaleY: 1.2 } } } }),
};

export const vampireDefinition = {
  name: "vampire",
  label: "Vampire character",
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
  easing: { ...BASE_EASING },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createVampire(container, options = {}) {
  const api = createCharacter(container, vampireDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "vampire",
  title: "Vampire",
  nickname: "Count Nibbles",
  category: "characters",
  tagline: "Theatrical, a bit of a ham",
  create: createVampire,
  states: [...VAMPIRE_STATES, "signature"],
};
