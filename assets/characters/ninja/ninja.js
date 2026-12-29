/**
 * NINJA ("Shadow Bean") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: one big round dark-navy hood with only a peach eye band open, a red headband
 *           knotted on the right with two long trailing tails, a round navy body with a
 *           crossed wrap and a red sash belt, short arms with peach hands, navy tabi feet.
 *   Palette (3 hues): outfit #4A5A94 / #2E3A6B / #1A2245, skin #FFE6CF / #FFCFA6 / #E8A57A,
 *           red #FF7A7A / #E5383B / #A81E2A (+ gold star, ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the hood, soft
 *           ground shadow.
 *   Personality: earnest, polite, secretly a show-off. Moves in quick snappy bursts and
 *           always bows first; the headband tails whip and trail behind every move.
 *
 * Signature: smoke vanish. Bows, throws down a smoke puff, vanishes, pops back on the other
 * side in a pose and flicks a twinkling star into the air, then flips home.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, eyes, mouth, fx, shadow, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON, star5, EYES } from "../../../src/rig/kit.js";

export const NINJA_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  outfit: ["#4A5A94", "#2E3A6B", "#1A2245"],
  skin: ["#FFE6CF", "#FFCFA6", "#E8A57A"],
  red: ["#FF7A7A", "#E5383B", "#A81E2A"],
  gold: ["#FFE27A", FX.gold, "#D99A00"],
  white: FX.white,
};
const EYE = { cx: [100, 140], cy: 101, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 132, s: 0.44 };
const FXPOS = {
  sparkles: [[30, 56, 10], [216, 44, 9]],
  tear: [92, 120],
  sweat: [62, 70],
  dots: [[60, 40, 4.5], [46, 24, 6.5], [30, 4, 9.5]],
  z: [60, 40],
  confetti: [120, 30],
};
const AWAY = 46; // where the ninja pops back in, in rig x
const SMOKE = puffs("smoke", 8, 120, 160, 12, "#D6DCEB");
const TAIL1 = "M172 69C186 64 198 69 212 62C210 71 201 80 186 80C181 80 176 78 172 75Z";
const TAIL2 = "M172 74C184 80 192 89 204 92C198 98 186 98 179 91C176 87 174 82 172 78Z";

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, { ...MOUTH, fill: "#0E1430", tongue: null });
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  const arm = (side) => {
    const x = side === "left" ? 70 : 154;
    return `<g data-part="${side}-arm"><rect x="${x}" y="142" width="16" height="32" rx="8" fill="url(#${u}-sleeve${side})"/><rect x="${x}" y="164" width="16" height="5" fill="${C.outfit[2]}"/><circle cx="${x + 8}" cy="177" r="8.5" fill="url(#${u}-hand${side})"/></g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-ninja">
  <defs>
    ${clay(`${u}-hood`, 120, 92, 58, C.outfit)}
    ${clay(`${u}-suit`, 120, 170, 46, C.outfit)}
    ${clay(`${u}-skin`, 120, 101, 46, C.skin)}
    ${clay(`${u}-red`, 120, 66, 54, C.red)}
    ${clay(`${u}-tail`, 190, 78, 22, C.red)}
    ${clay(`${u}-sash`, 120, 177, 44, C.red)}
    ${clay(`${u}-sleeveleft`, 78, 156, 16, C.outfit)}
    ${clay(`${u}-sleeveright`, 162, 156, 16, C.outfit)}
    ${clay(`${u}-handleft`, 78, 177, 9, C.skin)}
    ${clay(`${u}-handright`, 162, 177, 9, C.skin)}
    ${clay(`${u}-foot`, 120, 206, 28, C.outfit)}
    ${clay(`${u}-star`, 120 + AWAY + 53, 112, 10, C.gold)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="106" cy="206" rx="12" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="134" cy="206" rx="12" ry="8" fill="url(#${u}-foot)"/></g>
    <g data-part="body">
      <path data-shape="body" d="M100 136H140C156 136 164 150 164 168C164 190 156 202 142 202H98C84 202 76 190 76 168C76 150 84 136 100 136Z" fill="url(#${u}-suit)"/>
      <path d="M104 142L120 164L136 142" fill="none" stroke="${C.outfit[0]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M76.5 172H163.5C163 177 162.5 180 162 183H78C77.5 180 77 177 76.5 172Z" fill="url(#${u}-sash)"/>
      <path d="M98 180C96 188 92 194 87 197C89 190 91 185 93 180Z" fill="${C.red[2]}"/>
      <path d="M102 180C103 188 106 194 110 197C109 190 108 185 107 180Z" fill="${C.red[1]}"/>
      <circle cx="100" cy="178" r="5.5" fill="${C.red[1]}"/>
      <path data-shape="gloss" d="M82 168C82 158 84 150 90 144C93 142 96 145 94 148C90 154 88 160 88 168C88 172 82 172 82 168Z" fill="${C.white}" opacity="0.35"/>
    </g>
    <g data-part="head">
      <g data-part="tail-2"><path d="${TAIL2}" fill="url(#${u}-tail)"/></g>
      <g data-part="tail-1"><path d="${TAIL1}" fill="url(#${u}-tail)"/></g>
      <path data-shape="head" d="M120 38C150.9 38 176 62.2 176 92C176 121.8 150.9 146 120 146C89.1 146 64 121.8 64 92C64 62.2 89.1 38 120 38Z" fill="url(#${u}-hood)"/>
      <path d="M120 40C122 52 122 60 120 66" fill="none" stroke="${C.outfit[2]}" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
      <path data-shape="gloss" d="M80 70C84 58 94 48 106 44C110 43 111 48 107 49C97 53 89 61 86 72C85 76 78 75 80 70Z" fill="${C.white}" opacity="0.35"/>
      <path d="M67 66C90 56 150 56 173 66L172 80C150 70 90 70 68 80Z" fill="url(#${u}-red)"/>
      <path d="M78 63C92 59 104 58 114 58" fill="none" stroke="${C.red[0]}" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>
      <ellipse cx="178" cy="66" rx="6" ry="5" fill="${C.red[1]}"/>
      <circle cx="172" cy="73" r="5.5" fill="url(#${u}-tail)"/>
      <path d="M95 80H145C156.6 80 166 89.4 166 101C166 112.6 156.6 122 145 122H95C83.4 122 74 112.6 74 101C74 89.4 83.4 80 95 80Z" fill="url(#${u}-skin)" stroke="${C.outfit[2]}" stroke-width="2.5"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="85" cy="113" rx="6.5" ry="4" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="155" cy="113" rx="6.5" ry="4" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="star"><path d="${star5(120 + AWAY + 53, 112, 10)}" fill="url(#${u}-star)" stroke="${C.gold[2]}" stroke-width="1.5" stroke-linejoin="round"/></g>
  <g data-part="smoke">${SMOKE.markup}</g>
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
  body: [120, 202],
  head: [120, 140],
  face: [120, 104],
  "tail-1": [172, 72],
  "tail-2": [172, 76],
  "left-cheek": [85, 113],
  "right-cheek": [155, 113],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [78, 146],
  "right-arm": [162, 146],
  "left-leg": [106, 202],
  "right-leg": [134, 202],
  star: [120 + AWAY + 53, 112],
  smoke: [120, 160],
  ...SMOKE.origins,
  ...f0.origins,
};
export const NINJA_LIMITS = {
  head: { rotation: [-14, 14] },
  "tail-1": { rotation: [-40, 40] },
  "tail-2": { rotation: [-40, 40] },
  "left-arm": { rotation: [-40, 165] },
  "right-arm": { rotation: [-170, 40] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const STAR_HIDDEN = { ...T, scaleX: 0.2, scaleY: 0.2, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    rig: { ...T, opacity: 1 },
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    "tail-1": { rotation: 0 },
    "tail-2": { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    star: { ...STAR_HIDDEN },
    ...SMOKE.rest,
    ...f0.rest,
  },
};
/** Smoke poof at rig x `cx`: puffs bloom out in a ring and fade. */
const poof = (tl, P, t0, cx = 0) =>
  SMOKE.ids.forEach((i) => {
    const el = P[`smoke-${i}`];
    const a = (i / SMOKE.ids.length) * Math.PI * 2;
    tl.set(el, { x: cx, y: 0, scaleX: 0.5, scaleY: 0.5, opacity: 1 }, t0);
    tl.to(el, { x: cx + Math.cos(a) * (i % 2 ? 18 : 32), y: Math.sin(a) * (i % 2 ? 14 : 26) - 14, scaleX: 2.1, scaleY: 2.1, duration: 0.42, ease: "power2.out" }, t0);
    tl.to(el, { opacity: 0, duration: 0.22, ease: "power2.in" }, t0 + 0.24);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.48);
  });
