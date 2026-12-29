/**
 * PIZZA ("Pepper") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a chunky pizza slice standing on its point, a puffy toasted crust along the
 *           top, a thin rim of tomato sauce, melty cheese that drips over the edges, three
 *           pepperoni discs and a loose cheese drip on the right edge. Stubby crust arms
 *           and two little feet beside the tip. The face sits on the cheese.
 *   Palette (3 hues): crust #FFDDA1 / #F2AE57 / #C77A2E, cheese #FFF3A6 / #FFD43B / #E9A514,
 *           pepperoni #FF8C7A / #E5483A / #A62B22 (sauce shares the pepperoni hue) (+ ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the cheese and crust, soft ground shadow.
 *   Personality: cheesy, warm, a crowd-pleaser. Loves to share; the loose cheese drip
 *           dangles with every move and the crust puffs up when it is proud.
 *
 * Signature: cheese stretch. Grabs the loose cheese drip off its own edge, pulls it out
 * into a long wobbling string, then lets go: it snaps back, slaps into place and the
 * whole slice jiggles.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, drop, SPARKLES_ON } from "../../../src/rig/kit.js";

export const PIZZA_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  crust: ["#FFDDA1", "#F2AE57", "#C77A2E"],
  cheese: ["#FFF3A6", "#FFD43B", "#E9A514"],
  pep: ["#FF8C7A", "#E5483A", "#A62B22"],
  sauce: ["#F2654E", "#D93A2E", "#A62B22"],
  white: FX.white,
};
const EYE = { cx: [105, 135], cy: 120, rx: 12, ry: 15 };
const MOUTH = { cx: 120, cy: 147, s: 0.5 };
const FXPOS = {
  sparkles: [[26, 70, 10], [214, 60, 8]],
  tear: [96, 138],
  sweat: [184, 50],
  dots: [[176, 46, 4.5], [190, 28, 6.5], [206, 6, 9.5]],
  z: [178, 46],
  confetti: [120, 50],
};
const r1 = (n) => Math.round(n * 10) / 10;

// cheese outline: top edge y 90, sides slope to the tip at y 184
const K = 0.681;
const xr = (y) => 188 - K * (y - 90);
const xl = (y) => 52 + K * (y - 90);
/** a drip hanging off a slice edge between heights ya < yb (side 1 right, -1 left) */
function drip(side, ya, yb, len) {
  const ex = side > 0 ? xr : xl;
  const ax = ex(ya), bx = ex(yb), by = yb + len, mx = (ax + bx) / 2;
  const down = `C${r1(ax + side)} ${r1(ya + len * 0.6)} ${r1(ax + side * 0.5)} ${r1(by)} ${r1(mx)} ${r1(by)}C${r1(bx - side * 1.5)} ${r1(by)} ${r1(bx)} ${r1(yb + len * 0.45)} ${r1(bx)} ${yb}`;
  const up = `C${r1(bx)} ${r1(yb + len * 0.45)} ${r1(bx - side * 1.5)} ${r1(by)} ${r1(mx)} ${r1(by)}C${r1(ax + side * 0.5)} ${r1(by)} ${r1(ax + side)} ${r1(ya + len * 0.6)} ${r1(ax)} ${ya}`;
  return side > 0 ? `L${r1(ax)} ${ya}${down}` : `L${r1(bx)} ${yb}${up}`;
}
const CHEESE = `M52 90H188${drip(1, 150, 160, 9)}L124 184C122 189 118 189 116 184${drip(-1, 112, 128, 16)}Z`;
const DOUGH = "M38 88H202L128 198C124 204 116 204 112 198Z";
const SAUCE = "M45 89H195L126 191C123 196 117 196 114 191Z";
const CRUST = "M34 96C22 94 22 70 38 68C46 57 66 55 78 61C90 53 108 53 120 59C132 53 150 53 162 61C174 55 194 57 202 68C218 70 218 94 206 96C170 103 70 103 34 96Z";
const CRUST_GLOSS = "M42 72C48 63 60 61 70 63C74 64 73 68 69 68C61 68 54 70 49 75C46 78 40 76 42 72Z";
const CHEESE_GLOSS = "M60 98C64 110 72 121 82 131C85 134 81 138 78 135C68 125 60 112 56 100C55 95 59 94 60 98Z";
const TOAST = [[62, 66], [100, 60], [142, 60], [182, 66], [84, 90], [158, 90], [120, 94]];
const PEPS = [[78, 106, 10], [165, 102, 10], [120, 170, 9]];
const GLOB = drop(167, 129, 1.3);
const STRING = "M162 120H172C175 120 175 129 172 129H162C159 129 159 120 162 120Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-cheese)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  const toast = TOAST.map(([x, y], i) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (3 + (i % 2)) + '" ry="2.2" fill="' + C.crust[2] + '" opacity="0.4"/>').join("");
  const peps = PEPS.map(([x, y, r]) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + u + '-pep)"/>' +
    '<circle cx="' + (x + 3) + '" cy="' + (y + 3) + '" r="1.6" fill="' + C.pep[2] + '" opacity="0.6"/>' +
    '<circle cx="' + (x - 3) + '" cy="' + (y + 4) + '" r="1.2" fill="' + C.pep[2] + '" opacity="0.6"/>' +
    '<ellipse cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.4) + '" rx="' + r1(r * 0.32) + '" ry="' + r1(r * 0.2) + '" fill="' + C.white + '" opacity="0.35"/>').join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-pizza">
  <defs>
    ${clay(`${u}-dough`, 120, 130, 70, C.crust)}
    ${clay(`${u}-crust`, 120, 78, 80, C.crust)}
    ${clay(`${u}-sauce`, 120, 130, 70, C.sauce)}
    ${clay(`${u}-cheese`, 120, 124, 66, C.cheese)}
    ${clay(`${u}-glob`, 167, 126, 12, C.cheese)}
    ${clay(`${u}-pep`, 120, 120, 10, C.pep)}
    ${clay(`${u}-armL`, 46, 120, 14, C.crust)}
    ${clay(`${u}-armR`, 194, 120, 14, C.crust)}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.crust[1]], [1, C.crust[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="107" cy="206" rx="12" ry="7.5" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="133" cy="206" rx="12" ry="7.5" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="${DOUGH}" fill="url(#${u}-dough)"/>
      <path d="${SAUCE}" fill="url(#${u}-sauce)"/>
      <path data-shape="cheese" d="${CHEESE}" fill="url(#${u}-cheese)"/>
      ${peps}
      <path data-shape="gloss" d="${CHEESE_GLOSS}" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="crust">
      <path d="${CRUST}" fill="url(#${u}-crust)"/>
      ${toast}
      <path d="${CRUST_GLOSS}" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="94" cy="141" rx="7" ry="4.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="146" cy="141" rx="7" ry="4.5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="string"><path d="${STRING}" fill="${C.cheese[1]}"/><path d="M163 122H171" stroke="${C.cheese[0]}" stroke-width="1.6" stroke-linecap="round"/></g>
    <g data-part="glob"><path d="${GLOB}" fill="url(#${u}-glob)"/><ellipse cx="163" cy="124" rx="2.4" ry="3.6" fill="${C.white}" opacity="0.35"/></g>

    <g data-part="left-arm"><rect x="39" y="108" width="15" height="27" rx="7.5" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="186" y="108" width="15" height="27" rx="7.5" fill="url(#${u}-armR)"/></g>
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
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 204],
  crust: [120, 98],
  head: [120, 150],
  face: [120, 130],
  string: [162, 124.5],
  glob: [165, 118],
  "left-cheek": [94, 141],
  "right-cheek": [146, 141],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [46.5, 112],
  "right-arm": [193.5, 112],
  "left-leg": [107, 203],
  "right-leg": [133, 203],
  ...f0.origins,
};
export const PIZZA_LIMITS = {
  glob: { rotation: [-20, 20], x: [0, 56], y: [-9, 1] },
  string: { scaleX: [0.5, 6.1], rotation: [-6, 2] },
  crust: { rotation: [-6, 6], scale: [0.9, 1.1] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 60] },
  pupils: { x: [-4.2, 4.2], y: [-5, 5] },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    crust: { y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    string: { rotation: 0, scaleX: 0.5, scaleY: 1 },
    glob: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};
