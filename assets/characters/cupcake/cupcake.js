/**
 * CUPCAKE ("Sprinkle") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a pleated paper wrapper that is the body, a golden cake top where the face
 *           lives, a three-tier swirl of frosting as a soft hat, rainbow sprinkles, a
 *           cherry on a curly stem, stubby arms from the wrapper sides, nub feet.
 *   Palette (5 hues): wrapper teal #7EE0D6 / #2EC4B6 / #1A9488, cake #FFE2A8 / #F6C26B / #D9963A,
 *           frosting #FFF0F6 / #FFC2DA / #F08BB4, cherry #FF7A7A / #E83A3A / #A81F2A,
 *           sprinkles from the FX palette (+ ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the frosting and wrapper, soft
 *          ground shadow.
 *   Personality: sweet, bubbly, a show-off. The frosting jiggles like jelly; the cherry
 *          is its pride and it checks it is still there.
 *
 * Signature: cherry pop. The cupcake squashes, the cherry launches, flips, and lands
 * back on top; the frosting wobbles and the sprinkles hop.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates } from "../../../src/rig/kit.js";

export const CUPCAKE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  wrap: ["#7EE0D6", "#2EC4B6", "#1A9488"],
  cake: ["#FFE2A8", "#F6C26B", "#D9963A"],
  frost: ["#FFF0F6", "#FFC2DA", "#F08BB4"],
  cherry: ["#FF7A7A", "#E83A3A", "#A81F2A"],
  stem: "#6B8E23",
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [104, 136], cy: 132, rx: 12, ry: 14 };
const MOUTH = { cx: 120, cy: 156, s: 0.5 };
const FXPOS = {
  sparkles: [[40, 70, 10], [200, 62, 8]],
  tear: [92, 150],
  sweat: [184, 74],
  dots: [[176, 56, 4.5], [190, 40, 6.5], [206, 20, 9.5]],
  z: [178, 52],
  confetti: [120, 40],
};
const SPRINKLES = [
  [88, 92, -30, FX.sky], [104, 80, 40, FX.gold], [140, 84, -50, FX.green], [154, 98, 20, FX.orange],
  [122, 70, 70, FX.sky], [98, 104, 10, FX.blush], [146, 110, -20, FX.gold], [118, 96, -60, FX.orange],
];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-cake)` });
  const m = mouth(u, { ...MOUTH, tongue: C.cherry[0] });
  const sh = shadow(u, 68);
  const f = fx(FXPOS);
  const pleats = [86, 98, 110, 122, 134, 146, 158].map((x, i) => `<path d="M${x - 2 + i * 0.3} 168L${x + (x - 120) * 0.12} 206" stroke="${C.wrap[2]}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`).join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-cupcake">
  <defs>
    ${clay(`${u}-wrap`, 120, 188, 46, C.wrap)}
    ${clay(`${u}-cake`, 120, 140, 50, C.cake)}
    ${clay(`${u}-frost1`, 120, 108, 62, C.frost)}
    ${clay(`${u}-frost2`, 120, 86, 44, C.frost)}
    ${clay(`${u}-frost3`, 120, 66, 26, C.frost)}
    ${clay(`${u}-cherry`, 120, 40, 14, C.cherry)}
    ${clay(`${u}-armL`, 80, 180, 16, C.wrap)}
    ${clay(`${u}-armR`, 160, 180, 16, C.wrap)}
    ${radial(`${u}-foot`, 108, 204, 30, [[0, C.wrap[1]], [1, C.wrap[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="104" cy="207" rx="13" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="136" cy="207" rx="13" ry="7" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M76 166H164C168 166 170 169 169 173L160 202C159 206 156 208 152 208H88C84 208 81 206 80 202L71 173C70 169 72 166 76 166Z" fill="url(#${u}-wrap)"/>
      ${pleats}
      <path d="M72 168C90 174 150 174 168 168" fill="none" stroke="${C.wrap[0]}" stroke-width="4" stroke-linecap="round"/>
      <path data-shape="gloss" d="M80 178L86 200C87 204 82 205 81 201L76 180C75 175 79 174 80 178Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <path d="M72 168C70 136 90 112 120 112C150 112 170 136 168 168C150 174 90 174 72 168Z" fill="url(#${u}-cake)"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="88" cy="150" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="152" cy="150" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <g data-part="frosting">
        <g data-part="frost-1"><path d="M62 118C56 104 70 92 88 94C96 84 144 84 152 94C170 92 184 104 178 118C174 126 164 124 158 120C150 128 134 128 128 122C122 128 106 128 100 122C92 128 76 128 70 122C68 122 64 122 62 118Z" fill="url(#${u}-frost1)"/></g>
        <g data-part="frost-2"><path d="M84 96C80 84 92 76 104 78C110 70 132 70 138 78C150 76 160 84 156 96C150 102 140 100 134 98C126 104 114 104 106 98C100 100 90 102 84 96Z" fill="url(#${u}-frost2)"/></g>
        <g data-part="frost-3"><path d="M100 78C98 66 108 56 120 56C132 56 142 66 140 78C134 84 106 84 100 78Z" fill="url(#${u}-frost3)"/><path d="M120 56C120 50 124 46 130 46" fill="none" stroke="${C.frost[1]}" stroke-width="8" stroke-linecap="round"/></g>
        <path data-shape="gloss" d="M70 108C72 100 78 96 86 96C90 96 90 100 87 101C81 102 77 105 76 110C75 114 69 113 70 108Z" fill="${C.white}" opacity="0.5"/>
        <g data-part="sprinkles">${SPRINKLES.map(([x, y, r, c]) => `<rect x="${x - 4.5}" y="${y - 1.6}" width="9" height="3.2" rx="1.6" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join("")}</g>
        <g data-part="cherry">
          <path d="M122 34C124 24 132 18 140 18" fill="none" stroke="${C.stem}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="120" cy="42" r="12" fill="url(#${u}-cherry)"/>
          <ellipse cx="115.5" cy="37.5" rx="4" ry="3" fill="${C.white}" opacity="0.75"/>
        </g>
      </g>
    </g>

    <g data-part="left-arm"><rect x="73" y="168" width="15" height="26" rx="7.5" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="152" y="168" width="15" height="26" rx="7.5" fill="url(#${u}-armR)"/></g>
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
  ...shadow("x", 68).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 208],
  head: [120, 168], // the cake top tilts on the wrapper rim
  face: [120, 142],
  frosting: [120, 122], // the swirl sits on the cake
  "frost-1": [120, 122],
  "frost-2": [120, 100],
  "frost-3": [120, 80],
  sprinkles: [120, 96],
  cherry: [120, 54], // resting point on the swirl tip
  "left-cheek": [88, 150],
  "right-cheek": [152, 150],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [80, 172],
  "right-arm": [160, 172],
  "left-leg": [104, 204],
  "right-leg": [136, 204],
  ...f0.origins,
};

export const CUPCAKE_LIMITS = {
  head: { rotation: [-15, 15] },
  frosting: { rotation: [-12, 12], scaleY: [0.8, 1.15] },
  cherry: { y: [-90, 0], rotation: [-360, 360] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 70] },
  pupils: { x: [-4.2, 4.2], y: [-4.7, 4.7] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    frosting: { rotation: 0, scaleX: 1, scaleY: 1 },
    "frost-1": { x: 0, scaleX: 1, scaleY: 1 },
    "frost-2": { x: 0, scaleX: 1, scaleY: 1 },
    "frost-3": { x: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    sprinkles: { y: 0, scaleX: 1, scaleY: 1 },
    cherry: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 16 },
    "right-arm": { x: 0, y: 0, rotation: -16 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};

/** Frosting jelly wobble: each tier sways a beat after the one below. Returns nothing; fits in `dur`. */
function jiggle(tl, P, t0, amp = 1, dur = 0.7) {
  ["frost-1", "frost-2", "frost-3"].forEach((k, i) => {
    const a = (3 + i * 2.5) * amp;
    tl.to(P[k], { keyframes: [{ x: a, duration: dur * 0.18, ease: "sine.out" }, { x: -a * 0.7, duration: dur * 0.24, ease: "sine.inOut" }, { x: a * 0.35, duration: dur * 0.24, ease: "sine.inOut" }, { x: 0, duration: dur * 0.24, ease: "sine.out" }] }, t0 + i * dur * 0.03);
  });
}
const squish = (tl, P, t, a = 1) =>
  tl.to(P.frosting, { keyframes: [{ scaleY: 1 - 0.12 * a, scaleX: 1 + 0.06 * a, duration: 0.08, ease: "power2.out" }, { scaleY: 1 + 0.05 * a, scaleX: 0.98, duration: 0.12, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, duration: 0.25, ease: "elastic.out(1, 0.5)" }] }, t);

