/**
 * ALIEN ("Zib") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a wide egg-shaped mint head with huge wide-set eyes, two springy antennae
 *           tipped with glowing pink bulbs, a small round body in a silver suit with a
 *           collar and a gem belt, skinny arms and little feet. Its UFO waits off-stage.
 *   Palette (3 hues): skin #B5FFE9 / #5EE0C0 / #22A58A, suit #F4F7FB / #CBD5E1 / #8D9AAE,
 *           glow #FFC2F0 / #FF7AD9 / #D63FB0 (+ beam #FFF3A6, ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on the head, soft ground shadow.
 *   Personality: curious, friendly, a little lost. Studies everything with its head
 *           tilted; the antennae twitch toward anything new.
 *
 * Signature: beam-up. Its UFO swoops in and lifts it up in a tractor beam, it wiggles
 * happily in the light, then drops back down and the saucer zips away.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const ALIEN_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  skin: ["#B5FFE9", "#5EE0C0", "#22A58A"],
  suit: ["#F4F7FB", "#CBD5E1", "#8D9AAE"],
  glow: ["#FFC2F0", "#FF7AD9", "#D63FB0"],
  beam: "#FFF3A6",
  white: FX.white,
};
const EYE = { cx: [98, 142], cy: 94, rx: 16, ry: 19 };
const MOUTH = { cx: 120, cy: 126, s: 0.45 };
const FXPOS = {
  sparkles: [[28, 60, 10], [212, 50, 8]],
  tear: [88, 116],
  sweat: [180, 56],
  dots: [[178, 42, 4.5], [192, 26, 6.5], [208, 6, 9.5]],
  z: [180, 44],
  confetti: [120, 40],
};
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const STALK = "M102 48C100 38 96 28 90 20";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 64);
  const f = fx(FXPOS);
  const antenna = (side) => {
    const d = side === "left" ? STALK : mirror(STALK);
    const bx = side === "left" ? 89 : 151;
    return `<g data-part="${side}-antenna"><path d="${d}" fill="none" stroke="${C.skin[2]}" stroke-width="4" stroke-linecap="round"/><circle cx="${bx}" cy="17" r="7" fill="url(#${u}-glow${side})"/><circle cx="${bx - 2}" cy="15" r="2.2" fill="${C.white}" opacity="0.8"/></g>`;
  };
  const arm = (side) => {
    const x = side === "left" ? 78 : 149;
    const hx = side === "left" ? 84.5 : 155.5;
    return `<g data-part="${side}-arm"><rect x="${x}" y="146" width="13" height="28" rx="6.5" fill="url(#${u}-arm${side})"/><circle cx="${hx}" cy="175" r="7.5" fill="url(#${u}-arm${side})"/></g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-alien">
  <defs>
    ${clay(`${u}-skin`, 120, 90, 64, C.skin)}
    ${clay(`${u}-armleft`, 84, 160, 16, C.skin)}
    ${clay(`${u}-armright`, 156, 160, 16, C.skin)}
    ${clay(`${u}-suit`, 120, 170, 34, C.suit)}
    ${clay(`${u}-ufo`, 120, -10, 54, C.suit)}
    ${clay(`${u}-glowleft`, 89, 17, 8, C.glow)}
    ${clay(`${u}-glowright`, 151, 17, 8, C.glow)}
    ${clay(`${u}-dome`, 120, -22, 22, ["#E6FBFF", "#9FE3FF", "#4FB8E8"])}
    ${radial(`${u}-foot`, 120, 206, 30, [[0, C.skin[1]], [1, C.skin[2]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="beam"><path d="M102 2H138L184 212H56Z" fill="${C.beam}" fill-opacity="0.55"/></g>
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="106" cy="206" rx="12" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="134" cy="206" rx="12" ry="7" fill="url(#${u}-foot)"/></g>
    <g data-part="body">
      <path data-shape="body" d="M120 134C142 134 150 156 150 176C150 196 138 204 120 204C102 204 90 196 90 176C90 156 98 134 120 134Z" fill="url(#${u}-suit)"/>
      <path d="M92 184H148" stroke="${C.glow[1]}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="120" cy="184" r="5" fill="url(#${u}-glowright)"/>
      <path data-shape="gloss" d="M98 170C98 158 102 150 108 144C111 142 114 145 112 148C108 154 105 160 105 170C105 175 98 175 98 170Z" fill="${C.white}" opacity="0.7"/>
    </g>
    <g data-part="head">
      ${antenna("left")}
      ${antenna("right")}
      <ellipse cx="120" cy="138" rx="28" ry="6" fill="${C.suit[2]}"/>
      <path data-shape="head" d="M120 42C160 42 184 66 184 94C184 122 156 140 120 140C84 140 56 122 56 94C56 66 80 42 120 42Z" fill="url(#${u}-skin)"/>
      <path data-shape="gloss" d="M68 92C68 76 76 62 90 54C95 51 98 56 94 59C82 66 76 78 75 92C75 97 68 97 68 92Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="76" cy="118" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="164" cy="118" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="ufo">
    <path d="M100 -12C100 -26 108 -34 120 -34C132 -34 140 -26 140 -12Z" fill="url(#${u}-dome)"/>
    <ellipse cx="120" cy="-8" rx="52" ry="13" fill="url(#${u}-ufo)"/>
    <ellipse cx="120" cy="-4" rx="30" ry="5" fill="${C.suit[2]}"/>
    <circle cx="86" cy="-8" r="3.5" fill="${FX.gold}"/><circle cx="120" cy="-1" r="3.5" fill="${C.glow[1]}"/><circle cx="154" cy="-8" r="3.5" fill="${FX.sky}"/>
    <ellipse cx="112" cy="-26" rx="5" ry="3" fill="${C.white}" opacity="0.8"/>
  </g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 64).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 130],
  body: [120, 204],
  head: [120, 136],
  face: [120, 104],
  "left-antenna": [102, 48],
  "right-antenna": [138, 48],
  "left-cheek": [76, 118],
  "right-cheek": [164, 118],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [90, 150],
  "right-arm": [150, 150],
  "left-leg": [106, 202],
  "right-leg": [134, 202],
  beam: [120, 2],
  ufo: [120, -8],
  ...f0.origins,
};
export const ALIEN_LIMITS = {
  head: { rotation: [-16, 16] },
  "left-antenna": { rotation: [-40, 40] },
  "right-antenna": { rotation: [-40, 40] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-5.4, 5.4], y: [-6.2, 6.2] },
};
const UFO_AWAY = { ...T, x: 240, y: -30, opacity: 0 };
const BEAM_OFF = { ...T, scaleX: 0.2, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    "left-antenna": { rotation: 0 },
    "right-antenna": { rotation: 0 },
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    beam: BEAM_OFF,
    ufo: UFO_AWAY,
    ...f0.rest,
  },
};
const twitch = (tl, P, t) => {
  tl.to(P["left-antenna"], { keyframes: [{ rotation: -14, duration: 0.08 }, { rotation: 6, duration: 0.1 }, { rotation: 0, duration: 0.2, ease: "elastic.out(1, 0.4)" }] }, t);
  tl.to(P["right-antenna"], { keyframes: [{ rotation: 14, duration: 0.08 }, { rotation: -6, duration: 0.1 }, { rotation: 0, duration: 0.2, ease: "elastic.out(1, 0.4)" }] }, t + 0.06);
};

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 66, x: -14, y: -10 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "left-antenna", amp: 8 }, { part: "right-antenna", amp: -8 }],
    hop: 28,
    jump: 48,
    pose: {
      sad: { "left-antenna": { rotation: -30 }, "right-antenna": { rotation: 30 } },
      sleep: { "left-antenna": { rotation: -26 }, "right-antenna": { rotation: 18 } },
      thinking: { head: { rotation: 8 }, "left-antenna": { rotation: 12 }, "right-antenna": { rotation: 18 } },
    },
    extra: {
      idle: (tl, { P }) => {
        twitch(tl, P, 0.4);
        twitch(tl, P, 3.0);
      },
      thinking: (tl, { P }) => twitch(tl, P, 1.0),
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    pose: { look: [0, -0.6], morph: { mouth: "o" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // the saucer swoops in; antennae perk up
      tl.set(P.ufo, { x: 240, y: -30, opacity: 1 }, 0);
      tl.to(P.ufo, { x: 0, duration: 0.4, ease: "power3.out" }, 0);
      tl.to(P.ufo, { y: 0, duration: 0.4, ease: "back.out(1.6)" }, 0);
      tl.to(P.ufo, { y: 4, duration: 0.3, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.4);
      twitch(tl, P, 0.1);
      // beam on, up it goes
      tl.to(P.beam, { scaleX: 1, opacity: 1, duration: 0.2, ease: "power2.out" }, 0.4);
      tl.to(P.rig, { y: -70, scaleX: 0.75, scaleY: 0.75, duration: 0.7, ease: "sine.inOut" }, 0.5);
      tl.to(P["left-arm"], { rotation: 140, duration: 0.3, ease: "back.out(2)" }, 0.5);
      tl.to(P["right-arm"], { rotation: -140, duration: 0.3, ease: "back.out(2)" }, 0.5);
      tl.to(P["left-leg"], { rotation: 16, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6);
      tl.to(P["right-leg"], { rotation: -16, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6);
      // a happy wiggle in the light
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 0.9);
      tl.to(P.spin, { rotation: 10, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.9);
      tl.to(look, { y: 0, duration: 0.2 }, 0.9);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.0).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 1.7);
      // beam off: it drops and lands with a squash
      tl.to(P.beam, { scaleX: 0.2, opacity: 0, duration: 0.15, ease: "power2.in" }, 1.75);
      tl.to(P.rig, { y: 0, scaleX: 1, scaleY: 1, duration: 0.28, ease: "power2.in" }, 1.8);
      tl.to(P.rig, { ...sq(0.16), duration: 0.07, ease: "power2.out" }, 2.08).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 2.15);
      tl.to(P["left-arm"], { rotation: 10, duration: 0.3, ease: "power2.out" }, 2.08);
      tl.to(P["right-arm"], { rotation: -10, duration: 0.3, ease: "power2.out" }, 2.08);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.1, ease: "power2.out" }, 2.08).to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 2.3);
      twitch(tl, P, 2.1);
      // the saucer zips off
      tl.to(P.ufo, { x: -260, y: -40, duration: 0.35, ease: "power3.in" }, 2.1).set(P.ufo, UFO_AWAY, 2.5);
      tl.to(look, { x: -0.9, y: -0.6, duration: 0.25, ease: "power2.out" }, 2.15).to(look, { x: 0, y: -0.6, duration: 0.25, ease: "power2.inOut" }, 2.5);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { scared: { "left-antenna": { rotation: 20 }, "right-antenna": { rotation: -20 } } } }),
};

export const alienDefinition = {
  name: "alien",
  label: "Alien character",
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
  easing: { ...BASE_EASING, "left-antenna": ["elastic.out(1.2, 0.35)", 1.5], "right-antenna": ["elastic.out(1.2, 0.35)", 1.6] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createAlien(container, options = {}) {
  const api = createCharacter(container, alienDefinition, options);
  shadow("x", 64).flatten(api, 12);
  return api;
}

export default {
  name: "alien",
  title: "Alien",
  nickname: "Zib",
  category: "characters",
  tagline: "Curious, friendly, a little lost",
  create: createAlien,
  states: [...ALIEN_STATES, "signature"],
};
