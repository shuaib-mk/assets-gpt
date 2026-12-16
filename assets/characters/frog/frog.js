/**
 * FROG ("Hopps") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: wide squat head with the eyes sitting up in two bumps, extra-wide mouth line,
 *           pale throat sac that puffs, round body with a pale belly, short arms with
 *           round finger pads, bent back legs with big flat feet.
 *   Palette (3 hues): mint #8FF0C4 / #2EC48A / #178A5E, belly #F2FFE9 / #D8F7C8 / #B4E6A2,
 *           tongue #FF7A9C, ink #23303B (+ white; fly #3C4A57 with #DDF3FF wings)
 *   Light: top-left. Radial clay gradients, 35% gloss on head, soft ground shadow.
 *   Personality: bouncy, eager, a little goofy. Everything is a hop; the throat sac
 *           puffs when it is pleased.
 *
 * Signature: hop and catch. Crouches low, springs up, shoots its tongue out to snap a fly,
 * lands, gulps (throat sac bulges) and grins.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates } from "../../../src/rig/kit.js";

export const FROG_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  mint: ["#8FF0C4", "#2EC48A", "#178A5E"],
  belly: ["#F2FFE9", "#D8F7C8", "#B4E6A2"],
  tongue: "#FF7A9C",
  fly: "#3C4A57",
  flyWing: "#DDF3FF",
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [92, 148], cy: 82, rx: 15, ry: 17 };
const MOUTH = { cx: 120, cy: 128, s: 0.95 };
const FXPOS = {
  sparkles: [[40, 60, 10], [200, 52, 8]],
  tear: [80, 106],
  sweat: [186, 58],
  dots: [[172, 48, 4.5], [186, 32, 6.5], [202, 12, 9.5]],
  z: [174, 42],
  confetti: [120, 56],
};
const FLY_AT = [178, 42];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-head)` });
  const m = mouth(u, { ...MOUTH, tongue: C.tongue });
  const sh = shadow(u, 78);
  const f = fx(FXPOS);
  const [fx0, fy0] = FLY_AT;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-frog">
  <defs>
    ${clay(`${u}-head`, 120, 104, 66, C.mint)}
    ${clay(`${u}-body`, 120, 180, 48, C.mint)}
    ${clay(`${u}-bumpL`, 92, 82, 24, C.mint)}
    ${clay(`${u}-bumpR`, 148, 82, 24, C.mint)}
    ${clay(`${u}-armL`, 86, 172, 18, C.mint)}
    ${clay(`${u}-armR`, 154, 172, 18, C.mint)}
    ${radial(`${u}-leg`, 100, 190, 50, [[0, C.mint[1]], [1, C.mint[2]]])}
    ${clay(`${u}-belly`, 120, 184, 32, C.belly)}
    ${clay(`${u}-sac`, 120, 140, 24, C.belly)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg">
      <path d="M96 172C76 172 66 186 70 200C72 206 80 208 88 206L100 196Z" fill="url(#${u}-leg)"/>
      <path d="M64 206C64 200 72 198 80 199L104 201C110 202 112 208 106 211H70C66 211 64 209 64 206Z" fill="${C.mint[2]}"/>
      <circle cx="68" cy="207" r="4.5" fill="${C.mint[1]}"/>
    </g>
    <g data-part="right-leg">
      <path d="M144 172C164 172 174 186 170 200C168 206 160 208 152 206L140 196Z" fill="url(#${u}-leg)"/>
      <path d="M176 206C176 200 168 198 160 199L136 201C130 202 128 208 134 211H170C174 211 176 209 176 206Z" fill="${C.mint[2]}"/>
      <circle cx="172" cy="207" r="4.5" fill="${C.mint[1]}"/>
    </g>

    <g data-part="body">
      <path data-shape="body" d="M120 144C152 144 168 168 168 190C168 204 156 210 140 210H100C84 210 72 204 72 190C72 168 88 144 120 144Z" fill="url(#${u}-body)"/>
      <ellipse cx="120" cy="186" rx="32" ry="22" fill="url(#${u}-belly)"/>
      <path data-shape="gloss" d="M80 182C80 168 86 158 96 152C100 150 103 154 100 157C92 163 88 172 88 182C88 188 80 188 80 182Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <path d="M52 116C52 86 82 70 120 70C158 70 188 86 188 116C188 142 160 154 120 154C80 154 52 142 52 116Z" fill="url(#${u}-head)"/>
      <circle cx="92" cy="82" r="24" fill="url(#${u}-bumpL)"/>
      <circle cx="148" cy="82" r="24" fill="url(#${u}-bumpR)"/>
      <path data-shape="gloss" d="M60 112C60 98 66 90 74 86C78 84 80 88 77 90C70 95 67 103 67 112C67 117 60 117 60 112Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="84" cy="62" rx="5" ry="3" fill="${C.white}" opacity="0.55"/>
      <ellipse cx="140" cy="62" rx="5" ry="3" fill="${C.white}" opacity="0.55"/>
      <g data-part="face">
        <g data-part="sac"><ellipse cx="120" cy="149" rx="17" ry="6.5" fill="url(#${u}-sac)"/></g>
        <g data-part="left-cheek"><ellipse cx="70" cy="122" rx="10" ry="6" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="170" cy="122" rx="10" ry="6" fill="${FX.blush}"/></g>
        <circle cx="111" cy="108" r="2.2" fill="${C.mint[2]}"/>
        <circle cx="129" cy="108" r="2.2" fill="${C.mint[2]}"/>
        ${m.markup}
        <g data-part="tongue"><path d="M118 128H174C180 128 183 132 183 136C183 140 180 144 174 144C168 144 166 139 160 136H118Z" fill="${C.tongue}"/><circle cx="174" cy="136" r="7" fill="${C.tongue}"/><circle cx="172" cy="133" r="2" fill="${C.white}" opacity="0.6"/></g>
        ${e.left}
        ${e.right}
      </g>
    </g>

    <g data-part="left-arm"><rect x="78" y="156" width="16" height="30" rx="8" fill="url(#${u}-armL)"/><circle cx="80" cy="188" r="5" fill="${C.mint[1]}"/><circle cx="88" cy="190" r="5" fill="${C.mint[1]}"/><circle cx="95" cy="187" r="4.5" fill="${C.mint[1]}"/></g>
    <g data-part="right-arm"><rect x="146" y="156" width="16" height="30" rx="8" fill="url(#${u}-armR)"/><circle cx="160" cy="188" r="5" fill="${C.mint[1]}"/><circle cx="152" cy="190" r="5" fill="${C.mint[1]}"/><circle cx="145" cy="187" r="4.5" fill="${C.mint[1]}"/></g>
  </g>
  </g>
  <g data-part="fly">
    <g data-part="fly-wings"><ellipse cx="${fx0 - 4}" cy="${fy0 - 6}" rx="5" ry="7" fill="${C.flyWing}" stroke="${C.fly}" stroke-width="1"/><ellipse cx="${fx0 + 4}" cy="${fy0 - 6}" rx="5" ry="7" fill="${C.flyWing}" stroke="${C.fly}" stroke-width="1"/></g>
    <ellipse cx="${fx0}" cy="${fy0}" rx="6" ry="5" fill="${C.fly}"/>
    <circle cx="${fx0 + 4}" cy="${fy0 - 1}" r="1.6" fill="${C.white}"/>
  </g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 78).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 210],
  head: [120, 152],
  face: [120, 110],
  sac: [120, 145],
  tongue: [120, 136], // tongue root inside the mouth
  "left-cheek": [70, 122],
  "right-cheek": [170, 122],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [86, 160],
  "right-arm": [154, 160],
  "left-leg": [98, 196],
  "right-leg": [142, 196],
  fly: FLY_AT,
  "fly-wings": [FLY_AT[0], FLY_AT[1] - 2],
  ...f0.origins,
};

export const FROG_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 75] },
  "left-leg": { rotation: [-25, 25] },
  "right-leg": { rotation: [-25, 25] },
  tongue: { scaleX: [0, 1] },
  sac: { scale: [1, 1.7] },
  pupils: { x: [-5.3, 5.3], y: [-5.7, 5.7] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    sac: { scaleX: 1, scaleY: 1 },
    tongue: { scaleX: 0.05, scaleY: 0.6, rotation: 0, opacity: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    fly: { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 0 },
    "fly-wings": { scaleY: 1 },
    ...f0.rest,
  },
};

/** Throat sac puff: inflate and settle. */
const puff = (tl, P, t, s = 1.5) => tl.to(P.sac, { scaleX: s, scaleY: s * 1.2, duration: 0.18, ease: "power2.out" }, t).to(P.sac, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" }, t + 0.18);
/** Legs coil for a jump (feet stay planted while the body drops). */
const coil = (tl, P, t, d, amt = 1) => {
  tl.to(P["left-leg"], { rotation: -12 * amt, x: -4 * amt, duration: d, ease: "power2.out" }, t);
  tl.to(P["right-leg"], { rotation: 12 * amt, x: 4 * amt, duration: d, ease: "power2.out" }, t);
};
const uncoil = (tl, P, t, d) => {
  tl.to(P["left-leg"], { rotation: 0, x: 0, duration: d, ease: "back.out(2)" }, t);
  tl.to(P["right-leg"], { rotation: 0, x: 0, duration: d, ease: "back.out(2)" }, t);
};

const states = {
  ...standardStates({
    armsRest: [14, -14],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 70, x: -16, y: -22 },
    wave: { part: "right-arm", rotation: -150, swing: 30, x: 2, y: -6 },
    hop: 36, // frogs hop higher
    jump: 58,
    legs: false, // walk is a hop cycle, built below
    headShift: 10,
    pose: {
      sad: { sac: { scaleX: 0.85, scaleY: 0.85 } },
      thinking: { mouth: { x: -10, scaleX: 0.7 } },
      sleep: { sac: { scaleX: 1.1, scaleY: 1.1 } },
    },
    extra: {
      idle: (tl, { P }) => {
        puff(tl, P, 0.4, 1.35);
        puff(tl, P, 2.4, 1.25);
      },
      happy: (tl, { P }) => {
        coil(tl, P, 0, 0.12);
        uncoil(tl, P, 0.12, 0.3);
        puff(tl, P, 0.3, 1.4);
      },
      celebrate: (tl, { P }) => {
        coil(tl, P, 0, 0.22, 1.3);
        uncoil(tl, P, 0.22, 0.3);
        coil(tl, P, 0.92, 0.1, 0.8);
        uncoil(tl, P, 1.02, 0.4);
        puff(tl, P, 1.2, 1.6);
      },
      sleep: (tl, { P }) => tl.to(P.sac, { scaleX: 1.35, scaleY: 1.5, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
      walk: (tl, { P }) => {
        // a hop per half-cycle: legs push off and tuck back
        [0, 0.45].forEach((t) => {
          coil(tl, P, t, 0.08, 0.6);
          tl.to([P["left-leg"], P["right-leg"]], { y: -4, rotation: (i) => (i ? -10 : 10), x: 0, duration: 0.15, ease: "power2.out" }, t + 0.08);
          tl.to([P["left-leg"], P["right-leg"]], { y: 0, rotation: 0, duration: 0.22, ease: "back.out(2)" }, t + 0.23);
          tl.to(P.rig, { y: -12, duration: 0.17, ease: "power2.out" }, t + 0.06).to(P.rig, { y: 0, duration: 0.16, ease: "power2.in" }, t + 0.23);
        });
      },
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    track: false,
    pose: { look: [0.6, -0.6], parts: { fly: { opacity: 1 } } },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      // the fly buzzes around above-right
      tl.to(P["fly-wings"], { scaleY: 0.4, duration: 0.03, yoyo: true, repeat: 23, ease: "sine.inOut" }, 0);
      tl.to(P.fly, { keyframes: [{ x: -8, y: 6, duration: 0.2, ease: "sine.inOut" }, { x: 4, y: -4, duration: 0.2, ease: "sine.inOut" }, { x: -2, y: 4, duration: 0.2, ease: "sine.inOut" }] }, 0);
      // crouch, eyes locked on the fly
      tl.to(P.rig, { ...sq(0.22), duration: 0.3, ease: "power2.out" }, 0.1);
      coil(tl, P, 0.1, 0.3, 1.4);
      tl.to(look, { x: 0.8, y: -0.8, duration: 0.2, ease: "power2.out" }, 0.1);
      // spring up and snap
      tl.to(P.rig, { y: -34, ...sq(-0.16), duration: 0.24, ease: "power3.out" }, 0.42).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "sine.inOut" }, 0.66);
      uncoil(tl, P, 0.42, 0.24);
      tl.to(P.head, { rotation: -14, duration: 0.18, ease: "power3.out" }, 0.46);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.08, ease: "power2.out" }, 0.5);
      tl.set(P.tongue, { opacity: 1 }, 0.52);
      tl.to(P.tongue, { scaleX: 1, scaleY: 1, rotation: -32, duration: 0.1, ease: "power3.out" }, 0.52);
      // caught: the fly rides the tongue back in
      tl.to(P.fly, { x: -40, y: 62, scaleX: 0.6, scaleY: 0.6, duration: 0.14, ease: "power3.in" }, 0.64);
      tl.to(P.tongue, { scaleX: 0.05, scaleY: 0.6, duration: 0.14, ease: "power3.in" }, 0.64);
      tl.set([P.fly, P.tongue], { opacity: 0 }, 0.78);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.1, ease: "power2.out" }, 0.78);
      tl.to(P.head, { rotation: 0, duration: 0.35, ease: "back.out(2)" }, 0.8);
      // land, gulp, grin
      tl.to(P.rig, { y: 0, duration: 0.22, ease: "power2.in" }, 0.86);
      tl.to(P.rig, { ...sq(0.2), duration: 0.08, ease: "power2.out" }, 1.08).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1.1, 0.45)" }, 1.16);
      coil(tl, P, 1.08, 0.08, 0.8);
      uncoil(tl, P, 1.16, 0.3);
      puff(tl, P, 1.25, 1.75);
      tl.to(look, { x: 0, y: 0, duration: 0.3, ease: "power2.inOut" }, 1.2);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.25, ease: "back.out(2)" }, 1.45);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.12, ease: "power2.in" }, 1.45);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 1.5);
      // the fly comes back for next time
      tl.set(P.fly, { x: 0, y: 0, scaleX: 1, scaleY: 1 }, 1.9);
      tl.to(P.fly, { opacity: 1, duration: 0.1 }, 1.9);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [62, -62],
    extra: { scared: { sac: { scaleX: 1.6, scaleY: 1.8 } } },
  }),
};

export const frogDefinition = {
  name: "frog",
  label: "Frog character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.4,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 2 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, sac: ["elastic.out(1, 0.45)", 1.3], fly: ["power2.inOut", 1] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createFrog(container, options = {}) {
  const api = createCharacter(container, frogDefinition, options);
  shadow("x", 78).flatten(api, 12);
  return api;
}

export default {
  name: "frog",
  title: "Frog",
  nickname: "Hopps",
  category: "characters",
  tagline: "Bouncy, eager, a little goofy",
  create: createFrog,
  states: [...FROG_STATES, "signature"],
};