const states = {
  ...standardStates({
    armsRest: [16, -16],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 66, x: -18, y: -10 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -4 },
    hop: 22,
    jump: 34,
    pose: {
      sad: { frosting: { scaleY: 0.9, rotation: 3 }, cherry: { rotation: 30, x: 6, y: 4 } },
      sleep: { frosting: { rotation: -4 }, cherry: { rotation: -24, x: -5, y: 2 } },
      thinking: { cherry: { rotation: 12 } },
      walk: (dir) => ({ frosting: { rotation: -3 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => {
        jiggle(tl, P, 1.2, 0.6, 0.9);
        tl.to(P.cherry, { rotation: 8, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      happy: (tl, { P }) => {
        squish(tl, P, 0.55);
        jiggle(tl, P, 0.12, 1.2, 0.8);
        tl.to(P.cherry, { y: -6, duration: 0.3, ease: "power2.out" }, 0.12).to(P.cherry, { y: 0, duration: 0.24, ease: "power2.in" }, 0.42);
      },
      celebrate: (tl, { P }) => {
        jiggle(tl, P, 0.92, 1.6, 0.9);
        squish(tl, P, 0.92, 1.4);
        tl.to(P.sprinkles, { y: -6, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, 0.92);
      },
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => jiggle(tl, P, t, 0.4, 0.2)),
      sleep: (tl, { P }) => tl.to(P.frosting, { scaleY: 0.97, scaleX: 1.015, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    track: false,
    pose: { look: [0, -0.6], morph: { mouth: "o" }, parts: { "left-arm": { rotation: 50 }, "right-arm": { rotation: -50 } } },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // wind up: squash down hard
      tl.to(P.rig, { ...sq(0.22), duration: 0.24, ease: "power2.in" }, 0);
      tl.to(P.frosting, { scaleY: 0.82, scaleX: 1.08, duration: 0.24, ease: "power2.in" }, 0);
      // pop: body springs, cherry launches high and flips
      tl.to(P.rig, { ...sq(-0.12), duration: 0.12, ease: "power3.out" }, 0.26).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 0.38);
      tl.to(P.frosting, { scaleY: 1.12, scaleX: 0.95, duration: 0.12, ease: "power3.out" }, 0.26).to(P.frosting, { scaleY: 1, scaleX: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.38);
      tl.to(P.cherry, { y: -62, duration: 0.42, ease: "power2.out" }, 0.26).to(P.cherry, { y: 0, duration: 0.38, ease: "power2.in" }, 0.68);
      tl.to(P.cherry, { rotation: 360, duration: 0.8, ease: "power1.inOut" }, 0.26).set(P.cherry, { rotation: 0 }, 1.06);
      tl.to(look, { y: -1, x: 0, duration: 0.3, ease: "power2.out" }, 0.26).to(look, { y: -0.2, duration: 0.35, ease: "power2.in" }, 0.68);
      tl.to(P.head, { rotation: -6, duration: 0.3, ease: "power2.out" }, 0.26).to(P.head, { rotation: 0, duration: 0.3, ease: "power2.in" }, 0.7);
      tl.to(P.sprinkles, { y: -8, scaleX: 1.05, scaleY: 1.05, duration: 0.14, ease: "power2.out" }, 0.26).to(P.sprinkles, { y: 0, scaleX: 1, scaleY: 1, duration: 0.3, ease: "bounce.out" }, 0.4);
      // catch: cherry lands, frosting squishes and jiggles, big grin
      tl.to(P.cherry, { scaleY: 0.75, scaleX: 1.2, duration: 0.06, ease: "power2.out" }, 1.06).to(P.cherry, { scaleY: 1, scaleX: 1, duration: 0.35, ease: "elastic.out(1.2, 0.4)" }, 1.12);
      squish(tl, P, 1.06, 1.3);
      jiggle(tl, P, 1.06, 1.5, 0.8);
      tl.to(P["left-arm"], { rotation: 140, duration: 0.25, ease: "back.out(2)" }, 1.08).to(P["left-arm"], { rotation: 50, duration: 0.4, ease: "power2.inOut" }, 1.55);
      tl.to(P["right-arm"], { rotation: -140, duration: 0.25, ease: "back.out(2)" }, 1.08).to(P["right-arm"], { rotation: -50, duration: 0.4, ease: "power2.inOut" }, 1.55);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.08);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.12, ease: "power2.in" }, 1.1);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 1.14);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [60, -60],
    extra: { dragged: { cherry: { rotation: 20 }, frosting: { rotation: 4 } }, scared: { cherry: { y: -8 }, frosting: { scaleY: 1.06 } } },
  }),
};

export const cupcakeDefinition = {
  name: "cupcake",
  label: "Cupcake character",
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
  easing: { ...BASE_EASING, frosting: ["elastic.out(1, 0.5)", 1.4], cherry: ["back.out(1.8)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createCupcake(container, options = {}) {
  const api = createCharacter(container, cupcakeDefinition, options);
  shadow("x", 68).flatten(api, 12);
  return api;
}

export default {
  name: "cupcake",
  title: "Cupcake",
  nickname: "Sprinkle",
  category: "characters",
  tagline: "Sweet, bubbly, a show-off",
  create: createCupcake,
  states: [...CUPCAKE_STATES, "signature"],
};
