/**
 * DRAGON ("Ember") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: big round head with a cream snout, two nostrils, gold horns and a little
 *           crest; pear body with a ridged cream belly; small bat wings; stubby legs;
 *           a curling tail with a spade tip.
 *   Palette (4 hues): coral #FF9C8A / #FF6B5B / #D9453A, cream #FFF6D6 / #FFE7A8 / #F2C36B,
 *           gold horn #FFE066 / #FFC800 / #E0A000, ink #23303B (+ white, smoke #C9D2DC)
 *   Light: top-left. Radial clay gradients, 35% gloss on head and belly, soft ground shadow.
 *   Personality: proud little hothead, all bluster. Wings flap when excited, the tail
 *           tip always lags; it tries to breathe fire and mostly makes smoke.
 *
 * Signature: puffs smoke. Inhales (chest swells, cheeks puff), then blows a stream of
 * smoke rings with a flicker of flame, coughs, and grins.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, EYES, mouth, fx, loops, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs } from "../../../src/rig/kit.js";

export const DRAGON_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  coral: ["#FF9C8A", "#FF6B5B", "#D9453A"],
  wing: ["#FFC2B6", "#FF8A78", "#E0564A"],
  cream: ["#FFF6D6", "#FFE7A8", "#F2C36B"],
  gold: ["#FFE066", "#FFC800", "#E0A000"],
  smoke: "#C9D2DC",
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [100, 140], cy: 96, rx: 14, ry: 17 };
const MOUTH = { cx: 120, cy: 134, s: 0.55 };
const FXPOS = {
  sparkles: [[42, 62, 10], [198, 54, 8]],
  tear: [88, 120],
  sweat: [184, 62],
  dots: [[170, 52, 4.5], [184, 36, 6.5], [200, 16, 9.5]],
  z: [172, 46],
  confetti: [120, 60],
};
const SMOKE = puffs("smoke", 6, 128, 128, 10, C.smoke);

const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const WING = "M88 156C74 148 58 130 52 112C62 118 68 116 70 108C76 116 82 114 84 106C88 122 92 140 96 154Z";
const HORN = "M84 66C80 56 79 46 82 36C88 44 96 52 100 60Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-head)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 74);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-dragon">
  <defs>
    ${clay(`${u}-head`, 120, 100, 60, C.coral)}
    ${clay(`${u}-body`, 120, 178, 46, C.coral)}
    ${clay(`${u}-wingL`, 72, 130, 30, C.wing)}
    ${clay(`${u}-wingR`, 168, 130, 30, C.wing)}
    ${clay(`${u}-armL`, 88, 172, 20, C.coral)}
    ${clay(`${u}-armR`, 152, 172, 20, C.coral)}
    ${radial(`${u}-leg`, 110, 196, 44, [[0, C.coral[1]], [1, C.coral[2]]])}
    ${clay(`${u}-belly`, 120, 182, 30, C.cream)}
    ${clay(`${u}-snout`, 120, 126, 34, C.cream)}
    ${clay(`${u}-horn`, 90, 52, 20, C.gold)}
    ${radial(`${u}-flame`, 132, 132, 16, [[0, "#FFF3B0"], [0.45, C.gold[1]], [1, "#FF7A2E"]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="tail">
      <path d="M148 200C172 206 192 196 196 176" fill="none" stroke="${C.coral[1]}" stroke-width="16" stroke-linecap="round"/>
      <g data-part="tail-tip">
        <path d="M196 176C198 166 196 158 190 152" fill="none" stroke="${C.coral[1]}" stroke-width="13" stroke-linecap="round"/>
        <path d="M190 156C178 150 176 136 186 128C190 136 198 140 206 140C204 152 198 158 190 156Z" fill="${C.coral[2]}"/>
      </g>
    </g>
    <g data-part="left-wing"><path d="${WING}" fill="url(#${u}-wingL)"/><path d="M70 110C74 124 82 140 92 152M84 108C86 124 90 140 94 152" fill="none" stroke="${C.coral[2]}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/></g>
    <g data-part="right-wing"><path d="${mirror(WING)}" fill="url(#${u}-wingR)"/><path d="${mirror("M70 110C74 124 82 140 92 152M84 108C86 124 90 140 94 152")}" fill="none" stroke="${C.coral[2]}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/></g>
    <g data-part="left-leg"><rect x="88" y="190" width="27" height="24" rx="12" fill="url(#${u}-leg)"/><path d="M93 210V213M101 210V213M109 210V213" stroke="${C.cream[2]}" stroke-width="3" stroke-linecap="round"/></g>
    <g data-part="right-leg"><rect x="125" y="190" width="27" height="24" rx="12" fill="url(#${u}-leg)"/><path d="M131 210V213M139 210V213M147 210V213" stroke="${C.cream[2]}" stroke-width="3" stroke-linecap="round"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 142C152 142 168 170 168 192C168 205 156 209 142 209H98C84 209 72 205 72 192C72 170 88 142 120 142Z" fill="url(#${u}-body)"/>
      <path d="M120 152C138 152 146 168 146 184C146 198 136 204 120 204C104 204 94 198 94 184C94 168 102 152 120 152Z" fill="url(#${u}-belly)"/>
      <path d="M100 168C112 171 128 171 140 168M97 181C112 184 128 184 143 181M100 194C112 197 128 197 140 194" fill="none" stroke="${C.cream[2]}" stroke-width="2.4" stroke-linecap="round"/>
      <path data-shape="gloss" d="M80 180C80 166 86 156 96 150C100 148 103 152 100 155C92 161 88 170 88 180C88 186 80 186 80 180Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="left-horn"><path d="${HORN}" fill="url(#${u}-horn)"/></g>
      <g data-part="right-horn"><path d="${mirror(HORN)}" fill="url(#${u}-horn)"/></g>
      <path d="M110 52L116 40L122 50L128 38L132 52Z" fill="${C.coral[2]}"/>
      <ellipse cx="120" cy="102" rx="60" ry="52" fill="url(#${u}-head)"/>
      <path data-shape="gloss" d="M66 92C68 74 80 60 98 54C104 52 106 58 101 60C88 66 79 78 77 92C76 98 66 98 66 92Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="116" cy="54" rx="4" ry="2.4" fill="${C.white}" opacity="0.5"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="76" cy="118" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="164" cy="118" rx="9" ry="5.5" fill="${FX.blush}"/></g>
        <g data-part="snout">
          <ellipse cx="120" cy="128" rx="34" ry="21" fill="url(#${u}-snout)"/>
          <ellipse cx="109" cy="119" rx="3.4" ry="2.4" fill="${C.coral[2]}"/>
          <ellipse cx="131" cy="119" rx="3.4" ry="2.4" fill="${C.coral[2]}"/>
        </g>
        ${m.markup}
        ${e.left}
        ${e.right}
      </g>
    </g>

    <g data-part="left-arm"><rect x="79" y="155" width="18" height="34" rx="9" fill="url(#${u}-armL)"/><circle cx="88" cy="190" r="9" fill="${C.coral[2]}"/></g>
    <g data-part="right-arm"><rect x="143" y="155" width="18" height="34" rx="9" fill="url(#${u}-armR)"/><circle cx="152" cy="190" r="9" fill="${C.coral[2]}"/></g>
  </g>
  </g>
  <g data-part="breath">
    <g data-part="flame"><path d="M124 132C132 126 142 126 152 132C142 131 140 136 148 140C138 141 130 138 124 132Z" fill="url(#${u}-flame)"/></g>
    ${SMOKE.markup}
  </g>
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
  body: [120, 209],
  head: [120, 150], // neck
  face: [120, 110],
  snout: [120, 128],
  "left-horn": [92, 62],
  "right-horn": [148, 62],
  "left-wing": [92, 152], // wing root at the shoulder blade
  "right-wing": [148, 152],
  tail: [150, 200],
  "tail-tip": [196, 176],
  "left-cheek": [76, 118],
  "right-cheek": [164, 118],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [88, 160],
  "right-arm": [152, 160],
  "left-leg": [101, 196],
  "right-leg": [139, 196],
  breath: [128, 132],
  flame: [126, 132],
  ...SMOKE.origins,
  ...f0.origins,
};

export const DRAGON_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-wing": { rotation: [-40, 25] },
  "right-wing": { rotation: [-25, 40] },
  tail: { rotation: [-45, 40] },
  "tail-tip": { rotation: [-50, 50] },
  "left-arm": { rotation: [-20, 170] },
  "right-arm": { rotation: [-170, 75] },
  pupils: { x: [-4.9, 4.9], y: [-5.7, 5.7] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    snout: { scaleX: 1, scaleY: 1 },
    "left-horn": { rotation: 0 },
    "right-horn": { rotation: 0 },
    "left-wing": { rotation: 0, scaleX: 1.22, scaleY: 1.22 },
    "right-wing": { rotation: 0, scaleX: 1.22, scaleY: 1.22 },
    tail: { rotation: 0 },
    "tail-tip": { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 12 },
    "right-arm": { x: 0, y: 0, rotation: -12 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    flame: { scaleX: 0.2, scaleY: 0.2, opacity: 0 },
    ...SMOKE.rest,
    ...f0.rest,
  },
};

/** Wing flaps: both wings beat outward and back, n beats over dur. */
const flap = (tl, P, t0, n, dur, amp = 28) => {
  const b = dur / n;
  for (let i = 0; i < n; i++) {
    tl.to(P["left-wing"], { rotation: -amp, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["left-wing"], { rotation: 0, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
    tl.to(P["right-wing"], { rotation: amp, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["right-wing"], { rotation: 0, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
  }
};
/** One smoke stream: puffs leave the mouth, swell, drift up and fade, staggered. */
function smoke(tl, P, t0, drift = 1) {
  SMOKE.ids.forEach((i) => {
    const el = P[`smoke-${i}`];
    const t = t0 + i * 0.08;
    tl.set(el, { x: 0, y: 0, scaleX: 0.4, scaleY: 0.4, opacity: 0.95 }, t);
    tl.to(el, { x: (34 + i * 9) * drift, y: -24 - i * 7 + (i % 2) * 6, duration: 0.8, ease: "power2.out" }, t);
    tl.to(el, { scaleX: 1.3 + (i % 3) * 0.25, scaleY: 1.3 + (i % 3) * 0.25, duration: 0.8, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.4, ease: "power2.in" }, t + 0.45);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t + 0.9);
  });
}

const tailFlops = [{ part: "tail", amp: 8 }, { part: "tail-tip", amp: 16 }];
const states = {
  ...standardStates({
    armsRest: [12, -12],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 66, x: -12, y: -16 },
    wave: { part: "right-arm", rotation: -152, swing: 32, x: 3, y: -6 },
    flops: tailFlops,
    hop: 28,
    jump: 50,
    pose: {
      sad: { "left-wing": { rotation: 18 }, "right-wing": { rotation: -18 }, tail: { rotation: 30 }, "tail-tip": { rotation: 24 } },
      sleep: { "left-wing": { rotation: 14 }, "right-wing": { rotation: -14 }, tail: { rotation: 36 }, "tail-tip": { rotation: -30 } },
      thinking: { mouth: { x: -5 } },
      walk: (dir) => ({ snout: { scaleX: 0.9 }, tail: { rotation: -14 } }),
    },
    extra: {
      happy: (tl, { P }) => flap(tl, P, 0, 3, 0.9, 26),
      celebrate: (tl, { P }) => {
        flap(tl, P, 0.22, 4, 1.2, 34);
        smoke(tl, P, 0.7, 0.7);
      },
      idle: (tl, { P }) => {
        flap(tl, P, 3.6, 1, 0.4, 14);
        // a lazy wisp from the nostrils
        tl.set(P["smoke-0"], { x: -6, y: -10, scaleX: 0.3, scaleY: 0.3, opacity: 0.7 }, 0.3);
        tl.to(P["smoke-0"], { x: -2, y: -44, scaleX: 0.8, scaleY: 0.8, duration: 1.2, ease: "power1.out" }, 0.3);
        tl.to(P["smoke-0"], { opacity: 0, duration: 0.6, ease: "power2.in" }, 0.9);
        tl.set(P["smoke-0"], { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, 1.6);
      },
      sleep: (tl, { P }) => {
        tl.to([P["left-wing"], P["right-wing"]], { rotation: (i) => (i ? -10 : 10), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      },
      wave: (tl, { P }) => tl.to(P["left-wing"], { rotation: -14, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 1.9,
    blink: false,
    pose: { look: [0.3, -0.2], parts: { "left-arm": { rotation: 30 }, "right-arm": { rotation: -30 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // inhale: lean back, chest and cheeks swell, wings spread
      tl.to(P.head, { rotation: -9, y: -3, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P.rig, { scaleY: 1.06, scaleX: 1.04, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P.body, { scaleX: 1.08, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.35, scaleY: 1.35, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.3, ease: "power2.inOut" }, 0.1);
      tl.to(P["left-wing"], { rotation: -30, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P["right-wing"], { rotation: 30, duration: 0.45, ease: "power2.inOut" }, 0);
      // blow: head thrusts forward, body squashes, smoke + a flicker of flame
      tl.to(P.head, { rotation: 7, y: 0, duration: 0.16, ease: "power3.out" }, 0.48);
      tl.to(P.rig, { ...sq(0.1), duration: 0.16, ease: "power3.out" }, 0.48);
      tl.to(P.body, { scaleX: 1, duration: 0.3, ease: "power2.out" }, 0.48);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.out" }, 0.48);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 0.12, ease: "power2.out" }, 0.48);
      tl.to(P.flame, { opacity: 1, scaleX: 1.2, scaleY: 1, duration: 0.12, ease: "power3.out" }, 0.5)
        .to(P.flame, { scaleX: 0.9, scaleY: 1.15, duration: 0.08, ease: "sine.inOut" }, 0.62)
        .to(P.flame, { scaleX: 1.1, scaleY: 0.9, duration: 0.08, ease: "sine.inOut" }, 0.7)
        .to(P.flame, { opacity: 0, scaleX: 0.3, scaleY: 0.3, duration: 0.18, ease: "power2.in" }, 0.78);
      smoke(tl, P, 0.52);
      tl.to(P["left-wing"], { rotation: 0, duration: 0.4, ease: "back.out(2)" }, 0.5);
      tl.to(P["right-wing"], { rotation: 0, duration: 0.4, ease: "back.out(2)" }, 0.5);
      // cough cough, then a proud grin
      [1.1, 1.3].forEach((t) => {
        tl.to(P.rig, { ...sq(0.07), duration: 0.07, ease: "power2.out" }, t).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.12, ease: "back.out(3)" }, t + 0.07);
        tl.to(P.head, { rotation: 3, duration: 0.07, ease: "power2.out" }, t).to(P.head, { rotation: 0, duration: 0.12, ease: "back.out(2)" }, t + 0.07);
      });
      tl.to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }, 1.5);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.45);
      tl.to(P["tail-tip"], { keyframes: [{ rotation: -24, duration: 0.4, ease: "power2.inOut" }, { rotation: 20, duration: 0.3, ease: "power3.out" }, { rotation: -8, duration: 0.4, ease: "sine.inOut" }, { rotation: 0, duration: 0.5, ease: "sine.out" }] }, 0);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [62, -62],
    extra: {
      dragged: { "left-wing": { rotation: -24 }, "right-wing": { rotation: 24 }, tail: { rotation: 20 } },
      scared: { "left-wing": { rotation: -36 }, "right-wing": { rotation: 36 }, tail: { rotation: -30 }, "tail-tip": { rotation: 30 } },
    },
  }),
};

export const dragonDefinition = {
  name: "dragon",
  label: "Dragon character",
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
  easing: {
    ...BASE_EASING,
    "left-wing": ["back.out(1.8)", 1.1],
    "right-wing": ["back.out(1.8)", 1.1],
    tail: ["back.out(1.4)", 1.3],
    "tail-tip": ["elastic.out(1, 0.45)", 1.6],
  },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createDragon(container, options = {}) {
  const api = createCharacter(container, dragonDefinition, options);
  shadow("x", 74).flatten(api, 12);
  return api;
}

export default {
  name: "dragon",
  title: "Dragon",
  nickname: "Ember",
  category: "characters",
  tagline: "Proud little hothead, all bluster",
  create: createDragon,
  states: [...DRAGON_STATES, "signature"],
};