/** Crust puff: the crust squashes and springs after an impact. */
const puff = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.crust, { keyframes: [{ scaleY: 1 - 0.12 * a, scaleX: 1 + 0.04 * a, y: 3 * a, duration: 0.08 * k, ease: "power2.out" }, { scaleY: 1 + 0.06 * a, scaleX: 0.99, y: -2 * a, duration: 0.12 * k, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, y: 0, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);

const states = {
  ...standardStates({
    armsRest: [14, -14],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 50, x: -30, y: 22 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -4 },
    flops: [{ part: "glob", amp: 8 }],
    hop: 26,
    jump: 44,
    pose: {
      sad: { crust: { y: 3, rotation: -3 } },
      sleep: { crust: { rotation: -4, y: 3 } },
      thinking: { crust: { rotation: 3 } },
      happy: { crust: { scaleX: 1.04, scaleY: 1.04 } },
      walk: (dir) => ({ crust: { rotation: -3 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => {
        puff(tl, P, 0.9, 0.3);
        puff(tl, P, 2.9, 0.3);
      },
      happy: (tl, { P }) => puff(tl, P, 0.66, 0.8, 0.66),
      celebrate: (tl, { P }) => puff(tl, P, 0.96, 1.2),
      walk: (tl, { P }) => [0.225, 0.675].forEach((t) => puff(tl, P, t, 0.4, 0.4)),
      sad: (tl, { P }) => tl.to(P.crust, { rotation: -5, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    pose: { look: [0, 0], morph: { mouth: "grin" }, parts: { "left-arm": { rotation: 14 }, "right-arm": { rotation: -14, x: 0, y: 0 } } },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const RA = P["right-arm"], LA = P["left-arm"];
      const eyesOpen = [P["left-eye-open"], P["right-eye-open"]];
      // reach: squash down, lean in and grab the loose drip off the right edge
      tl.to(P.rig, { ...sq(0.1), duration: 0.26, ease: "power2.in" }, 0);
      tl.to(P.spin, { rotation: 4, duration: 0.26, ease: "power2.out" }, 0);
      tl.to(RA, { rotation: 60, x: 0, y: 0, duration: 0.26, ease: "back.out(1.6)" }, 0);
      tl.to(look, { x: 0.8, y: 0.35, duration: 0.2, ease: "power2.out" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.18, ease: "power2.out" }, 0.05);
      tl.to(P.glob, { scaleX: 0.88, scaleY: 0.92, duration: 0.08, ease: "power2.out" }, 0.26);
      // pull: lean back, the cheese string stretches long and thin
      tl.to(P.rig, { ...sq(-0.05), duration: 0.5, ease: "power2.out" }, 0.34);
      tl.to(P.spin, { rotation: -7, duration: 0.56, ease: "power2.inOut" }, 0.34);
      tl.to(RA, { rotation: -68, x: 4, y: 0, duration: 0.56, ease: "power2.inOut" }, 0.34);
      tl.to(LA, { rotation: 40, duration: 0.4, ease: "back.out(2)" }, 0.34);
      tl.to(P.glob, { x: 56, y: -5, scaleX: 1, scaleY: 1, duration: 0.56, ease: "power2.inOut" }, 0.34);
      tl.to(P.string, { scaleX: 6.1, scaleY: 0.55, rotation: -2, duration: 0.56, ease: "power2.inOut" }, 0.34);
      tl.to(look, { x: 1, y: 0, duration: 0.4, ease: "power2.inOut" }, 0.34);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm2), duration: 0.2, ease: "power2.out" }, 0.4);
      tl.to(eyesOpen, { scaleY: 0.85, duration: 0.3, ease: "power2.inOut" }, 0.4);
      // the stretched string wobbles
      tl.to(P.string, { keyframes: [{ rotation: -6, scaleY: 0.45, duration: 0.07, ease: "sine.inOut" }, { rotation: 2, scaleY: 0.55, duration: 0.07, ease: "sine.inOut" }, { rotation: -4, duration: 0.06, ease: "sine.inOut" }, { rotation: -2, duration: 0.05, ease: "sine.inOut" }] }, 0.9);
      tl.to(P.glob, { keyframes: [{ y: -9, duration: 0.07, ease: "sine.inOut" }, { y: 1, duration: 0.07, ease: "sine.inOut" }, { y: -7, duration: 0.06, ease: "sine.inOut" }, { y: -5, duration: 0.05, ease: "sine.inOut" }] }, 0.9);
      // snap: it slips, the string whips back and the drip slaps into place
      tl.to(P.string, { scaleX: 0.5, scaleY: 1, rotation: 0, duration: 0.1, ease: "power3.in" }, 1.15);
      tl.to(P.glob, { x: 0, y: 0, duration: 0.1, ease: "power3.in" }, 1.15);
      tl.to(P.glob, { scaleX: 1.35, scaleY: 0.7, duration: 0.06, ease: "power2.out" }, 1.25).to(P.glob, { scaleX: 1, scaleY: 1, duration: 0.55, ease: "elastic.out(1.2, 0.35)" }, 1.31);
      tl.to(RA, { rotation: -14, x: 0, y: 0, duration: 0.4, ease: "back.out(2.5)" }, 1.15);
      tl.to(LA, { rotation: 14, duration: 0.4, ease: "back.out(2)" }, 1.2);
      tl.to(look, { x: 0, y: 0, duration: 0.25, ease: "power2.out" }, 1.15);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.1, ease: "power2.out" }, 1.15).to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.55);
      tl.to(eyesOpen, { scaleX: 1.15, scaleY: 1.18, duration: 0.1, ease: "back.out(2)" }, 1.15).to(eyesOpen, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "power2.inOut" }, 1.55);
      // the whole slice jiggles from the slap
      tl.to(P.rig, { ...sq(0.12), duration: 0.07, ease: "power2.out" }, 1.25).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1.1, 0.35)" }, 1.32);
      tl.to(P.spin, { keyframes: [{ rotation: 6, duration: 0.1, ease: "power2.out" }, { rotation: -4, duration: 0.12, ease: "sine.inOut" }, { rotation: 2, duration: 0.12, ease: "sine.inOut" }, { rotation: 0, duration: 0.14, ease: "sine.out" }] }, 1.22);
      puff(tl, P, 1.25, 1.3);
      // proud cheesy grin
      tl.to(eyesOpen, { scaleY: 0.1, opacity: 0, duration: 0.15, ease: "power2.in" }, 1.75);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 1.8);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { ...e0.rest["left-eye-happy"], duration: 0.15, ease: "power2.in" }, 2.2);
      tl.to(eyesOpen, { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 2.22);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.2, ease: "back.out(2)" }, 1.8).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.2, ease: "power2.inOut" }, 2.18);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.3).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.0);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { dragged: { glob: { rotation: 18 } }, scared: { crust: { y: -6 } } } }),
};

export const pizzaDefinition = {
  name: "pizza",
  label: "Pizza character",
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
  easing: { ...BASE_EASING, glob: ["elastic.out(1.2, 0.4)", 1.3], crust: ["elastic.out(1, 0.5)", 1.2] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createPizza(container, options = {}) {
  const api = createCharacter(container, pizzaDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "pizza",
  title: "Pizza",
  nickname: "Pepper",
  category: "characters",
  tagline: "Cheesy, warm, a crowd-pleaser",
  create: createPizza,
  states: [...PIZZA_STATES, "signature"],
};
