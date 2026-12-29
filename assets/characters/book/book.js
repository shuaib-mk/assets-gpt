/**
 * BOOK ("Page") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a thick hardcover book standing upright, the front cover facing us with a
 *           rounded spine hinge on the left, cream page edges peeking out at the top and
 *           right, a gold title plate, a red ribbon bookmark curling out of the top and
 *           hanging down the side, stubby arms and two little feet.
 *   Palette (3 hues): cover #8ED6FF / #3FA4F0 / #1F6FC0, pages #FFFCEF / #F6E9C6 / #D9C28F,
 *           ribbon #FF9A92 / #F0504F / #B8323A (+ gold plate, ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the cover, soft
 *           ground shadow.
 *   Personality: a cosy know-it-all who loves a good story. Bookish and a little proud,
 *           the ribbon swishes after every move like a tail.
 *
 * Signature: story time. Leans back, the cover swings open, the pages fan and flutter,
 * a paper star and heart pop out, then it snaps shut with a satisfied grin.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, star5, SPARKLES_ON } from "../../../src/rig/kit.js";

export const BOOK_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  cover: ["#8ED6FF", "#3FA4F0", "#1F6FC0"],
  page: ["#FFFCEF", "#F6E9C6", "#D9C28F"],
  ribbon: ["#FF9A92", "#F0504F", "#B8323A"],
  white: FX.white,
};
const EYE = { cx: [103, 137], cy: 102, rx: 13, ry: 16 };
const MOUTH = { cx: 120, cy: 134, s: 0.52 };
const FXPOS = {
  sparkles: [[30, 50, 10], [214, 40, 8]],
  tear: [97, 122],
  sweat: [178, 52],
  dots: [[182, 30, 4.5], [196, 14, 6.5], [212, -6, 9.5]],
  z: [182, 32],
  confetti: [120, 30],
};
// front cover 60..164 x 46..202, page block peeks out by (+10, -6), back cover by (+16, -11)
const SPINE = 62;
const RIBBON = "M150 46C150 32 162 24 174 30C184 35 188 50 190 66L193 102L186 95L179 103L178 68C177 54 174 42 168 38C162 35 158 40 158 46Z";
const heart = (x, y, s) =>
  `M${x} ${y + s * 0.9}C${x - s * 1.5} ${y} ${x - s * 0.9} ${y - s * 1.1} ${x} ${y - s * 0.35}C${x + s * 0.9} ${y - s * 1.1} ${x + s * 1.5} ${y} ${x} ${y + s * 0.9}Z`;
const LEAVES = [1, 2, 3];
const lines = (x0, x1, y0, n, gap, fill) =>
  Array.from({ length: n }, (_, i) => `<rect x="${x0}" y="${y0 + i * gap}" width="${(x1 - x0) * (i % 3 === 2 ? 0.6 : 1)}" height="3" rx="1.5" fill="${fill}"/>`).join("");

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-cover)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  const arm = (side) => {
    const x = side === "left" ? 48 : 172;
    const hx = side === "left" ? 55 : 179;
    return `<g data-part="${side}-arm"><rect x="${x}" y="134" width="14" height="30" rx="7" fill="url(#${u}-arm${side})"/><circle cx="${hx}" cy="166" r="8.5" fill="url(#${u}-hand${side})"/></g>`;
  };
  // one page sheet as seen through the open cover (same look as the page block face)
  const sheet = (id) => `<rect x="64" y="50" width="98" height="148" rx="5" fill="url(#${u}-${id})"/>${lines(78, 148, 70, 9, 13, C.page[2])}`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-book">
  <defs>
    ${clay(`${u}-cover`, 112, 124, 82, C.cover)}
    ${clay(`${u}-back`, 128, 112, 82, [C.cover[1], C.cover[2], "#164F8C"])}
    ${clay(`${u}-inside`, 112, 124, 82, [C.cover[1], C.cover[2], "#164F8C"])}
    ${clay(`${u}-pages`, 120, 118, 82, C.page)}
    ${clay(`${u}-sheet`, 112, 124, 76, C.page)}
    ${clay(`${u}-leaf`, 112, 124, 76, [C.white, C.page[0], C.page[1]])}
    ${clay(`${u}-ribbon`, 176, 60, 34, C.ribbon)}
    ${clay(`${u}-plate`, 120, 168, 30, ["#FFE58A", FX.gold, "#D99A00"])}
    ${clay(`${u}-armleft`, 55, 150, 16, C.cover)}
    ${clay(`${u}-armright`, 179, 150, 16, C.cover)}
    ${clay(`${u}-handleft`, 55, 166, 9, C.page)}
    ${clay(`${u}-handright`, 179, 166, 9, C.page)}
    ${clay(`${u}-foot`, 120, 206, 30, C.cover)}
    ${clay(`${u}-star`, 104, 104, 14, ["#FFF3B0", FX.gold, FX.orange])}
    ${clay(`${u}-heart`, 92, 112, 12, ["#FFC2DA", "#FF7BAC", "#E0457F"])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="95" cy="207" rx="14" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="139" cy="207" rx="14" ry="8" fill="url(#${u}-foot)"/></g>

    <g data-part="head">
      <g data-part="body">
        <rect data-shape="body" x="76" y="35" width="104" height="156" rx="12" fill="url(#${u}-back)"/>
        <rect x="68" y="40" width="106" height="156" rx="7" fill="url(#${u}-pages)"/>
        <path d="M80 43H166M80 46.5H166" stroke="${C.page[2]}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M167.5 54V190M171 52V188" stroke="${C.page[2]}" stroke-width="1.6" stroke-linecap="round"/>
        <g data-part="ribbon"><path d="${RIBBON}" fill="url(#${u}-ribbon)"/><path d="M182 56C184 66 185 80 186 92" fill="none" stroke="${C.ribbon[0]}" stroke-width="2" stroke-linecap="round" opacity="0.7"/></g>
        <g data-part="page">${sheet("sheet")}</g>
      </g>
      <g data-part="cover">
        <g data-part="cover-in">
          <rect x="60" y="46" width="104" height="156" rx="12" fill="url(#${u}-inside)"/>
          <rect x="68" y="54" width="88" height="140" rx="6" fill="${C.page[1]}"/>
          <path d="${heart(112, 122, 14)}" fill="${C.cover[0]}" opacity="0.6"/>
        </g>
        <g data-part="cover-out">
          <rect data-shape="head" x="60" y="46" width="104" height="156" rx="12" fill="url(#${u}-cover)"/>
          <rect x="60" y="46" width="16" height="156" rx="8" fill="${C.cover[2]}" opacity="0.45"/>
          <path d="M78 52V196" stroke="${C.cover[2]}" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>
          <path d="M62 64H76M62 184H76" stroke="${FX.gold}" stroke-width="4" stroke-linecap="round"/>
          <rect x="96" y="160" width="48" height="22" rx="7" fill="url(#${u}-plate)"/>
          <rect x="104" y="166" width="32" height="3.4" rx="1.7" fill="#B07A00" opacity="0.7"/>
          <rect x="110" y="173" width="20" height="3.4" rx="1.7" fill="#B07A00" opacity="0.7"/>
          <path data-shape="gloss" d="M84 104C84 80 88 64 98 56C102 53 106 57 103 60C95 68 92 82 92 104C92 110 84 110 84 104Z" fill="${C.white}" opacity="0.35"/>
          <ellipse cx="150" cy="58" rx="6" ry="3.4" fill="${C.white}" opacity="0.35"/>
          <g data-part="face">
            <g data-part="left-cheek"><ellipse cx="88" cy="122" rx="8" ry="5" fill="${FX.blush}"/></g>
            <g data-part="right-cheek"><ellipse cx="152" cy="122" rx="8" ry="5" fill="${FX.blush}"/></g>
            ${e.left}
            ${e.right}
            ${m.markup}
          </g>
        </g>
      </g>
      ${LEAVES.map((i) => `<g data-part="leaf-${i}">${sheet("leaf")}</g>`).join("")}
      ${arm("left")}
      ${arm("right")}
    </g>
    <g data-part="story-star"><path d="${star5(104, 104, 14)}" fill="url(#${u}-star)"/><circle cx="100" cy="99" r="2.6" fill="${C.white}" opacity="0.8"/></g>
    <g data-part="story-heart"><path d="${heart(92, 112, 11)}" fill="url(#${u}-heart)"/><circle cx="87" cy="108" r="2.2" fill="${C.white}" opacity="0.8"/></g>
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
  ...shadow("x", 66).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 124],
  head: [120, 202], // the whole book rocks on its bottom edge
  body: [120, 196],
  page: [SPINE, 124],
  cover: [SPINE, 124],
  "cover-in": [SPINE, 124],
  "cover-out": [SPINE, 124],
  ...Object.fromEntries(LEAVES.map((i) => [`leaf-${i}`, [SPINE + 2, 124]])),
  ribbon: [156, 40],
  face: [120, 112],
  "left-cheek": [88, 122],
  "right-cheek": [152, 122],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [58, 138],
  "right-arm": [176, 138],
  "left-leg": [95, 203],
  "right-leg": [139, 203],
  "story-star": [104, 104],
  "story-heart": [92, 112],
  ...f0.origins,
};
export const BOOK_LIMITS = {
  head: { rotation: [-14, 14] },
  ribbon: { rotation: [-30, 30] },
  cover: { scaleX: [-0.62, 1] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-4.6, 4.6], y: [-5.3, 5.3] },
};
const HIDDEN = { ...T, scaleX: 0.3, scaleY: 0.3, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    cover: { scaleX: 1 },
    "cover-in": { opacity: 0 },
    "cover-out": { opacity: 1 },
    ...Object.fromEntries(LEAVES.map((i) => [`leaf-${i}`, { scaleX: 1, opacity: 0 }])),
    ribbon: { rotation: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    "story-star": HIDDEN,
    "story-heart": HIDDEN,
    ...f0.rest,
  },
};

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 70, x: -16, y: -4 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "ribbon", amp: 9 }],
    hop: 28,
    jump: 50,
    headShift: 4,
    pose: {
      sad: { ribbon: { rotation: 10 } },
      sleep: { ribbon: { rotation: 8 } },
      thinking: { ribbon: { rotation: -6 } },
      walk: (dir) => ({ ribbon: { rotation: -8 * dir } }),
    },
    extra: {
      // a little page-ruffle breath: the cover lifts off the pages and settles
      idle: (tl, { P }) => tl.to(P.cover, { scaleX: 0.96, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.2),
      happy: (tl, { P }) => tl.to(P.cover, { scaleX: 0.9, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.62),
      sleep: (tl, { P }) => tl.to(P.cover, { scaleX: 0.97, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 3.0,
    blink: false,
    pose: { look: [0, -0.2], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      const eyesOpen = [P["left-eye-open"], P["right-eye-open"]];
      const eyesHappy = [P["left-eye-happy"], P["right-eye-happy"]];
      // anticipation: crouch and lean back, eyes wide, an excited little "oo"
      tl.to(P.rig, { ...sq(0.14), duration: 0.26, ease: "power2.in" }, 0);
      tl.to(P.head, { rotation: -6, duration: 0.26, ease: "power2.in" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.15, ease: "power2.out" }, 0);
      tl.to(eyesOpen, { scaleX: 1.15, scaleY: 1.15, duration: 0.2, ease: "back.out(2)" }, 0);
      tl.to(P["left-arm"], { rotation: -10, duration: 0.24, ease: "power2.in" }, 0);
      tl.to(P["right-arm"], { rotation: 10, duration: 0.24, ease: "power2.in" }, 0);
      // spring up and the cover swings open from the spine
      tl.to(P.rig, { ...sq(-0.1), y: -18, duration: 0.2, ease: "power2.out" }, 0.26).to(P.rig, { scaleX: 1, scaleY: 1, y: 0, duration: 0.22, ease: "power2.in" }, 0.46);
      tl.to(P.rig, { ...sq(0.08), duration: 0.07, ease: "power2.out" }, 0.68).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 0.75);
      tl.to(P.head, { rotation: 0, duration: 0.3, ease: "back.out(2)" }, 0.26);
      tl.to(P.cover, { scaleX: 0, duration: 0.14, ease: "power2.in" }, 0.28);
      tl.set(P["cover-out"], { opacity: 0 }, 0.42).set(P["cover-in"], { opacity: 1 }, 0.42);
      tl.to(P.cover, { scaleX: -0.6, duration: 0.34, ease: "back.out(2)" }, 0.42);
      tl.to(P["left-arm"], { rotation: 70, duration: 0.3, ease: "back.out(2)" }, 0.3).to(P["left-arm"], { rotation: 10, duration: 0.3, ease: "power2.inOut" }, 2.5);
      tl.to(P["right-arm"], { rotation: -70, duration: 0.3, ease: "back.out(2)" }, 0.3).to(P["right-arm"], { rotation: -10, duration: 0.3, ease: "power2.inOut" }, 2.5);
      // the pages fan over one after another and flutter
      LEAVES.forEach((i, k) => {
        const el = P[`leaf-${i}`];
        const t = 0.62 + k * 0.2;
        tl.set(el, { opacity: 1 }, t);
        tl.to(el, { scaleX: -0.55 + k * 0.08, duration: 0.32, ease: "power2.inOut" }, t);
        tl.to(el, { scaleX: -0.45 + k * 0.08, duration: 0.12, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.34);
        tl.to(el, { scaleX: 1, duration: 0.2, ease: "power2.in" }, 1.72 + (2 - k) * 0.03);
        tl.set(el, { opacity: 0 }, 1.98);
      });
      tl.to(P.ribbon, { rotation: -14, duration: 0.3, ease: "power2.out" }, 0.4).to(P.ribbon, { rotation: 10, duration: 0.4, ease: "sine.inOut" }, 0.7).to(P.ribbon, { rotation: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 1.1);
      // a paper star and a heart pop out of the story
      tl.to(P["story-star"], { opacity: 1, scaleX: 1.2, scaleY: 1.2, x: 22, y: -96, rotation: 200, duration: 0.6, ease: "back.out(1.6)" }, 1.1);
      tl.to(P["story-star"], { y: -88, duration: 0.3, ease: "sine.inOut" }, 1.7);
      tl.to(P["story-star"], { opacity: 0, scaleX: 0.5, scaleY: 0.5, duration: 0.25, ease: "power2.in" }, 2.3).set(P["story-star"], { ...HIDDEN }, 2.56);
      tl.to(P["story-heart"], { opacity: 1, scaleX: 1, scaleY: 1, x: -38, y: -70, rotation: -20, duration: 0.55, ease: "back.out(1.8)" }, 1.25);
      tl.to(P["story-heart"], { scaleX: 1.15, scaleY: 1.15, duration: 0.14, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.8);
      tl.to(P["story-heart"], { opacity: 0, scaleX: 0.5, scaleY: 0.5, duration: 0.25, ease: "power2.in" }, 2.3).set(P["story-heart"], { ...HIDDEN }, 2.56);
      // snap shut with a satisfied grin
      tl.to(P.cover, { scaleX: 0, duration: 0.12, ease: "power2.in" }, 1.86);
      tl.set(P["cover-in"], { opacity: 0 }, 1.98).set(P["cover-out"], { opacity: 1 }, 1.98);
      tl.to(P.cover, { scaleX: 1, duration: 0.16, ease: "power3.out" }, 1.98);
      tl.to(P.rig, { ...sq(0.16), duration: 0.08, ease: "power2.out" }, 2.1).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 2.18);
      tl.to(P.head, { rotation: 4, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.18);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "power2.inOut" }, 1.0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 2.0);
      tl.to(eyesOpen, { scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 2.0);
      tl.to(eyesHappy, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 2.04).to(eyesHappy, { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.72);
      tl.to(eyesOpen, { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 2.78);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.2, ease: "back.out(2)" }, 2.04).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.2, ease: "power2.inOut" }, 2.7);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 2.06).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.7);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { dragged: { ribbon: { rotation: 16 } }, scared: { cover: { scaleX: 0.92 } } } }),
};

export const bookDefinition = {
  name: "book",
  label: "Book character",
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
  easing: { ...BASE_EASING, ribbon: ["elastic.out(1.2, 0.35)", 1.6], cover: ["back.out(1.6)", 0.8] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createBook(container, options = {}) {
  const api = createCharacter(container, bookDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "book",
  title: "Book",
  nickname: "Page",
  category: "characters",
  tagline: "A cosy know-it-all who loves a good story",
  create: createBook,
  states: [...BOOK_STATES, "signature"],
};