/** Headband tails whip back and settle. */
const whip = (tl, P, t0, amp = 1) => {
  tl.to(P["tail-1"], { keyframes: [{ rotation: -24 * amp, duration: 0.12, ease: "power2.out" }, { rotation: 14 * amp, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.25, ease: "sine.out" }] }, t0);
  tl.to(P["tail-2"], { keyframes: [{ rotation: -30 * amp, duration: 0.15, ease: "power2.out" }, { rotation: 18 * amp, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.25, ease: "sine.out" }] }, t0 + 0.04);
};
/** Ground shadow follows the rig: shrinks as it lifts, slides with it, fades when it vanishes. */
const shadowTracks = ({ P, gsap: g }) => {
  const lift = Math.max(0, -g.getProperty(P.rig, "y"));
  const k = Math.min(lift, 80) / 80;
  const o = Number(g.getProperty(P.rig, "opacity"));
  g.set(P.shadow, { x: g.getProperty(P.rig, "x"), scaleX: 1 - k * 0.45, scaleY: 1 - k * 0.45, opacity: (1 - k * 0.55) * o });
};

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 70, x: -14, y: -18 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "tail-1", amp: 10 }, { part: "tail-2", amp: 14 }],
    hop: 30,
    jump: 56,
    pose: {
      sad: { "tail-1": { rotation: 22 }, "tail-2": { rotation: 18 } },
      sleep: { "tail-1": { rotation: 18 }, "tail-2": { rotation: 14 } },
      walk: (dir) => ({ "tail-1": { rotation: -12 * dir }, "tail-2": { rotation: -14 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => whip(tl, P, 2.6, 0.5), // a little breeze through the headband
    },
  }),

  signature: {
    duration: 3.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const L = P["left-arm"], R = P["right-arm"];
      const openEyes = [P["left-eye-open"], P["right-eye-open"]], closedEyes = [P["left-eye-closed"], P["right-eye-closed"]];
      // a polite bow, hands together
      tl.to(P.head, { y: 9, duration: 0.25, ease: "power2.inOut" }, 0).to(P.head, { y: 0, duration: 0.2, ease: "back.out(2)" }, 0.35);
      tl.to(P.rig, { ...sq(0.08), duration: 0.25, ease: "power2.inOut" }, 0).to(P.rig, { ...sq(-0.06), duration: 0.15, ease: "power2.out" }, 0.35);
      tl.to(L, { rotation: -32, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(R, { rotation: 32, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(openEyes, { scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 0.05);
      tl.to(closedEyes, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 0.1).to(closedEyes, { scaleX: 0.7, scaleY: 0.7, opacity: 0, duration: 0.1, ease: "power2.in" }, 0.36);
      tl.to(openEyes, { scaleY: 1, opacity: 1, duration: 0.12, ease: "back.out(2)" }, 0.42);
      // anticipation, then slam the smoke puff down and vanish
      tl.to(R, { rotation: -120, duration: 0.14, ease: "power2.out" }, 0.36).to(R, { rotation: 20, duration: 0.1, ease: "power3.in" }, 0.5);
      tl.to(L, { rotation: 10, duration: 0.14, ease: "power2.out" }, 0.36);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.12, ease: "back.out(2)" }, 0.4);
      tl.to(P.rig, { ...sq(0.12), duration: 0.1, ease: "power2.in" }, 0.5);
      poof(tl, P, 0.6);
      tl.to(P.rig, { scaleX: 0.1, scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 0.62);
      // while hidden: move to the other side and set the pose
      tl.set(P.rig, { x: AWAY }, 0.9);
      tl.set(L, { rotation: 50 }, 0.9);
      tl.set(R, { rotation: -150 }, 0.9);
      tl.set(morph.mouth, { ...shapeToObj(shapes.mouth.grin) }, 0.9);
      tl.set(P["right-eyelid"], { ...EYES.squint["right-eyelid"] }, 0.9);
      // pop back in with a poof
      poof(tl, P, 1.15, AWAY);
      tl.to(P.rig, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.35, ease: "back.out(2.2)" }, 1.18);
      whip(tl, P, 1.2, 1.2);
      // flick a twinkling star into the air
      tl.to(R, { rotation: -170, duration: 0.08, ease: "power2.out" }, 1.58).to(R, { rotation: -150, duration: 0.2, ease: "back.out(2)" }, 1.66);
      tl.set(P.star, { opacity: 1 }, 1.62);
      tl.to(P.star, { scaleX: 1.2, scaleY: 1.2, duration: 0.2, ease: "back.out(2)" }, 1.62);
      tl.to(P.star, { y: -66, duration: 0.45, ease: "power2.out" }, 1.62);
      tl.to(P.star, { rotation: 288, duration: 0.5, ease: "power1.out" }, 1.62);
      tl.to(P.star, { scaleX: 0.3, scaleY: 0.3, opacity: 0, duration: 0.15, ease: "power2.in" }, 2.05).set(P.star, STAR_HIDDEN, 2.22);
      tl.to(look, { x: 0.6, y: -0.8, duration: 0.15, ease: "power2.out" }, 1.62).to(look, { x: 0, y: 0, duration: 0.2, ease: "power2.inOut" }, 2.2);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.18, ease: "back.out(2)" }, 2.0).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.4);
      tl.to(P["right-eyelid"], { scaleY: 0, rotation: 0, duration: 0.15, ease: "power2.out" }, 2.2);
      // crouch, then a flip back home with a squash landing
      tl.to(L, { rotation: 10, duration: 0.2, ease: "power2.inOut" }, 2.22);
      tl.to(R, { rotation: -10, duration: 0.2, ease: "power2.inOut" }, 2.22);
      tl.to(P.rig, { ...sq(0.14), duration: 0.12, ease: "power2.in" }, 2.3);
      tl.to(P.rig, { ...sq(-0.1), duration: 0.16, ease: "power2.out" }, 2.42).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "sine.inOut" }, 2.58);
      tl.to(P.rig, { x: 0, duration: 0.46, ease: "power1.inOut" }, 2.42);
      tl.to(P.rig, { y: -40, duration: 0.24, ease: "power2.out" }, 2.42).to(P.rig, { y: 0, duration: 0.22, ease: "power2.in" }, 2.66);
      tl.to(P.spin, { rotation: -360, duration: 0.44, ease: "power1.inOut" }, 2.43).set(P.spin, { rotation: 0 }, 2.88);
      tl.to(P.rig, { ...sq(0.16), duration: 0.08, ease: "power2.out" }, 2.88).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.42, ease: "elastic.out(1, 0.45)" }, 2.96);
      whip(tl, P, 2.42, 1.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.2, ease: "power2.inOut" }, 3.0);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70] }),
};

export const ninjaDefinition = {
  name: "ninja",
  label: "Ninja character",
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
  easing: { ...BASE_EASING, "tail-1": ["elastic.out(1.2, 0.35)", 1.6], "tail-2": ["elastic.out(1.2, 0.3)", 1.8] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowTracks,
};

export function createNinja(container, options = {}) {
  const api = createCharacter(container, ninjaDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "ninja",
  title: "Ninja",
  nickname: "Shadow Bean",
  category: "characters",
  tagline: "Earnest, polite, secretly a show-off",
  create: createNinja,
  states: [...NINJA_STATES, "signature"],
};
